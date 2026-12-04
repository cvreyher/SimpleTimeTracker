import type { VariantProps } from "class-variance-authority";

import type { fieldSizeVariants } from "../constants/field";

export type FieldSize = NonNullable<
  VariantProps<typeof fieldSizeVariants>["size"]
>;
