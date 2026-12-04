"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";
import { type ReactNode, useId } from "react";

import {
  RADIO_GROUP_CARD_CLASS_NAME,
  RADIO_GROUP_INDICATOR_CLASS_NAME,
  RADIO_GROUP_ITEM_CLASS_NAME,
} from "../constants/radio-group";

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      className={cn("grid gap-3", className)}
      data-slot="radio-group"
      {...props}
    />
  );
}

/**
 * A Base UI radio with the Depth surface of the primary button when
 * selected and the outline button surface when not. The dot scales in.
 */
function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      className={cn(RADIO_GROUP_ITEM_CLASS_NAME, className)}
      data-slot="radio-group-item"
      {...props}
    >
      <RadioPrimitive.Indicator
        className={RADIO_GROUP_INDICATOR_CLASS_NAME}
        data-slot="radio-group-indicator"
      >
        <span className="bg-primary-foreground size-1.5 rounded-full" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

/**
 * A selectable card: a label that wraps a `RadioGroupItem`, a title and an
 * optional description, so clicking anywhere on the card selects it. The
 * title names the radio and the description is linked with
 * `aria-describedby`. Other props go to the item.
 */
function RadioGroupCard({
  className,
  children,
  description,
  ...props
}: RadioPrimitive.Root.Props & {
  description?: ReactNode;
}) {
  const descriptionId = useId();

  return (
    <label
      className={cn(RADIO_GROUP_CARD_CLASS_NAME, className)}
      data-slot="radio-group-card"
    >
      <RadioGroupItem
        aria-describedby={description ? descriptionId : undefined}
        className="mt-0.5"
        {...props}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium">{children}</span>
        {description ? (
          <span
            aria-hidden="true"
            className="text-muted-foreground text-[0.8rem]"
            id={descriptionId}
          >
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export { RadioGroup, RadioGroupCard, RadioGroupItem };
