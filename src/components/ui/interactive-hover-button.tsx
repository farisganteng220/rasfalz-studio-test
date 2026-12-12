import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../lib/utils";

export interface InteractiveHoverButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
  hoverText?: string;
  icon?: React.ReactNode;
}

export const InteractiveHoverButton = React.forwardRef<
  HTMLButtonElement,
  InteractiveHoverButtonProps
>(({ text = "Button", hoverText, icon, className, children, ...props }, ref) => {
  const content = children || text;
  const hoverContent = hoverText || text;

  return (
    <button
      ref={ref}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-full border bg-background p-2 text-center font-semibold select-none",
        !className?.includes("w-") && "w-32",
        className,
      )}
      {...props}
    >
      <div className="w-full h-full flex items-center justify-center transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0">
        {content}
      </div>
      <div className="absolute inset-0 z-10 flex h-full w-full translate-x-12 items-center justify-center gap-2 text-primary-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
        <span>{hoverContent}</span>
        {icon || <ArrowRight className="w-4 h-4 shrink-0" />}
      </div>
      <div className="absolute left-[15%] top-[40%] h-2 w-2 scale-[1] rounded-[10px] bg-primary transition-all duration-300 group-hover:left-[0%] group-hover:top-[0%] group-hover:h-full group-hover:w-full group-hover:scale-[1.8] group-hover:bg-primary pointer-events-none" />
    </button>
  );
});

InteractiveHoverButton.displayName = "InteractiveHoverButton";

export default InteractiveHoverButton;
