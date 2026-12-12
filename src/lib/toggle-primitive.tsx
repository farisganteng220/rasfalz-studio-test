import * as React from 'react';

export interface ToggleProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

export const Root = React.forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      pressed: controlledPressed,
      defaultPressed = false,
      onPressedChange,
      onClick,
      ...props
    },
    ref
  ) => {
    const [uncontrolledPressed, setUncontrolledPressed] =
      React.useState(defaultPressed);
    const isPressed =
      controlledPressed !== undefined ? controlledPressed : uncontrolledPressed;

    return (
      <button
        type="button"
        aria-pressed={isPressed}
        data-state={isPressed ? 'on' : 'off'}
        ref={ref}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            setUncontrolledPressed(!isPressed);
            onPressedChange?.(!isPressed);
          }
        }}
        {...props}
      />
    );
  }
);

Root.displayName = 'ToggleRoot';

export default { Root };
