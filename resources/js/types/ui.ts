export type Appearance = 'light' | 'dark' | 'system';

export type ResolvedAppearance = 'light' | 'dark';

export type AppVariant = 'header' | 'sidebar';

/** The user the data mutation preview simulated creating. */
export type CreatedUserFlash = {
  name: string;
  email: string;
};

export type FlashToast = {
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
};
