import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-bold transition-colors disabled:pointer-events-none disabled:bg-zinc-900 disabled:text-subtle disabled:border-input focus-visible:outline-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover hover:text-primary-foreground",
        outline: "border border-input bg-background text-foreground hover:border-brand hover:bg-accent hover:text-foreground",
        warning: "border border-contested/80 bg-transparent text-contested hover:bg-contested/10 hover:text-contested",
        ghost: "text-foreground hover:bg-accent hover:text-foreground",
        link: "h-auto min-h-11 px-0 text-muted-foreground underline underline-offset-4 hover:text-brand",
        // Onglet à bascule (modération) : l'état actif est porté par aria-pressed.
        chipAlt: "h-10 border border-input bg-transparent px-3 text-sm text-zinc-300 hover:bg-accent hover:text-foreground aria-pressed:border-foreground aria-pressed:text-foreground",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3.5",
        icon: "size-11",
      },
    },
    compoundVariants: [
      { variant: "chipAlt", size: "default", class: "h-10 px-3" },
      { variant: "link", size: "default", class: "h-auto px-0" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
