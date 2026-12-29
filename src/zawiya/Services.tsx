// What Zawiya does, shown rather than told: one scene per service.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, EndCard, FONT, Grain, Mark, SKY, Sequenced, Shot, WHITE, Words, clamp, pop, rise } from "./kit";
import { Carousel, Identity } from "./WhiteRef";

export const SERVICES_FRAMES = 600;

const PAPER = "#FBFBFC";
const NAVY = "#14284B";
const SHADOW = "0 40px 80px rgba(20,40,75,.28)";
const src = (n: string) => staticFile(`zawiya/work/${n}.jpg`);

const Title: React.FC<{ text: string; color?: string }> = ({ text, color = NAVY }) => (
  <At y={230}>
    <Words text={text} at={2} size={118} weight={900} color={color} />
  </At>
);

const Intro: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <At y={580}>
      <Mark size={260} at={0} color={NAVY} />
      <div style={{ height: 70 }} />
      <Words text="وش نسوي؟" at={12} size={170} weight={900} color={NAVY} />
    </At>
  </AbsoluteFill>
);

const Face: React.FC<{ kind: number }> = ({ kind }) => {
  const f = useCurrentFrame();
  const bars = [0.45, 0.7, 0.55, 0.95];
  if (kind === 0) {
    return (
      <div style={{ position: "absolute", inset: 0, background: BLACK, padding: 56 }}>
        <div style={{ color: SKY, fontSize: 36, fontWeight: 500 }}>مشروع التخرج</div>
        <div style={{ color: WHITE, fontSize: 92, fontWeight: 900, marginTop: 70, lineHeight: 1.4 }}>فكرتنا في دقيقة</div>
        <div style={{ position: "absolute", left: -90, bottom: -90, transform: `rotate(${f}deg)` }}>
          <Mark size={320} at={-30} color={SKY} />
        </div>
      </div>
    );
  }
  if (kind === 1) {
    return (
      <div style={{ position: "absolute", inset: 0, background: "#fff", padding: 56 }}>
        <div style={{ color: NAVY, fontSize: 58, fontWeight: 900 }}>النتائج</div>
        <div style={{ position: "absolute", left: 56, right: 56, bottom: 50, height: 330, display: "flex", alignItems: "flex-end", gap: 36 }}>
          {bars.map((h, i) => (
            <div key={i} style={{ flex: 1, height: `${h * rise(f, 20 + i * 4, 20) * 100}%`, background: i === 3 ? NAVY : SKY, borderRadius: 16 }} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: SKY, padding: 56 }}>
      <div style={{ color: BLACK, fontSize: 58, fontWeight: 900 }}>خطة العمل</div>
      <div style={{ display: "flex", gap: 24, marginTop: 100 }}>
        {["البحث", "التصميم", "التنفيذ"].map((t, i) => (
          <div key={t} style={{ flex: 1, height: 240, background: "#fff", borderRadius: 24, textAlign: "center", fontSize: 40, fontWeight: 700, color: NAVY, paddingTop: 40, transform: `scale(${pop(f, 40 + i * 5)})` }}>
            <div style={{ fontSize: 80, fontWeight: 900 }}>{["١", "٢", "٣"][i]}</div>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
};

// Presentations: three slides deal themselves out, then one steps forward at a time.
const Decks: React.FC = () => {
  const f = useCurrentFrame();
  const front = Math.min(2, Math.floor(f / 40));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Title text="عروض تقديمية" />
      {[0, 1, 2].map((i) => {
        const on = i === front;
        return (
          <div key={i} style={{ position: "absolute", left: 60, top: 600 + i * 330, width: 960, height: 540, borderRadius: 30, overflow: "hidden", boxShadow: SHADOW, zIndex: on ? 5 : i, transform: `translateX(${(1 - pop(f, i * 5)) * (i % 2 ? -1200 : 1200)}px) scale(${on ? 1 : 0.84}) rotate(${on ? 0 : (i - 1) * 4}deg)` }}>
            <Face kind={i} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const CLIPS = ["car", "cold", "man3", "croissants", "cookie", "man2", "iced", "cups"];

// Montage: an editing desk with the preview cutting to the playhead.
const Editing: React.FC = () => {
  const f = useCurrentFrame();
  const clip = CLIPS[Math.floor(f / 14) % CLIPS.length];
  return (
    <AbsoluteFill style={{ background: "#0E1014" }}>
      <Title text="مونتاج" color={WHITE} />
      <div style={{ position: "absolute", left: 190, top: 500, width: 700, height: 840, borderRadius: 30, overflow: "hidden", boxShadow: "0 0 90px rgba(152,211,243,.35)" }}>
        <Img src={src(clip)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.02 + (f % 14) * 0.008})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, height: 380, overflow: "hidden", direction: "ltr" }}>
        <div style={{ position: "absolute", left: 540 - f * 12, top: 0, display: "flex", gap: 6 }}>
          {Array.from({ length: 22 }, (_, i) => (
            <Img key={i} src={src(CLIPS[i % CLIPS.length])} style={{ width: 162, height: 170, objectFit: "cover", borderRadius: 14, border: `3px solid ${SKY}` }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 540 - f * 12, top: 200, display: "flex", gap: 7, alignItems: "center", height: 120 }}>
          {Array.from({ length: 260 }, (_, i) => (
            <div key={i} style={{ width: 8, borderRadius: 4, flexShrink: 0, background: "#2f6ea6", height: 16 + Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.31)) * 100 }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 537, top: 0, width: 6, height: 340, background: "#fff", boxShadow: "0 0 20px #fff" }} />
      </div>
    </AbsoluteFill>
  );
};

// CV: the page builds line by line (placeholders only, no real person).
const Cv: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Title text="سيرة ذاتية" />
      <div style={{ position: "absolute", left: 190, top: 540, width: 700, height: 990, background: "#fff", borderRadius: 24, boxShadow: SHADOW, overflow: "hidden", transform: `translateY(${(1 - pop(f, 0)) * 900}px) rotate(${interpolate(f, [0, 55], [-4, -1], clamp)}deg)` }}>
        <div style={{ height: 240, background: NAVY, position: "relative" }}>
          <div style={{ position: "absolute", right: 56, top: 56, width: 128, height: 128, borderRadius: 80, background: SKY }} />
          <div style={{ position: "absolute", right: 220, top: 76, width: 320, height: 34, borderRadius: 20, background: "#fff" }} />
          <div style={{ position: "absolute", right: 220, top: 136, width: 210, height: 22, borderRadius: 20, background: SKY }} />
        </div>
        {["الخبرات", "التعليم", "المهارات"].map((t, s) => (
          <div key={t} style={{ padding: "36px 56px 0" }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: NAVY }}>{t}</div>
            {[0.95, 0.78, 0.6].map((w, i) => (
              <div key={i} style={{ height: 18, borderRadius: 10, marginTop: 22, background: "#DDE3EA", width: `${w * rise(f, 6 + s * 8 + i * 3, 12) * 100}%` }} />
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ServicesAd: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, fontFamily: FONT }}>
    <Audio src={staticFile("zawiya/services.wav")} />
    <Shot from={0} dur={54} bg={PAPER}><Intro /></Shot>
    <Shot from={54} dur={126} bg={PAPER}><Decks /></Shot>
    <Shot from={180} dur={120} bg="#0E1014"><Editing /></Shot>
    <Shot from={300} dur={90} bg={BLACK}>
      <Sequenced from={0} dur={90}><Carousel /></Sequenced>
    </Shot>
    <Shot from={390} dur={70} bg={BLACK}>
      <Identity title="هويات بصرية" each={14} shots={["car", "cups", "shop", "cold", "hand"].map((n) => `${n}.jpg`)} />
    </Shot>
    <Shot from={460} dur={56} bg={PAPER}><Cv /></Shot>
    <Shot from={516} dur={84} bg={BLACK} hold>
      <EndCard line="عروض • مونتاج • تصميم • هويات" cta="أرسل طلبك" />
    </Shot>
    <Grain />
  </AbsoluteFill>
);
