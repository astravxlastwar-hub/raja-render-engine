import React from "react";
import { Composition, registerRoot } from "remotion";
import { PosRonda, POSRONDA_FRAMES } from "../../videos/pos-ronda/PosRonda";
const Root: React.FC = () => (
  <>
    <Composition id="PosRonda" component={PosRonda} durationInFrames={POSRONDA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
