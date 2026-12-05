import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "outline" | "ghost" | "link";
type Size = "default" | "sm" | "lg" | "icon";

const v: Record<Variant, string> = {
  default: "bg-primary text-white hover:bg-primary/90",
  outline: "border border-gray-300 bg-transparent text-dark hover:bg-gray-100",
  ghost: "bg-transparent text-dark hover:bg-gray-100",
  link: "bg-transparent text-primary underline-offset-4 hover:underline",
};
const s: Record<Size, string> = {
  default: "h-10 px-4 py-2", sm: "h-9 px-3 text-sm",
  lg: "h-12 px-8 text-lg", icon: "h-10 w-10",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant; size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => (
    <button ref={ref} type={type}
      className={cn("inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50", v[variant], s[size], className)}
      {...props} />
  )
);
Button.displayName = "Button";