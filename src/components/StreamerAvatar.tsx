import React, { useState } from 'react';
import { StreamerProfile } from '../types';

interface StreamerAvatarProps {
  streamer?: StreamerProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<StreamerAvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[11px] rounded-lg',
  sm: 'w-8 h-8 text-xs rounded-xl',
  md: 'w-10 h-10 text-sm rounded-xl',
  lg: 'w-12 h-12 text-base rounded-2xl',
  xl: 'w-14 h-14 text-lg rounded-2xl',
};

export const StreamerAvatar: React.FC<StreamerAvatarProps> = ({
  streamer,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const initials = streamer?.name ? streamer.name.slice(0, 2).toUpperCase() : 'ST';
  const accentColor = streamer?.color || '#4F46E5';

  return (
    <div
      className={`relative shrink-0 overflow-hidden select-none flex items-center justify-center font-display font-bold text-white ${SIZE_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: accentColor,
      }}
    >
      {streamer?.avatarUrl && !imgError ? (
        <img
          src={streamer.avatarUrl}
          alt={`Portrait live streamer ${streamer.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
};
