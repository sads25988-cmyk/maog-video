// Blue film: app-icon opening, then services in dashed boxes drawn by the cursor, with
// cards flying in 3D and the Zawiya mark as the big shapes drifting round the edges.
// All type uses kashida and the font's extended (swash) endings.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, Cursor, FONT, Grain, Mark, SKY, Sequenced, WHITE, Words, clamp, ease, pop, rise } from "./kit";

export const BLUE_FRAMES = 675;

const NAVY = "#14284B";
const SWASH = "'swsh' 1, 'ss01' 1";
const SHADOW = "0 50px 90px rgba(4,14,35,.45)";
const src = (n: string) => staticFile(`zawiya/work/${n}.jpg`);

// The given backdrop, breathing slowly.
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile("zawiya/bg.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", transform: `scale(${1.08 + Math.sin(f / 90) * 0.06}) translate(${Math.sin(f / 70) * 22}px, ${Math.cos(f / 80) * 26}px)` }} />
    </AbsoluteFill>
  );
};

// Giant soft marks passing through the edges of every scene.
// Big outlined words sliding diagonally behind everything.
const Bands: React.FC<{ word: string; seed: number }> = ({ word, seed }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `rotate(${seed % 2 ? 9 : -9}deg) scale(1.3)` }}>
      {[500, 1010, 1520].map((y, i) => (
        <div key={y} style={{ position: "absolute", top: y, left: -1500 + (i % 2 ? -1 : 1) * f * 11, width: 4200, textAlign: "center", whiteSpace: "nowrap", fontSize: 250, fontWeight: 900, color: "transparent", WebkitTextStroke: "2px rgba(255,255,255,.17)" }}>
          {Array(5).fill(word).join("  •  ")}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Floaters: React.FC<{ seed: number }> = ({ seed }) => {
  const f = useCurrentFrame();
  const spots = [
    [[-190, 120, 440], [860, 1500, 520]],
    [[800, -80, 480], [-230, 1420, 470]],
    [[-160, 1560, 420], [850, 240, 380]],
  ][seed % 3];
  return (
    <>
      {spots.map(([x, y, s], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y - f * (i ? 4.5 : -3.5), transform: `rotate(${f * (i ? -2.6 : 3.2) + seed * 40}deg) scale(${pop(f, i * 3)})`, filter: `drop-shadow(0 40px 40px rgba(4,14,35,.4)) blur(${i ? 2 : 0}px)`, opacity: 0.95 }}>
          <Mark size={s} at={-40} color={i ? NAVY : WHITE} />
        </div>
      ))}
    </>
  );
};

const BEAT = 15; // 120 bpm at 30 fps; every cut lands on a beat

// A scene: spin-zoom in, sideways whip out, with a bump on every beat.
const Scene: React.FC<{ from: number; dur: number; seed: number; word: string; children: React.ReactNode }> = (p) => (
  <Sequenced from={p.from} dur={p.dur}>
    <SceneInner {...p} />
  </Sequenced>
);

const SceneInner: React.FC<{ dur: number; seed: number; word: string; children: React.ReactNode }> = ({ dur, seed, word, children }) => {
  const f = useCurrentFrame();
  const enter = rise(f, 0, 9);
  const exit = interpolate(f, [dur - 6, dur], [0, 1], clamp);
  const dir = seed % 2 ? -1 : 1;
  const beat = Math.exp(-(f % BEAT) / 3) * 0.028;
  const blur = (1 - enter) * 20 + exit * 30;
  return (
    <AbsoluteFill style={{ transform: `translateX(${dir * exit * exit * 1100}px) rotate(${dir * ((1 - enter) * -9 + exit * 7) + Math.sin(f / 16) * 0.8}deg) scale(${1.28 - 0.28 * enter + beat + f * 0.0006})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.min(1, enter * 1.8) }}>
      <Bands word={word} seed={seed} />
      <Floaters seed={seed} />
      {children}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 6], [0.55, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// Dashed selection box that the cursor drags open, words appearing inside it.
const Boxed: React.FC<{ y: number; w: number; h: number; lines: [string, number, number][]; at?: number }> = ({ y, w, h, lines, at = 0 }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: ease });
  const x = 540 - w / 2;
  const cw = w * open;
  const ch = h * (0.25 + 0.75 * open);
  return (
    <>
      <div style={{ position: "absolute", left: x + w - cw, top: y, width: cw, height: ch, border: "3px dashed rgba(255,255,255,.85)", background: "rgba(255,255,255,.06)" }}>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => (
          <div key={`${a}${b}`} style={{ position: "absolute", left: a ? undefined : -10, right: a ? -10 : undefined, top: b ? undefined : -10, bottom: b ? -10 : undefined, width: 18, height: 18, background: "#fff", border: `3px solid ${NAVY}` }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {lines.map(([text, size, weight], i) => (
          <Words key={text} text={text} at={at + 7 + i * 7} size={size} weight={weight} color={WHITE} style={{ textShadow: "0 8px 30px rgba(4,14,35,.45)", flexWrap: "nowrap", whiteSpace: "nowrap" }} />
        ))}
      </div>
      {f < at + 30 ? <Cursor x={x + w - cw - 10 - rise(f, at + 18, 10) * 160} y={y + ch - 10 + rise(f, at + 18, 10) * 260} /> : null}
    </>
  );
};

// A card that tumbles in from depth and keeps floating.
const Fly: React.FC<{ x: number; y: number; w: number; h: number; at: number; tilt: number; children: React.ReactNode }> = ({ x, y, w, h, at, tilt, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  return (
    <div style={{ position: "absolute", left: x + Math.cos((f + at * 5) / 11) * 18, top: y + (1 - p) * 900 + Math.sin((f + at * 3) / 9) * 26, width: w, height: h, borderRadius: 30, overflow: "hidden", boxShadow: SHADOW, opacity: Math.min(1, p * 2), transform: `perspective(1600px) rotateX(${(1 - p) * 55}deg) rotateY(${tilt + Math.sin((f + at) / 11) * 20}deg) rotate(${tilt / 3 + Math.sin((f + at) / 13) * 4}deg) scale(${1 + Math.exp(-(f % BEAT) / 3) * 0.035})` }}>
      {children}
    </div>
  );
};

const Photo: React.FC<{ n: string }> = ({ n }) => <Img src={src(n)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;

const APPS = ["#e9eef5", "#9fb4d6", "#5b7fc0", "#cfd8e8", "#31589c", "#b9c7e0", "#7f9bd0", "#dfe6f2", "#46649e", "#c3d0ea", "#8aa3cf"];

// Opening: a home screen, the cursor finds the Zawiya app, clicks, the icon fills the frame.
const Desktop: React.FC = () => {
  const f = useCurrentFrame();
  const go = rise(f, 3, 24);
  const press = interpolate(f, [28, 31, 36], [0, 1, 0], clamp);
  const zoom = interpolate(f, [36, 58], [0, 1], { ...clamp, easing: ease });
  let k = 0;
  return (
    <AbsoluteFill>
      {Array.from({ length: 12 }, (_, i) => {
        const x = 108 + (i % 3) * 332;
        const y = 420 + Math.floor(i / 3) * 290;
        if (i === 4) return null;
        const c = APPS[k++];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 200, height: 200, borderRadius: 52, background: c, opacity: 0.38 * (1 - zoom), transform: `scale(${pop(f, i)})`, filter: "blur(1.5px)" }} />;
      })}
      <div style={{ position: "absolute", left: 440, top: 710, width: 200, height: 200, borderRadius: 52, background: BLACK, boxShadow: `0 0 ${50 + Math.sin(f / 5) * 18}px rgba(152,211,243,.9)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, 2) * (1.12 - press * 0.16) * (1 + zoom * 13)})` }}>
        <div style={{ opacity: 1 - zoom }}>
          <Mark size={128} at={4} />
        </div>
      </div>
      <At y={935} style={{ opacity: 1 - zoom }}>
        <Words text="زاويـــة" at={8} size={56} weight={900} color={WHITE} />
      </At>
      <Cursor x={interpolate(go, [0, 1], [980, 555])} y={interpolate(go, [0, 1], [1760, 830]) - Math.sin(go * Math.PI) * 120} press={press} />
      <AbsoluteFill style={{ background: BLACK, opacity: interpolate(f, [50, 60], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

const Question: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 390, top: 430, transform: `rotate(${f * 1.4}deg)` }}>
        <Mark size={300} at={0} />
      </div>
      <Boxed y={880} w={940} h={340} at={6} lines={[["وش نسـوي؟", 128, 900]]} />
    </AbsoluteFill>
  );
};

const Slide: React.FC<{ kind: number }> = ({ kind }) => (
  <div style={{ width: "100%", height: "100%", padding: 40, direction: "rtl", background: [BLACK, "#fff", SKY][kind] }}>
    <div style={{ fontSize: 58, fontWeight: 900, color: [WHITE, NAVY, BLACK][kind], lineHeight: 1.6 }}>{["مشـروع التخـرج", "النتائـج", "خطـة العمـل"][kind]}</div>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 24, height: 210, marginTop: 30 }}>
      {[0.45, 0.72, 0.56, 1].map((h, i) => (
        <div key={i} style={{ flex: 1, height: `${(kind === 2 ? 0.8 : h) * 100}%`, borderRadius: 16, background: [SKY, i === 3 ? NAVY : SKY, "#fff"][kind] }} />
      ))}
    </div>
  </div>
);

const Decks: React.FC = () => (
  <AbsoluteFill>
    <Boxed y={230} w={940} h={370} lines={[["عـروض", 150, 900], ["تقديمـية", 140, 900]]} />
    <Fly x={90} y={720} w={740} h={440} at={16} tilt={18}><Slide kind={0} /></Fly>
    <Fly x={270} y={1010} w={740} h={440} at={26} tilt={-16}><Slide kind={1} /></Fly>
    <Fly x={120} y={1320} w={740} h={440} at={36} tilt={12}><Slide kind={2} /></Fly>
  </AbsoluteFill>
);

const LAYERS = [
  ["الشعـار", "#98D3F3", 0.02, 0.62],
  ["العنـوان", "#E7C65B", 0.12, 0.8],
  ["الأشكـال", "#C58AE0", 0.22, 0.7],
  ["الحركـة", "#7BD6A0", 0.3, 0.95],
  ["الخلفيـة", "#E58A7A", 0, 1],
  ["الصـوت", "#8FA8FF", 0, 0.9],
] as const;

const PANEL: React.CSSProperties = { position: "absolute", background: "#1D1E22", borderRadius: 14, border: "2px solid #35373E" };

// Montage: a motion-design workspace (tools, live preview, layers, keyframes, graph).
const Editing: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f % 90) / 90; // playhead loop
  const bounce = Math.abs(Math.sin(f / 7.5 * Math.PI / 2));
  const up = rise(f, 4, 16);
  const trackL = 330;
  const trackW = 640;
  return (
    <AbsoluteFill>
      <Boxed y={130} w={760} h={240} lines={[["مونتـاج", 150, 900]]} />
      <div style={{ position: "absolute", left: 30, top: 430, width: 1020, height: 1350, borderRadius: 30, background: "#111215", boxShadow: SHADOW, direction: "ltr", transform: `translateY(${(1 - up) * 1300}px) perspective(2200px) rotateX(${(1 - up) * 30 + 2}deg) rotateY(${Math.sin(f / 26) * 5}deg)` }}>
        {/* tool bar */}
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", gap: 22 }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={{ width: 42, height: 42, borderRadius: i % 3 ? 8 : 24, background: i === Math.floor(f / 15) % 9 ? SKY : "#3A3C44" }} />
          ))}
        </div>
        {/* preview */}
        <div style={{ ...PANEL, left: 20, top: 92, width: 976, height: 600, overflow: "hidden", background: "#0B1730" }}>
          <div style={{ position: "absolute", left: 488 - 260, top: 300 - 260, width: 520, height: 520, borderRadius: 300, border: `3px dashed rgba(152,211,243,.5)`, transform: `rotate(${f * 3}deg) scale(${1 + bounce * 0.12})` }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: "absolute", left: 488 + Math.cos(f / 12 + i * 1.256) * 330 - 30, top: 300 + Math.sin(f / 12 + i * 1.256) * 190 - 30, width: 60, height: 60, borderRadius: i % 2 ? 40 : 10, background: LAYERS[i][1], transform: `rotate(${f * 7}deg)` }} />
          ))}
          <div style={{ position: "absolute", left: 388, top: 110 + (1 - bounce) * 80, width: 200, height: 200, transform: `rotate(${Math.floor(f / 15) * 90 + rise(f % 15, 0, 8) * 90}deg) scale(${0.9 + bounce * 0.2})` }}>
            <Mark size={200} at={-40} />
            <div style={{ position: "absolute", inset: -16, border: "2px solid #4FA3FF" }}>
              {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => (
                <div key={`${a}${b}`} style={{ position: "absolute", left: a ? undefined : -8, right: a ? -8 : undefined, top: b ? undefined : -8, bottom: b ? -8 : undefined, width: 14, height: 14, background: "#4FA3FF" }} />
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", width: "100%", top: 400, textAlign: "center", fontSize: 110, fontWeight: 900, color: WHITE, direction: "rtl", transform: `translateX(${Math.sin(f / 11) * 90}px) scale(${1 + Math.exp(-(f % 15) / 3) * 0.14})` }}>
            زاويـــة
          </div>
        </div>
        {/* timeline */}
        <div style={{ ...PANEL, left: 20, top: 712, width: 976, height: 420 }}>
          <div style={{ position: "absolute", left: 24, top: 10, fontSize: 30, color: SKY, fontFamily: "monospace" }}>{`0:00:0${Math.floor(f / 30)}:${String(f % 30).padStart(2, "0")}`}</div>
          {LAYERS.map(([name, color, from, to], i) => {
            const grow = rise(f, 12 + i * 3, 14);
            return (
              <div key={name} style={{ position: "absolute", top: 58 + i * 58, left: 0, width: "100%", height: 50, borderTop: "1px solid #33353c" }}>
                <div style={{ position: "absolute", left: 20, top: 9, width: 28, height: 28, borderRadius: 6, background: color }} />
                <div style={{ position: "absolute", left: 60, top: 2, width: 220, textAlign: "right", color: "#D8DAE0", fontSize: 30, fontWeight: 500, direction: "rtl" }}>{name}</div>
                <div style={{ position: "absolute", left: trackL + from * trackW + Math.sin(f / 14 + i) * 16, top: 10, width: (to - from) * trackW * grow, height: 30, borderRadius: 6, background: color, opacity: 0.75 }} />
                {[0.1, 0.45, 0.8].map((k, j) => (
                  <div key={k} style={{ position: "absolute", left: trackL + (from + (to - from) * k) * trackW + Math.sin(f / 9 + i + j * 2) * 26, top: 15, width: 20, height: 20, background: t * 1 > from + (to - from) * k ? "#FFD24A" : "#fff", transform: `rotate(45deg) scale(${pop(f, 18 + i * 3 + j * 4)})` }} />
                ))}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: trackL + t * trackW, top: 14, width: 4, height: 396, background: "#4FA3FF" }}>
            <div style={{ position: "absolute", left: -12, top: -8, width: 28, height: 28, background: "#4FA3FF", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
          </div>
        </div>
        {/* graph editor */}
        <div style={{ ...PANEL, left: 20, top: 1150, width: 976, height: 180 }}>
          <svg width={972} height={176}>
            {["#98D3F3", "#E7C65B"].map((c, j) => (
              <path key={c} stroke={c} strokeWidth={5} fill="none" d={Array.from({ length: 98 }, (_, i) => `${i ? "L" : "M"}${i * 10} ${88 + Math.sin(i / (7 + j * 4) - f / (5 + j * 2) + j * 2) * (62 - j * 20)}`).join("")} />
            ))}
            <circle cx={t * 970} cy={88 + Math.sin((t * 97) / 7 - f / 5) * 62} r={13} fill="#fff" />
          </svg>
        </div>
      </div>
      <Cursor x={150 + trackL + t * trackW - 90} y={1185 + Math.sin(f / 10) * 130} press={f % 30 < 5 ? 1 : 0} />
    </AbsoluteFill>
  );
};

// Posters ride a turning ring, one step per beat.
const Ring: React.FC<{ items: string[]; y: number; w: number; h: number; rx: number }> = ({ items, y, w, h, rx }) => {
  const f = useCurrentFrame();
  const turn = Math.floor(f / BEAT) + interpolate(f % BEAT, [0, 9], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      {items.map((n, i) => {
        const a = ((i - turn) / items.length) * Math.PI * 2;
        const z = Math.cos(a);
        return (
          <div key={n} style={{ position: "absolute", left: 540 - w / 2 + Math.sin(a) * rx, top: y + (1 - z) * 60 + (1 - pop(f, i * 2)) * 900, width: w, height: h, borderRadius: 30, overflow: "hidden", boxShadow: SHADOW, zIndex: Math.round(z * 10) + 20, transform: `perspective(1600px) rotateY(${Math.sin(a) * -35}deg) scale(${0.66 + (z + 1) * 0.22})`, filter: z < 0 ? "brightness(.6)" : undefined }}>
            <Photo n={n} />
          </div>
        );
      })}
    </>
  );
};

const Social: React.FC = () => (
  <AbsoluteFill>
    <Boxed y={230} w={940} h={370} lines={[["تصـاميم", 150, 900], ["السوشيـال", 140, 900]]} />
    <Ring items={["lav2", "assaf1", "eclat1", "blue2", "lav1", "eclat2"]} y={760} w={470} h={830} rx={370} />
  </AbsoluteFill>
);

// The full identity boards, tall, dragged upwards by the cursor: one swipe each beat pair.
const Board: React.FC<{ n: string; travel: number }> = ({ n, travel }) => {
  const f = useCurrentFrame();
  // three swipes, each a quick drag followed by a short rest
  const swipe = (i: number) => interpolate(f, [6 + i * 17, 18 + i * 17], [0, 1], { ...clamp, easing: ease });
  const scroll = ((swipe(0) + swipe(1) + swipe(2)) / 3) * travel;
  const k = (f - 6) % 17;
  const dragging = f >= 6 && f < 57 && k < 12;
  const lift = dragging ? interpolate(k, [0, 12], [0, 1], { ...clamp, easing: ease }) : 1 - rise(f, 0, 6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 150, top: 530, width: 780, height: 1230, borderRadius: 44, overflow: "hidden", boxShadow: SHADOW, border: "10px solid #0B0B0D", background: "#fff", transform: `translateY(${(1 - pop(f, 0)) * 1400}px)` }}>
        <Img src={src(n)} style={{ position: "absolute", top: -scroll, left: 0, width: 760 }} />
      </div>
      <Cursor x={760} y={1600 - lift * 620} press={dragging ? 0.6 : 0} />
    </AbsoluteFill>
  );
};

const Identity: React.FC = () => (
  <AbsoluteFill>
    <Boxed y={200} w={940} h={290} lines={[["شعـارات وهـويات", 104, 900]]} />
    <Sequenced from={0} dur={60}><Board n="tall1" travel={2680} /></Sequenced>
    <Sequenced from={60} dur={60}><Board n="tall2" travel={3900} /></Sequenced>
  </AbsoluteFill>
);

const Cv: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Boxed y={230} w={940} h={370} lines={[["سـيرة", 150, 900], ["ذاتيـة", 140, 900]]} />
      <Fly x={200} y={690} w={680} h={950} at={12} tilt={-9}>
        <div style={{ width: "100%", height: "100%", background: "#fff", direction: "rtl" }}>
          <div style={{ height: 220, background: NAVY, position: "relative" }}>
            <div style={{ position: "absolute", right: 50, top: 50, width: 120, height: 120, borderRadius: 70, background: SKY }} />
            <div style={{ position: "absolute", right: 200, top: 70, width: 300, height: 32, borderRadius: 20, background: "#fff" }} />
            <div style={{ position: "absolute", right: 200, top: 126, width: 200, height: 22, borderRadius: 20, background: SKY }} />
          </div>
          {["الخبـرات", "التعليـم", "المهـارات"].map((t, s) => (
            <div key={t} style={{ padding: "26px 50px 0" }}>
              <div style={{ fontSize: 46, fontWeight: 900, color: NAVY }}>{t}</div>
              {[0.95, 0.76, 0.58].map((w, i) => (
                <div key={i} style={{ height: 18, borderRadius: 10, marginTop: 24, background: "#DDE3EA", width: `${w * rise(f, 20 + s * 8 + i * 3, 12) * 100}%` }} />
              ))}
            </div>
          ))}
        </div>
      </Fly>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + Math.exp(-(f % BEAT) / 3) * 0.015 + f * 0.0005})` }}>
      <Floaters seed={1} />
      <At y={470}>
        <Mark size={260} at={0} />
      </At>
      <Img src={staticFile("zawiya/word.png")} style={{ position: "absolute", top: 800, left: 165, width: 750, filter: "drop-shadow(0 0 30px rgba(255,255,255,.55))", clipPath: `inset(0 0 0 ${(1 - rise(f, 10, 20)) * 100}%)` }} />
      <Img src={staticFile("zawiya/latin.png")} style={{ position: "absolute", top: 1130, left: 330, width: 420, opacity: rise(f, 24) }} />
      <At y={1250}>
        <Words text="عـروض • مونتـاج • تصـميم" at={28} step={2} size={54} weight={900} color={WHITE} />
        <div style={{ marginTop: 44, padding: "18px 64px 30px", borderRadius: 90, background: WHITE, color: NAVY, fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, 40)})` }}>أرسل طلبـك</div>
      </At>
      <Cursor x={interpolate(rise(f, 40, 20), [0, 1], [1000, 560])} y={interpolate(rise(f, 40, 20), [0, 1], [1800, 1470])} press={interpolate(f, [62, 65, 71], [0, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const BlueAd: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: FONT, fontFeatureSettings: SWASH, direction: "rtl" }}>
      <Audio src={staticFile("zawiya/blue.wav")} />
      <Bg />
      <Sequenced from={0} dur={60}><Desktop /></Sequenced>
      <Scene from={60} dur={45} seed={0} word="زاويـــة"><Question /></Scene>
      <Scene from={105} dur={90} seed={1} word="عـروض"><Decks /></Scene>
      <Scene from={195} dur={135} seed={2} word="مونتـاج"><Editing /></Scene>
      <Scene from={330} dur={75} seed={3} word="تصـاميم"><Social /></Scene>
      <Scene from={405} dur={120} seed={4} word="هـويات"><Identity /></Scene>
      <Scene from={525} dur={60} seed={5} word="سـيرة"><Cv /></Scene>
      <Sequenced from={585} dur={90}><End /></Sequenced>
      {f > 60 && f < 585 ? (
        <Img src={staticFile("zawiya/word.png")} style={{ position: "absolute", top: 1810, left: 465, width: 150, opacity: 0.6 }} />
      ) : null}
      <Grain />
    </AbsoluteFill>
  );
};
