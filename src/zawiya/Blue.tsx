// Blue film: app-icon opening, then services in dashed boxes drawn by the cursor, with
// cards flying in 3D and the Zawiya mark as the big shapes drifting round the edges.
// All type uses kashida and the font's extended (swash) endings.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, Cursor, FONT, Grain, Mark, SKY, Sequenced, WHITE, Words, clamp, ease, pop, rise } from "./kit";

export const BLUE_FRAMES = 678;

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
        <div key={i} style={{ position: "absolute", left: x, top: y - f * (i ? 1.6 : -1.2), transform: `rotate(${f * (i ? -0.7 : 0.9) + seed * 40}deg) scale(${pop(f, i * 3)})`, filter: `drop-shadow(0 40px 40px rgba(4,14,35,.4)) blur(${i ? 2 : 0}px)`, opacity: 0.95 }}>
          <Mark size={s} at={-40} color={i ? NAVY : WHITE} />
        </div>
      ))}
    </>
  );
};

// A scene: blurred zoom in, quick upward whip out.
const Scene: React.FC<{ from: number; dur: number; seed?: number; children: React.ReactNode }> = (p) => (
  <Sequenced from={p.from} dur={p.dur}>
    <SceneInner {...p} />
  </Sequenced>
);

const SceneInner: React.FC<{ dur: number; seed?: number; children: React.ReactNode }> = ({ dur, seed = 0, children }) => {
  const f = useCurrentFrame();
  const enter = rise(f, 0, 11);
  const exit = interpolate(f, [dur - 7, dur], [0, 1], clamp);
  const blur = (1 - enter) * 22 + exit * 26;
  return (
    <AbsoluteFill style={{ transform: `translateY(${-exit * exit * 620}px) scale(${1.16 - 0.16 * enter + f * 0.00035})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.min(1, enter * 1.6) }}>
      <Floaters seed={seed} />
      {children}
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
    <div style={{ position: "absolute", left: x, top: y + (1 - p) * 700 + Math.sin((f + at * 3) / 18) * 12, width: w, height: h, borderRadius: 30, overflow: "hidden", boxShadow: SHADOW, opacity: Math.min(1, p * 2), transform: `perspective(1600px) rotateX(${(1 - p) * 55}deg) rotateY(${tilt + Math.sin(f / 30) * 6}deg) rotate(${tilt / 3}deg)` }}>
      {children}
    </div>
  );
};

const Photo: React.FC<{ n: string }> = ({ n }) => <Img src={src(n)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;

const APPS = ["#e9eef5", "#9fb4d6", "#5b7fc0", "#cfd8e8", "#31589c", "#b9c7e0", "#7f9bd0", "#dfe6f2", "#46649e", "#c3d0ea", "#8aa3cf"];

// Opening: a home screen, the cursor finds the Zawiya app, clicks, the icon fills the frame.
const Desktop: React.FC = () => {
  const f = useCurrentFrame();
  const go = rise(f, 10, 34);
  const press = interpolate(f, [47, 50, 56], [0, 1, 0], clamp);
  const zoom = interpolate(f, [56, 76], [0, 1], { ...clamp, easing: ease });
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
      <AbsoluteFill style={{ background: BLACK, opacity: interpolate(f, [68, 76], [0, 1], clamp) }} />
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

const CLIPS = ["car", "cold", "man3", "croissants", "cookie", "man2", "iced", "cups"];

const Editing: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Boxed y={230} w={900} h={280} lines={[["مونتـاج", 180, 900]]} />
      <Fly x={170} y={610} w={740} h={830} at={12} tilt={-8}>
        <Photo n={CLIPS[Math.floor(f / 12) % CLIPS.length]} />
      </Fly>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, height: 320, direction: "ltr", background: "rgba(7,14,30,.6)", transform: `translateY(${(1 - rise(f, 18, 14)) * 420}px)` }}>
        <div style={{ position: "absolute", left: 540 - f * 13, top: 26, display: "flex", gap: 6 }}>
          {Array.from({ length: 22 }, (_, i) => (
            <Img key={i} src={src(CLIPS[i % CLIPS.length])} style={{ width: 156, height: 150, objectFit: "cover", borderRadius: 14, border: `3px solid ${SKY}` }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 540 - f * 13, top: 196, display: "flex", gap: 7, alignItems: "center", height: 100 }}>
          {Array.from({ length: 240 }, (_, i) => (
            <div key={i} style={{ width: 8, borderRadius: 4, flexShrink: 0, background: SKY, height: 12 + Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.31)) * 86 }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 537, top: 8, width: 6, height: 300, background: "#fff", boxShadow: "0 0 20px #fff" }} />
      </div>
    </AbsoluteFill>
  );
};

const Social: React.FC = () => (
  <AbsoluteFill>
    <Boxed y={230} w={940} h={370} lines={[["تصـاميم", 150, 900], ["السوشيـال", 140, 900]]} />
    <Fly x={60} y={760} w={420} h={740} at={14} tilt={24}><Photo n="lav2" /></Fly>
    <Fly x={600} y={700} w={420} h={740} at={22} tilt={-24}><Photo n="assaf1" /></Fly>
    <Fly x={310} y={900} w={460} h={810} at={30} tilt={0}><Photo n="eclat1" /></Fly>
  </AbsoluteFill>
);

const Identity: React.FC = () => (
  <AbsoluteFill>
    <Boxed y={230} w={940} h={370} lines={[["هـويات", 150, 900], ["بصـرية", 140, 900]]} />
    <Fly x={70} y={690} w={640} h={400} at={12} tilt={16}><Photo n="shop" /></Fly>
    <Fly x={560} y={960} w={440} h={440} at={20} tilt={-20}><Photo n="hand" /></Fly>
    <Fly x={80} y={1180} w={430} h={560} at={28} tilt={18}><Photo n="cookie" /></Fly>
    <Fly x={420} y={1450} w={600} h={340} at={36} tilt={-10}><Photo n="car" /></Fly>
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
    <AbsoluteFill>
      <At y={470}>
        <Mark size={260} at={0} />
      </At>
      <Img src={staticFile("zawiya/word.png")} style={{ position: "absolute", top: 800, left: 165, width: 750, filter: "drop-shadow(0 0 30px rgba(255,255,255,.55))", clipPath: `inset(0 0 0 ${(1 - rise(f, 10, 20)) * 100}%)` }} />
      <Img src={staticFile("zawiya/latin.png")} style={{ position: "absolute", top: 1130, left: 330, width: 420, opacity: rise(f, 24) }} />
      <At y={1250}>
        <Words text="عـروض • مونتـاج • تصـميم" at={28} step={2} size={54} weight={900} color={WHITE} />
        <div style={{ marginTop: 44, padding: "18px 64px 30px", borderRadius: 90, background: WHITE, color: NAVY, fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, 40)})` }}>أرسل طلبـك</div>
      </At>
      <Cursor x={interpolate(rise(f, 48, 22), [0, 1], [1000, 560])} y={interpolate(rise(f, 48, 22), [0, 1], [1800, 1470])} press={interpolate(f, [72, 75, 81], [0, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const BlueAd: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: FONT, fontFeatureSettings: SWASH, direction: "rtl" }}>
      <Audio src={staticFile("zawiya/blue.wav")} />
      <Bg />
      <Sequenced from={0} dur={76}><Desktop /></Sequenced>
      <Scene from={76} dur={62} seed={0}><Question /></Scene>
      <Scene from={138} dur={96} seed={1}><Decks /></Scene>
      <Scene from={234} dur={102} seed={2}><Editing /></Scene>
      <Scene from={336} dur={87} seed={0}><Social /></Scene>
      <Scene from={423} dur={84} seed={1}><Identity /></Scene>
      <Scene from={507} dur={72} seed={2}><Cv /></Scene>
      <Sequenced from={579} dur={99}><End /></Sequenced>
      {f > 76 && f < 579 ? (
        <Img src={staticFile("zawiya/word.png")} style={{ position: "absolute", top: 1810, left: 465, width: 150, opacity: 0.6 }} />
      ) : null}
      <Grain />
    </AbsoluteFill>
  );
};
