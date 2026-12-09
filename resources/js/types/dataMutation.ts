import { Schema } from 'effect';

import { UserResource } from './api/UserResource';

/** Mirrors `App\Enums\DataMutationScenario`. */
export type DataMutationScenario = 'success' | 'error' | 'unexpected';

/**
 * The flash data `UserController@store` sends back to the data mutation
 * preview: the simulated user on success, or the failure message for the
 * error scenario.
 */
export const DataMutationFlash = Schema.Struct({
  createdUser: Schema.optional(UserResource),
  createUserError: Schema.optional(Schema.String),
});

export type DataMutationFlash = typeof DataMutationFlash.Type;

export const isDataMutationFlash = Schema.is(DataMutationFlash);
