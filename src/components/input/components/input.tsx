import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import type { ComponentProps } from "react";

import {
  FIELD_STATE_CLASS_NAME,
  FIELD_SURFACE_CLASS_NAME,
  fieldSizeVariants,
} from "../constants/field";
import { INPUT_CLASS_NAME } from "../constants/input";
import type { FieldSize } from "../types/field";

type InputProps = Omit<ComponentProps<"input">, "size"> & {
  /** Matches the Button size of the same name. */
  size?: FieldSize;
};

/**
 * A text field on a recessed surface. Its heights match Button, so an Input
 * and a Button of the same size line up in a row.
 */
function Input({ className, size = "default", type, ...props }: InputProps) {
  return (
    <InputPrimitive
      className={cn(
        FIELD_SURFACE_CLASS_NAME,
        FIELD_STATE_CLASS_NAME,
        fieldSizeVariants({ size }),
        INPUT_CLASS_NAME,
        className
      )}
      data-size={size}
      data-slot="input"
      type={type}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
