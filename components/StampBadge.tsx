'use client';

import { useEffect, useState } from 'react';

type StampTone = 'approved' | 'rejected' | 'pending';

const toneColors: Record<StampTone, string> = {
  approved: '#1F6F54',
  rejected: '#A23B2E',
  pending: '#5C6B60',
};

export function StampBadge({ label, tone }: { label: string; tone: StampTone }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setMounted(true);
      return;
    }
    const t = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(t);
  }, []);

  const color = toneColors[tone];

  return (
    <span
      className="inline-flex items-center justify-center px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-transform duration-150"
      style={{
        color,
        border: `1.5px solid ${color}`,
        outline: `1px solid ${color}`,
        outlineOffset: '2px',
        borderRadius: '3px',
        transform: mounted ? 'rotate(-2deg)' : 'rotate(0deg) scale(0.9)',
        opacity: mounted ? 1 : 0,
      }}
    >
      {label}
    </span>
  );
}

// Usage: <StampBadge label="Approved" tone="approved" />
