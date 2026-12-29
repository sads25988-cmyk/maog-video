import React from "react";
import { Composition, continueRender, delayRender, registerRoot, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { CAFE_FRAMES, CafeAd } from "./CafeAd";
import { CHAT_FRAMES, ChatAd } from "./ChatAd";
import { DECK_FRAMES, DeckAd } from "./DeckAd";
import { BRANDS_FRAMES, BrandsAd, WHY_FRAMES, WhiteRef } from "./WhiteRef";
import { SERVICES_FRAMES, ServicesAd } from "./Services";
import { BLUE_FRAMES, BlueAd } from "./Blue";
import { FASLAH_FRAMES, Faslah } from "./Faslah";
import { FPS, H, W } from "./kit";

// Thmanyah Sans is not committed: copy the woff2 files into public/zawiya/font/.
const handle = delayRender("fonts");
Promise.all(
  Object.entries({ Light: "300", Regular: "400", Medium: "500", Bold: "700", Black: "900" }).map(([name, weight]) =>
    loadFont({ family: "Thmanyah", weight, url: staticFile(`zawiya/font/thmanyah-sans-${name}.woff2`) }),
  ),
).then(() => continueRender(handle));

const Root: React.FC = () => (
  <>
    <Composition id="Faslah" component={Faslah} defaultProps={{ handle: "" }} durationInFrames={FASLAH_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="BlueAd" component={BlueAd} durationInFrames={BLUE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ServicesAd" component={ServicesAd} durationInFrames={SERVICES_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="WhiteRef" component={WhiteRef} durationInFrames={WHY_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="BrandsAd" component={BrandsAd} durationInFrames={BRANDS_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CafeAd" component={CafeAd} durationInFrames={CAFE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ChatAd" component={ChatAd} durationInFrames={CHAT_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="DeckAd" component={DeckAd} durationInFrames={DECK_FRAMES} fps={FPS} width={W} height={H} />
  </>
);

registerRoot(Root);
