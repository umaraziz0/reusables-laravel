<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\User\GetPaginatedUsers;
use App\Enums\DataFetchingScenario;
use App\Http\Requests\DataFetchingRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Sleep;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class DataFetchingPreviewController extends Controller
{
    /**
     * A dashboard whose widgets load after the page renders. `stats` and
     * `users` are deferred in separate groups, so the page fetches them in two
     * parallel requests. `latestUsers` is optional: the page asks for it only
     * when the widget scrolls into view. The short waits keep each loading
     * state on screen, and a failing `users` widget is rescued so the rest of
     * the page still loads.
     */
    public function __invoke(DataFetchingRequest $request, GetPaginatedUsers $getPaginatedUsers): Response
    {
        return Inertia::render('components/DataFetching', [
            'scenario' => $request->scenario()->value,
            'stats'    => Inertia::defer(function (): array {
                Sleep::for(400)->milliseconds();

                return [
                    'total'          => User::query()->count(),
                    'verified'       => User::query()->whereNotNull('email_verified_at')->count(),
                    'joinedThisWeek' => User::query()->where('created_at', '>=', now()->subWeek())->count(),
                ];
            }, group: 'stats'),
            'users' => Inertia::defer(function () use ($request, $getPaginatedUsers): AnonymousResourceCollection {
                Sleep::for(800)->milliseconds();

                return match ($request->scenario()) {
                    DataFetchingScenario::SUCCESS => UserResource::collection($getPaginatedUsers->handle(page: $request->page())),
                    DataFetchingScenario::EMPTY   => UserResource::collection(
                        new LengthAwarePaginator(items: [], total: 0, perPage: 10, currentPage: 1, options: ['path' => $request->url()]),
                    ),
                    DataFetchingScenario::ERROR => throw new RuntimeException('Users could not be retrieved.'),
                };
            }, group: 'users', rescue: true),
            'latestUsers' => Inertia::optional(function () use ($request): array {
                Sleep::for(600)->milliseconds();

                return UserResource::collection(
                    User::query()
                        ->select(User::CACHE_ATTRIBUTES)
                        ->latest()
                        ->limit(5)
                        ->get(),
                )->resolve($request);
            }),
        ]);
    }
}
