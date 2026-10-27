'use client';

import React from 'react';

interface ProductSubjectProps {
  className?: string;
  style?: React.CSSProperties;
  imageSrc?: string;
}

export const ProductSubject: React.FC<ProductSubjectProps> = ({
  className = '',
  style = {},
  imageSrc = '/turntable_tonearm_subject.png',
}) => {
  return (
    <div
      className={`pointer-events-none select-none relative ${className}`}
      style={{
        filter: 'drop-shadow(0 26px 34px rgba(13, 13, 15, 0.20))',
        ...style,
      }}
    >
      <img
        src={imageSrc}
        alt="Stardust Audio-Linguistic Engine Lathe"
        width={774}
        height={321}
        className="w-full h-auto object-contain block"
      />
    </div>
  );
};
