export interface SiteFooterLink {
  title: string;
  href: string;
}

export interface SiteFooterColumn {
  title: string;
  links: Array<SiteFooterLink>;
}
