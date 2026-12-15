/** Tailwind's default breakpoints, in rem so they switch together with its classes. */
export const BREAKPOINT_REMS = {
  sm: 40,
  md: 48,
  lg: 64,
  xl: 80,
  '2xl': 96,
} as const;

/** A different image file for screens at or above a Tailwind breakpoint. */
export type ImageSource = {
  from: keyof typeof BREAKPOINT_REMS;
  src: string;
  width: number;
  height: number;
  /** Several sizes of this file, used in place of `src`. */
  srcset?: string;
  sizes?: string;
};
