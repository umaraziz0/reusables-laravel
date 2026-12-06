<script lang="ts" setup>
import type { HTMLAttributes } from 'vue';

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from '@lucide/vue';
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/vue/toast';

import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{
    side?: 'top' | 'bottom';
    align?: 'start' | 'center' | 'end';
    expanded?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    side: 'bottom',
    align: 'end',
  },
);
</script>

<template>
  <ToastRegion
    :side="side"
    :align="align"
    :expanded="expanded"
    :class="
      cn(
        'toaster group m-6 h-(--toast-front-height) w-[356px] data-expanded:h-[calc(var(--toast-stack-height)_+_(var(--toast-count)_-_1)_*_14px)] max-sm:mx-4 max-sm:w-[calc(100vw_-_2rem)]',
        props.class,
      )
    "
  >
    <template #default="{ toast: item }">
      <Toast
        :class="
          cn(
            'absolute inset-x-0 flex items-center gap-1.5 overflow-hidden rounded-lg border bg-popover p-4 text-[13px] text-popover-foreground shadow-[0_4px_12px_rgba(0,0,0,0.1)] select-none',
            'group-data-[side=bottom]:bottom-0 group-data-[side=top]:top-0',
            'z-[calc(100_-_var(--toast-index))] h-(--toast-height) not-data-front:not-data-expanded:h-(--toast-front-height)',
            '[--dir:-1] [--y:calc(var(--toast-index)_*_14px_*_var(--dir))] group-data-[side=top]:[--dir:1] data-expanded:[--y:calc((var(--toast-offset)_+_var(--toast-index)_*_14px)_*_var(--dir))]',
            '[translate:var(--toast-swipe-x,0px)_calc(var(--y)_+_var(--toast-swipe-y,0px))] [scale:calc(1_-_var(--toast-index)_*_0.05)] data-expanded:[scale:1]',
            'transition-[translate,scale,opacity,height] duration-400 data-starting-style:transition-none data-swiping:transition-none motion-reduce:transition-opacity',
            'data-ending-style:opacity-0 data-starting-style:not-data-front:opacity-0 data-starting-style:data-front:[--y:calc(100%_*_var(--dir)_*_-1)]',
          )
        "
      >
        <CircleCheckIcon
          v-if="item.type === 'success'"
          class="size-4 shrink-0"
        />
        <InfoIcon v-else-if="item.type === 'info'" class="size-4 shrink-0" />
        <TriangleAlertIcon
          v-else-if="item.type === 'warning'"
          class="size-4 shrink-0"
        />
        <OctagonXIcon
          v-else-if="item.type === 'error'"
          class="size-4 shrink-0"
        />
        <Loader2Icon
          v-else-if="item.type === 'loading'"
          class="size-4 shrink-0 animate-spin"
        />
        <div class="flex flex-1 flex-col gap-0.5">
          <ToastTitle class="leading-normal font-medium" />
          <ToastDescription class="leading-[1.4]" />
        </div>
        <ToastAction
          v-if="item.action"
          class="ml-auto h-6 shrink-0 rounded-sm bg-primary px-2 text-xs font-medium text-primary-foreground"
        />
        <ToastClose
          v-if="item.cancel"
          :action="item.cancel.onCancel"
          class="ml-auto h-6 shrink-0 rounded-sm bg-muted px-2 text-xs font-medium text-muted-foreground"
        >
          {{ item.cancel.label }}
        </ToastClose>
      </Toast>
    </template>
  </ToastRegion>
</template>
