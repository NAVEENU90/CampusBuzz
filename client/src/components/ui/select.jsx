import * as SelectPrimitive from "@radix-ui/react-select";

import { Check, ChevronDown, ChevronUp } from "lucide-react";

import { cn } from "../../lib/utils";

export const Select = SelectPrimitive.Root;

export const SelectValue = SelectPrimitive.Value;

export const SelectTrigger = ({ children, className, ...props }) => {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        "flex w-full items-center justify-between",
        "gap-3 rounded-lg border border-campus-border",
        "bg-campus-card px-3 py-2.5 text-sm",
        "text-campus-text outline-none",
        "transition-colors duration-150",
        "hover:border-campus-primary/50",
        "focus-visible:ring-2 focus-visible:ring-campus-primary/30",
        "data-[state=open]:border-campus-primary",
        "data-[placeholder]:text-campus-muted",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}

      <SelectPrimitive.Icon asChild>
        <ChevronDown size={17} className="shrink-0 text-campus-muted" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
};

export const SelectContent = ({ children, className, ...props }) => {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={6}
        className={cn(
          "z-[150] overflow-hidden rounded-xl",
          "border border-campus-border",
          "bg-campus-card text-campus-text",
          "shadow-lg",
          "min-w-[var(--radix-select-trigger-width)]",
          "max-h-[var(--radix-select-content-available-height)]",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton className="flex justify-center py-1">
          <ChevronUp size={16} />
        </SelectPrimitive.ScrollUpButton>

        <SelectPrimitive.Viewport className="p-1.5">
          {children}
        </SelectPrimitive.Viewport>

        <SelectPrimitive.ScrollDownButton className="flex justify-center py-1">
          <ChevronDown size={16} />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
};

export const SelectItem = ({ children, className, ...props }) => {
  return (
    <SelectPrimitive.Item
      className={cn(
        "relative flex cursor-pointer select-none",
        "items-center rounded-lg py-2 pl-3 pr-9",
        "text-sm outline-none",
        "data-[highlighted]:bg-campus-surface",
        "data-[state=checked]:bg-campus-secondary",
        "data-[state=checked]:text-campus-primary",
        "data-[disabled]:pointer-events-none",
        "data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>

      <SelectPrimitive.ItemIndicator className="absolute right-3">
        <Check size={16} />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
};

export const SelectGroup = SelectPrimitive.Group;

export const SelectLabel = ({ children, className, ...props }) => {
  return (
    <SelectPrimitive.Label
      className={cn(
        "px-3 py-2 text-xs font-medium text-campus-muted",
        className,
      )}
      {...props}
    >
      {children}
    </SelectPrimitive.Label>
  );
};
