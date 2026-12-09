import type { InertiaLinkProps } from '@inertiajs/vue3';

export interface SiteFooterLink {
  title: string;
  href: NonNullable<InertiaLinkProps['href']>;
}

export interface SiteFooterColumn {
  title: string;
  links: Array<SiteFooterLink>;
}
