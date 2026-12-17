import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initial: string;
  initialColor?: 'primary' | 'secondary' | 'default';
  sizeClass?: string;
  textClass?: string;
}

export function PlayerAvatar({
  src,
  alt,
  initial,
  initialColor = 'default',
  sizeClass = 'w-11 h-11',
  textClass = 'text-title-md',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  const colorClass =
    initialColor === 'primary'
      ? 'text-primary'
      : initialColor === 'secondary'
      ? 'text-secondary'
      : 'text-on-surface';

  if (!src || failed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-surface-elevated border border-outline flex items-center justify-center font-headline ${textClass} ${colorClass} shrink-0`}
        aria-label={alt}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-outline shrink-0`}
    />
  );
}

interface BannerProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function BannerImage({ src, alt, className = 'w-full h-full object-cover', fallbackTitle }: BannerProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-surface-elevated via-surface-card to-primary-container flex items-center justify-center">
        <div className="flex items-center gap-2 text-primary/80">
          <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
            sports_esports
          </span>
          {fallbackTitle && <span className="font-headline text-title-md">{fallbackTitle}</span>}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
