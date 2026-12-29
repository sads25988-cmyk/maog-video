// Video 3 — fast kinetic style: a student the night before the graduation presentation.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, BLACK, Backdrop, EndCard, GREY, Grain, Mark, SKY, Shot, WHITE, Words, clamp, pop, rise, typed } from "./kit";

export const DECK_FRAMES = 606;

const Lock: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #1b2533, #0B0B0D 70%)" }}>
      <div style={{ position: "absolute", top: 200, left: 170, width: 740, height: 1520, borderRadius: 110, border: "14px solid #2a2a2e", background: "linear-gradient(#10263f, #0B0B0D)", transform: `rotate(${interpolate(f, [0, 66], [-7, -2])}deg)` }}>
        <div style={{ marginTop: 90, textAlign: "center", color: GREY, fontSize: 40 }}>الثلاثاء</div>
        <div style={{ textAlign: "center", color: WHITE, fontSize: 260, fontWeight: 900, direction: "ltr", lineHeight: 1.2 }}>١:٥٤</div>
        <div style={{ margin: "80px 40px 0", borderRadius: 44, background: "rgba(255,255,255,.93)", padding: "30px 40px 40px", transform: `scale(${pop(f, 12)})` }}>
          <div style={{ fontSize: 34, color: GREY }}>تذكير</div>
          <div style={{ fontSize: 58, fontWeight: 900, color: BLACK }}>عرض التخرج ٨ الصبح 😐</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Note: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 78], [1.25, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#fff", transform: `scale(${zoom})` }}>
      <div style={{ position: "absolute", top: 560, right: 90, left: 90, color: BLACK }}>
        <div style={{ fontSize: 120, fontWeight: 900 }}>عرضي</div>
        <div style={{ fontSize: 60, fontWeight: 500, lineHeight: 1.9 }}>
          {typed("٤٣ سلايد.", f, 6, 0.5)}
          <br />
          {typed("كلها كلام.", f, 28, 0.6)}
          <br />
          {typed("وأنا بنفسي ما أبي أقراها.", f, 48, 1)}
          <span style={{ color: SKY, opacity: f % 14 < 8 ? 1 : 0 }}>|</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Wall: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: WHITE, overflow: "hidden" }}>
      {Array.from({ length: 13 }, (_, i) => (
        <div key={i} style={{ position: "absolute", top: i * 160 - 80, width: 3000, left: -960 + (i % 2 ? 1 : -1) * f * 9, fontSize: 130, fontWeight: 900, color: "rgba(11,11,13,.13)", whiteSpace: "nowrap", textAlign: "center" }}>
          كلام كلام كلام كلام كلام كلام
        </div>
      ))}
      <At y={790}>
        <div style={{ fontSize: 330, fontWeight: 900, color: BLACK, lineHeight: 1.1, transform: `scale(${pop(f, 8)}) rotate(-5deg)`, background: SKY, padding: "0 60px 60px", borderRadius: 40 }}>
          زحمة
        </div>
      </At>
    </AbsoluteFill>
  );
};

const Steps: React.FC = () => {
  const f = useCurrentFrame();
  const steps = ["ترسل لنا محتواك", "نرتّبه ونصمّمه", "تقدّمه وأنت مرتاح"];
  return (
    <AbsoluteFill style={{ background: "#ECEBE7" }}>
      <div style={{ position: "absolute", top: 520, left: 90, right: 90, height: 860, borderRadius: 60, background: "#fff", boxShadow: "0 40px 90px rgba(10,30,60,.18)", transform: `translateY(${(1 - rise(f, 0, 20)) * 500}px)` }}>
        <div style={{ position: "absolute", right: 116, top: 190, width: 8, height: interpolate(f, [14, 60], [0, 480], clamp), background: SKY }} />
        {steps.map((s, i) => (
          <div key={s} style={{ position: "absolute", top: 130 + i * 240, right: 60, display: "flex", alignItems: "center", gap: 46 }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: SKY, color: BLACK, fontSize: 60, fontWeight: 900, textAlign: "center", lineHeight: "106px", transform: `scale(${pop(f, 10 + i * 20)})` }}>
              {["١", "٢", "٣"][i]}
            </div>
            <Words text={s} at={14 + i * 20} size={58} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Slide: React.FC<{ after: boolean }> = ({ after }) => (
  <div style={{ position: "absolute", inset: 0, background: after ? BLACK : "#fff", padding: 50, direction: "rtl" }}>
    {after ? (
      <>
        <div style={{ color: WHITE, fontSize: 70, fontWeight: 900 }}>المشكلة</div>
        <div style={{ color: SKY, fontSize: 190, fontWeight: 900, lineHeight: 1.3 }}>٣ أسباب</div>
        <div style={{ display: "flex", gap: 24, marginTop: 30 }}>
          {["الوقت", "التكلفة", "الجهد"].map((t) => (
            <div key={t} style={{ flex: 1, background: "#1b1d22", color: WHITE, borderRadius: 24, textAlign: "center", fontSize: 40, fontWeight: 700, padding: "30px 0 44px" }}>
              {t}
            </div>
          ))}
        </div>
      </>
    ) : (
      <>
        <div style={{ color: "#333", fontSize: 40, fontWeight: 700 }}>المشكلة وأسبابها بالتفصيل</div>
        {Array.from({ length: 15 }, (_, i) => (
          <div key={i} style={{ height: 14, marginTop: 24, borderRadius: 6, background: "#b9b9b9", width: `${100 - ((i * 17) % 23)}%` }} />
        ))}
      </>
    )}
  </div>
);

const BeforeAfter: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = interpolate(f, [30, 54], [0, 100], clamp);
  return (
    <AbsoluteFill>
      <Backdrop />
      <At y={380}>
        <div style={{ fontSize: 110, fontWeight: 900, color: f < 42 ? WHITE : SKY }}>{f < 42 ? "قبل" : "بعد"}</div>
      </At>
      <div style={{ position: "absolute", top: 660, left: 60, width: 960, height: 640, borderRadius: 36, overflow: "hidden", transform: `perspective(1600px) rotateX(${(1 - rise(f, 0, 30)) * 40}deg) scale(${1 + pop(f, 54) * 0.03})`, boxShadow: "0 60px 120px rgba(0,0,0,.6)" }}>
        <Slide after={false} />
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${100 - wipe}%)` }}>
          <Slide after />
        </div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${100 - wipe}%`, width: 10, background: SKY, boxShadow: `0 0 40px ${SKY}`, opacity: wipe > 0 && wipe < 100 ? 1 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

const Claim: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <At y={620}>
        <Words text="المحتوى منك" size={130} weight={900} color={WHITE} />
        <Words text="والشكل علينا" at={18} size={130} weight={900} color={SKY} />
        <div style={{ marginTop: 90, transform: `rotate(${f * 1.5}deg)` }}>
          <Mark size={220} at={26} color={SKY} />
        </div>
      </At>
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{ at: number; y: number; who: string; text: string; mine?: boolean }> = ({ at, y, who, text, mine }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: y, [mine ? "left" : "right"]: 80, maxWidth: 820, borderRadius: 56, background: mine ? SKY : "#fff", padding: "28px 52px 44px", boxShadow: "0 30px 70px rgba(10,30,60,.2)", transform: `scale(${pop(f, at)})` }}>
      <div style={{ fontSize: 36, color: mine ? BLACK : GREY, fontWeight: 700 }}>{who}</div>
      <div style={{ fontSize: 64, color: BLACK, fontWeight: 900 }}>{text}</div>
    </div>
  );
};

export const DeckAd: React.FC = () => (
  <AbsoluteFill style={{ background: BLACK }}>
    <Audio src={staticFile("zawiya/deck.wav")} />
    <Shot from={0} dur={66} bg={BLACK}>
      <Lock />
    </Shot>
    <Shot from={66} dur={78} bg="#fff">
      <Note />
    </Shot>
    <Shot from={144} dur={45} bg={WHITE}>
      <Wall />
    </Shot>
    <Shot from={189} dur={81} bg="#ECEBE7">
      <Steps />
    </Shot>
    <Shot from={270} dur={84} bg={BLACK}>
      <BeforeAfter />
    </Shot>
    <Shot from={354} dur={66} bg={BLACK}>
      <Claim />
    </Shot>
    <Shot from={420} dur={93} bg="#ECEBE7">
      <Bubble at={6} y={650} who="الدكتور" text="مين صمّم لك العرض؟" />
      <Bubble at={38} y={950} who="أنت" text="ليه.. فيه شي؟" mine />
      <Bubble at={62} y={1250} who="الدكتور" text="أبي رقمه." />
    </Shot>
    <Shot from={513} dur={93} bg={BLACK} hold>
      <EndCard line="عرضك يستاهل زاوية أحلى." cta="أرسل محتواك" />
    </Shot>
    <Grain />
  </AbsoluteFill>
);
