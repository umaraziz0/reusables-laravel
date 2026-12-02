/* oxlint-disable effecttsgo/unstable-api-usage -- the stub clients use Effect HTTP modules, which carry an unstable annotation. */
import { Effect, Fiber, Schema } from 'effect';
import { HttpClient, HttpClientError, HttpClientResponse } from 'effect/http';
import { TestClock } from 'effect/testing';
import { describe, expect, it } from 'vite-plus/test';

import { getJson, requestTimeout } from './client';

const Greeting = Schema.Struct({ greeting: Schema.String });

/** Runs `getJson` against `client` and returns its result. */
function runAgainst(client: HttpClient.HttpClient) {
  return Effect.runPromise(
    getJson('/greeting', Greeting).pipe(
      Effect.result,
      Effect.provideService(HttpClient.HttpClient, client),
    ),
  );
}

/** A client that answers every request with `response`. */
function respondingWith(response: () => Response): HttpClient.HttpClient {
  return HttpClient.make((request) =>
    Effect.succeed(HttpClientResponse.fromWeb(request, response())),
  );
}

describe('getJson', () => {
  it('fails with ApiResponseInvalid when a 2xx body is not JSON', async () => {
    const result = await runAgainst(
      respondingWith(() => new Response('<html>Login</html>')),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: { _tag: 'ApiResponseInvalid' },
    });
  });

  it('carries the failed fields of a 422 validation envelope', async () => {
    const result = await runAgainst(
      respondingWith(() =>
        Response.json(
          {
            success: false,
            message: 'The page field must be at least 1.',
            errors: { page: ['The page field must be at least 1.'] },
          },
          { status: 422 },
        ),
      ),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: {
        _tag: 'ApiRequestFailed',
        reason: 'status',
        status: 422,
        message: 'The page field must be at least 1.',
        errors: { page: ['The page field must be at least 1.'] },
      },
    });
  });

  it('falls back to the client message when a non-2xx body is not an envelope', async () => {
    const result = await runAgainst(
      respondingWith(
        () => new Response('Service Unavailable', { status: 503 }),
      ),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: { _tag: 'ApiRequestFailed', reason: 'status', status: 503 },
    });
  });

  it('fails with a network reason when no response arrives', async () => {
    const result = await runAgainst(
      HttpClient.make((request) =>
        Effect.fail(
          new HttpClientError.HttpClientError({
            reason: new HttpClientError.TransportError({
              request,
              description: 'Failed to fetch',
            }),
          }),
        ),
      ),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: { _tag: 'ApiRequestFailed', reason: 'network' },
    });

    expect(result).not.toHaveProperty('failure.status');
  });

  it('fails with a timeout reason when the response takes longer than requestTimeout', async () => {
    const result = await Effect.runPromise(
      Effect.gen(function* () {
        const fiber = yield* getJson('/greeting', Greeting).pipe(
          Effect.result,
          Effect.provideService(
            HttpClient.HttpClient,
            HttpClient.make(() => Effect.never),
          ),
          Effect.forkChild,
        );

        yield* TestClock.adjust(requestTimeout);

        return yield* Fiber.join(fiber);
      }).pipe(Effect.provide(TestClock.layer())),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: { _tag: 'ApiRequestFailed', reason: 'timeout' },
    });
  });
});
