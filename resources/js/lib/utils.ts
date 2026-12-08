import type { InertiaLinkProps } from '@inertiajs/vue3';

export const toUrl = (href: NonNullable<InertiaLinkProps['href']>) =>
  typeof href === 'string' ? href : href?.url;
