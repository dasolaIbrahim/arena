// P02c Your name: step 2 of a new player's sign-up (account · name · location · preferences). Apple, Google and the social
// accounts bring a name, so it's filled in and says where it came from; a phone number or email starts empty. Then Location.
import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { en } from "@arena/copy";
import { Button, Input, buzz } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { AuthFrame } from "./AuthFrame";
import { providerOf, route } from "./finish";
import { param } from "./session";

const NAME_MAX = 40;

export function YourName() {
  const router = useRouter();
  const p = useLocalSearchParams<{ returnTo?: string; via?: string }>();
  const via = param(p.via);
  const provider = providerOf(via);
  const company = provider ? en.auth.company[provider] : undefined;
  // The name the account brought, if any: the helper only says "From your Google account" when there was one.
  const [from] = useState(() => (company ? useApp.getState().session?.user.name?.trim() ?? "" : ""));
  const [name, setName] = useState(from);
  const [touched, setTouched] = useState(false);
  const clean = name.trim().replace(/\s+/g, " ");

  const next = () => {
    if (!clean) { setTouched(true); return; }
    // TODO(api): PATCH /me { name }. Until the backend has it, the name lives in the session on this phone.
    const s = useApp.getState().session;
    if (s) useApp.getState().setSession({ ...s, user: { ...s.user, name: clean } });
    buzz("light");
    router.push(route("/location", { returnTo: param(p.returnTo) }));
  };

  return (
    <AuthFrame
      step={2}
      title={en.auth.nameTitle}
      actions={<Button variant="go" disabled={!clean} onPress={next}>{en.auth.continue}</Button>}
    >
      <View>
        <Input
          label={en.auth.nameLabel}
          value={name}
          onChangeText={setName}
          onBlur={() => setTouched(true)}
          helper={company && from ? en.auth.nameFrom(company) : en.auth.nameHelper}
          error={touched && !clean ? en.auth.nameError : undefined}
          maxLength={NAME_MAX}
          textContentType="name"
          autoComplete="name"
          autoCapitalize="words"
          autoFocus={!name}
          returnKeyType="next"
          onSubmitEditing={next}
        />
      </View>
    </AuthFrame>
  );
}
