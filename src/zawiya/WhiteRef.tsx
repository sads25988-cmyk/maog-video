// Shot-for-shot take on the white editorial reference (timings and layout follow it),
// filled with real portfolio work. Plus a second film for the brands and the work.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, EndCard, FONT, Grain, Mark, SKY, Sequenced, Shot, WHITE, Words, clamp, pop, rise } from "./kit";

export const WHY_FRAMES = 794;
export const BRANDS_FRAMES = 540;

const PAPER = "#FBFBFC";
const NAVY = "#14284B";
const SHADOW = "0 34px 70px rgba(20,40,75,.22)";
const src = (n: string) => staticFile(`zawiya/work/${n}`);

const Pic: React.FC<{ n: string; style: React.CSSProperties }> = ({ n, style }) => (
  <Img src={src(n)} style={{ position: "absolute", objectFit: "cover", ...style }} />
);

// Out-of-focus slate shapes that float through the white scenes.
const Blocks: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {[[-40, 1500, 250, 100], [990, 420, 180, 130], [470, 330, 130, 80]].map(([x, y, w, h], i) => (
        <div key={i} style={{ position: "absolute", left: x + f * (i === 1 ? -1.5 : 1.2), top: y - f * 0.8, width: w, height: h, background: "#46597A", opacity: 0.8, filter: "blur(9px)" }} />
      ))}
    </>
  );
};

const Head: React.FC<{ small: string; mid?: string; big: string; y?: number; at?: number }> = ({ small, mid, big, y = 210, at = 4 }) => (
  <At y={y}>
    <Words text={small} at={at} size={66} weight={400} />
    {mid ? <Words text={mid} at={at + 8} size={90} weight={300} color={NAVY} style={{ marginTop: -18 }} /> : null}
    <div style={{ fontSize: 196, fontWeight: 900, lineHeight: 1.25, marginTop: -30, backgroundImage: `linear-gradient(90deg, ${SKY}, #2f6ea6 45%, ${NAVY})`, WebkitBackgroundClip: "text", color: "transparent", opacity: rise(useCurrentFrame(), at + 14, 12), filter: `blur(${(1 - rise(useCurrentFrame(), at + 14, 12)) * 24}px)` }}>
      {big}
    </div>
  </At>
);

const Small: React.FC<{ y: number; lines: string[]; at: number }> = ({ y, lines, at }) => (
  <At y={y}>
    {lines.map((l, i) => (
      <Words key={l} text={l} at={at + i * 6} step={1} size={38} weight={400} />
    ))}
  </At>
);

const Phone: React.FC<{ n: string; x: number; y: number; w: number }> = ({ n, x, y, w }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 1.76, borderRadius: w * 0.12, background: BLACK, padding: w * 0.03, boxShadow: SHADOW }}>
    <Img src={src(n)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: w * 0.095 }} />
  </div>
);

// 1 — the hero object, sticky notes and the blurred ribbon.
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const notes = [
    ["هوية بصرية", 150, 640, "#fff"],
    ["سوشيال ميديا", 420, 610, SKY],
    ["مونتاج", 660, 680, "#D7EEFB"],
  ] as const;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: "absolute", filter: "blur(12px)" }}>
        <path d="M-60 1500 C 260 1420 380 1860 660 1810 S 960 1560 1160 1640" stroke="#46597A" strokeWidth={52} fill="none" strokeDasharray={1800} strokeDashoffset={1800 * (1 - rise(f, 6, 40))} />
      </svg>
      <Head small="الناس ما يهمها" big="خدمتك" />
      <Phone n="lav2.jpg" x={320} y={790 + (1 - pop(f, 2)) * 300} w={440} />
      <Pic n="cups.jpg" style={{ left: 110, top: 1230, width: 330, height: 230, borderRadius: 24, boxShadow: SHADOW, transform: `rotate(-9deg) scale(${pop(f, 10)})` }} />
      <Pic n="cold.jpg" style={{ left: 700, top: 1100, width: 250, height: 320, borderRadius: 24, boxShadow: SHADOW, transform: `rotate(8deg) scale(${pop(f, 14)})` }} />
      {notes.map(([t, x, y, bg], i) => (
        <div key={t} style={{ position: "absolute", left: x, top: y, width: 230, height: 140, background: bg, boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 500, color: BLACK, borderRadius: 8, transform: `scale(${pop(f, 24 + i * 5)}) rotate(${(i - 1) * 4}deg)` }}>
          {t}
        </div>
      ))}
      <Small y={1630} at={26} lines={["ما يهمها كم تعبت على شغلك.", "يهمها وش بيتغيّر في يومها."]} />
    </AbsoluteFill>
  );
};

// 2 — "or your product": tiles around a ring.
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tiles = [
    ["lav1.jpg", 420, 520],
    ["assaf1.jpg", 690, 700],
    ["eclat1.jpg", 660, 1040],
    ["iced.jpg", 370, 1170],
    ["cookie.jpg", 110, 980],
    ["blue2.jpg", 140, 650],
  ] as const;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Blocks />
      <Head small="ولا" big="منتجك" y={120} at={0} />
      {tiles.map(([n, x, y], i) => (
        <div key={n} style={{ position: "absolute", left: x, top: y, width: 280, height: 280, background: "#fff", borderRadius: 26, boxShadow: SHADOW, overflow: "hidden", transform: `translateY(${(1 - pop(f, i * 2)) * 420}px) rotate(${(i % 3) - 1}deg)` }}>
          <Img src={src(n)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 440, top: 880, width: 160, height: 160, borderRadius: 100, border: `16px solid ${NAVY}`, transform: `scale(${pop(f, 8)})` }} />
    </AbsoluteFill>
  );
};

// 3 — the faint ring.
const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <div style={{ position: "absolute", left: 90, top: 510, width: 900, height: 900, borderRadius: 500, border: "46px solid #E7E9F1", filter: "blur(10px)", transform: `scale(${0.4 + rise(f, 0, 18) * 0.6})` }} />
      <At y={890}>
        <Words text="اللي يهمها" at={3} size={84} weight={300} />
      </At>
    </AbsoluteFill>
  );
};

// 4 — "what it changes for them": the brand cards stack up.
const S4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <At y={320}>
        <Words text="وش يتغيّر" at={0} size={150} weight={900} color={NAVY} />
        <Words text="عندها" at={8} size={110} weight={300} color={NAVY} style={{ marginTop: -50 }} />
      </At>
      {[9, 1, 8, 10, 4].map((l, i) => {
        const w = 500 + i * 70;
        return (
          <div key={l} style={{ position: "absolute", left: 540 - w / 2, top: 690 + i * 115, width: w, height: 190 + i * 8, background: "#F4F5F7", borderRadius: 22, boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - pop(f, 2 + i * 4)) * 260}px)`, opacity: Math.min(1, pop(f, 2 + i * 4)) }}>
            <Img src={src(`logo${l}.png`)} style={{ height: 130 + i * 8, maxWidth: w - 80, objectFit: "contain", mixBlendMode: "multiply" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 5 — full-bleed photo: the clutter lands, then clears.
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const calm = rise(f, 48, 14);
  const chips = [
    ["فلتر زيادة", 40, 250],
    ["خط سابع", 700, 200],
    ["خصم!!", 760, 520],
    ["إطار ذهبي", 30, 640],
    ["ملصق", 420, 380],
    ["ظل ثقيل", 620, 800],
  ] as const;
  const toast = f < 48 ? "تصميمك ما يفرق" : "إذا ما وقّف أحد.";
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Pic n={f < 48 ? "man3.jpg" : "man2.jpg"} style={{ inset: 0, width: 1080, height: 1920, transform: `scale(${1.08 + f * 0.0012})`, filter: f < 48 ? "saturate(.35) brightness(.65)" : undefined }} />
      {chips.map(([t, x, y], i) => (
        <div key={t} style={{ position: "absolute", left: x, top: y, padding: "14px 34px 22px", borderRadius: 18, background: "rgba(25,34,52,.94)", color: WHITE, fontSize: 46, fontWeight: 700, boxShadow: SHADOW, opacity: 1 - calm, transform: `scale(${pop(f, 10 + i * 4) * (1 + calm)}) rotate(${(i % 3) * 3 - 3}deg)` }}>
          {t}
        </div>
      ))}
      <div style={{ position: "absolute", left: 130, right: 130, top: 1490, borderRadius: 30, background: "rgba(18,24,38,.95)", padding: "30px 40px 40px", display: "flex", justifyContent: "center", alignItems: "center", gap: 30, color: WHITE, fontSize: 54, fontWeight: 700, transform: `scale(${pop(f, f < 48 ? 6 : 50)})` }}>
        <span style={{ width: 84, height: 84, borderRadius: 50, border: `7px solid ${f < 48 ? WHITE : SKY}`, color: f < 48 ? WHITE : SKY, textAlign: "center", lineHeight: "70px", fontSize: 46 }}>{f < 48 ? "✕" : "✓"}</span>
        {toast}
      </div>
    </AbsoluteFill>
  );
};

const Dots: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 347) % 1040, top: ((i * 521) % 1850) - f * ((i % 3) + 1) * 0.6, width: 24 + (i % 4) * 10, height: 24 + (i % 4) * 10, borderRadius: i % 2 ? 6 : 40, background: "#D9DCE3", filter: "blur(2px)" }} />
      ))}
    </>
  );
};

const Card: React.FC<{ title: string; bg: string; fg: string; mark: string; items: string[]; step: number }> = ({ title, bg, fg, mark, items, step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: 600, height: 720, background: "#F1F2F4", borderRadius: 24, boxShadow: "0 50px 90px rgba(20,40,75,.28)", direction: "rtl" }}>
      <div style={{ width: "max-content", margin: "66px auto 40px", background: bg, color: fg, fontSize: 60, fontWeight: 700, borderRadius: 14, padding: "4px 46px 18px", transform: `scale(${pop(f, 2)})` }}>{title}</div>
      {items.map((t, i) => {
        const p = rise(f, 12 + i * step, 12);
        return (
          <div key={t} style={{ display: "flex", gap: 26, alignItems: "center", margin: "56px 60px 0", fontSize: 54, fontWeight: 300, color: BLACK, opacity: p, transform: `translateX(${(1 - p) * -60}px)`, filter: `blur(${(1 - p) * 10}px)` }}>
            <span style={{ width: 54, height: 54, flexShrink: 0, borderRadius: 30, background: bg, color: fg, textAlign: "center", lineHeight: "48px", fontSize: 32, fontWeight: 900 }}>{mark}</span>
            {t}
          </div>
        );
      })}
    </div>
  );
};

const NO = ["إعلان زيادة", "خصم زيادة", "بوست زيادة"];

// 6 — "nobody wants".
const S6: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Dots />
    <div style={{ position: "absolute", left: 240, top: 600 }}>
      <Card title="محد يبي" bg={BLACK} fg={WHITE} mark="✕" items={NO} step={32} />
    </div>
  </AbsoluteFill>
);

// 7 — "they want" slides in front, the first card steps back, both leave sideways.
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const back = rise(f, 0, 16);
  const out = interpolate(f, [68, 80], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Dots />
      <div style={{ position: "absolute", left: interpolate(back, [0, 1], [240, 560]) + out * 900, top: 600, transform: `scale(${1 - back * 0.28})`, transformOrigin: "top left" }}>
        <Card title="محد يبي" bg={BLACK} fg={WHITE} mark="✕" items={NO} step={0} />
      </div>
      <div style={{ position: "absolute", left: -700 + back * 770 + out * 1100, top: 600, filter: `blur(${out * 14}px)` }}>
        <Card title="يبون" bg={SKY} fg={BLACK} mark="✓" items={["وضوح", "شي يشتهونه", "طلب بضغطة"]} step={18} />
      </div>
    </AbsoluteFill>
  );
};

const Watch: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  return (
    <svg width={s} height={s} viewBox="0 0 200 200" style={{ position: "absolute", left: x, top: y + Math.sin(f / 14) * 14, filter: "drop-shadow(0 20px 30px rgba(20,40,75,.3)) blur(1.5px)" }}>
      <rect x={86} y={4} width={28} height={24} rx={6} fill="#B9BEC8" />
      <circle cx={100} cy={112} r={84} fill="#C9CED8" />
      <circle cx={100} cy={112} r={70} fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={98} y={48} width={4} height={12} fill={NAVY} transform={`rotate(${i * 30} 100 112)`} />
      ))}
      <line x1={100} y1={112} x2={100} y2={58} stroke={BLACK} strokeWidth={5} transform={`rotate(${f * 7} 100 112)`} />
    </svg>
  );
};

// 8 — "an experience that makes it easier", with the selection handles.
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const sel = rise(f, 34, 14);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Blocks />
      <div style={{ position: "absolute", inset: "700px 90px 560px", backgroundImage: "radial-gradient(#C9CDD6 3px, transparent 4px)", backgroundSize: "70px 70px", opacity: 0.55 }} />
      <Watch x={-90} y={260} s={340} />
      <Watch x={720} y={1470} s={430} />
      <At y={650}>
        <Words text="تجربة تخلّي" at={2} size={112} weight={400} />
        <Words text="الطلب منك" at={14} size={112} weight={400} style={{ marginTop: -20 }} />
        <div style={{ position: "relative", marginTop: 6, padding: "0 26px" }}>
          <div style={{ position: "absolute", top: 10, bottom: 0, right: 0, width: `${sel * 100}%`, background: "#BFE3F7" }}>
            {[{ right: -12, top: -16 }, { left: -12, bottom: -16 }].map((p, i) => (
              <div key={i} style={{ position: "absolute", width: 28, height: 28, borderRadius: 20, background: "#2f6ea6", ...p }} />
            ))}
          </div>
          <div style={{ position: "relative" }}>
            <Words text="أسهل بكثير." at={26} size={136} weight={700} color={NAVY} />
          </div>
        </div>
        <div style={{ marginTop: 40 }}>
          {["التصميم الزين مو زحمة عناصر،", "هو إن زبونك يفهمك من أول نظرة."].map((l, i) => (
            <Words key={l} text={l} at={40 + i * 6} step={1} size={38} weight={400} />
          ))}
        </div>
      </At>
    </AbsoluteFill>
  );
};

// 9-11 — plain line, then a full-bleed photo with one word on it.
const Line: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    <At y={900}>
      <Words text={text} at={0} step={3} size={72} weight={400} />
    </At>
  </AbsoluteFill>
);

const Full: React.FC<{ n: string; word: string; sub?: string }> = ({ n, word, sub }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Pic n={n} style={{ inset: 0, width: 1080, height: 1920, transform: `scale(${1.02 + f * 0.003})`, filter: "brightness(.72)" }} />
      <At y={880}>
        <Words text={word} at={1} size={136} weight={300} color="#fff" style={{ textShadow: "0 6px 30px rgba(0,0,0,.6)" }} />
        {sub ? <Words text={sub} at={24} size={86} weight={300} color="#fff" style={{ textShadow: "0 6px 30px rgba(0,0,0,.6)" }} /> : null}
      </At>
    </AbsoluteFill>
  );
};

// 12 — logo on white, the handle types itself.
const WhiteEnd: React.FC<{ tag: string }> = ({ tag }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <At y={620}>
        <Mark size={240} at={0} color={NAVY} />
      </At>
      <Img src={staticFile("zawiya/word.png")} style={{ position: "absolute", top: 900, left: 250, width: 580, filter: "brightness(0)", opacity: rise(f, 8, 14) }} />
      <At y={1190}>
        <Words text={tag} at={18} size={50} weight={400} />
      </At>
    </AbsoluteFill>
  );
};

export const WhiteRef: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, fontFamily: FONT }}>
    <Audio src={staticFile("zawiya/why.wav")} />
    <Shot from={0} dur={62} bg={PAPER}><S1 /></Shot>
    <Shot from={62} dur={40} bg={PAPER}><S2 /></Shot>
    <Shot from={102} dur={20} bg={PAPER}><S3 /></Shot>
    <Shot from={122} dur={40} bg={PAPER}><S4 /></Shot>
    <Shot from={162} dur={98} bg={NAVY}><S5 /></Shot>
    <Shot from={260} dur={120} bg={PAPER}><S6 /></Shot>
    <Shot from={380} dur={80} bg={PAPER}><S7 /></Shot>
    <Shot from={460} dur={82} bg={PAPER}><S8 /></Shot>
    <Shot from={542} dur={20} bg={PAPER}><Line text="وهذا اللي يجيب" /></Shot>
    <Shot from={562} dur={26} bg={BLACK}><Full n="car.jpg" word="الانتباه." /></Shot>
    <Shot from={588} dur={28} bg={PAPER}><Line text="وهذا اللي يبني" /></Shot>
    <Shot from={616} dur={26} bg={BLACK}><Full n="hand.jpg" word="الثقة." /></Shot>
    <Shot from={642} dur={22} bg={PAPER}><Line text="ومن هنا" /></Shot>
    <Shot from={664} dur={72} bg={BLACK}><Full n="tray.jpg" word="تبدأ الحكاية" sub="ويبدأ البيع." /></Shot>
    <Shot from={736} dur={58} bg={PAPER} hold><WhiteEnd tag="مونتاج • تصميم • عروض" /></Shot>
    <Grain />
  </AbsoluteFill>
);

// ---------- Brands and work ----------

const Logos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <At y={220}>
        <Words text="علامات" at={2} size={80} weight={400} />
        <Words text="وثقوا فينا" at={10} size={160} weight={900} color={NAVY} style={{ marginTop: -30 }} />
      </At>
      {Array.from({ length: 13 }, (_, i) => {
        const last = i === 12;
        const col = last ? 1 : i % 3;
        const row = Math.floor(i / 3);
        const p = pop(f, 30 + i * 6);
        return (
          <div key={i} style={{ position: "absolute", left: 60 + (2 - col) * 330, top: 620 + row * 220, width: 300, height: 195, background: "#fff", borderRadius: 26, boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, opacity: Math.min(1, p) }}>
            <Img src={src(`logo${i}.png`)} style={{ maxWidth: 260, maxHeight: 165, objectFit: "contain" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Full-bleed identity shots, cut on the beat.
const Identity: React.FC<{ title: string; shots: string[]; each: number }> = ({ title, shots, each }) => (
  <AbsoluteFill style={{ background: BLACK }}>
    {shots.map((n, i) => (
      <Sequenced key={n} from={i * each} dur={each}>
        <Flash n={n} />
      </Sequenced>
    ))}
    <At y={1560}>
      <Words text={title} at={2} size={96} weight={700} color="#fff" style={{ textShadow: "0 6px 30px rgba(0,0,0,.7)" }} />
    </At>
  </AbsoluteFill>
);

// Landscape shots sit sharp over a blurred copy of themselves, so nothing is upscaled to mush.
const Flash: React.FC<{ n: string }> = ({ n }) => {
  const f = useCurrentFrame();
  const punch = 1.14 - rise(f, 0, 9) * 0.14 + f * 0.002;
  return (
    <AbsoluteFill>
      <Pic n={n} style={{ inset: 0, width: 1080, height: 1920, filter: "blur(40px) brightness(.55)", transform: "scale(1.2)" }} />
      <Img src={src(n)} style={{ position: "absolute", left: 50, top: 300, width: 980, height: 1180, objectFit: "contain", transform: `scale(${punch})` }} />
    </AbsoluteFill>
  );
};

// Social work: posters on a turning 3D carousel.
const Carousel: React.FC = () => {
  const f = useCurrentFrame();
  const list = ["lav2.jpg", "eclat1.jpg", "blue2.jpg", "assaf1.jpg", "lav1.jpg", "eclat2.jpg", "blue1.jpg", "lav3.jpg"];
  const pos = interpolate(f, [0, 120], [0, 5.5], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 55%, #1C5A93, #0B0B0D)" }}>
      <At y={220}>
        <Words text="تصاميم سوشيال" at={4} size={110} weight={900} color="#fff" />
      </At>
      <div style={{ position: "absolute", inset: 0, perspective: 1700 }}>
        {list.map((n, i) => {
          const d = i - pos;
          return (
            <Img key={n} src={src(n)} style={{ position: "absolute", left: 240, top: 500, width: 600, height: 1060, objectFit: "cover", borderRadius: 34, boxShadow: "0 50px 100px rgba(0,0,0,.6)", transform: `translateX(${-d * 450}px) translateZ(${-Math.abs(d) * 330}px) rotateY(${Math.max(-1, Math.min(1, d)) * 38}deg)`, zIndex: 100 - Math.round(Math.abs(d) * 10), opacity: Math.abs(d) > 2.6 ? 0 : 1 }} />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const BrandsAd: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, fontFamily: FONT }}>
    <Audio src={staticFile("zawiya/brands.wav")} />
    <Shot from={0} dur={150} bg={PAPER}><Logos /></Shot>
    <Shot from={150} dur={90} bg={BLACK}>
      <Identity title="هوية كرم" each={18} shots={["car.jpg", "cups.jpg", "man1.jpg", "hand.jpg", "camel.jpg"]} />
    </Shot>
    <Shot from={240} dur={90} bg={BLACK}>
      <Identity title={"هوية Cofe\u00a0Cool"} each={18} shots={["shop.jpg", "cookie.jpg", "cold.jpg", "croissants.jpg", "iced.jpg"]} />
    </Shot>
    <Shot from={330} dur={126} bg={BLACK}><Carousel /></Shot>
    <Shot from={456} dur={84} bg={BLACK} hold>
      <EndCard line="خبرة «فاصلة» ورا زاوية." cta="أرسل لنا مشروعك" />
    </Shot>
    <Grain />
  </AbsoluteFill>
);
