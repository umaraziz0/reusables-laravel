<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\User\GetPaginatedUsers;
use App\Enums\DataFetchingScenario;
use App\Enums\DataMutationScenario;
use App\Http\Requests\IndexUserRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Traits\ApiResponseHelpers;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Sleep;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class UserController extends Controller
{
    use ApiResponseHelpers;

    /**
     * Get a page of users for the data fetching preview, the way the JSON API
     * does: `GetPaginatedUsers` reads them, `UserResource` shapes them, and the
     * response uses the API envelope. The `scenario` query parameter picks the
     * response, so the page can show each query state: `invalid` returns a
     * single user where the client expects a list, so the client's schema
     * rejects it.
     */
    public function index(IndexUserRequest $request, GetPaginatedUsers $getPaginatedUsers): JsonResponse
    {
        return match ($request->scenario()) {
            DataFetchingScenario::SUCCESS => $this->respondSuccessWithPagination(
                collection: UserResource::collection($getPaginatedUsers->handle(page: $request->page())),
                message: 'Users retrieved successfully',
            ),
            DataFetchingScenario::EMPTY => $this->respondSuccessWithPagination(
                collection: UserResource::collection(
                    new LengthAwarePaginator(items: [], total: 0, perPage: 10, currentPage: 1, options: ['path' => $request->url()]),
                ),
                message: 'Users retrieved successfully',
            ),
            DataFetchingScenario::INVALID => $this->respondSuccess(
                message: 'Users retrieved successfully',
                data: UserResource::make($getPaginatedUsers->handle(page: 1)->getCollection()->firstOrFail()),
            ),
            DataFetchingScenario::ERROR => $this->respondServerError(message: 'Users could not be retrieved'),
        };
    }

    /**
     * Simulate creating a user for the data mutation preview. The input is
     * validated like a real sign-up and the user is built but never saved, so
     * the flashed `UserResource` has no `uuid` or `created_at`. The short wait keeps
     * the submitting state on screen, and the `scenario` field picks whether
     * the simulated save succeeds, fails with a flashed message, or fails with
     * a `500` the page has to handle on its own.
     */
    public function store(StoreUserRequest $request): RedirectResponse
    {
        Sleep::for(600)->milliseconds();

        return match ($request->scenario()) {
            DataMutationScenario::SUCCESS => Inertia::flash([
                'toast'       => ['type' => 'success', 'message' => __('User created.')],
                'createdUser' => UserResource::make(
                    new User($request->safe()->only(['name', 'email', 'country_code', 'phone_number'])),
                )->resolve($request),
            ])->back(),
            DataMutationScenario::ERROR      => Inertia::flash('createUserError', __('The user could not be created. Please try again.'))->back(),
            DataMutationScenario::UNEXPECTED => abort(Response::HTTP_INTERNAL_SERVER_ERROR),
        };
    }
}
