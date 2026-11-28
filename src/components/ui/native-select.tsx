import * as React from "react";

import { cn } from "@/lib/utils";

/** Liste déroulante native, stylée comme les autres champs (accessibilité et mobile natifs). */
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="native-select"
      className={cn("h-10 max-w-full min-w-0 rounded-md border border-input bg-card px-2.5 text-sm text-foreground", className)}
      {...props}
    />
  );
}

export { NativeSelect };
