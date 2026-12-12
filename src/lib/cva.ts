export type VariantProps<T extends (...args: any) => any> = T extends (props?: infer P) => any
  ? NonNullable<P>
  : never;

export function cva<T extends Record<string, Record<string, string>>>(
  base?: string,
  config?: {
    variants?: T;
    defaultVariants?: { [K in keyof T]?: keyof T[K] };
    compoundVariants?: Array<Record<string, any> & { className: string }>;
  }
) {
  return (props?: { [K in keyof T]?: keyof T[K] } & { className?: string }) => {
    const classes = [base];
    const variants = config?.variants;
    const defaultVariants = config?.defaultVariants;

    if (variants) {
      for (const key of Object.keys(variants)) {
        const val = (props as any)?.[key] ?? defaultVariants?.[key];
        if (val && variants[key]?.[val]) {
          classes.push(variants[key][val]);
        }
      }
    }

    if (props?.className) {
      classes.push(props.className);
    }

    return classes.filter(Boolean).join(' ');
  };
}

export default cva;
