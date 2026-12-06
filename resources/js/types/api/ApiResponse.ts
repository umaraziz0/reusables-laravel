import { Schema } from 'effect';

import { Pagination } from './Pagination';

/** The fields every `ApiResponseHelpers` envelope starts with. */
const envelope = <Success extends boolean>(success: Success) => ({
  success: Schema.Literal(success),
  message: Schema.String,
});

/** The success envelope around `data`. */
export const ApiSuccessResponse = <Data extends Schema.Constraint>(
  data: Data,
) => Schema.Struct({ ...envelope(true), data });

/** The paginated success envelope around a page of `item`. */
export const PaginatedApiSuccessResponse = <Item extends Schema.Constraint>(
  item: Item,
) => Schema.Struct({ ...envelope(true), ...Pagination(item).fields });

/** The envelope of every error response, including `429`. */
export const ApiErrorResponse = Schema.Struct(envelope(false));

export type ApiErrorResponse = typeof ApiErrorResponse.Type;

/** A `422` error response with the failed fields. */
export const ValidationErrorResponse = Schema.Struct({
  ...envelope(false),
  errors: Schema.NullOr(
    Schema.Record(Schema.String, Schema.Array(Schema.String)),
  ),
});

export type ValidationErrorResponse = typeof ValidationErrorResponse.Type;
