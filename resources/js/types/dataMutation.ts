import type { UserResource } from './api/UserResource';

/** Mirrors `App\Enums\DataMutationScenario`. */
export type DataMutationScenario = 'success' | 'error' | 'unexpected';

/**
 * The flash `DataMutationPreviewController@store` sends back to the data
 * mutation preview: the simulated user on success, or the failure message
 * for the error scenario.
 */
export type DataMutationFlash = {
  readonly createdUser?: UserResource;
  readonly createUserError?: string;
};
