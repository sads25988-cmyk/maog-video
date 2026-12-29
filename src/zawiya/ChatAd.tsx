// Video 2 — dark chat-UI style: a daughter orders an ad for her mum's maamoul.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, Cursor, EndCard, GREY, Grain, Mark, SKY, Shot, WHITE, Words, clamp, pop, rise, typed } from "./kit";

export const CHAT_FRAMES = 555;

const Glow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(45% 30% at ${20 + Math.sin(f / 22) * 18}% 30%, rgba(152,211,243,.33), transparent),
          radial-gradient(50% 30% at ${85 - Math.sin(f / 28) * 14}% 72%, rgba(46,120,190,.45), transparent), ${BLACK}`,
      }}
    />
  );
};

const light = `radial-gradient(90% 60% at 10% 0%, ${SKY} 0%, #cfeafb 40%, #ECEBE7 75%)`;
const glass: React.CSSProperties = {
  background: "rgba(255,255,255,.07)",
  border: "2px solid rgba(255,255,255,.16)",
  boxShadow: "0 40px 90px rgba(0,0,0,.5)",
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = rise(f, 8, 24);
  const press = interpolate(f, [34, 37, 42], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: light }}>
      <div style={{ position: "absolute", top: 760, left: 370, width: 340, height: 340, borderRadius: 80, background: BLACK, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${(1 - t) * -30 - 8}deg) scale(${pop(f, 0) * (1 - press * 0.1)})` }}>
        <Mark size={210} />
      </div>
      <Cursor x={1000 - t * 390} y={1650 - t * 640} press={press} />
    </AbsoluteFill>
  );
};

const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const msg = "أبي إعلان لمعمول أمي، وما عندي إلا صورة من الجوال";
  const text = typed(msg, f, 10, 0.9);
  const done = 10 + Math.ceil(msg.length / 0.9);
  const press = interpolate(f, [done + 12, done + 15, done + 20], [0, 1, 0], clamp);
  const sent = rise(f, done + 16, 14);
  const zoom = interpolate(f, [0, 30, done, done + 20], [1.3, 1.08, 1.08, 1], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Glow />
      <At y={420}>
        <Words text="نورة، الساعة ١٢ بالليل" size={60} color={GREY} weight={500} />
      </At>
      <div
        style={{
          ...glass,
          position: "absolute",
          left: 70,
          right: 70,
          top: 900 - sent * 260,
          minHeight: 190,
          borderRadius: 60,
          padding: "34px 48px",
          color: WHITE,
          fontSize: 52,
          fontWeight: 500,
          lineHeight: 1.6,
          background: sent > 0.5 ? SKY : glass.background,
          ...(sent > 0.5 ? { color: BLACK } : {}),
        }}
      >
        {text}
        {sent < 0.5 && f % 16 < 9 ? <span style={{ color: SKY }}>|</span> : null}
      </div>
      <div style={{ position: "absolute", left: 100, top: 1150, width: 120, height: 120, borderRadius: 70, background: WHITE, color: BLACK, fontSize: 70, textAlign: "center", lineHeight: "112px", transform: `scale(${1 - press * 0.2})`, opacity: 1 - sent }}>
        ↑
      </div>
      <Cursor x={interpolate(f, [done - 8, done + 10], [700, 150], clamp)} y={interpolate(f, [done - 8, done + 10], [1600, 1200], clamp)} press={press} />
    </AbsoluteFill>
  );
};

const Reply: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Glow />
      <div style={{ position: "absolute", top: 700, right: 100, display: "flex", alignItems: "center", gap: 26, transform: `scale(${pop(f, 2)})` }}>
        <Mark size={90} />
        <span style={{ fontSize: 46, color: WHITE, fontWeight: 700 }}>زاوية</span>
      </div>
      <div style={{ ...glass, position: "absolute", top: 850, right: 100, borderRadius: 60, padding: "30px 60px 42px", color: WHITE, fontSize: 90, fontWeight: 900, minWidth: 260, textAlign: "center" }}>
        {f < 24 ? (
          <span>{[0, 1, 2].map((i) => <span key={i} style={{ opacity: (f + i * 4) % 16 < 8 ? 1 : 0.25 }}>•</span>)}</span>
        ) : (
          <Words text="تكفينا 👌" at={24} size={90} weight={900} color={WHITE} />
        )}
      </div>
    </AbsoluteFill>
  );
};

const Panels: React.FC = () => {
  const f = useCurrentFrame();
  const tags = ["الفكرة", "التصوير بالذكاء", "المونتاج"];
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Glow />
      {tags.map((t, i) => {
        const p = rise(f, i * 22, 20);
        return (
          <div
            key={t}
            style={{
              ...glass,
              position: "absolute",
              top: 380 + i * 410,
              left: 140 + (i % 2) * 60,
              width: 740,
              height: 340,
              borderRadius: 60,
              backgroundImage: "radial-gradient(70% 100% at 100% 100%, rgba(152,211,243,.45), transparent)",
              opacity: p,
              transform: `perspective(1400px) rotateY(${(1 - p) * 70 + (i % 2 ? 10 : -10)}deg) translateX(${(1 - p) * (i % 2 ? 600 : -600)}px)`,
            }}
          >
            <div style={{ position: "absolute", top: 100, right: i % 2 ? -50 : 260, background: SKY, color: BLACK, fontSize: 72, fontWeight: 900, padding: "6px 44px 22px", borderRadius: 16, whiteSpace: "nowrap", transform: `scale(${pop(f, i * 22 + 10)})` }}>
              {t}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Maamoul: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cy={r * 0.25} rx={r * 1.05} ry={r * 0.9} fill="#000" opacity={0.3} />
    <circle r={r} fill="#C9913F" />
    <circle r={r * 0.86} fill="#E3B265" />
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d={`M0 ${-r * 0.2} Q ${r * 0.16} ${-r * 0.5} 0 ${-r * 0.78} Q ${-r * 0.16} ${-r * 0.5} 0 ${-r * 0.2}`} fill="#C48A38" transform={`rotate(${i * 36})`} />
    ))}
    <circle r={r * 0.16} fill="#B57A2C" />
    {Array.from({ length: 14 }, (_, i) => (
      <circle key={i} cx={Math.cos(i * 2.4) * r * 0.65 * ((i % 5) / 5 + 0.3)} cy={Math.sin(i * 2.4) * r * 0.65 * ((i % 4) / 4 + 0.3)} r={3} fill="#FFF7E8" />
    ))}
  </g>
);

const Phone: React.FC = () => {
  const f = useCurrentFrame();
  const up = rise(f, 0, 24);
  return (
    <AbsoluteFill style={{ background: light }}>
      <At y={230}>
        <Words text="وهذا اللي طلع" size={70} at={6} />
      </At>
      <div style={{ position: "absolute", top: 390 + (1 - up) * 1200, left: 210, width: 660, height: 1300, borderRadius: 100, background: BLACK, border: "14px solid #2a2a2e", overflow: "hidden", transform: `rotate(${(1 - up) * 14}deg)`, boxShadow: "0 60px 120px rgba(0,0,0,.35)" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(80% 45% at 50% 62%, #5a3a17, #0B0B0D)" }} />
        <div style={{ position: "absolute", top: 110, width: "100%" }}>
          <Words text="معمول أم نورة" at={14} size={80} weight={900} color={WHITE} />
          <Words text="يذوب قبل ما تبرد القهوة" at={26} size={42} weight={500} color={SKY} />
        </div>
        <svg width={632} height={800} style={{ position: "absolute", top: 360 }}>
          <g transform={`translate(316 370) scale(${1 + f * 0.0015}) translate(-316 -370)`}>
            <ellipse cx={316} cy={430} rx={290} ry={190} fill="#F1EEE6" />
            <ellipse cx={316} cy={430} rx={250} ry={158} fill="#E2DDD1" />
            <Maamoul x={220} y={400} r={100} />
            <Maamoul x={420} y={420} r={104} />
            <Maamoul x={318} y={495} r={112} />
            <Maamoul x={320} y={330} r={95} />
          </g>
        </svg>
        <div style={{ position: "absolute", bottom: 60, left: 130, right: 130, borderRadius: 60, background: WHITE, color: BLACK, textAlign: "center", fontSize: 44, fontWeight: 700, padding: "10px 0 22px", transform: `scale(${pop(f, 40)})` }}>
          اطلبي الآن
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Orders: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Glow />
      <At y={250}>
        <Words text="بعد يومين…" size={66} color={GREY} />
      </At>
      {["أبي علبتين للخميس", "عندكم توصيل؟", "احجزوا لي ٣ كراتين"].map((t, i) => (
        <div key={t} style={{ ...glass, position: "absolute", top: 440 + i * 190, left: 100, right: 100, borderRadius: 44, padding: "26px 44px 34px", color: WHITE, fontSize: 48, fontWeight: 500, transform: `scale(${pop(f, 6 + i * 10)})` }}>
          <span style={{ color: SKY, fontWeight: 900 }}>طلب جديد </span>— {t}
        </div>
      ))}
      <div style={{ position: "absolute", top: 1180, left: 80, right: 80, borderRadius: 50, background: SKY, padding: "30px 48px 46px", color: BLACK, transform: `scale(${pop(f, 58)}) rotate(-2deg)` }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>أمي ❤️</div>
        <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.5 }}>وقفي الإعلان.. خلصت العجينة!</div>
      </div>
    </AbsoluteFill>
  );
};

export const ChatAd: React.FC = () => (
  <AbsoluteFill style={{ background: BLACK }}>
    <Audio src={staticFile("zawiya/chat.wav")} />
    <Shot from={0} dur={48} bg={BLACK}>
      <Intro />
    </Shot>
    <Shot from={48} dur={108} bg={BLACK}>
      <Ask />
    </Shot>
    <Shot from={156} dur={60} bg={BLACK}>
      <Reply />
    </Shot>
    <Shot from={216} dur={87} bg={BLACK}>
      <Panels />
    </Shot>
    <Shot from={303} dur={63} bg={BLACK}>
      <Phone />
    </Shot>
    <Shot from={366} dur={96} bg={BLACK}>
      <Orders />
    </Shot>
    <Shot from={462} dur={93} bg={BLACK} hold>
      <EndCard line="صورة من جوالك تكفي نبدأ." cta="اطلب إعلانك" />
    </Shot>
    <Grain />
  </AbsoluteFill>
);
