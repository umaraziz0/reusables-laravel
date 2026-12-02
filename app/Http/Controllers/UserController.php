<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\User\GetPaginatedUsers;
use App\Enums\DataFetchingScenario;
use App\Http\Requests\IndexUserRequest;
use App\Http\Resources\UserResource;
use App\Traits\ApiResponseHelpers;
use Illuminate\Http\JsonResponse;
use Illuminate\Pagination\LengthAwarePaginator;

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
}
