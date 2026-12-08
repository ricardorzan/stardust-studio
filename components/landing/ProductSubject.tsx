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
        filter:
          'drop-shadow(0 28px 42px rgba(4, 14, 18, 0.78)) drop-shadow(0 0 24px rgba(90, 194, 176, 0.14))',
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
