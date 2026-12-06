<?php

declare(strict_types=1);

namespace App\Http\Responses;

use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\ResourceCollection;
use JsonSerializable;

/**
 * Builds the JSON envelope every API response shares:
 * `{ success, message, data }`, plus `errors` on validation-style failures.
 *
 * @phpstan-type ResponseData array<int|string, mixed>|Arrayable<int|string, mixed>|JsonSerializable|null
 */
final class ApiResponse
{
    /**
     * A success envelope around `$data`.
     *
     * @param  ResponseData  $data
     */
    public static function success(
        string $message,
        null|array|Arrayable|JsonSerializable $data,
        int $status,
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data'    => self::normalizeData($data),
        ], $status);
    }

    /**
     * A success envelope around a paginated resource collection, with its
     * `data`, `links` and `meta` at the top level.
     */
    public static function paginated(ResourceCollection $collection, string $message): JsonResponse
    {
        return $collection
            ->additional(['success' => true, 'message' => $message])
            ->response();
    }

    /**
     * An error envelope.
     *
     * @param  ResponseData  $data
     * @param  array<string, string>  $headers
     */
    public static function failure(
        string $message,
        int $status,
        null|array|Arrayable|JsonSerializable $data = null,
        array $headers = [],
    ): JsonResponse {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data'    => self::normalizeData($data),
        ], $status, $headers);
    }

    /**
     * An error envelope that also carries the failed fields in `errors`.
     *
     * @param  array<string, mixed>|null  $errors
     * @param  ResponseData  $data
     */
    public static function failureWithErrors(
        string $message,
        int $status,
        ?array $errors,
        null|array|Arrayable|JsonSerializable $data = null,
    ): JsonResponse {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data'    => self::normalizeData($data),
            'errors'  => $errors,
        ], $status);
    }

    /**
     * Normalize Arrayable response data before JSON serialization.
     *
     * @param  ResponseData  $data
     * @return array<int|string, mixed>|JsonSerializable|null
     */
    private static function normalizeData(null|array|Arrayable|JsonSerializable $data): null|array|JsonSerializable
    {
        return $data instanceof Arrayable ? $data->toArray() : $data;
    }
}
