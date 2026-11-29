import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border-0 font-[510] whitespace-nowrap outline-none select-none transition-[transform,background-color,color,opacity] [transition-duration:var(--gui-motion-small)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-indigo)] disabled:pointer-events-none disabled:opacity-40 aria-invalid:outline-2 aria-invalid:outline-[var(--gui-error)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] [--control-hover-bg:#f1f1f2] [--control-hover-text:var(--btn-primary-text)]",
        outline:
          "bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03),inset_0_1px_0_rgba(255,255,255,0.04)] [--control-hover-bg:rgba(255,255,255,0.09)] [--control-hover-text:var(--text-primary)] aria-expanded:bg-[rgba(255,255,255,0.09)]",
        secondary:
          "bg-[var(--bg-subtle)] text-[var(--text-primary)] [--control-hover-bg:rgba(255,255,255,0.09)] [--control-hover-text:var(--text-primary)] aria-expanded:bg-[rgba(255,255,255,0.09)]",
        ghost:
          "bg-transparent text-[var(--text-tertiary)] [--control-hover-bg:var(--bg-hover)] [--control-hover-text:var(--text-primary)]",
        destructive:
          "bg-[var(--bg-subtle)] text-[var(--danger)] [--control-hover-bg:rgba(255,255,255,0.09)] [--control-hover-text:var(--danger)]",
        link: "bg-transparent px-0 text-[var(--accent-text)] underline-offset-4 hover:underline [--control-hover-bg:transparent] [--control-hover-text:var(--text-primary)]",
      },
      size: {
        default: "min-h-10 gap-2 px-[14px] py-0 text-[13px] leading-[19.5px] tracking-[-0.13px]",
        xs: "min-h-7 gap-1 px-2.5 py-0 text-[12px] leading-4 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-8 gap-1.5 px-3 py-0 text-[13px] leading-[19.5px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-11 gap-2 px-5 py-0 text-[16px] leading-6",
        icon: "size-8 rounded-[8px] p-0 text-[var(--text-tertiary)]",
        "icon-xs": "size-7 rounded-[8px] p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-[8px] p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-10 rounded-[8px] p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
