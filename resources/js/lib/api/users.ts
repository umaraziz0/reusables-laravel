import type { PaginationMeta } from '@/types/api/Pagination';

import { Effect } from 'effect';

import { users as usersRoute } from '@/routes/components/data-fetching';
import { PaginatedApiSuccessResponse } from '@/types/api/ApiResponse';
import { UserResource } from '@/types/api/UserResource';

import { getJson } from './client';

/** The server response the data fetching preview asks for. Mirrors `App\Enums\DataFetchingScenario`. */
export type UsersScenario = 'success' | 'empty' | 'invalid' | 'error';

export interface UsersRequest {
  scenario: UsersScenario;
  page: number;
}

export interface UsersPage {
  users: ReadonlyArray<UserResource>;
  meta: PaginationMeta;
}

const UsersResponse = PaginatedApiSuccessResponse(UserResource);

/** Fetches one page of users from `UserController::index`. */
export const fetchUsers = Effect.fn('Users.fetch')(function* (
  request: UsersRequest,
) {
  const body = yield* getJson(
    usersRoute.url({
      query: { scenario: request.scenario, page: request.page },
    }),
    UsersResponse,
  );

  return { users: body.data, meta: body.meta } satisfies UsersPage;
});
