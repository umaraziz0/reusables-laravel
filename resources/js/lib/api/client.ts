/* oxlint-disable effecttsgo/unstable-api-usage -- Effect HTTP modules carry an unstable annotation; the API client uses them deliberately. */
import type { HttpClientError } from 'effect/http';

import {
  Cause,
  Duration,
  Effect,
  ManagedRuntime,
  Option,
  Schema,
} from 'effect';
import { FetchHttpClient, HttpClient, HttpClientResponse } from 'effect/http';

import {
  ApiErrorResponse,
  ValidationErrorResponse,
} from '@/types/api/ApiResponse';

// --- Constants --- //

/** How long a request may wait for the response headers before it fails. */
export const requestTimeout = Duration.seconds(30);

// --- Errors --- //

/**
 * Why a request failed:
 * - `network`: no response arrived (offline, DNS, CORS).
 * - `timeout`: no response arrived within `requestTimeout`.
 * - `status`: the server answered with a non-2xx status.
 * - `request`: the request could not be built (invalid URL or body).
 */
export const ApiFailureReason = Schema.Literals([
  'network',
  'timeout',
  'status',
  'request',
]);

export type ApiFailureReason = typeof ApiFailureReason.Type;

/** The request failed in transit or the server answered with a non-2xx status. */
export class ApiRequestFailed extends Schema.TaggedError<
  ApiRequestFailed,
  { readonly brand: unique symbol }
>()('ApiRequestFailed', {
  reason: ApiFailureReason,
  status: Schema.optional(Schema.Finite),
  message: Schema.String,
  /** The failed fields of a `422` validation response. */
  errors: Schema.optional(
    Schema.Record(Schema.String, Schema.Array(Schema.String)),
  ),
}) {}

/** The server answered, but the body is not JSON or does not match the expected schema. */
export class ApiResponseInvalid extends Schema.TaggedError<
  ApiResponseInvalid,
  { readonly brand: unique symbol }
>()('ApiResponseInvalid', {
  message: Schema.String,
}) {}

export type ApiError = ApiRequestFailed | ApiResponseInvalid;

export const isApiRequestFailed = Schema.is(ApiRequestFailed);

export const isApiResponseInvalid = Schema.is(ApiResponseInvalid);

// --- Effects --- //

/** An error envelope, with the failed fields when the server sent them. */
const ErrorEnvelope = Schema.Struct({
  ...ApiErrorResponse.fields,
  errors: Schema.optional(ValidationErrorResponse.fields.errors),
});

/**
 * Maps a non-2xx response to `ApiRequestFailed`, preferring the `message` and
 * `errors` of the API error envelope when the server sent one.
 */
const fromErrorResponse = Effect.fnUntraced(function* (
  response: HttpClientResponse.HttpClientResponse,
  fallbackMessage: string,
) {
  const envelope = yield* response.pipe(
    HttpClientResponse.schemaBodyJson(ErrorEnvelope),
    Effect.option,
  );

  return yield* ApiRequestFailed.make({
    reason: 'status',
    status: response.status,
    message: Option.match(envelope, {
      onNone: () => fallbackMessage,
      onSome: (body) => body.message,
    }),
    errors: Option.getOrUndefined(envelope)?.errors ?? undefined,
  });
});

/** Maps every HTTP client failure to `ApiRequestFailed` or `ApiResponseInvalid`. */
const toApiError = (
  error: HttpClientError.HttpClientError,
): Effect.Effect<never, ApiError> => {
  const { reason } = error;

  switch (reason._tag) {
    case 'StatusCodeError':
      return fromErrorResponse(reason.response, error.message);
    case 'DecodeError':
    case 'EmptyBodyError':
      return Effect.fail(ApiResponseInvalid.make({ message: error.message }));
    case 'TransportError':
      return Effect.fail(
        ApiRequestFailed.make({
          reason: Cause.isTimeoutError(reason.cause) ? 'timeout' : 'network',
          message: error.message,
        }),
      );
    case 'InvalidUrlError':
    case 'EncodeError':
      return Effect.fail(
        ApiRequestFailed.make({ reason: 'request', message: error.message }),
      );
  }
};

/**
 * Sends a JSON `GET` request and decodes the body with `schema`, failing with
 * `ApiRequestFailed` when no successful response arrives, and with
 * `ApiResponseInvalid` when the body is not JSON or does not match.
 */
export const getJson = Effect.fn('Api.getJson')(function* <
  Body extends Schema.ConstraintDecoder<unknown>,
>(url: string, schema: Body) {
  const client = (yield* HttpClient.HttpClient).pipe(
    HttpClient.timeout(requestTimeout),
    HttpClient.filterStatusOk,
  );

  const response = yield* client
    .get(url, { acceptJson: true })
    .pipe(Effect.catchTag('HttpClientError', toApiError));

  const body: Body['Type'] = yield* HttpClientResponse.schemaBodyJson(schema)(
    response,
  ).pipe(
    Effect.catchTags({
      HttpClientError: toApiError,
      SchemaError: (error) =>
        Effect.fail(ApiResponseInvalid.make({ message: error.message })),
    }),
  );

  return body;
});

/**
 * Provides the browser fetch client to every query. Built once and reused,
 * instead of providing the layer on each run.
 */
const apiRuntime = ManagedRuntime.make(FetchHttpClient.layer);

/**
 * Runs an API effect on the shared fetch runtime for a TanStack Query
 * `queryFn`. Aborting `signal` interrupts the request, and failures reject
 * with the typed error so the query exposes it as `error`.
 */
// oxlint-disable-next-line effecttsgo/missing-pipeable-signature -- Promise adapter for TanStack Query, not an Effect API.
export function runQuery<A, E>(
  effect: Effect.Effect<A, E, HttpClient.HttpClient>,
  options: { signal?: AbortSignal } = {},
): Promise<A> {
  return apiRuntime.runPromise(effect, { signal: options.signal });
}
