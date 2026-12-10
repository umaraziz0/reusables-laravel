<?php

declare(strict_types=1);

use App\Http\Middleware\EnsureComponentPreviewsEnabled;
use App\Http\Middleware\ExcludeDebugRoutesFromNightwatch;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\IpWhitelisted;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Responses\ApiResponse;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Inertia\ExceptionResponse;
use Inertia\Inertia;
use Laravel\Sanctum\Http\Middleware\CheckAbilities;
use Laravel\Sanctum\Http\Middleware\CheckForAnyAbility;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        using: function (): void {
            Route::middleware('api')
                ->prefix('api')
                ->name('api.')
                ->group(base_path('routes/api.php'));

            Route::middleware('web')
                ->group(base_path('routes/web.php'));
        },
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        /*
         * Proxies come from config/trustedproxy.php. Only these two headers are
         * trusted: Cloudflare passes client-sent X-Forwarded-Host through, which
         * would let a client choose the host in generated URLs.
         */
        $middleware->trustProxies(headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PROTO);

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            ExcludeDebugRoutesFromNightwatch::class,
            SecurityHeaders::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->prependToPriorityList(
            before: AuthenticatesRequests::class,
            prepend: EnsureComponentPreviewsEnabled::class,
        );

        $middleware->api(prepend: [
            'throttle:api',
        ]);

        $middleware->alias([
            'ip_whitelist'       => IpWhitelisted::class,
            'role'               => RoleMiddleware::class,
            'permission'         => PermissionMiddleware::class,
            'role_or_permission' => RoleOrPermissionMiddleware::class,
            'abilities'          => CheckAbilities::class,
            'ability'            => CheckForAnyAbility::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $rendersJson = fn (Request $request): bool => $request->is('api/*') || $request->expectsJson();

        // Global error handling for API routes

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, Throwable $throwable): bool => $rendersJson($request)
        );

        // Web errors render the ErrorPage Inertia page. API and JSON requests,
        // validation (422) and Precognition responses, and responses the code
        // built on purpose keep their own body. With debug on, server errors
        // keep the debug screen.
        Inertia::handleExceptionsUsing(function (ExceptionResponse $response) use ($rendersJson): ?Response {
            $status  = $response->statusCode();
            $request = $response->request;

            $keepsOriginalResponse = $status < Response::HTTP_BAD_REQUEST
                || $status === Response::HTTP_UNPROCESSABLE_ENTITY
                || $rendersJson($request)
                || $request->isPrecognitive()
                || $response->exception instanceof HttpResponseException
                || ($status >= Response::HTTP_INTERNAL_SERVER_ERROR && Config::boolean('app.debug'));

            if ($keepsOriginalResponse) {
                return null;
            }

            // The page needs the frontend build. If it can't render, for example
            // because the Vite manifest is missing, keep Laravel's own response.
            try {
                $errorPage = $response->render('ErrorPage', ['status' => $status])->toResponse($request);
            } catch (Throwable $throwable) {
                report($throwable);

                return null;
            }

            // Inertia builds a new response, so carry over headers such as Retry-After and Allow.
            if ($response->exception instanceof HttpExceptionInterface) {
                $errorPage->headers->add($response->exception->getHeaders());
            }

            return $errorPage;
        });

        // Custom error handling for ValidationExceptions in API routes
        $exceptions->render(function (ValidationException $exception, Request $request): ?Response {
            if (! $request->is('api/*')) {
                return null;
            }

            return ApiResponse::failureWithErrors(
                message: $exception->getMessage(),
                status: Response::HTTP_UNPROCESSABLE_ENTITY,
                errors: $exception->errors(),
            );
        });

        // Custom error handling for ThrottleRequestsExceptions in API routes
        $exceptions->render(function (ThrottleRequestsException $exception, Request $request): ?Response {
            if (! $request->is('api/*')) {
                return null;
            }

            return ApiResponse::failure(
                message: $exception->getMessage(),
                status: Response::HTTP_TOO_MANY_REQUESTS,
                headers: $exception->getHeaders(),
            );
        });

        $exceptions->dontReportDuplicates();
    })->create();
