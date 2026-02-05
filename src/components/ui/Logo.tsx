'use client';

import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  linkTo?: string;
}

export default function Logo({ size = 'md', linkTo = '/feed' }: LogoProps) {
  const sizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const content = (
    <span
      className={`
        font-display font-bold tracking-[0.3em] uppercase
        text-gold
        ${sizes[size]}
        hover:text-gold-light transition-colors duration-200
        select-none
      `}
    >
      SIDEWAYS
    </span>
  );

  if (linkTo) {
    return <Link href={linkTo}>{content}</Link>;
  }

  return content;
}
