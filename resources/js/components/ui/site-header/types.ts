import type { InertiaLinkProps } from '@inertiajs/vue3';

export interface SiteHeaderLink {
  title: string;
  href: NonNullable<InertiaLinkProps['href']>;
  active?: boolean;
  /**
   * Shown under the title when the link sits in a group's panel.
   */
  description?: string;
}

/**
 * A trigger that opens a panel of links on desktop, and a titled list in the
 * mobile menu.
 */
export interface SiteHeaderGroup {
  title: string;
  links: Array<SiteHeaderLink>;
}

export type SiteHeaderItem = SiteHeaderLink | SiteHeaderGroup;
