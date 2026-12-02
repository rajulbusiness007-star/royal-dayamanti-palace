import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  imgClassName?: string;
  priority?: boolean;
  hoverZoom?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  imgClassName = 'object-cover',
  priority = false,
  hoverZoom = true,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const hasImage = Boolean(src && src.trim().length > 0 && !failed);

  return (
    <div className={`relative overflow-hidden bg-[#F4E7D0] ${aspectClass}`}>
      {hasImage ? (
        <>
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setFailed(true)}
            className={`w-full h-full transition-transform duration-700 ease-out ${
              hoverZoom ? 'group-hover:scale-105' : ''
            } ${imgClassName}`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071B49]/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F4E7D0] border border-[#C99A42]/30 transition-transform duration-700 ease-out group-hover:scale-[1.02]">
          <svg
            viewBox="0 0 240 140"
            className="w-40 h-24 text-[#071B49]/35 mb-3 transition-transform duration-500 group-hover:-translate-y-0.5"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M20 120 H220 M45 120 V68 C45 45 75 45 75 68 V120 M100 120 V48 C100 22 140 22 140 48 V120 M165 120 V74 C165 56 195 56 195 74 V120"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="190" cy="30" r="10" stroke="#C99A42" strokeWidth="1.5" />
          </svg>
          <div className="inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-[#292A32] font-medium">
            <Camera className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
            <span>Property Photography Slot</span>
          </div>
          <p className="mt-1.5 text-xs text-[#292A32]/75 max-w-xs leading-relaxed">
            {caption || alt}
          </p>
        </div>
      )}
    </div>
  );
};
