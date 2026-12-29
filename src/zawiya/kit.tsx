// Shared look of the Zawiya motion system: brand colours, type, transitions, logo.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const SKY = "#98D3F3";
export const WHITE = "#F6F4EF";
export const BLACK = "#0B0B0D";
export const DEEP = "#0E2A4A";
export const GREY = "#8A929C";
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const FONT = "Thmanyah, sans-serif";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const rise = (f: number, at: number, dur = 14) =>
  interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: ease });
export const pop = (f: number, at: number) =>
  spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 160 } });

// Every shot enters with a blurred zoom and leaves with a blurred push-through.
export const Shot: React.FC<{
  from: number;
  dur: number;
  bg: string;
  hold?: boolean;
  children: React.ReactNode;
}> = (p) => (
  <Sequence from={p.from} durationInFrames={p.dur}>
    <ShotInner {...p} />
  </Sequence>
);

export const Sequenced: React.FC<{ from: number; dur: number; children: React.ReactNode }> = (p) => (
  <Sequence from={p.from} durationInFrames={p.dur}>
    {p.children}
  </Sequence>
);

const ShotInner: React.FC<{
  dur: number;
  bg: string;
  hold?: boolean;
  children: React.ReactNode;
}> = ({ dur, bg, hold, children }) => {
  const f = useCurrentFrame();
  const enter = rise(f, 0, 10);
  const exit = hold
    ? 0
    : interpolate(f, [dur - 6, dur], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      });
  const drift = interpolate(f, [0, dur], [1, 1.05]);
  const scale = (1.22 - 0.22 * enter) * drift * (1 + exit * 0.35);
  const blur = (1 - enter) * 26 + exit * 30;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
          fontFamily: FONT,
          direction: "rtl",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Arabic words arrive one by one out of a blur (whole words, so letters stay joined).
export const Words: React.FC<{
  text: string;
  at?: number;
  step?: number;
  size: number;
  weight?: number;
  color?: string;
  accent?: string[];
  accentColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  at = 0,
  step = 4,
  size,
  weight = 700,
  color = BLACK,
  accent = [],
  accentColor = SKY,
  style,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: size * 0.26,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.35,
        color,
        direction: "rtl",
        ...style,
      }}
    >
      {text.split(" ").map((w, i) => {
        const t = rise(f, at + i * step, 12);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: t,
              transform: `translateY(${(1 - t) * size * 0.45}px)`,
              filter: t < 0.98 ? `blur(${(1 - t) * 18}px)` : undefined,
              color: accent.includes(w) ? accentColor : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const At: React.FC<{
  y: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ y, children, style }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 60,
      right: 60,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

const PETALS = [
  "M20 20 H94 V94 C53 94 20 61 20 20Z",
  "M180 20 V94 H106 C106 53 139 20 180 20Z",
  "M180 180 H106 V106 C147 106 180 139 180 180Z",
  "M20 180 V106 H94 C94 147 61 180 20 180Z",
];

export const Mark: React.FC<{ size: number; at?: number; color?: string }> = ({
  size,
  at = 0,
  color = WHITE,
}) => {
  const f = useCurrentFrame();
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={{ overflow: "visible" }}
    >
      {PETALS.map((d, i) => {
        const t = pop(f, at + i * 3);
        const dx = [-1, 1, 1, -1][i] * (1 - t) * 90;
        const dy = [-1, -1, 1, 1][i] * (1 - t) * 90;
        return (
          <path
            key={i}
            d={d}
            fill={color}
            opacity={Math.min(1, t)}
            transform={`translate(${dx} ${dy})`}
          />
        );
      })}
    </svg>
  );
};

// Blue-to-black gradient with thin guide lines and circles (brand backdrop).
export const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const x = Math.sin(f / 40) * 6;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(90% 55% at ${105 + x}% 108%, ${SKY} 0%, rgba(152,211,243,0) 70%),
          radial-gradient(80% 50% at ${-10 - x}% 8%, rgba(152,211,243,.75) 0%, rgba(152,211,243,0) 70%),
          radial-gradient(120% 60% at ${50 + x}% 55%, #1C5A93 0%, ${DEEP} 45%, ${BLACK} 100%)`,
      }}
    >
      <svg width={W} height={H} fill="none" stroke="rgba(255,255,255,.17)" strokeWidth={2}>
        {[360, 720].map((v) => (
          <line key={v} x1={v} x2={v} y1={0} y2={H} />
        ))}
        {[480, 1430, 1450, 1590].map((v) => (
          <line key={v} x1={0} x2={W} y1={v} y2={v} />
        ))}
        {[720, 1200].map((cy, i) => (
          <circle
            key={cy}
            cx={540}
            cy={cy}
            r={490}
            strokeDasharray={3080}
            strokeDashoffset={3080 * (1 - rise(f, i * 6, 40))}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<{ line: string; cta: string }> = ({ line, cta }) => {
  const f = useCurrentFrame();
  const wipe = rise(f, 12, 22);
  const glow = "drop-shadow(0 0 26px rgba(255,255,255,.45))";
  return (
    <AbsoluteFill>
      <Backdrop />
      <At y={520}>
        <Mark size={250} at={2} />
      </At>
      <Img
        src={staticFile("zawiya/word.png")}
        style={{
          position: "absolute",
          top: 850,
          left: 165,
          width: 750,
          filter: glow,
          clipPath: `inset(0 0 0 ${(1 - wipe) * 100}%)`,
        }}
      />
      <Img
        src={staticFile("zawiya/latin.png")}
        style={{
          position: "absolute",
          top: 1180,
          left: 330,
          width: 420,
          opacity: rise(f, 26),
        }}
      />
      <At y={1300}>
        <Words text={line} at={30} size={56} weight={500} color={WHITE} />
        <div
          style={{
            marginTop: 34,
            padding: "18px 56px 24px",
            borderRadius: 80,
            background: WHITE,
            color: BLACK,
            fontSize: 44,
            fontWeight: 700,
            transform: `scale(${pop(f, 44)})`,
          }}
        >
          {cta}
        </div>
      </At>
    </AbsoluteFill>
  );
};

// Film grain over the whole frame.
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay" }}>
      <Img
        src={staticFile("zawiya/grain.png")}
        style={{
          width: W,
          height: H,
          transform: `scale(1.15) translate(${((f * 37) % 61) - 30}px, ${((f * 53) % 71) - 35}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Cursor: React.FC<{ x: number; y: number; press?: number }> = ({
  x,
  y,
  press = 0,
}) => (
  <svg
    width={90}
    height={110}
    viewBox="0 0 24 30"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `scale(${1 - press * 0.25})`,
      filter: "drop-shadow(0 0 18px rgba(255,255,255,.8))",
    }}
  >
    <path d="M3 2 L21 17 L13 18 L17 27 L13 29 L9 19 L3 24Z" fill="#fff" stroke="#000" strokeWidth={0.8} />
  </svg>
);

export const typed = (text: string, f: number, at: number, cps = 1) =>
  text.slice(0, Math.max(0, Math.floor((f - at) * cps)));
