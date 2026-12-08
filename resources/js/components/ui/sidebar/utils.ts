import type { ComputedRef, InjectionKey, Ref } from 'vue';

import { inject, provide } from 'vue';

export const SIDEBAR_COOKIE_NAME = 'sidebar_state';
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
export const SIDEBAR_WIDTH = '16rem';
export const SIDEBAR_WIDTH_MOBILE = '18rem';
export const SIDEBAR_WIDTH_ICON = '3rem';
export const SIDEBAR_KEYBOARD_SHORTCUT = 'mod+b';

interface SidebarContext {
  state: ComputedRef<'expanded' | 'collapsed'>;
  open: Ref<boolean>;
  setOpen: (value: boolean) => void;
  isMobile: Ref<boolean>;
  openMobile: Ref<boolean>;
  setOpenMobile: (value: boolean) => void;
  toggleSidebar: () => void;
}

const SidebarContextKey: InjectionKey<SidebarContext> = Symbol('Sidebar');

export const provideSidebarContext = (context: SidebarContext) => {
  provide(SidebarContextKey, context);

  return context;
};

export const useSidebar = (): SidebarContext => {
  const context = inject(SidebarContextKey, null);

  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }

  return context;
};
