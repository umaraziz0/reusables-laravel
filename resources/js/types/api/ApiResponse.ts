import type { Pagination } from './Pagination';

/**
 * Mirrors the envelopes `App\Http\Responses\ApiResponse` builds for the
 * `/api` routes. Hand these to frontends that consume the API.
 */

/** A `2xx` response around `data`, from `respondSuccess` or `respondCreated`. */
export type ApiSuccessResponse<Data> = {
  readonly success: true;
  readonly message: string;
  readonly data: Data;
};

/**
 * A `200` response around a page of `Item`, from
 * `respondSuccessWithPagination`. The collection's `data`, `links` and `meta`
 * sit at the top level, next to the envelope fields.
 */
export type PaginatedApiSuccessResponse<Item> = Pagination<Item> & {
  readonly success: true;
  readonly message: string;
};

/**
 * A `4xx` or `5xx` response, including `429` from the API rate limiter.
 * `data` is `null` unless the controller passed some.
 */
export type ApiErrorResponse<Data = null> = {
  readonly success: false;
  readonly message: string;
  readonly data: Data;
};

/**
 * A `422` (or `400`) response that also lists the failed fields. Every
 * failed validation on an `/api` route answers with this.
 */
export type ValidationErrorResponse<Data = null> = ApiErrorResponse<Data> & {
  readonly errors: Readonly<Record<string, ReadonlyArray<string>>> | null;
};

/** Any response an `/api` endpoint that returns `Data` can answer with. */
export type ApiResponse<Data> =
  | ApiSuccessResponse<Data>
  | ApiErrorResponse
  | ValidationErrorResponse;
