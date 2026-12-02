import type { Pagination } from './Pagination';

import { Schema } from 'effect';

import { Pagination as PaginationSchema } from './Pagination';

// --- Schemas --- //

/** The success envelope around `data`. */
export const ApiSuccessResponse = <Data extends Schema.Constraint>(
  data: Data,
) =>
  Schema.Struct({
    success: Schema.Literal(true),
    message: Schema.String,
    data,
  });

/** The paginated success envelope around a page of `item`. */
export const PaginatedApiSuccessResponse = <Item extends Schema.Constraint>(
  item: Item,
) =>
  Schema.Struct({
    success: Schema.Literal(true),
    message: Schema.String,
    ...PaginationSchema(item).fields,
  });

/** The envelope of every `ApiResponseHelpers` error response. */
export const ApiErrorResponse = Schema.Struct({
  success: Schema.Literal(false),
  message: Schema.String,
});

/** A `422` error response with the failed fields. */
export const ValidationErrorResponse = Schema.Struct({
  ...ApiErrorResponse.fields,
  errors: Schema.Record(Schema.String, Schema.Array(Schema.String)),
});

/** A `429` error response. */
export const TooManyRequestsResponse = ApiErrorResponse;

// --- Types --- //

export type ApiSuccessResponse<T> = {
  readonly success: true;
  readonly message: string;
  readonly data: T;
};

export type PaginatedApiSuccessResponse<T> = Omit<
  ApiSuccessResponse<ReadonlyArray<T>>,
  'data'
> &
  Pagination<T>;

export type ApiErrorResponse = typeof ApiErrorResponse.Type;

export type ValidationErrorResponse = typeof ValidationErrorResponse.Type;

export type TooManyRequestsResponse = typeof TooManyRequestsResponse.Type;

// --- Constants --- //

export const HTTP_SUCCESS = 200;

export const HTTP_CREATED = 201;

export const HTTP_BAD_REQUEST = 400;

export const HTTP_UNAUTHORIZED = 401;

export const HTTP_FORBIDDEN = 403;

export const HTTP_NOT_FOUND = 404;

export const HTTP_UNPROCESSABLE_ENTITY = 422;

export const HTTP_TOO_MANY_REQUESTS = 429;

export const HTTP_SERVER_ERROR = 500;
