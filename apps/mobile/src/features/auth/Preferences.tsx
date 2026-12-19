// P05 Preferences: the last sign-up step. What you play, how you book (on your own, with a team, or both) and when.
// Every part is optional and "Skip for now" goes straight on; Profile's "Your game" row reopens it (`?edit=1`) with the
// saved choices, a Save button and no skip.
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, type PlayStyle, type PlayTime, type PlayerPrefs, type Sport } from "@arena/api";
import { en } from "@arena/copy";
import { SPORT_ICON } from "@arena/icons";
import { Button, Chip, Icon, Rise, Row, SegmentedControl, T, buzz, c, dur, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { useApp } from "@/lib/store";
import { useScenarios } from "@/dev/ScenarioSheet";
import { AuthFrame } from "./AuthFrame";
import { PREF_SPORTS, PREF_STYLES, PREF_TIMES, SPORT_LABEL, STYLE_LABEL, TIME_LABEL, toggle } from "./prefs";
import { afterAuth, param } from "./session";

/** A labelled group that settles in after the headline, one beat after the group above it. */
function Group({ label, index, children }: { label: string; index: number; children: ReactNode }) {
  return (
    <Rise delay={dur.feedback * (index + 1)} style={{ gap: stack.item }}>
      <T v="label" tone="secondary" accessibilityRole="header">{label}</T>
      {children}
    </Rise>
  );
}

/** Keeps a picked list in the order it's shown, so the saved prefs and the summary read the same every time. */
const ordered = <V,>(all: readonly V[], picked: readonly V[]) => all.filter((v) => picked.includes(v));

export function Preferences() {
  const router = useRouter();
  const qc = useQueryClient();
  const p = useLocalSearchParams<{ returnTo?: string; edit?: string }>();
  const returnTo = param(p.returnTo) || undefined;
  const edit = param(p.edit) === "1";
  const offline = useScenarios().has("offline");
  const saved = useApp((s) => s.session?.user.prefs);
  const x = en.core.prefs;

  const [sports, setSports] = useState<Sport[]>(saved?.sports ?? []);
  const [times, setTimes] = useState<PlayTime[]>(saved?.times ?? []);
  // Unset until the player taps it; the control can't show "nothing", so it rests on Both, the neutral answer.
  const [style, setStyle] = useState<PlayStyle | undefined>(saved?.style);
  const chosen = sports.length > 0 || times.length > 0 || style !== undefined;

  const leave = () => {
    if (!edit) router.replace(afterAuth(returnTo));
    else if (router.canGoBack()) router.back();
    else router.replace("/profile");
  };

  const save = useMutation({
    mutationFn: (prefs: PlayerPrefs) => api().auth.savePrefs(prefs),
    onSuccess: (user) => {
      const session = useApp.getState().session;
      if (session) useApp.getState().setSession({ ...session, user });
      void qc.invalidateQueries({ queryKey: keys.me });
      buzz("success");
      leave();
    },
  });
  const failure = save.error instanceof ApiError ? en.errors[save.error.code] : save.error ? en.errors.server_error : undefined;
  const submit = () => save.mutate({ sports: ordered(PREF_SPORTS, sports), times: ordered(PREF_TIMES, times), ...(style ? { style } : {}) });

  return (
    <AuthFrame
      step={edit ? undefined : 4}
      title={edit ? x.editTitle : x.title}
      lede={edit ? undefined : x.lede}
      scroll
      onBack={edit ? leave : "router"}
      actions={
        <>
          {failure && (
            <Row style={{ gap: space[2] }} accessibilityRole="alert">
              <Icon name="alert" size={16} color={c.feedback.error} />
              <T v="caption" tone="error" style={{ flex: 1 }}>{failure}</T>
            </Row>
          )}
          <Button variant="go" loading={save.isPending} disabled={!chosen || offline} reason={offline ? en.errors.offline : undefined} onPress={submit}>
            {edit ? x.save : x.done}
          </Button>
          {!edit && <Button variant="ghost" onPress={leave}>{x.skip}</Button>}
        </>
      }
    >
      <View style={{ gap: stack.group }}>
        <Group label={x.sportsLabel} index={0}>
          <Row style={{ flexWrap: "wrap", gap: space[2] }}>
            {PREF_SPORTS.map((s) => (
              <Chip key={s} icon={SPORT_ICON[s]} selected={sports.includes(s)} onPress={() => setSports((v) => toggle(v, s))}>{SPORT_LABEL[s]}</Chip>
            ))}
          </Row>
        </Group>
        <Group label={x.styleLabel} index={1}>
          <SegmentedControl label={x.styleLabel} options={PREF_STYLES.map((s) => ({ value: s, label: STYLE_LABEL[s] }))} value={style} onChange={setStyle} />
        </Group>
        <Group label={x.timesLabel} index={2}>
          <Row style={{ flexWrap: "wrap", gap: space[2] }}>
            {PREF_TIMES.map((t) => (
              <Chip key={t} selected={times.includes(t)} onPress={() => setTimes((v) => toggle(v, t))}>{TIME_LABEL[t]}</Chip>
            ))}
          </Row>
        </Group>
      </View>
    </AuthFrame>
  );
}
