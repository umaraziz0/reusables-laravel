<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests;
use Illuminate\Foundation\Vite;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;
use Symfony\Component\HttpFoundation\Response;

beforeEach(function (): void {
    Config::set('app.debug', false);

    Route::middleware('web')->get('/error-page-test/{status}', function (int $status): never {
        abort($status);
    });

    Route::get('/api/error-page-test', function (): never {
        abort(Response::HTTP_NOT_FOUND);
    });

    Route::middleware('web')->post('/error-page-test/validation', function (): never {
        throw ValidationException::withMessages(['email' => ['Email is required.']]);
    });

    Route::middleware('web')->post('/error-page-test-post-only', fn (): string => 'Saved');

    Route::middleware('web')->get('/error-page-test-throttled', function (): never {
        throw new ThrottleRequestsException(headers: ['Retry-After' => '60', 'X-RateLimit-Remaining' => '0']);
    });

    Route::middleware('web')->get('/error-page-test-maintenance', function (): never {
        abort(Response::HTTP_SERVICE_UNAVAILABLE, headers: ['Retry-After' => '120']);
    });

    Route::middleware(['web', HandlePrecognitiveRequests::class, 'role:' . Role::SUPERADMIN->value])
        ->post('/error-page-test/precognitive', fn (): string => 'Saved');

    Route::middleware('web')->get('/error-page-test-custom-response', function (): never {
        throw new HttpResponseException(response('Custom body', Response::HTTP_FORBIDDEN));
    });
});

test('an unknown url renders the error page with a 404 status', function (): void {
    $response = $this->get('/this-page-does-not-exist');

    $response->assertNotFound();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('ErrorPage')
        ->where('status', 404));
});

test('web errors render the error page with their status', function (int $status): void {
    $response = $this->get("/error-page-test/{$status}");

    $response->assertStatus($status);
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('ErrorPage')
        ->where('status', $status));
})->with([403, 405, 419, 429, 500, 502, 503]);

test('inertia visits that fail get the error page as an inertia response', function (): void {
    $version = resolve(HandleInertiaRequests::class)->version(Request::create('/'));

    $response = $this->get('/error-page-test/500', ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) $version]);

    $response->assertInternalServerError();
    $response->assertHeader('X-Inertia', 'true');
    $response->assertJsonPath('component', 'ErrorPage');
    $response->assertJsonPath('props.status', 500);
});

test('api errors keep the json response', function (): void {
    $response = $this->get('/api/error-page-test');

    $response->assertNotFound();
    $response->assertHeader('Content-Type', 'application/json');
    expect($response->headers->has('X-Inertia'))->toBeFalse();
});

test('json requests to web routes keep the json response', function (): void {
    $response = $this->getJson('/error-page-test/403');

    $response->assertForbidden();
    $response->assertHeader('Content-Type', 'application/json');
});

test('web validation errors still redirect back with errors', function (): void {
    $response = $this->post('/error-page-test/validation');

    $response->assertRedirect();
    $response->assertSessionHasErrors(['email' => 'Email is required.']);
});

test('precognition validation errors keep the 422 response', function (): void {
    RoleModel::query()->firstOrCreate(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($user)->post(route('components.data-mutation.users.store'), [], ['Precognition' => 'true', 'Accept' => 'application/json']);

    $response->assertUnprocessable();
    expect($response->headers->has('X-Inertia'))->toBeFalse();
});

test('precognitive requests keep the original error response without asking for json', function (): void {
    RoleModel::query()->firstOrCreate(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);

    $response = $this->actingAs(User::factory()->create())->post('/error-page-test/precognitive', [], ['Precognition' => 'true']);

    $response->assertForbidden();
    expect($response->headers->has('X-Inertia'))->toBeFalse()
        ->and($response->getContent())->not->toContain('ErrorPage');
});

test('the error page keeps the headers the error carried', function (string $uri, int $status, array $headers): void {
    $response = $this->get($uri);

    $response->assertStatus($status);
    $response->assertInertia(fn (Assert $page): Assert => $page->component('ErrorPage'));

    foreach ($headers as $name => $value) {
        $response->assertHeader($name, $value);
    }
})->with([
    'throttled'          => ['/error-page-test-throttled', 429, ['Retry-After' => '60', 'X-RateLimit-Remaining' => '0']],
    'maintenance'        => ['/error-page-test-maintenance', 503, ['Retry-After' => '120']],
    'method not allowed' => ['/error-page-test-post-only', 405, ['Allow' => 'POST']],
]);

test('a response built by the code keeps its own body', function (): void {
    $response = $this->get('/error-page-test-custom-response');

    $response->assertForbidden();
    $response->assertContent('Custom body');
});

test('server errors show the debug screen when debug is on', function (): void {
    Config::set('app.debug', true);

    $response = $this->get('/error-page-test/500');

    $response->assertInternalServerError();
    expect($response->headers->has('X-Inertia'))->toBeFalse()
        ->and($response->getContent())->not->toContain('"component":"ErrorPage"');
});

test('client errors render the error page when debug is on', function (): void {
    Config::set('app.debug', true);

    $response = $this->get('/error-page-test/404');

    $response->assertNotFound();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('ErrorPage')
        ->where('status', 404));
});

test('the original error response is kept when the error page cannot render', function (): void {
    $this->withVite();
    app()->instance(Vite::class, new Vite()
        ->useHotFile(storage_path('framework/missing-hot-file'))
        ->useManifestFilename('missing-manifest.json'));

    $response = $this->get('/error-page-test/404');

    $response->assertNotFound();
    expect($response->headers->has('X-Inertia'))->toBeFalse()
        ->and($response->getContent())->not->toContain('ErrorPage');
});
