import * as SwitchPrimitive from "@radix-ui/react-switch";
import type { ComponentProps } from "react";

export function Switch(props: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full bg-muted transition-colors duration-150 data-[state=checked]:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      {...props}
    >
      <SwitchPrimitive.Thumb className="absolute left-1 block size-6 rounded-full bg-foreground transition-transform duration-150 ease-smooth data-[state=checked]:translate-x-6 data-[state=checked]:bg-primary-foreground" />
    </SwitchPrimitive.Root>
  );
}
