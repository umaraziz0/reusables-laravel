/* oxlint-disable effecttsgo/unstable-api-usage -- Effect HTTP modules carry an unstable annotation; the API client uses them deliberately. */
import type { HttpClientError } from 'effect/http';

import { Duration, Effect, ManagedRuntime, Option, Schema } from 'effect';
import { FetchHttpClient, HttpClient, HttpClientResponse } from 'effect/http';

import { ApiErrorResponse } from '@/types/api/ApiResponse';

// --- Errors --- //

/** The request failed in transit or the server answered with a non-2xx status. */
export class ApiRequestFailed extends Schema.TaggedError<
  ApiRequestFailed,
  { readonly brand: unique symbol }
>()('ApiRequestFailed', {
  status: Schema.optional(Schema.Finite),
  message: Schema.String,
}) {}

/** The server answered, but the body does not match the expected schema. */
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

/**
 * Maps an HTTP client failure to `ApiRequestFailed`, preferring the `message`
 * of the API error envelope when the server sent one.
 */
const toRequestFailed = Effect.fnUntraced(function* (
  error: HttpClientError.HttpClientError,
) {
  const envelope =
    error.response === undefined
      ? Option.none()
      : yield* error.response.pipe(
          HttpClientResponse.schemaBodyJson(ApiErrorResponse),
          Effect.option,
        );

  return yield* ApiRequestFailed.make({
    status: error.response?.status,
    message: Option.match(envelope, {
      onNone: () => error.message,
      onSome: (body) => body.message,
    }),
  });
});

/**
 * Sends a JSON `GET` request and decodes the body with `schema`, failing with
 * `ApiRequestFailed` for transport errors and non-2xx statuses, and with
 * `ApiResponseInvalid` when the body does not match.
 */
export const getJson = Effect.fn('Api.getJson')(function* <
  Body extends Schema.ConstraintDecoder<unknown>,
>(url: string, schema: Body) {
  const baseClient = yield* HttpClient.HttpClient;
  const client = HttpClient.filterStatusOk(baseClient);

  const response = yield* client
    .get(url, { acceptJson: true })
    .pipe(Effect.catchTag('HttpClientError', toRequestFailed));

  const body: Body['Type'] = yield* HttpClientResponse.schemaBodyJson(schema)(
    response,
  ).pipe(
    Effect.catchTags({
      HttpClientError: toRequestFailed,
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

/** Holds a response long enough to see a loading state. */
const simulatedLatency = Duration.millis(600);

/**
 * Runs an API effect on the shared fetch runtime for a TanStack Query
 * `queryFn`. Aborting `signal` interrupts the request, and failures reject
 * with the typed error so the query exposes it as `error`. Set
 * `simulateLatency` to hold the response long enough to see a loading state.
 */
// oxlint-disable-next-line effecttsgo/missing-pipeable-signature -- Promise adapter for TanStack Query, not an Effect API.
export function runQuery<A, E>(
  effect: Effect.Effect<A, E, HttpClient.HttpClient>,
  options: { signal?: AbortSignal; simulateLatency?: boolean } = {},
): Promise<A> {
  const latency = options.simulateLatency ? simulatedLatency : Duration.zero;

  return apiRuntime.runPromise(effect.pipe(Effect.delay(latency)), {
    signal: options.signal,
  });
}
