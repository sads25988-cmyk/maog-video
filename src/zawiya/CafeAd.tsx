// Video 1 — white editorial style: the cafe owner whose ad got three views.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, Backdrop, EndCard, GREY, Grain, SKY, Shot, WHITE, Words, clamp, pop, rise } from "./kit";

export const CAFE_FRAMES = 525;

const Cup: React.FC<{ size: number }> = ({ size }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      {[70, 100, 130].map((x, i) => (
        <path
          key={x}
          d={`M${x} 70 q ${Math.sin(f / 8 + i) * 14} -18 0 -34 q ${-Math.sin(f / 8 + i) * 14} -16 0 -30`}
          stroke={SKY}
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
        />
      ))}
      <path d="M45 88 H155 L142 158 Q138 172 122 172 H78 Q62 172 58 158Z" fill={WHITE} />
      <path d="M152 100 q34 2 24 28 q-8 20 -36 18" stroke={WHITE} strokeWidth={11} fill="none" />
    </svg>
  );
};

const shadow = "0 40px 90px rgba(10,30,60,.22)";

const Post: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 700,
        left: 200,
        width: 680,
        borderRadius: 48,
        background: "#fff",
        boxShadow: shadow,
        padding: 34,
        transform: `perspective(1600px) rotateY(${-14 + rise(f, 0, 60) * 14}deg) translateY(${(1 - pop(f, 6)) * 500}px)`,
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 700, color: BLACK }}>كوفي أبو فهد</div>
      <div style={{ marginTop: 18, height: 560, borderRadius: 30, background: BLACK, position: "relative" }}>
        <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", color: WHITE, fontSize: 56, fontWeight: 900 }}>
          عرض خاااص!!
        </div>
        <div style={{ position: "absolute", top: 150, left: 145 }}>
          <Cup size={320} />
        </div>
        <div style={{ position: "absolute", bottom: 30, width: "100%", textAlign: "center", color: SKY, fontSize: 30, fontWeight: 500 }}>
          حياكم الله ويانا • خصم • قهوة • حلا
        </div>
      </div>
    </div>
  );
};

const ListCard: React.FC<{ title: string; items: string[]; good?: boolean }> = ({ title, items, good }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 520,
        left: 130,
        width: 820,
        height: 900,
        borderRadius: 56,
        background: good ? "#fff" : "#ECEBE7",
        boxShadow: shadow,
        transform: `perspective(1800px) rotateY(${(1 - rise(f, 0, 24)) * (good ? -55 : 55)}deg) rotate(${good ? 1.5 : -1.5}deg)`,
      }}
    >
      <div
        style={{
          margin: "60px auto 30px",
          width: "max-content",
          padding: "8px 50px 18px",
          borderRadius: 18,
          background: good ? SKY : BLACK,
          color: good ? BLACK : WHITE,
          fontSize: 60,
          fontWeight: 900,
          transform: `scale(${pop(f, 6)})`,
        }}
      >
        {title}
      </div>
      {items.map((it, i) => {
        const t = rise(f, 16 + i * 14);
        return (
          <div
            key={it}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 30,
              margin: "66px 70px 0",
              fontSize: 54,
              fontWeight: 500,
              color: BLACK,
              opacity: t,
              filter: `blur(${(1 - t) * 14}px)`,
              transform: `translateX(${(1 - t) * -90}px)`,
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                flexShrink: 0,
                borderRadius: 40,
                background: good ? SKY : BLACK,
                color: good ? BLACK : WHITE,
                textAlign: "center",
                lineHeight: "64px",
                fontSize: 40,
                fontWeight: 900,
              }}
            >
              {good ? "✓" : "✕"}
            </div>
            {it}
          </div>
        );
      })}
    </div>
  );
};

const Views: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.min(3, Math.floor(interpolate(f, [4, 28], [0, 3.9], clamp)));
  return (
    <>
      <At y={430}>
        <div style={{ fontSize: 640, fontWeight: 900, lineHeight: 1.1, color: BLACK }}>{["٠", "١", "٢", "٣"][n]}</div>
        <div style={{ fontSize: 90, fontWeight: 500, color: GREY }}>مشاهدات</div>
      </At>
      <At y={1320}>
        <Words text="وحدة منها أبو فهد." at={34} size={72} />
      </At>
    </>
  );
};

const Comments: React.FC = () => {
  const f = useCurrentFrame();
  const list = [
    ["وين موقعكم؟", 140],
    ["أبي هالقهوة الحين", 260],
    ["منشن للي بيعزمني", 110],
    ["فاتحين بعد العشا؟", 230],
  ] as const;
  return (
    <AbsoluteFill>
      <Backdrop />
      <At y={270}>
        <Words text="نفس الكوفي." size={96} weight={900} color={WHITE} />
        <Words text="زاوية ثانية." at={12} size={96} weight={900} color={SKY} />
      </At>
      <At y={620}>
        <div style={{ transform: `scale(${pop(f, 14)})` }}>
          <Cup size={520} />
        </div>
      </At>
      {list.map(([t, x], i) => (
        <div
          key={t}
          style={{
            position: "absolute",
            top: 1180 + i * 135,
            right: x,
            padding: "16px 40px 24px",
            borderRadius: 50,
            background: "rgba(255,255,255,.95)",
            fontSize: 46,
            fontWeight: 500,
            color: BLACK,
            boxShadow: shadow,
            transform: `scale(${pop(f, 30 + i * 9)})`,
          }}
        >
          {t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const CafeAd: React.FC = () => (
  <AbsoluteFill style={{ background: WHITE }}>
    <Audio src={staticFile("zawiya/cafe.wav")} />
    <Shot from={0} dur={81} bg={WHITE}>
      <At y={300}>
        <Words text="أبو فهد نزّل إعلان" at={4} size={84} />
        <Words text="للكوفي" at={18} size={150} weight={900} />
      </At>
      <Post />
    </Shot>
    <Shot from={81} dur={75} bg={WHITE}>
      <Views />
    </Shot>
    <Shot from={156} dur={81} bg={WHITE}>
      <ListCard title="الزبون ما يبي" items={["كلمة «خصم» بأكبر خط", "سبع معلومات في صورة", "«حياكم الله ويانا»"]} />
    </Shot>
    <Shot from={237} dur={81} bg={WHITE}>
      <ListCard good title="يبي" items={["يشوف القهوة تنصبّ", "يعرف وينكم", "يشتهيها الحين"]} />
    </Shot>
    <Shot from={318} dur={108} bg={BLACK}>
      <Comments />
    </Shot>
    <Shot from={426} dur={99} bg={BLACK} hold>
      <EndCard line="زبونك يمرّ بثانية. نوقّفه." cta="أرسل لنا إعلانك" />
    </Shot>
    <Grain />
  </AbsoluteFill>
);
