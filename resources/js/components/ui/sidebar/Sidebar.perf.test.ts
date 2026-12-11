import { settle } from '@ui-sdk/core/testing';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { manyOptions, trackRenders } from '@/vitest.perf';

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '.';

const ITEMS = manyOptions(100);

enableAutoUnmount(afterEach);

describe('Sidebar performance', () => {
  it('does not re-render menu items when it collapses and expands', async () => {
    const itemRenders = trackRenders();
    const buttonRenders = trackRenders();

    const wrapper = mount(
      {
        components: {
          Sidebar,
          SidebarContent,
          SidebarMenu,
          SidebarMenuButton,
          SidebarMenuItem,
          SidebarProvider,
          SidebarTrigger,
        },
        setup: () => ({
          items: ITEMS,
          itemHooks: itemRenders.hooks,
          buttonHooks: buttonRenders.hooks,
        }),
        template: `
          <SidebarProvider :default-open="true">
            <Sidebar>
              <SidebarContent>
                <SidebarMenu>
                  <SidebarMenuItem v-for="item in items" :key="item.value" v-bind="itemHooks">
                    <SidebarMenuButton v-bind="buttonHooks">{{ item.label }}</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarContent>
            </Sidebar>
            <SidebarTrigger />
          </SidebarProvider>
        `,
      },
      { attachTo: document.body },
    );

    await settle();

    itemRenders.reset();

    buttonRenders.reset();

    const trigger = wrapper.get('[data-sidebar="trigger"]');

    await trigger.trigger('click');

    await settle();

    await trigger.trigger('click');

    await settle();

    expect(wrapper.get('[data-slot="sidebar"]').attributes('data-state')).toBe(
      'expanded',
    );

    expect(itemRenders.count).toBe(0);
    expect(buttonRenders.count).toBe(0);
  });
});
