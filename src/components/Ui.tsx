import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../theme";

export const Spinner: React.FC<{ size: number; color?: string }> = ({
  size,
  color = COLORS.accent,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 50 50"
      style={{ rotate: `${frame * 14}deg`, flexShrink: 0 }}
    >
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeOpacity={0.22} strokeWidth="5" />
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="32 100"
      />
    </svg>
  );
};

export const CheckIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path d="M5 13l4 4L19 7" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CrossIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
  </svg>
);

export const SearchIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth="2.4" />
    <path d="M15.5 15.5L21 21" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const Glyph: React.FC<{ path: string; size: number; color?: string }> = ({
  path,
  size,
  color = "#ffffff",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ flexShrink: 0 }}>
    <path d={path} />
  </svg>
);
