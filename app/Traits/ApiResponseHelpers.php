<?php

declare(strict_types=1);

namespace App\Traits;

use App\Http\Responses\ApiResponse;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Http\Response;
use JsonSerializable;

/**
 * Trait for API response helpers.
 * Provides standardized JSON response methods for consistent API responses.
 *
 * @phpstan-import-type ResponseData from ApiResponse
 */
trait ApiResponseHelpers
{
    // --- Success --- //

    /**
     * Respond with a success message.
     * Status code: `200`.
     *
     * @param  ResponseData  $data
     */
    public function respondSuccess(
        string $message = 'Success',
        null|array|Arrayable|JsonSerializable $data = null,
    ): JsonResponse {
        return ApiResponse::success($message, $data, Response::HTTP_OK);
    }

    /**
     * Respond with a success message and pagination data.
     * Status code: `200`.
     */
    public function respondSuccessWithPagination(
        ResourceCollection $collection,
        string $message = 'Success'
    ): JsonResponse {
        return ApiResponse::paginated($collection, $message);
    }

    /**
     * Respond with a created message.
     * Status code: `201`.
     *
     * @param  ResponseData  $data
     */
    public function respondCreated(
        string $message = 'Created',
        null|array|Arrayable|JsonSerializable $data = null
    ): JsonResponse {
        return ApiResponse::success($message, $data, Response::HTTP_CREATED);
    }

    // --- Error --- //

    /**
     * Respond with a bad request message.
     * Status code: `400`.
     *
     * @param  ResponseData  $data
     * @param  array<string, mixed>|null  $errors
     */
    public function respondBadRequest(
        string $message = 'Bad Request',
        null|array|Arrayable|JsonSerializable $data = null,
        ?array $errors = null
    ): JsonResponse {
        return ApiResponse::failureWithErrors($message, Response::HTTP_BAD_REQUEST, $errors, $data);
    }

    /**
     * Respond with an unauthorized message.
     * Status code: `401`.
     *
     * @param  ResponseData  $data
     */
    public function respondUnauthorized(
        string $message = 'Unauthorized',
        null|array|Arrayable|JsonSerializable $data = null
    ): JsonResponse {
        return ApiResponse::failure($message, Response::HTTP_UNAUTHORIZED, $data);
    }

    /**
     * Respond with a forbidden message.
     * Status code: `403`.
     *
     * @param  ResponseData  $data
     */
    public function respondForbidden(
        string $message = 'Forbidden',
        null|array|Arrayable|JsonSerializable $data = null
    ): JsonResponse {
        return ApiResponse::failure($message, Response::HTTP_FORBIDDEN, $data);
    }

    /**
     * Respond with a not found message.
     * Status code: `404`.
     *
     * @param  ResponseData  $data
     */
    public function respondNotFound(
        string $message = 'Not Found',
        null|array|Arrayable|JsonSerializable $data = null
    ): JsonResponse {
        return ApiResponse::failure($message, Response::HTTP_NOT_FOUND, $data);
    }

    /**
     * Respond with a unprocessable entity message.
     * Status code: `422`.
     *
     * @param  ResponseData  $data
     * @param  array<string, mixed>|null  $errors
     */
    public function respondUnprocessableEntity(
        string $message = 'Unprocessable Entity',
        null|array|Arrayable|JsonSerializable $data = null,
        ?array $errors = null
    ): JsonResponse {
        return ApiResponse::failureWithErrors($message, Response::HTTP_UNPROCESSABLE_ENTITY, $errors, $data);
    }

    /**
     * Respond with a too many requests message.
     * Status code: `429`.
     *
     * @param  ResponseData  $data
     */
    public function respondTooManyRequests(
        string $message = 'Too Many Requests',
        null|array|Arrayable|JsonSerializable $data = null
    ): JsonResponse {
        return ApiResponse::failure($message, Response::HTTP_TOO_MANY_REQUESTS, $data);
    }

    /**
     * Respond with a server error message.
     * Status code: `500`.
     *
     * @param  ResponseData  $data
     */
    public function respondServerError(
        string $message = 'Server Error',
        null|array|Arrayable|JsonSerializable $data = null
    ): JsonResponse {
        return ApiResponse::failure($message, Response::HTTP_INTERNAL_SERVER_ERROR, $data);
    }
}
