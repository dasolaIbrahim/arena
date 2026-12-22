"use client";
// A01 Team sign-in: one centred card, the lockup, one button. Workspace SSO only (docs/screens/admin_and_public.md); no
// password, no phone. The demo signs in as the fixture admin (Kemi). `?fresh=1` clears the session, as /m/start?fresh does.
// The `admin_not_on_team` scenario shows the one error a team member can hit.
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { Logo } from "@arena/brand";
import { en } from "@arena/copy";
import { Icon, ProviderButton, Skeleton, cx } from "@arena/ui-web";
import { AdminError, signInWithWorkspace } from "./data";
import { useAdminSession, writeSession } from "./session";
import s from "./signin.module.css";

const A = en.admin;

export function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const fresh = params.get("fresh") === "1";
  const session = useAdminSession();
  const [error, setError] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);

  // The hub's card arrives with ?fresh=1: a clean start for whoever sits down.
  useEffect(() => {
    if (fresh) {
      writeSession(null);
      setCleared(true);
    }
  }, [fresh]);
  // Already signed in: straight to the console.
  useEffect(() => {
    if (!fresh && session) router.replace("/admin/overview");
  }, [fresh, session, router]);

  const signIn = useMutation({
    mutationFn: signInWithWorkspace,
    onSuccess: () => router.push("/admin/overview"),
    onError: (e) => setError(e instanceof AdminError ? A.signIn.notOnTeam : e instanceof ApiError ? en.errors[e.code] : A.signIn.failed),
  });

  return (
    <main className={s.gate}>
      <div className={s.card}>
        <Logo size={26} />
        <div className={s.words}>
          <h1 className={cx("t-display-m", s.title)}>{A.signIn.title}</h1>
          <p className={cx("t-body", s.line)}>{A.signIn.line}</p>
        </div>
        <ProviderButton
          provider="google"
          label={A.signIn.button}
          loading={signIn.isPending}
          loadingLabel={A.signIn.connecting}
          onClick={() => { setError(null); signIn.mutate(); }}
          className={s.button}
        />
        <p className={cx("t-caption", s.status, error && s.error)} role={error ? "alert" : "status"} aria-live="polite">
          {error && <Icon name="alert" size={16} className={s.statusIcon} />}
          {error ?? (cleared ? A.signIn.signedOut : "")}
        </p>
      </div>
    </main>
  );
}

/** The card's shape while the URL's search params load (the static export needs the Suspense boundary). */
export function SignInSkeleton() {
  return (
    <main className={s.gate} aria-busy="true">
      <div className={s.card}>
        <Skeleton width={120} height={26} />
        <div className={s.words}>
          <Skeleton width={260} height={30} />
          <Skeleton width={300} height={20} />
        </div>
        <Skeleton height={56} radius="var(--radius-md)" />
      </div>
    </main>
  );
}
