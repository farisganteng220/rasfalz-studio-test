import React from 'react';
import { Link as RouterLink } from 'react-router-dom';

export interface NextLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children?: React.ReactNode;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  passHref?: boolean;
  prefetch?: boolean;
}

export const Link = React.forwardRef<HTMLAnchorElement, NextLinkProps>(
  ({ href, children, onClick, ...rest }, ref) => {
    const isInternal = href && href.startsWith('/') && !href.startsWith('//');

    if (isInternal) {
      return (
        <RouterLink to={href} ref={ref} onClick={onClick} {...(rest as any)}>
          {children}
        </RouterLink>
      );
    }

    return (
      <a href={href} ref={ref} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }
);

Link.displayName = 'NextLink';
export default Link;
