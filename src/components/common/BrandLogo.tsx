import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-lg' : 'text-[1.3rem]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="11" fill="#F9F6F2" stroke="#E6DED8" />
        <path
          d="M18 8.5C15.1 12.2 13.5 15.8 13.5 19.2C13.5 22.8 15.5 25.5 18 27C20.5 25.5 22.5 22.8 22.5 19.2C22.5 15.8 20.9 12.2 18 8.5Z"
          fill="#9E5863"
          fillOpacity="0.9"
        />
        <path
          d="M11.2 14.4C9.5 17.4 9.7 21.1 12.1 23.6C13.9 25.4 16.1 26.4 18 27C16.2 24.4 15.4 21.5 15.6 18.6C14.1 16.9 12.6 15.5 11.2 14.4Z"
          fill="#D9A0A9"
          fillOpacity="0.88"
        />
        <path
          d="M24.8 14.4C26.5 17.4 26.3 21.1 23.9 23.6C22.1 25.4 19.9 26.4 18 27C19.8 24.4 20.6 21.5 20.4 18.6C21.9 16.9 23.4 15.5 24.8 14.4Z"
          fill="#E9DFEA"
        />
      </svg>
      <span
        className={`font-editorial font-semibold tracking-tight text-[#51464B] ${textSize}`}
      >
        PRENOVIA
      </span>
    </span>
  );
};
