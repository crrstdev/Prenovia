import React, { useState } from 'react';
import { HeartHandshake } from 'lucide-react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  theme?: 'rose' | 'lavender' | 'plum';
  fallbackLabel?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  priority = true,
  theme = 'rose',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  const bgGradient =
    theme === 'lavender'
      ? 'from-[#F9F6F2] via-[#E9DFEA]/60 to-[#F5EBED]'
      : theme === 'plum'
        ? 'from-[#E9DFEA]/55 via-[#F9F6F2] to-[#F5EBED]'
        : 'from-[#F9F6F2] via-[#F5EBED] to-[#E9DFEA]/45';

  if (!src || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${bgGradient} p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-2xl bg-white/90 border border-[#E6DED8] flex items-center justify-center text-[#9E5863] mb-3 shadow-xs">
          <HeartHandshake className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-[#51464B] max-w-[22ch] leading-snug">
          {fallbackLabel || alt}
        </p>
      </div>
    );
  }

  const webpSrc = src.endsWith('.jpg') ? src.replace(/\.jpg$/, '.webp') : null;

  return (
    <picture className="block w-full h-full">
      {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
      <img
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </picture>
  );
};
