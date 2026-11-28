import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-[15px] font-medium transition-colors disabled:pointer-events-none disabled:bg-[#1a1a1a] disabled:text-subtle disabled:border-input focus-visible:outline-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground font-semibold hover:bg-white hover:text-primary-foreground",
        outline: "border border-input bg-transparent text-foreground hover:bg-accent hover:text-foreground",
        warning: "border border-contested/80 bg-transparent text-contested hover:bg-contested/10 hover:text-contested",
        ghost: "text-foreground hover:bg-accent hover:text-foreground",
        link: "h-auto min-h-11 px-0 text-muted-foreground underline underline-offset-4 hover:text-brand",
        // Pastille de filtre : l'état actif est porté par aria-pressed.
        chip: "h-10 border border-input bg-transparent px-3 text-sm text-[#c8c8c8] hover:bg-accent hover:text-foreground aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-primary-foreground",
        chipAlt: "h-10 border border-input bg-transparent px-3 text-sm text-[#c8c8c8] hover:bg-accent hover:text-foreground aria-pressed:border-foreground aria-pressed:text-foreground",
      },
      size: {
        default: "h-12 px-5",
        sm: "h-11 px-4 text-sm",
        icon: "size-11",
      },
    },
    compoundVariants: [
      { variant: "chip", size: "default", class: "h-10 px-3" },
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
