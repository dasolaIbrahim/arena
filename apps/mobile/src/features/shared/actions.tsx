// Two web gaps that made buttons look dead (owner, 19 Dec 2026: "most buttons accross the user app isnt woeking"):
// Back on a page opened straight from a link or a reload has no history to return to, and desktop browsers have no
// share sheet. Back now falls back to a sensible screen; Share copies the text and says so.
import { Platform, Share, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";
import { en } from "@arena/copy";
import { Toast, gutter, space } from "@arena/ui-native";

/** Back, or `fallback` when this page was opened directly and there is nothing to go back to. */
export function useGoBack(fallback: Href = "/home") {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(fallback));
}

type Note = { id: number; message: string } | null;

/** One short app-wide note (link copied and the like), shown by `NoteHost`. */
export const useNote = create<{ note: Note; show: (message: string) => void; hide: () => void }>((set) => ({
  note: null,
  show: (message) => set({ note: { id: Date.now(), message } }),
  hide: () => set({ note: null }),
}));

/** The phone's share sheet. A browser without one gets the text on its clipboard and a note saying so. */
export async function shareText(message: string) {
  if (Platform.OS !== "web") {
    await Share.share({ message }).catch(() => undefined);
    return;
  }
  const nav = typeof navigator === "undefined" ? undefined : navigator;
  if (nav && typeof nav.share === "function") {
    try {
      await nav.share({ text: message });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  try {
    await nav?.clipboard.writeText(message);
    useNote.getState().show(en.core.share.copied);
  } catch {
    useNote.getState().show(en.core.share.cantCopy);
  }
}

/** Where the note appears: low on the screen, clear of the tab bar and the bottom action bars. */
export function NoteHost() {
  const insets = useSafeAreaInsets();
  const note = useNote((s) => s.note);
  const hide = useNote((s) => s.hide);
  if (!note) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: gutter, right: gutter, bottom: insets.bottom + space[20] + space[8] }}>
      <Toast key={note.id} tone="info" onDismiss={hide}>{note.message}</Toast>
    </View>
  );
}
