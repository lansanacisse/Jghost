import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "w-full min-w-0 rounded-md border border-input bg-card px-3.5 py-3 text-base text-foreground placeholder:text-subtle",
        "disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-contested",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
