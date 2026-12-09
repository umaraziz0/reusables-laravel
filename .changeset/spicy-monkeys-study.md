---
reusables-laravel: minor
---

The Data Fetching preview is now a small dashboard built on Inertia alone: widgets load in parallel after the page renders, a failing widget shows a retry without breaking the page, and the lowest widget loads only when scrolled into view. Effect and TanStack Query are no longer dependencies, so new projects don't need the Effect lint wrapper (`effect-tsgo`) or the Effect Oxlint plugin. The JSON endpoint behind the old preview, `/components/data-fetching/users`, is removed. The Data Mutation preview now uses its own `DataMutationPreviewController` and `DataMutationRequest`, so `UserController` and `StoreUserRequest` are free for your own code. The API response types in `resources/js/types/api/ApiResponse.ts` are now plain TypeScript, ready to copy into frontends that consume the API.
