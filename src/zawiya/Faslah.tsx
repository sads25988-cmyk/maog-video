// Faslah reel, rebuilt over the original voice-over: wine, ivory and ink, with the
// comma as the transition. Cue frames follow the narration.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cursor, FONT, Grain, Sequenced, clamp, ease, pop, rise } from "./kit";

export const FASLAH_FRAMES = 1502;

const WINE = "#6A45FF"; // electric violet
const IVORY = "#F5F5F3";
const INK = "#0A0A0C";
const BLUSH = "#D4FF3F"; // lime
const SWASH = "'swsh' 1, 'ss01' 1";
const file = (n: string) => staticFile(`zawiya/faslah/${n}`);

// A comma-shaped cut-out of the logo, tinted.
const Comma: React.FC<{ h: number; color: string; style?: React.CSSProperties }> = ({ h, color, style }) => (
  <div style={{ width: h * 0.62, height: h, background: color, WebkitMaskImage: `url(${file("comma.png")})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", ...style }} />
);

// Words that punch in one after another.
const Line: React.FC<{ text: string; at: number; size: number; color: string; y: number; weight?: number; step?: number; accent?: Record<string, string> }> = ({ text, at, size, color, y, weight = 900, step = 5, accent = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.26, fontSize: size, fontWeight: weight, lineHeight: 1.45, color, textAlign: "center" }}>
      {text.split(" ").map((w, i) => {
        const p = pop(f, at + i * step);
        return (
          <span key={i} style={{ display: "inline-block", color: accent[w], opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 70}px) scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * 6}deg)`, filter: p < 0.7 ? `blur(${(1 - p) * 14}px)` : undefined }}>{w}</span>
        );
      })}
    </div>
  );
};

// Scene: circle wipe from a corner, constant push-in, and drifting commas behind.
const Scene: React.FC<{ from: number; to: number; bg: string; ink: string; children: React.ReactNode }> = (p) => (
  <Sequenced from={p.from} dur={p.to - p.from + 10}>
    <SceneInner {...p} />
  </Sequenced>
);

const SceneInner: React.FC<{ from: number; to: number; bg: string; ink: string; children: React.ReactNode }> = ({ from, to, bg, ink, children }) => {
  const f = useCurrentFrame();
  const open = from === 0 ? 1 : interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const corner = from % 2 ? "0% 0%" : "100% 100%";
  const zoom = 1 + (f / (to - from)) * 0.06 + (1 - open) * 0.12;
  return (
    <AbsoluteFill style={{ background: bg, clipPath: `circle(${open * 160}% at ${corner})`, overflow: "hidden" }}>
      {[[-300, 100, BLUSH], [500, 1150, WINE === bg ? "#FF4FD8" : WINE]].map(([x, y, c], i) => (
        <div key={i} style={{ position: "absolute", left: (x as number) + Math.sin(f / 26 + i * 3) * 180, top: (y as number) + Math.cos(f / 33 + i * 2) * 200, width: 900, height: 900, borderRadius: 450, background: c as string, filter: "blur(170px)", opacity: bg === IVORY ? 0.3 : bg === WINE ? 0.45 : 0.34 }} />
      ))}
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${ink}12 2px, transparent 2px), linear-gradient(90deg, ${ink}12 2px, transparent 2px)`, backgroundSize: "135px 135px", backgroundPosition: `0 ${-f * 1.2}px` }} />
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>{children}</AbsoluteFill>
      {open < 1 && <Comma h={700} color={ink} style={{ position: "absolute", left: 320, top: 620, opacity: 1 - open, transform: `scale(${1 + open}) rotate(${open * 60}deg)` }} />}
    </AbsoluteFill>
  );
};

const card = (bg: string): React.CSSProperties => ({ position: "absolute", background: bg, borderRadius: 34, boxShadow: "inset 0 0 0 2px rgba(255,255,255,.14), 0 40px 80px rgba(0,0,0,.35)", overflow: "hidden" });

// 1 — a shop shutter rolls up while the question lands.
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const up = rise(f, 14, 24);
  return (
    <>
      <Line text="تفكـر تفتـح" at={0} size={190} color={INK} y={130} step={11} />
      <Line text="مشـروع؟" at={22} size={230} color={WINE} y={390} />
      <div style={{ position: "absolute", left: 240, top: 730 + (1 - pop(f, 12)) * 1300 + Math.sin(f / 14) * 16, width: 600, height: 860, borderRadius: 74, background: INK, border: "12px solid #2a2a31", boxShadow: "0 60px 110px rgba(10,10,12,.4)", transform: `perspective(2000px) rotateY(${Math.sin(f / 24) * 11}deg) rotate(${-3 * (1 - up)}deg)`, overflow: "hidden" }}>
        <div style={{ margin: "26px auto 0", width: 150, height: 34, borderRadius: 20, background: "#000" }} />
        <div style={{ margin: "50px auto 0", width: 190, height: 190, borderRadius: 100, border: `6px dashed ${BLUSH}`, display: "flex", alignItems: "center", justifyContent: "center", color: BLUSH, fontSize: 110, fontWeight: 300, transform: `rotate(${f}deg)` }}>+</div>
        <div style={{ marginTop: 22, textAlign: "center", color: IVORY, fontSize: 58, fontWeight: 900 }}>{"مشـروعك".slice(0, Math.max(0, Math.floor((f - 34) / 3)))}<span style={{ color: BLUSH }}>|</span></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: "36px 24px" }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ width: 164, height: 164, borderRadius: 26, background: i === Math.floor(f / 9) % 6 ? WINE : "#1b1b20", transform: `scale(${pop(f, 30 + i * 3)})` }} />
          ))}
        </div>
      </div>
      <Sequenced from={43} dur={150}>
        <Line text="تعـال أقول لك ليـش الهـوية البصـرية من أهـم أسـباب نجاحـه" at={0} size={66} color={INK} y={1650} step={8} weight={700} accent={{ "الهـوية": WINE, "البصـرية": WINE }} />
      </Sequenced>
    </>
  );
};

// 2 — a feed of identical shops nobody can tell apart.
const Forgotten: React.FC = () => {
  const f = useCurrentFrame();
  const stop = rise(f, 112, 18);
  return (
    <>
      <Line text="كثيـر يفتحـون مشاريعهـم" at={4} size={84} color={IVORY} y={150} />
      <Line text="وبعدها يوقفـون محتارين.." at={42} size={70} color={BLUSH} y={290} weight={700} />
      <div style={{ position: "absolute", left: 0, top: 540, width: 1080, height: 900, opacity: 1 - stop * 0.55 }}>
        {[0, 1, 2].map((col) => (
          <div key={col} style={{ position: "absolute", left: 60 + col * 330, top: 0 }}>
            {Array.from({ length: 9 }, (_, i) => {
              const y = ((((i * 330 - f * (col === 1 ? -9 : 7)) % 2970) + 2970) % 2970) - 500;
              return (
                <div key={i} style={{ ...card("#1b1b20"), left: 0, top: y, width: 300, height: 300 }}>
                  <div style={{ margin: "36px auto 0", width: 120, height: 120, borderRadius: 60, background: "#46464f" }} />
                  <div style={{ margin: "26px auto 0", width: 190, height: 24, borderRadius: 12, background: "#46464f" }} />
                  <div style={{ margin: "14px auto 0", width: 130, height: 18, borderRadius: 9, background: "#34343c" }} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 390, top: 820, width: 300, textAlign: "center", fontSize: 420, fontWeight: 900, lineHeight: 1, color: IVORY, transform: `scale(${pop(f, 112)}) rotate(${Math.sin(f / 6) * 8}deg)`, textShadow: `0 0 80px ${WINE}` }}>؟</div>
      <Line text="ليش ما أحـد يتذكرنا؟" at={112} size={104} color={IVORY} y={1530} accent={{ "يتذكرنا؟": BLUSH }} />
    </>
  );
};

// 3 — seven seconds on a ring, under a watching eye.
const Seconds: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [22, 92], [0, 1], clamp);
  const look = Math.sin(f / 11) * 46;
  return (
    <>
      <Line text="العميـل يحتـاج بـس" at={6} size={96} color={IVORY} y={160} />
      <svg style={{ position: "absolute", left: 180, top: 420 }} width={720} height={720}>
        {Array.from({ length: 56 }, (_, i) => (
          <line key={i} x1={360} y1={14} x2={360} y2={i / 56 < t ? 62 : 44} stroke={i / 56 < t ? IVORY : "rgba(245,245,243,.25)"} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(i / 56) * 360 + f * 0.3} 360 360)`} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 510, textAlign: "center", fontSize: 390, fontWeight: 900, color: IVORY, lineHeight: 1.1, direction: "ltr", transform: `scale(${1 + Math.exp(-((f - 22) % 10) / 3) * 0.08})` }}>{Math.round(t * 7)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 910, textAlign: "center", fontSize: 80, fontWeight: 700, color: BLUSH }}>ثـواني</div>
      <div style={{ position: "absolute", left: 390, top: 1230, width: 300, height: 170, background: IVORY, borderRadius: "100% 0 100% 0 / 100% 0 100% 0", transform: `scale(${pop(f, 90)}) scaleY(${f % 45 < 4 ? 0.1 : 1})` }}>
        <div style={{ position: "absolute", left: 90 + look, top: 25, width: 120, height: 120, borderRadius: 60, background: INK }}>
          <div style={{ position: "absolute", left: 66, top: 26, width: 28, height: 28, borderRadius: 14, background: IVORY }} />
        </div>
      </div>
      <Line text="عشـان يحكم على مشـروعك" at={108} size={66} color={IVORY} y={1480} step={4} />
      <Line text="من أول نظـرة" at={130} size={110} color={BLUSH} y={1610} />
    </>
  );
};

// 4 — the four parts of an identity, each arriving as it is named.
const Parts: React.FC = () => {
  const f = useCurrentFrame();
  const snap = rise(f, 190, 18);
  const tiles = [
    { name: "الشـعار", at: 76, x: 560, y: 560, art: <Comma h={230} color={WINE} /> },
    { name: "الألـوان", at: 100, x: 100, y: 560, art: <div style={{ display: "flex", gap: 16 }}>{[WINE, BLUSH, IVORY, "#8a8a92"].map((c, i) => <div key={c} style={{ width: 62, height: 180 + Math.sin(f / 6 + i) * 40, borderRadius: 31, background: c }} />)}</div> },
    { name: "الخطـوط", at: 124, x: 560, y: 1050, art: <div style={{ fontSize: 190, fontWeight: 900 - Math.floor(f / 8) % 3 * 300, color: IVORY, lineHeight: 1 }}>أبـت</div> },
    { name: "الأسـلوب", at: 148, x: 100, y: 1050, art: <div style={{ position: "relative", width: 260, height: 230 }}>{[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 90 + Math.cos(f / 9 + i * 2.1) * 80, top: 75 + Math.sin(f / 9 + i * 2.1) * 70, width: 90, height: 90, borderRadius: i === 0 ? 45 : i === 1 ? 14 : "0 90px 0 90px", background: [BLUSH, IVORY, WINE][i], transform: `rotate(${f * 3}deg)` }} />)}</div> },
  ];
  return (
    <>
      <Line text="الهـوية البصـرية" at={2} size={130} color={INK} y={110} />
      <Line text="مو بـس شـعار" at={24} size={84} color={WINE} y={310} weight={700} />
      <div style={{ position: "absolute", left: 250, top: 388, height: 12, width: 250 * rise(f, 48, 10), background: INK, borderRadius: 6 }} />
      {tiles.map((t, i) => {
        const p = pop(f, t.at);
        return (
          <div key={t.name} style={{ ...card(INK), left: t.x - (t.x > 300 ? 1 : -1) * snap * 30, top: t.y + (1 - p) * 1400 - (t.y > 800 ? snap * 30 : 0), width: 420, height: 450, transform: `rotate(${(1 - snap) * (i % 2 ? -4 : 4) + (1 - p) * 30}deg)` }}>
            <div style={{ height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>{t.art}</div>
            <div style={{ textAlign: "center", color: IVORY, fontSize: 62, fontWeight: 700 }}>{t.name}</div>
          </div>
        );
      })}
      <Line text="وكلهـا لازم تتكلـم بلغـة وحدة" at={172} size={70} color={INK} y={1630} accent={{ "بلغـة": WINE, "وحدة": WINE }} step={6} />
    </>
  );
};

// 6 — three reasons, one punch each.
const Why: React.FC = () => {
  const f = useCurrentFrame();
  const items: [string, number][] = [["الثقـة", 34], ["التميـز", 62], ["التذكـر", 86]];
  return (
    <>
      <Line text="وليـش مهمـة؟" at={2} size={130} color={INK} y={150} accent={{ "مهمـة؟": WINE }} />
      {items.map(([t, at], i) => {
        const p = pop(f, at);
        return (
          <div key={t} style={{ ...card([WINE, INK, WINE][i]), left: 90, top: 520 + i * 360, width: 900, height: 310, transform: `translateX(${(1 - p) * (i % 2 ? -1200 : 1200)}px) rotate(${[-3, 3, -2][i]}deg) scale(${1 + Math.exp(-(f - at) / 6) * (f >= at ? 0.08 : 0)})`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 70px" }}>
            <div style={{ fontSize: 150, fontWeight: 900, color: IVORY }}>{t}</div>
            <div style={{ fontSize: 130, fontWeight: 900, color: BLUSH }}>{["١", "٢", "٣"][i]}</div>
          </div>
        );
      })}
    </>
  );
};

// 7 — colour fills the frame up to 80%.
const Eighty: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [50, 108], [0, 80], { ...clamp, easing: ease }));
  return (
    <>
      <Line text="الألـوان الثابتـة لحـالها" at={2} size={92} color={IVORY} y={190} />
      <Line text="ترفـع تميّـز علامتـك" at={28} size={84} color={BLUSH} y={330} />
      <div style={{ position: "absolute", left: 190, top: 590, width: 700, height: 700, borderRadius: 350, background: `conic-gradient(${IVORY} ${n * 3.6}deg, rgba(245,245,243,.16) 0)`, transform: `rotate(${f * 0.4}deg) scale(${pop(f, 40)})` }} />
      <div style={{ position: "absolute", left: 265, top: 665, width: 550, height: 550, borderRadius: 300, background: WINE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: IVORY, transform: `scale(${pop(f, 40)})` }}>
        <div style={{ fontSize: 70, fontWeight: 700 }}>لـين</div>
        <div style={{ fontSize: 220, fontWeight: 900, lineHeight: 1.1, direction: "ltr" }}>{n}%</div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 1440, display: "flex", gap: 40 }}>
        {[IVORY, BLUSH, INK, "#8a8a92", IVORY].map((c, i) => (
          <div key={i} style={{ width: 136, height: 136, borderRadius: "0 68px 68px 68px", background: c, transform: `scale(${pop(f, 60 + i * 9)}) rotate(${f * 2 + i * 30}deg)` }} />
        ))}
      </div>
    </>
  );
};

// 8 — revenue bars.
const Revenue: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [18, 66], [0, 23], { ...clamp, easing: ease }));
  return (
    <>
      <Line text="والأهـم؟" at={2} size={140} color={INK} y={150} />
      <Line text="حتـى" at={16} size={80} color={INK} y={400} weight={700} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", fontSize: 360, fontWeight: 900, color: WINE, direction: "ltr", transform: `scale(${1 + Math.exp(-Math.abs(f - 66) / 6) * 0.12})` }}>+{n}%</div>
      {[180, 280, 390, 600].map((h, i) => (
        <div key={h} style={{ position: "absolute", left: 160 + i * 200, bottom: 420, width: 150, height: h * pop(f, 24 + i * 9), borderRadius: 24, background: i === 3 ? WINE : INK }} />
      ))}
      <Comma h={150} color={WINE} style={{ position: "absolute", left: 190, top: 900 - rise(f, 60, 20) * 40, transform: `scale(${pop(f, 62)}) rotate(${Math.sin(f / 7) * 10}deg)` }} />
      <Line text="زيـادة في الإيـرادات" at={60} size={90} color={INK} y={1580} accent={{ "الإيـرادات": WINE }} />
    </>
  );
};

// 9 — a yes / no poll, and the comment box.
const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const t = "جاوب في التعليقات...".slice(0, Math.max(0, Math.floor((f - 92) / 1.5)));
  const side = Math.sin(Math.max(0, f - 40) / 13);
  return (
    <>
      <div style={{ position: "absolute", left: 370, top: 170, width: 340, padding: "4px 0 18px", textAlign: "center", borderRadius: 60, background: WINE, color: IVORY, fontSize: 56, fontWeight: 700, transform: `scale(${pop(f, 0)})` }}>سـؤال لـك</div>
      <Line text="مشـروعك عنـده" at={10} size={124} color={IVORY} y={360} />
      <Line text="هـوية واضحـة؟" at={24} size={124} color={BLUSH} y={540} />
      {["نعـم", "لا"].map((a, i) => (
        <div key={a} style={{ ...card(i ? IVORY : WINE), left: i ? 130 : 580, top: 870, width: 370, height: 230, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, fontWeight: 900, color: i ? INK : IVORY, transform: `scale(${pop(f, 42 + i * 6) * (1 + Math.max(0, i ? -side : side) * 0.1)})` }}>{a}</div>
      ))}
      <Cursor x={520 + side * 230} y={1040 + Math.cos(f / 9) * 30} press={Math.abs(side) > 0.97 ? 1 : 0} />
      <div style={{ ...card("#1b1b20"), left: 100, top: 1360, width: 880, height: 150, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", transform: `translateY(${(1 - pop(f, 86)) * 700}px)` }}>
        <div style={{ width: 80, height: 80, borderRadius: 40, background: BLUSH }} />
        <div style={{ fontSize: 52, color: IVORY, fontWeight: 500 }}>{t}<span style={{ color: BLUSH, opacity: f % 16 < 8 ? 1 : 0 }}>|</span></div>
      </div>
    </>
  );
};

// 10 — save it and send it on.
const Save: React.FC = () => {
  const f = useCurrentFrame();
  const drop = pop(f, 2);
  const fly = rise(f, 40, 45);
  return (
    <>
      <div style={{ position: "absolute", left: 390, top: 330, width: 300, height: 440, background: IVORY, clipPath: "polygon(0 0,100% 0,100% 100%,50% 76%,0 100%)", transform: `translateY(${(1 - drop) * -900}px) rotate(${Math.sin(f / 8) * 5}deg)` }} />
      <Line text="احفـظ المقطـع" at={8} size={150} color={IVORY} y={890} />
      <Line text="وأرسله لصاحب مشـروع يحتـاجه" at={34} size={70} color={BLUSH} y={1140} step={5} />
      <svg width={220} height={220} viewBox="0 0 24 24" style={{ position: "absolute", left: 90 + fly * 760, top: 1620 - fly * 330 + Math.sin(f / 5) * 16 }}>
        <path d="M2 21 23 3 14 22 11 14Z" fill={IVORY} />
      </svg>
    </>
  );
};

// 11 — logo and follow button.
const End: React.FC<{ handle: string }> = ({ handle }) => {
  const f = useCurrentFrame();
  const press = interpolate(f, [58, 62, 68], [0, 1, 0], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 560, width: 800, transform: `scale(${pop(f, 4) + f * 0.0004})` }}>
        <Img src={file("logo.png")} style={{ width: 800 }} />
      </div>
      <Line text="ستوديو فاصلـة للتصمـيم" at={20} size={64} color={BLUSH} y={1010} weight={500} />
      <div style={{ position: "absolute", left: 300, top: 1210, width: 480, padding: "14px 0 34px", textAlign: "center", borderRadius: 90, background: WINE, color: IVORY, fontSize: 68, fontWeight: 900, transform: `scale(${pop(f, 34) * (1 - press * 0.08)})` }}>تابـع فاصلـة</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, textAlign: "center", direction: "ltr", fontSize: 46, fontWeight: 500, color: IVORY, opacity: rise(f, 70, 14) }}>{handle}</div>
      <Cursor x={interpolate(rise(f, 36, 22), [0, 1], [1000, 560])} y={interpolate(rise(f, 36, 22), [0, 1], [1800, 1300])} press={press} />
    </>
  );
};

export const Faslah: React.FC<{ handle: string }> = ({ handle }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: FONT, fontFeatureSettings: SWASH, direction: "rtl", background: IVORY }}>
      <Audio src={file("voice-cut.m4a")} />
      <Scene from={0} to={176} bg={IVORY} ink={WINE}><Open /></Scene>
      <Scene from={176} to={335} bg={INK} ink={IVORY}><Forgotten /></Scene>
      <Scene from={335} to={512} bg={WINE} ink={IVORY}><Seconds /></Scene>
      <Scene from={513} to={764} bg={IVORY} ink={WINE}><Parts /></Scene>
      <Scene from={765} to={878} bg={IVORY} ink={WINE}><Why /></Scene>
      <Scene from={878} to={1025} bg={WINE} ink={IVORY}><Eighty /></Scene>
      <Scene from={1025} to={1151} bg={IVORY} ink={WINE}><Revenue /></Scene>
      <Scene from={1152} to={1282} bg={INK} ink={IVORY}><Ask /></Scene>
      <Scene from={1283} to={1372} bg={WINE} ink={IVORY}><Save /></Scene>
      <Scene from={1372} to={FASLAH_FRAMES} bg={INK} ink={IVORY}><End handle={handle} /></Scene>
      {f < 1372 && <div style={{ position: "absolute", left: 0, bottom: 0, height: 12, width: (f / FASLAH_FRAMES) * 1080, background: BLUSH }} />}
      <Grain />
    </AbsoluteFill>
  );
};
