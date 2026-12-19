// Text on a photo: the brand's one scrim (book p 11), Black from 0% to 72% over the lower 55% of the picture and flat
// for the last 15%. Only under text or the logo, never as a tint over the whole photo.
import { useId } from "react";
import { StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { image } from "@arena/tokens";

const s = image.scrim;

export function PhotoScrim() {
  // Each scrim gets its own gradient id: on the web every <svg> shares one document.
  const id = `scrim-${useId().replace(/:/g, "")}`;
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 1 1" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={1 - s.coverage} stopColor={s.color} stopOpacity={s.from} />
          <Stop offset={1 - s.flatTail} stopColor={s.color} stopOpacity={s.to} />
          <Stop offset={1} stopColor={s.color} stopOpacity={s.to} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="1" height="1" fill={`url(#${id})`} />
    </Svg>
  );
}
