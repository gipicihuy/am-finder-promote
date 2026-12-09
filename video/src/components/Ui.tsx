import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS, FONT } from "../theme";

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
    <circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth="2.6" />
    <path d="M15.5 15.5L21 21" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

type PanelProps = {
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

export const Panel: React.FC<PanelProps> = ({ style, children }) => (
  <div
    style={{
      background: COLORS.surface,
      border: `2px solid ${COLORS.border}`,
      borderRadius: 28,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

type ButtonProps = {
  label: string;
  variant: "accent" | "outline" | "done";
  height: number;
  fontSize: number;
  pressed?: boolean;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
};

export const ActionButton: React.FC<ButtonProps> = ({
  label,
  variant,
  height,
  fontSize,
  pressed = false,
  style,
  icon,
}) => {
  const filled = variant === "accent" || variant === "done";
  return (
    <div
      style={{
        height,
        borderRadius: 18,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize,
        color: filled ? COLORS.accentInk : COLORS.ink,
        background: filled ? COLORS.accent : COLORS.surface3,
        border: filled ? "2px solid transparent" : `2px solid ${COLORS.border}`,
        boxShadow: filled
          ? `inset 0 ${pressed ? -2 : -6}px 0 rgba(0,0,0,0.25)`
          : "none",
        translate: `0px ${pressed ? 4 : 0}px`,
        ...style,
      }}
    >
      {icon}
      {label}
    </div>
  );
};

export const Banner: React.FC<{ top: number; children: React.ReactNode; scaleIn: number }> = ({
  top,
  children,
  scaleIn,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      opacity: scaleIn,
      scale: String(0.9 + 0.1 * scaleIn),
    }}
  >
    <div
      style={{
        padding: "26px 48px",
        borderRadius: 26,
        background: COLORS.surface,
        border: `3px solid ${COLORS.accent}`,
        boxShadow: "0 0 40px rgba(5,250,168,0.18)",
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 58,
        letterSpacing: "0.02em",
        color: COLORS.ink,
        textAlign: "center",
      }}
    >
      {children}
    </div>
  </div>
);
