import type { InertiaLinkProps } from '@inertiajs/vue3';

export const toUrl = (href: NonNullable<InertiaLinkProps['href']>) =>
  typeof href === 'string' ? href : href?.url;

/**
 * The app's name from `VITE_APP_NAME`, or `Laravel` when it isn't set. It
 * reads the build env, not shared props, so pages rendered without the
 * Inertia middleware's shared data, such as the error page, still have it.
 */
export const appName = (): string => import.meta.env.VITE_APP_NAME || 'Laravel';
