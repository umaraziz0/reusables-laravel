export type Appearance = 'light' | 'dark' | 'system';

export type ResolvedAppearance = 'light' | 'dark';

export type AppVariant = 'header' | 'sidebar';

export type FlashToast = {
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
};

/**
 * The attributes a component's `render` slot passes to the caller's element.
 * They are open-ended, as in ui-sdk's own `render` slot scope.
 */
// oxlint-disable-next-line quality/no-unsafe-dictionary-type -- element attributes have no fixed shape.
export type RenderSlotProps = Record<string, unknown>;
