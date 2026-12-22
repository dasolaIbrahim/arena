// The card a link will unfurl into, drawn in place at the width it is given: for screens that show what will be sent
// before it goes (the payment link, a tournament's invite), the same card the share sheet shows.
import { useState } from "react";
import { View } from "react-native";
import type { ShareItem, ShareSize } from "@arena/api";
import { SHARE_CANVAS, ShareCard } from "@arena/ui-native";

export function SharePreview({ item, size = "og" }: { item: ShareItem; size?: ShareSize }) {
  const [w, setW] = useState(0);
  const { width, height } = SHARE_CANVAS[size];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ alignSelf: "stretch", aspectRatio: width / height }}>
      {w > 0 && <ShareCard item={item} size={size} scale={w / width} />}
    </View>
  );
}
