// The owner's setup parts on the phone (owner start and Add arena, 22 Dec 2026): the summary card on Review, the photo
// grid and its picker, the pin picker, a select field, a text area, the price field, the hour stepper, the choice tile
// with a worked example, the arena row for Your arenas, and the owner's log-in link. All of them are in the phone kit
// (src/dev/kit/OwnerSetup.tsx). Tone steps, no outlines; transform and opacity motion on the one easing.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, TextInput, View, type LayoutChangeEvent } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, G, Path } from "react-native-svg";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { LinearTransition, ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { MARK_BOX, PinMark, svgA11y } from "@arena/brand/native";
import { en } from "@arena/copy";
import { time } from "@arena/format";
import { BottomSheet, Button, buzz, c, dur, ease, fadeIn, fadeOut, Icon, imageFade, photoUri, Press, radius, Row, Rows, space, stack, StatusBadge, T, type } from "@arena/ui-native";
import { canPickImages, pickImages } from "@/lib/pickImages";
import { FIRST_HOUR, LAST_HOUR, LIBRARY, LISTING_SYMBOL, MAX_PHOTOS, hhmm, metresBetween, type DraftPhoto, type LatLng, type MyArena } from "./arenas";

const A = en.merchant.addArena;
const settle = LinearTransition.duration(dur.change).easing(ease).reduceMotion(ReduceMotion.System);

// ── Review: what each step holds, one row each, with Change
export interface SummaryItem { key: string; label: string; value: string; error?: string; onChange: () => void }

/** One quiet container, one row per step: the step's name, what it holds, Change. A step with a problem says so in red. */
export function SummaryCard({ items }: { items: readonly SummaryItem[] }) {
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, paddingHorizontal: space[5] }}>
      <Rows>
        {items.map((it) => (
          <Row key={it.key} style={{ minHeight: 64, paddingVertical: space[4], gap: space[4], alignItems: "flex-start" }}>
            <View style={{ flex: 1, gap: stack.pair }}>
              <T v="caption" tone="secondary">{it.label}</T>
              {it.error ? (
                <Row style={{ gap: space[2] }} accessibilityRole="alert"><Icon name="alert" size={16} color={c.feedback.error} /><T v="body" tone="error" style={{ flex: 1 }}>{it.error}</T></Row>
              ) : <T v="body" numberOfLines={3}>{it.value}</T>}
            </View>
            <Press onPress={it.onChange} accessibilityLabel={`${A.change} ${it.label}`} style={{ minHeight: 44, marginVertical: -space[2], justifyContent: "center", paddingLeft: space[2] }}>
              <T v="label" tone="link">{A.change}</T>
            </Press>
          </Row>
        ))}
      </Rows>
    </View>
  );
}

// ── Fields
/** A field that opens a list (the area): it looks like an input, with a chevron, and opens a sheet. */
export function SelectField({ label, value, placeholder, error, onPress }: { label: string; value?: string; placeholder: string; error?: string; onPress: () => void }) {
  return (
    <View style={{ gap: space[2] }}>
      <T v="label" tone="secondary">{label}</T>
      <Press onPress={onPress} accessibilityLabel={`${label}, ${value || placeholder}`} accessibilityHint={error}
        style={{ height: 56, borderRadius: radius.md, backgroundColor: c.surface.base, borderWidth: 2, borderColor: error ? c.feedback.error : "transparent", paddingHorizontal: space[4] - 2, flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <T v="body" tone={value ? "primary" : "tertiary"} style={{ flex: 1 }} numberOfLines={1}>{value || placeholder}</T>
        <Icon name="down" size={20} color={c.text.secondary} />
      </Press>
      {error && <Row style={{ gap: space[2] }} accessibilityRole="alert"><Icon name="alert" size={16} color={c.feedback.error} /><T v="caption" tone="error">{error}</T></Row>}
    </View>
  );
}

/** Several lines (the description), with the count under it. The Input's box, taller. */
export function TextArea({ label, value, onChangeText, placeholder, max, error }: { label: string; value: string; onChangeText: (t: string) => void; placeholder?: string; max: number; error?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: space[2] }}>
      <T v="label" tone="secondary">{label}</T>
      <View style={{ minHeight: 112, borderRadius: radius.md, backgroundColor: c.surface.base, borderWidth: 2, borderColor: focus || error ? (error ? c.feedback.error : c.line.focus) : "transparent", paddingHorizontal: space[4] - 2, paddingVertical: space[3] }}>
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.text.tertiary} selectionColor={c.line.focus} multiline maxFontSizeMultiplier={1.3}
          accessibilityLabel={label} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={[type.body, { flex: 1, minHeight: 80, color: c.text.primary, textAlignVertical: "top", paddingVertical: 0 }, { outlineStyle: "none" } as object]} />
      </View>
      <Row style={{ gap: space[2] }} accessibilityRole={error ? "alert" : undefined}>
        {error && <Icon name="alert" size={16} color={c.feedback.error} />}
        <T v="caption" tone={error ? "error" : "secondary"} style={{ flex: 1 }}>{error ?? ""}</T>
        <T v="caption" tone={value.length > max ? "error" : "tertiary"} style={{ fontVariant: ["tabular-nums"] }}>{A.count(value.length, max)}</T>
      </Row>
    </View>
  );
}

/** Naira per hour: ₦ in front, digits only, grouped as you type. The value is kobo. */
export function PriceField({ label, helper, value, onChange, error }: { label: string; helper: string; value: number; onChange: (kobo: number) => void; error?: string }) {
  const [focus, setFocus] = useState(false);
  const shown = value > 0 ? Math.round(value / 100).toLocaleString("en-NG") : "";
  return (
    <View style={{ gap: space[2] }}>
      <T v="label" tone="secondary">{label}</T>
      <Row style={{ height: 56, gap: space[2], borderRadius: radius.md, backgroundColor: c.surface.base, borderWidth: 2, borderColor: focus || error ? (error ? c.feedback.error : c.line.focus) : "transparent", paddingHorizontal: space[4] - 2 }}>
        <T v="body" tone="secondary">₦</T>
        <TextInput value={shown} onChangeText={(t) => onChange(Math.min(99_999_999, Number(t.replace(/\D/g, "") || "0")) * 100)} keyboardType="number-pad"
          selectionColor={c.line.focus} maxFontSizeMultiplier={1.3} accessibilityLabel={label} accessibilityHint={error ?? helper} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={[type.body, { flex: 1, height: "100%", color: c.text.primary, paddingVertical: 0, fontVariant: ["tabular-nums"] }, { outlineStyle: "none" } as object]} />
        <T v="caption" tone="secondary">{en.arena.perHour}</T>
      </Row>
      <Row style={{ gap: space[2] }} accessibilityRole={error ? "alert" : undefined}>
        {error && <Icon name="alert" size={16} color={c.feedback.error} />}
        <T v="caption" tone={error ? "error" : "secondary"}>{error ?? helper}</T>
      </Row>
    </View>
  );
}

/** An hour of the day nudged one at a time: "Opens  −  6 am  +". The ends dim and stop. */
export function HourStepper({ label, value, onChange, min = FIRST_HOUR, max = LAST_HOUR }: { label: string; value: number; onChange: (h: number) => void; min?: number; max?: number }) {
  const set = (h: number) => { const n = Math.max(min, Math.min(max, h)); if (n !== value) { buzz("light"); onChange(n); } };
  const button = (icon: "minus" | "plus", step: number, off: boolean, a11y: string) => (
    <Press onPress={() => set(value + step)} disabled={off} accessibilityLabel={a11y} accessibilityState={{ disabled: off }}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: c.surface.raised }}>
      <Icon name={icon} size={20} color={off ? c.text.disabled : c.text.primary} />
    </Press>
  );
  return (
    <Row style={{ minHeight: 64, gap: space[3] }}>
      <T v="body" style={{ flex: 1 }}>{label}</T>
      {button("minus", -1, value <= min, A.earlierLabel(label))}
      <View accessibilityRole="summary" accessibilityLiveRegion="polite" accessibilityLabel={`${label}, ${time(hhmm(value))}`} style={{ minWidth: 88, alignItems: "center" }}>
        <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{time(hhmm(value))}</T>
      </View>
      {button("plus", 1, value >= max, A.laterLabel(label))}
    </Row>
  );
}

/**
 * One choice of a few, as a tile (payment mode, the cancellation preset): its name, the rule, then the worked example in
 * naira. Chosen steps up to the selected tone and the tick fades in; never an outline.
 */
export function ChoiceTile({ label, rule, example, selected, onPress }: { label: string; rule?: string; example?: string; selected: boolean; onPress: () => void }) {
  const on = useAnimatedStyle(() => ({ opacity: withTiming(selected ? 1 : 0, { duration: dur.feedback, easing: ease }) }), [selected]);
  return (
    <Press onPress={() => { buzz("light"); onPress(); }} accessibilityRole="radio" accessibilityState={{ checked: selected }} accessibilityLabel={[label, rule, example].filter(Boolean).join(", ")}
      style={{ minHeight: 64, paddingVertical: space[4], paddingLeft: space[5], paddingRight: space[4], borderRadius: radius.md, overflow: "hidden", flexDirection: "row", alignItems: "center", gap: space[4], backgroundColor: c.surface.base }}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.selected }, on]} />
      <View style={{ flex: 1, gap: space[1] }}>
        <T v="bodyStrong">{label}</T>
        {rule ? <T v="caption" tone="secondary">{rule}</T> : null}
        {example ? <T v="caption" style={{ fontVariant: ["tabular-nums"] }}>{example}</T> : null}
      </View>
      <Animated.View style={on}><Icon name="check" size={20} /></Animated.View>
    </Press>
  );
}

// ── Photos
/** The tile's photo, dimmed with its progress while it uploads, or with Try again when it didn't. */
function Tile({ p, name, n, total, cover, selected, big, onPress, onLongPress, onRetry }: {
  p: DraftPhoto; name: string; n: number; total: number; cover: boolean; selected: boolean; big?: boolean; onPress: () => void; onLongPress: () => void; onRetry: () => void;
}) {
  const ring = useAnimatedStyle(() => ({ opacity: withTiming(selected ? 1 : 0, { duration: dur.feedback, easing: ease }) }), [selected]);
  const label = `${A.photoAlt(name || A.namePlaceholder, n)}${cover ? `, ${A.cover}` : ""}, ${A.photoN(n, total)}`;
  return (
    <Press onPress={p.state === "failed" ? onRetry : onPress} onLongPress={p.state === "ready" ? onLongPress : undefined} delayLongPress={300}
      accessibilityLabel={p.state === "failed" ? `${label}. ${A.failed}. ${A.retry}` : label} accessibilityState={{ selected }}
      style={{ flex: 1, aspectRatio: big ? 4 / 3 : 1, borderRadius: big ? radius.md : radius.sm, overflow: "hidden", backgroundColor: c.surface.raised }}>
      <Image source={photoUri(p.url)} style={{ flex: 1, opacity: p.state === "ready" ? 1 : 0.4 }} contentFit="cover" transition={imageFade()} accessibilityLabel={p.alt} />
      {cover && p.state === "ready" && (
        <View style={{ position: "absolute", left: space[3], top: space[3] }}>
          <View style={{ paddingVertical: space[1], paddingHorizontal: space[3], borderRadius: radius.pill, backgroundColor: c.surface.inverse }}><T v="label" tone="inverse">{A.cover}</T></View>
        </View>
      )}
      {p.state === "uploading" && (
        <View style={{ position: "absolute", left: space[3], right: space[3], bottom: space[3], gap: space[1] }} accessibilityLiveRegion="polite">
          <T v="caption" style={{ fontVariant: ["tabular-nums"] }}>{A.uploading(p.progress)}</T>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: c.surface.selected, overflow: "hidden" }}>
            <View style={{ height: 4, width: "100%", backgroundColor: c.text.primary, transform: [{ scaleX: p.progress / 100 }], transformOrigin: "left" }} />
          </View>
        </View>
      )}
      {p.state === "failed" && (
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center", gap: space[1], padding: space[2] }}>
          <Icon name="alert" size={20} color={c.feedback.error} />
          <T v="caption" style={{ textAlign: "center" }}>{A.retry}</T>
        </View>
      )}
      {/* Picked up: a Signal edge, drawn inside the tile so nothing shifts. */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: big ? radius.md : radius.sm, borderWidth: 3, borderColor: c.line.focus }, ring]} />
    </Press>
  );
}

/**
 * The cover big on top, the rest three to a row, then Add. Hold (or tap) a photo to pick it up: a bar under the grid moves
 * it earlier or later, makes it the cover or removes it. Tiles slide to their new places on the one easing.
 */
export function PhotoGrid({ photos, name, error, onChange, onAdd, onRetry }: {
  photos: readonly DraftPhoto[]; name: string; error?: string; onChange: (next: DraftPhoto[], removed?: DraftPhoto) => void; onAdd: () => void; onRetry: (id: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const i = photos.findIndex((p) => p.id === picked);
  useEffect(() => { if (picked && i < 0) setPicked(null); }, [picked, i]);
  const move = (to: number) => {
    if (i < 0 || to < 0 || to >= photos.length) return;
    const next = [...photos];
    const [p] = next.splice(i, 1);
    next.splice(to, 0, p!);
    buzz("light");
    onChange(next);
  };
  const remove = () => { if (i < 0) return; const p = photos[i]!; setPicked(null); onChange(photos.filter((x) => x.id !== p.id), p); };
  const pick = (id: string) => { buzz("light"); setPicked((x) => (x === id ? null : id)); };
  const full = photos.length >= MAX_PHOTOS;
  const [cover, ...rest] = photos;
  const cells: ReactNode[] = rest.map((p, k) => (
    <Animated.View key={p.id} layout={settle} entering={fadeIn(dur.change)} exiting={fadeOut(dur.feedback)} style={{ width: "31.5%" }}>
      <Tile p={p} name={name} n={k + 2} total={photos.length} cover={false} selected={picked === p.id} onPress={() => pick(p.id)} onLongPress={() => pick(p.id)} onRetry={() => onRetry(p.id)} />
    </Animated.View>
  ));
  if (cover && !full) {
    cells.push(
      <Animated.View key="add" layout={settle} style={{ width: "31.5%" }}>
        <Press onPress={onAdd} accessibilityLabel={A.addPhotos} style={{ aspectRatio: 1, borderRadius: radius.sm, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center", gap: space[2] }}>
          <Icon name="plus" size={24} color={c.text.secondary} />
          <T v="caption" tone="secondary">{A.addPhotos}</T>
        </Press>
      </Animated.View>,
    );
  }
  return (
    <View style={{ gap: space[3] }}>
      {cover ? (
        <Animated.View key={cover.id} layout={settle}>
          <Tile p={cover} name={name} n={1} total={photos.length} cover selected={picked === cover.id} big onPress={() => pick(cover.id)} onLongPress={() => pick(cover.id)} onRetry={() => onRetry(cover.id)} />
        </Animated.View>
      ) : (
        <Press onPress={onAdd} accessibilityLabel={A.addPhotos} accessibilityHint={error}
          style={{ aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center", gap: space[3], borderWidth: 2, borderColor: error ? c.feedback.error : "transparent" }}>
          <Icon name="gallery" size={32} color={c.text.secondary} />
          <T v="bodyStrong">{A.addPhotos}</T>
          <T v="caption" tone="secondary">{A.photosNote}</T>
        </Press>
      )}
      {cells.length > 0 && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], justifyContent: "flex-start" }}>{cells}</View>}
      {i >= 0 ? (
        <Animated.View entering={fadeIn(dur.change)} style={{ gap: space[3], padding: space[4], borderRadius: radius.md, backgroundColor: c.surface.base }}>
          <Row style={{ gap: space[2] }}>
            <T v="caption" tone="secondary" style={{ flex: 1 }}>{A.photoN(i + 1, photos.length)}</T>
            <Button variant="ghost" size="s" full={false} onPress={remove}>{A.remove}</Button>
          </Row>
          <Row style={{ gap: space[2] }}>
            <Press onPress={() => move(i - 1)} disabled={i === 0} accessibilityLabel={A.earlier} accessibilityState={{ disabled: i === 0 }}
              style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: c.surface.raised }}>
              <Icon name="back" size={20} color={i === 0 ? c.text.disabled : c.text.primary} />
            </Press>
            <Press onPress={() => move(i + 1)} disabled={i === photos.length - 1} accessibilityLabel={A.later} accessibilityState={{ disabled: i === photos.length - 1 }}
              style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: c.surface.raised }}>
              <Icon name="chevron" size={20} color={i === photos.length - 1 ? c.text.disabled : c.text.primary} />
            </Press>
            <View style={{ flex: 1 }} />
            {i > 0 && <Button variant="secondary" size="s" full={false} onPress={() => move(0)}>{A.makeCover}</Button>}
          </Row>
        </Animated.View>
      ) : error || photos.length > 1 ? (
        // Empty, the Add tile says it already; one photo is marked Cover. From two on, how to move them.
        <Row style={{ gap: space[2] }} accessibilityRole={error ? "alert" : undefined}>
          {error && <Icon name="alert" size={16} color={c.feedback.error} />}
          <T v="caption" tone={error ? "error" : "secondary"}>{error ?? `${A.photosNote} · ${A.photosHint}`}</T>
        </Row>
      ) : null}
    </View>
  );
}

/** The phone's library, three to a row: tap to pick (numbered in order), then Add. Photos already on the arena are ticked and stay.
 *  The first square opens the owner's own pictures (owner, 23 Dec 2026: "you should be able to use ypur own pictures here also");
 *  what they choose joins the grid at the front, already picked. */
export function PhotoPicker({ open, onClose, taken, room, onAdd }: { open: boolean; onClose: () => void; taken: readonly string[]; room: number; onAdd: (picked: { url: string; alt: string }[]) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const [mine, setMine] = useState<{ url: string; alt: string }[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setSel([]); setMine([]); } }, [open]);
  const all = [...mine, ...LIBRARY];
  const toggle = (url: string) => { buzz("light"); setSel((s) => (s.includes(url) ? s.filter((x) => x !== url) : s.length < room ? [...s, url] : s)); };
  const full = sel.length >= room;
  const fromPhone = async () => {
    buzz("light");
    setBusy(true);
    try {
      const urls = await pickImages({ max: room - sel.length });
      if (urls.length) {
        setMine((m) => [...urls.map((url) => ({ url, alt: A.picker.yours })), ...m]);
        setSel((s) => [...s, ...urls].slice(0, room));
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <BottomSheet open={open} onClose={onClose} title={A.picker.title} closeLabel={en.menu.close}
      footer={<Button variant="go" disabled={sel.length === 0} onPress={() => { onAdd(sel.map((u) => all.find((p) => p.url === u)!)); onClose(); }}>{sel.length ? A.picker.add(sel.length) : A.picker.pick}</Button>}>
      <T v="caption" tone="secondary">{A.picker.left(Math.max(0, room - sel.length))}</T>
      <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {canPickImages && (
          <Press onPress={() => void fromPhone()} disabled={busy || full} accessibilityRole="button" accessibilityLabel={A.picker.fromPhone} accessibilityState={{ disabled: busy || full, busy }}
            style={{ width: "31.5%", aspectRatio: 1, borderRadius: radius.sm, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center", gap: space[2], padding: space[2], opacity: full ? 0.4 : 1 }}>
            <Icon name="gallery" size={24} color={c.text.primary} />
            <T v="caption" style={{ textAlign: "center" }}>{A.picker.fromPhone}</T>
          </Press>
        )}
        {all.map((p) => {
          const had = taken.includes(p.url);
          const k = sel.indexOf(p.url);
          const off = had || (k < 0 && sel.length >= room);
          return (
            <Press key={p.url} onPress={() => toggle(p.url)} disabled={off} accessibilityRole="checkbox" accessibilityState={{ checked: had || k >= 0, disabled: off }} accessibilityLabel={p.alt}
              style={{ width: "31.5%", aspectRatio: 1, borderRadius: radius.sm, overflow: "hidden", backgroundColor: c.surface.raised }}>
              <Image source={photoUri(p.url)} alt={p.alt ?? ""} style={{ flex: 1, opacity: off && !had ? 0.4 : had ? 0.5 : 1 }} contentFit="cover" />
              {(k >= 0 || had) && (
                <View style={{ position: "absolute", right: space[2], top: space[2], width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: had ? c.surface.inverse : c.action.go.bg }}>
                  {had ? <Icon name="check" size={16} color={c.text.inverse} /> : <T v="label" style={{ color: c.action.go.fg }}>{k + 1}</T>}
                </View>
              )}
            </Press>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}

// ── The pin
/** The map box spans about 900 m across; the 200 m check-in ring is drawn to that scale. */
const SPAN_M = 900;
const MAP_H = 232;
const TIP_X = (24 - MARK_BOX.x) / MARK_BOX.w;
const PIN_H = 44;
const PIN_W = (PIN_H * MARK_BOX.w) / MARK_BOX.h;
const STEP_M = 10;

/** Quiet streets in the map box, as the night map draws them: three heavier, five lighter. */
function Streets() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 342 232" preserveAspectRatio="xMidYMid slice" {...svgA11y()}>
      <G fill="none" stroke={c.line.default} strokeLinecap="round">
        <G strokeWidth={6}>
          <Path d="M-10 84C80 74 200 102 352 80" />
          <Path d="M110-10C96 80 128 160 104 242" />
          <Path d="M-10 172C90 166 220 190 352 164" />
        </G>
        <G strokeWidth={3} opacity={0.7}>
          <Path d="M236-10C230 70 262 160 246 242" />
          <Path d="M-10 28C120 22 230 40 352 22" />
          <Path d="M30-10C40 90 18 170 34 242" />
          <Path d="M304-10C298 90 318 150 312 242" />
          <Path d="M-10 128C120 122 230 136 352 120" />
        </G>
      </G>
    </Svg>
  );
}

/**
 * The arena's pin on a quiet map: drag anywhere on the map and the pin follows the finger 1:1 from where it was, lifted a
 * little while it moves; it lands where you let go. The ring is check-in's 200 m. Screen readers move it 10 m at a time.
 */
export function PinPicker({ value, origin, onChange }: { value: LatLng; origin: LatLng; onChange: (v: LatLng) => void }) {
  const [w, setW] = useState(0);
  const mpp = w ? SPAN_M / w : 3;
  const cos = Math.cos((origin.lat * Math.PI) / 180);
  const toPx = (v: LatLng) => ({ x: ((v.lng - origin.lng) * 111_320 * cos) / mpp, y: (-(v.lat - origin.lat) * 110_540) / mpp });
  const target = toPx(value);
  const x = useSharedValue(target.x);
  const y = useSharedValue(target.y);
  const lift = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  useEffect(() => { x.value = target.x; y.value = target.y; }, [target.x, target.y, x, y]);
  const bx = w / 2 - PIN_W;
  const by = MAP_H / 2 - PIN_H;
  const commit = (px: number, py: number) => { buzz("light"); onChange({ lat: origin.lat - (py * mpp) / 110_540, lng: origin.lng + (px * mpp) / (111_320 * cos) }); };
  const pan = Gesture.Pan()
    .minDistance(1)
    .onBegin(() => { sx.value = x.value; sy.value = y.value; lift.value = withTiming(1, { duration: dur.feedback, easing: ease }); })
    .onUpdate((e) => {
      x.value = Math.max(-bx, Math.min(bx, sx.value + e.translationX));
      y.value = Math.max(-by, Math.min(by, sy.value + e.translationY));
    })
    .onEnd(() => { runOnJS(commit)(x.value, y.value); })
    .onFinalize(() => { lift.value = withTiming(0, { duration: dur.change, easing: ease }); });
  const ringR = 200 / mpp;
  const pinStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value - lift.value * 6 }] }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }], opacity: 1 - lift.value * 0.4 }));
  const nudge = (dx: number, dy: number) => {
    const p = toPx(value);
    commit(Math.max(-bx, Math.min(bx, p.x + dx / mpp)), Math.max(-by, Math.min(by, p.y + dy / mpp)));
  };
  const M = A.pinMove;
  return (
    <GestureDetector gesture={pan}>
      <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} accessibilityRole="adjustable" accessibilityLabel={`${A.pinLabel}. ${A.pinHint}`}
        accessibilityActions={[{ name: "north", label: M.north }, { name: "south", label: M.south }, { name: "east", label: M.east }, { name: "west", label: M.west }, { name: "increment", label: M.north }, { name: "decrement", label: M.south }]}
        onAccessibilityAction={(e) => { const n = e.nativeEvent.actionName; if (n === "north" || n === "increment") nudge(0, -STEP_M); else if (n === "south" || n === "decrement") nudge(0, STEP_M); else if (n === "east") nudge(STEP_M, 0); else if (n === "west") nudge(-STEP_M, 0); }}
        style={{ height: MAP_H, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface.base, cursor: "grab" } as object}>
        <Streets />
        {w > 0 && (
          <>
            <Animated.View pointerEvents="none" style={[{ position: "absolute", left: w / 2 - ringR, top: MAP_H / 2 - ringR, width: ringR * 2, height: ringR * 2 }, ringStyle]}>
              <Svg width={ringR * 2} height={ringR * 2} {...svgA11y()}>
                <Circle cx={ringR} cy={ringR} r={ringR - 1} fill={c.status.live.bg} stroke={c.line.strong} strokeWidth={1} strokeDasharray="4 6" />
              </Svg>
            </Animated.View>
            <Animated.View pointerEvents="none" style={[{ position: "absolute", left: w / 2 - PIN_W * TIP_X, top: MAP_H / 2 - PIN_H }, pinStyle]}>
              <PinMark size={PIN_H} dot="live" />
            </Animated.View>
          </>
        )}
      </View>
    </GestureDetector>
  );
}

/** Under the map: how far the pin has moved from the address, and the way back. */
export function PinNote({ value, origin, onReset }: { value: LatLng; origin: LatLng; onReset: () => void }) {
  const moved = Math.round(metresBetween(origin, value));
  return (
    <Row style={{ gap: space[3], minHeight: 44 }}>
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="caption" tone="secondary">{moved >= 5 ? A.pinMoved(moved) : A.pinHint}</T>
        <T v="caption" tone="tertiary">{A.pinRadius}</T>
      </View>
      {moved >= 5 && (
        <Press onPress={onReset} accessibilityRole="button" style={{ minHeight: 44, justifyContent: "center", paddingLeft: space[2] }}>
          <T v="label" tone="link">{A.pinReset}</T>
        </Press>
      )}
    </Row>
  );
}

// ── Your arenas
/** An arena in Your arenas: its photo, name, area, and its listing status as a symbol and a word. The whole row edits it. */
export function MyArenaRow({ arena: a, onPress }: { arena: MyArena; onPress: () => void }) {
  const word = en.merchant.arenas.status[a.status];
  return (
    <Press onPress={onPress} accessibilityLabel={`${a.name}, ${a.area}, ${word}`} style={{ minHeight: 80, paddingVertical: space[4], flexDirection: "row", alignItems: "center", gap: space[4] }}>
      <View style={{ width: 56, height: 56, borderRadius: radius.xs, overflow: "hidden", backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
        {a.photo ? <Image source={photoUri(a.photo.url, 56)} alt={a.photo.alt ?? ""} style={{ width: 56, height: 56, opacity: a.status === "hidden" ? 0.5 : 1 }} contentFit="cover" /> : <Icon name="pitch" size={24} color={c.text.secondary} />}
      </View>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="bodyStrong" numberOfLines={1}>{a.name}</T>
        <T v="caption" tone="secondary" numberOfLines={1}>{[a.area, en.sport[a.sport]].filter(Boolean).join(" · ")}</T>
      </View>
      <StatusBadge status={LISTING_SYMBOL[a.status]}>{word}</StatusBadge>
    </Press>
  );
}

/** The quiet second door on P27 and the owner sign-up: "Have an owner account? Log in". */
export function OwnerLoginLink({ onPress }: { onPress: () => void }) {
  const S = en.merchant.start;
  return (
    <Press onPress={onPress} accessibilityRole="link" accessibilityLabel={`${S.haveAccount} ${S.logIn}`}
      style={{ minHeight: 44, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: space[1] }}>
      <T v="body" tone="secondary">{S.haveAccount}</T>
      <T v="bodyStrong" tone="link">{S.logIn}</T>
    </Press>
  );
}

/** The area list in a sheet (the Location step's pattern): one tap picks and closes. */
export function AreaSheet({ open, onClose, areas, value, onPick }: { open: boolean; onClose: () => void; areas: readonly string[]; value: string; onPick: (a: string) => void }) {
  const list = useMemo(() => [...areas], [areas]);
  return (
    <BottomSheet open={open} onClose={onClose} title={A.areaPick} closeLabel={en.menu.close}>
      <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
        <Rows>
          {list.map((a) => (
            <Press key={a} onPress={() => { buzz("light"); onPick(a); onClose(); }} accessibilityRole="radio" accessibilityState={{ checked: a === value }}
              style={{ minHeight: 52, flexDirection: "row", alignItems: "center", gap: space[3] }}>
              <T v="body" style={{ flex: 1 }}>{a}</T>
              {a === value && <Icon name="check" size={20} />}
            </Press>
          ))}
        </Rows>
      </ScrollView>
    </BottomSheet>
  );
}
