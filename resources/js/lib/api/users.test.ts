import type { UsersRequest } from './users';

/* oxlint-disable effecttsgo/unstable-api-usage -- the stub client uses Effect HTTP modules, which carry an unstable annotation. */
import { Effect } from 'effect';
import { HttpClient, HttpClientResponse } from 'effect/http';
import { describe, expect, it } from 'vite-plus/test';

import { fetchUsers } from './users';

const user = {
  uuid: '0193b6a2-7c1e-7d3a-9f2b-4c5d6e7f8a9b',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  country_code: '+62',
  phone_number: '81234567890',
  created_at: '2026-01-01 00:00:00',
};

const meta = {
  current_page: 2,
  from: 11,
  last_page: 3,
  links: [{ url: null, label: '&laquo; Previous', active: false }],
  path: 'http://localhost/components/data-fetching/users',
  per_page: 10,
  to: 11,
  total: 21,
};

/**
 * Runs `fetchUsers` against an HTTP client that answers every request with
 * the given response, and records the URLs it was asked for.
 */
const runAgainst = async (
  response: () => Response,
  request: UsersRequest = {
    scenario: 'success',
    page: 1,
  },
) => {
  const requestedUrls: Array<string> = [];

  const client = HttpClient.make((clientRequest, url) => {
    requestedUrls.push(url.pathname + url.search);

    return Effect.succeed(
      HttpClientResponse.fromWeb(clientRequest, response()),
    );
  });

  const result = await Effect.runPromise(
    fetchUsers(request).pipe(
      Effect.result,
      Effect.provideService(HttpClient.HttpClient, client),
    ),
  );

  return { result, requestedUrls };
};

describe('fetchUsers', () => {
  it('requests the chosen scenario and page and returns the decoded users page', async () => {
    const { result, requestedUrls } = await runAgainst(
      () =>
        Response.json({
          success: true,
          message: 'Users retrieved successfully',
          data: [user],
          links: { first: null, last: null, prev: null, next: null },
          meta,
        }),
      { scenario: 'success', page: 2 },
    );

    expect(requestedUrls).toEqual([
      '/components/data-fetching/users?scenario=success&page=2',
    ]);

    expect(result).toMatchObject({
      _tag: 'Success',
      success: { users: [user], meta },
    });
  });

  it('fails with ApiResponseInvalid when data is a single user instead of a list', async () => {
    const { result } = await runAgainst(() =>
      Response.json({
        success: true,
        message: 'Users retrieved successfully',
        data: user,
      }),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: { _tag: 'ApiResponseInvalid' },
    });
  });

  it('fails with ApiRequestFailed carrying the status and server message for an error envelope', async () => {
    const { result } = await runAgainst(() =>
      Response.json(
        {
          success: false,
          message: 'Users could not be retrieved',
          data: null,
        },
        { status: 500 },
      ),
    );

    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: {
        _tag: 'ApiRequestFailed',
        status: 500,
        message: 'Users could not be retrieved',
      },
    });
  });
});
