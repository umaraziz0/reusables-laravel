import type { VariantProps } from 'class-variance-authority';

import { cva } from 'class-variance-authority';

export const fieldVariants = cva(
  'group/field flex w-full gap-3 data-invalid:text-destructive',
  {
    variants: {
      orientation: {
        vertical: ['flex-col [&>*:not([popover])]:w-full [&>.sr-only]:w-auto'],
        horizontal: [
          'flex-row items-start',
          '[&>[data-slot=field-label]]:flex-auto',
          '[&>[role=checkbox]]:mt-px',
        ],
        responsive: [
          'flex-col @md/field-group:flex-row @md/field-group:items-center [&>*:not([popover])]:w-full @md/field-group:[&>*:not([popover])]:w-auto [&>.sr-only]:w-auto',
          '@md/field-group:[&>[data-slot=field-label]]:flex-auto',
        ],
      },
    },
    defaultVariants: {
      orientation: 'vertical',
    },
  },
);

export type FieldVariants = VariantProps<typeof fieldVariants>;

export { default as Field } from './Field.vue';

export { default as FieldDescription } from './FieldDescription.vue';

export { default as FieldError } from './FieldError.vue';

export { default as FieldGroup } from './FieldGroup.vue';

export { default as FieldLabel } from './FieldLabel.vue';

export { default as FieldLegend } from './FieldLegend.vue';

export { default as FieldSet } from './FieldSet.vue';
