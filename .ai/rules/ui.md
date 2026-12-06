---
paths:
  - 'resources/js/components/ui/**'
---

# UI components

## Build new components on @ui-sdk/vue

Build each new component from `@ui-sdk/vue/<component>`: take its parts from that component's page in `node_modules/@ui-sdk/vue/docs/components/`, then wrap them in `resources/js/components/ui/<component>/` the way the existing wrappers do (`data-slot`, styles from state attributes, `render` slots, `singleRoot` for forwarded slots).

ui-sdk replaced reka-ui and the shadcn-vue registry, so port anything copied from shadcn-vue or a Laravel starter kit onto ui-sdk before it lands.
