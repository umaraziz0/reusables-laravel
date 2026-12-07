---
paths:
  - 'resources/js/components/ui/**'
---

# UI components

## Build new components on @ui-sdk/vue

Build each new component from `@ui-sdk/vue/<component>`: take its parts from that component's page in `node_modules/@ui-sdk/vue/docs/components/`, then follow the existing wrappers in `resources/js/components/ui/<component>/`:

- Wrap a part only to style it. Take `class?: HTMLAttributes['class']`, merge it with `cn(...)`, and let every other prop, `v-model` and attribute fall through to the ui-sdk part.
- Forward slots with `<template v-for="(_, name) in $slots" #[name]="slotProps"><slot :name="name" v-bind="slotProps ?? {}" /></template>` when the part has a `render` or scoped default slot; use a plain `<slot />` otherwise.
- Re-export unstyled parts from the folder's `index.ts` (`export { Dialog, DialogTrigger } from '@ui-sdk/vue/dialog';`) instead of wrapping them.
- Style from `data-slot` and state attributes (`data-open`, `data-checked`), using the `data-*` variants in `resources/css/app.css`.

ui-sdk replaced reka-ui and the shadcn-vue registry, so port anything copied from shadcn-vue or a Laravel starter kit onto ui-sdk before it lands.
