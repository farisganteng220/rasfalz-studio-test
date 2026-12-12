import * as React from 'react';

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

export const Slot = React.forwardRef<HTMLElement, SlotProps>(
  ({ children, className, ...props }, ref) => {
    if (React.isValidElement(children)) {
      const childProps = children.props as Record<string, any>;
      const mergedClassName = [className, childProps?.className]
        .filter(Boolean)
        .join(' ');

      return React.cloneElement(children as React.ReactElement<any>, {
        ...props,
        ...childProps,
        className: mergedClassName,
        ref: ref || (children as any).ref,
      });
    }

    return (
      <span ref={ref as any} className={className} {...props}>
        {children}
      </span>
    );
  }
);

Slot.displayName = 'Slot';

export const Slottable = ({ children }: { children: React.ReactNode }) => (
  <>{children}</>
);

export default Slot;
