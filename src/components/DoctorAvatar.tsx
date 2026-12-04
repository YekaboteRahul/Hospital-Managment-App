import React, { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface DoctorAvatarProps {
  src?: string;
  name: string;
  department?: string;
  className?: string;
  imgClassName?: string;
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^Dr\.\s*/i, '')
    .replace(/,\s*(MD|PhD|FACC|FAAP|FAAOS|FACS|FACEP|FAAD|FACR).*$/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const DoctorAvatar: React.FC<DoctorAvatarProps> = ({
  src,
  name,
  department,
  className = 'w-full h-full',
  imgClassName = 'w-full h-full object-cover object-top'
}) => {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(src && src.trim().length > 0 && !hasError);

  if (showImage) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`${className} ${imgClassName}`}
      />
    );
  }

  const initials = getInitials(name);

  return (
    <div
      className={`${className} bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 flex flex-col items-center justify-center relative overflow-hidden border-b border-slate-200/70 select-none`}
      aria-label={name}
    >
      <div className="w-16 h-16 rounded-2xl bg-white border border-emerald-200/80 shadow-xs flex items-center justify-center mb-2">
        <span className="font-serif font-semibold text-xl text-emerald-800 tracking-tight">
          {initials}
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
        <Stethoscope className="w-3.5 h-3.5" />
        <span className="truncate max-w-[160px]">{department || 'Medical Faculty'}</span>
      </div>
    </div>
  );
};
