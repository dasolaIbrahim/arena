"use client";
// W16 Settings & support: six tabs (business · contacts · sign-in · CSV upload · email players · chat with ARENA), one
// shown at a time, the choice in the URL hash (/m/settings#support) so a link opens the right one. Owners log in with
// their phone number or email and a password, or Google, Apple or a social account (owner, 22 Dec 2026, 14:10: "all uses
// passeword .. no OTP"; about 14:54: phone or email in one field): the sign-in tab changes the phone or email (confirmed
// with the password) or the password, and lists the devices.
// The CSV, email and support tabs live in SettingsParts.tsx.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Contact, ContactRole } from "@arena/mocks";
import { en } from "@arena/copy";
import { clock, phone as phoneFmt, when } from "@arena/format";
import type { SignInId } from "@arena/api";
import { Avatar, Button, Input, PasswordField, PhoneOrEmailField, SideDrawer, Skeleton, blankPhoneOrEmail, cx, type PhoneOrEmail } from "@arena/ui-web";
import { errorCode, undoAction, useOwnerAction } from "../data";
import {
  changePassword, changeSignIn, removeContact, restoreContact, saveBusiness, saveContact, signOutDevice, signOutOthers, toE164, useSettings,
  type Business, type SettingsView,
} from "../data-account";
import { emailOk } from "../data-start";
import { Form, PageHead, Panel, QueryState, SectionHead, Select, pairClass } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import { CsvTab, EmailTab, SupportTab, TabLayout } from "./SettingsParts";
import sh from "../shared.module.css";
import s from "./settings.module.css";

const S = en.merchantWeb.settingsDesk;
const W = en.merchantWeb;
export type Tab = keyof typeof S.tabs;
const TABS = Object.keys(S.tabs) as Tab[];
const isTab = (x: string): x is Tab => (TABS as string[]).includes(x);

/** The tab in the URL hash, kept in step with Back and Forward. */
function useHashTab(): [Tab, (t: Tab) => void] {
  const [tab, setTab] = useState<Tab>("business");
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); if (isTab(h)) setTab(h); };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = (t: Tab) => { setTab(t); history.replaceState(null, "", `#${t}`); };
  return [tab, go];
}

export function Settings() {
  const q = useSettings();
  const [tab, setTab] = useHashTab();
  return (
    <QueryState q={q} skeleton={<SettingsSkeleton />}>
      {(d) => (
        <div className={s.page}>
          <PageHead title={S.title} />
          <TabBar tab={tab} onChange={setTab} />
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={s.tabPanel} key={tab}>
            {tab === "business" && <BusinessTab key={JSON.stringify(d.business)} d={d} />}
            {tab === "contacts" && <ContactsTab d={d} />}
            {tab === "security" && <SecurityTab d={d} />}
            {tab === "csv" && <CsvTab />}
            {tab === "email" && <EmailTab d={d} />}
            {tab === "support" && <SupportTab d={d} />}
          </div>
        </div>
      )}
    </QueryState>
  );
}

/** Tabs as a quiet row: the chosen one steps up a tone. Arrow keys, Home and End move along it (WAI-ARIA tabs). */
function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const refs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const list = useRef<HTMLDivElement>(null);
  // On a narrow screen the tab row scrolls; keep the open tab in view (centred) without moving the page.
  useEffect(() => {
    const box = list.current, el = refs.current[tab];
    if (!box || !el || box.scrollWidth <= box.clientWidth) return;
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    box.scrollLeft += r.left - b.left - (b.width - r.width) / 2;
  }, [tab]);
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.indexOf(tab);
    const next = e.key === "ArrowRight" ? TABS[(i + 1) % TABS.length] : e.key === "ArrowLeft" ? TABS[(i - 1 + TABS.length) % TABS.length] : e.key === "Home" ? TABS[0] : e.key === "End" ? TABS[TABS.length - 1] : null;
    if (!next) return;
    e.preventDefault();
    onChange(next);
    refs.current[next]?.focus();
  };
  return (
    <div ref={list} role="tablist" aria-label={S.tabsLabel} className={s.tabs} onKeyDown={key}>
      {TABS.map((t) => (
        <button
          key={t}
          ref={(el) => { refs.current[t] = el; }}
          type="button"
          role="tab"
          id={`tab-${t}`}
          aria-selected={t === tab}
          aria-controls={`panel-${t}`}
          tabIndex={t === tab ? 0 : -1}
          className={cx("t-label", s.tab, t === tab && s.tabOn)}
          onClick={() => onChange(t)}
        >
          {S.tabs[t]}
        </button>
      ))}
    </div>
  );
}

// ── Business
function BusinessTab({ d }: { d: SettingsView }) {
  const ui = useMerchantUi();
  const saved = JSON.stringify(d.business);
  const [b, setB] = useState<Business>(d.business);
  const [touched, setTouched] = useState(false);
  const dirty = JSON.stringify(b) !== saved;
  const errors = { name: b.name.trim() ? undefined : S.business.needName, address: b.address.trim() ? undefined : S.business.needAddress };
  const valid = !errors.name && !errors.address;
  const save = useOwnerAction(saveBusiness, (r) => ui.showToast(S.business.saved, { undo: undoAction(saveBusiness, r.was) }), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const set = (k: keyof Business) => (e: { target: { value: string } }) => setB((x) => ({ ...x, [k]: e.target.value }));
  return (
    <TabLayout title={S.business.title} line={S.business.line}>
      <Panel>
        <Form onSubmit={() => { setTouched(true); if (valid && dirty) save.mutate([{ name: b.name.trim(), legalName: b.legalName.trim(), rcNumber: b.rcNumber.trim(), address: b.address.trim() }]); }}>
          <Input label={S.business.name} value={b.name} onChange={set("name")} error={touched ? errors.name : undefined} />
          <div className={cx(pairClass, s.pairTop)}>
            <Input label={S.business.legal} value={b.legalName} onChange={set("legalName")} />
            <Input label={S.business.rc} value={b.rcNumber} onChange={set("rcNumber")} helper={S.business.rcHelper} />
          </div>
          <Input label={S.business.address} value={b.address} onChange={set("address")} error={touched ? errors.address : undefined} />
          <div className={s.formFoot}>
            <Button type="submit" variant="go" size="m" id="save-business" loading={save.isPending} disabled={!dirty} reason={dirty ? undefined : S.business.nothing}>{S.business.save}</Button>
          </div>
        </Form>
      </Panel>
    </TabLayout>
  );
}

// ── Contacts
const ROLES: ContactRole[] = ["owner", "manager", "pitch"];
type Draft = { id?: string; role: ContactRole; name: string; phone: string; email: string };

function ContactsTab({ d }: { d: SettingsView }) {
  const ui = useMerchantUi();
  const [draft, setDraft] = useState<Draft | null>(null);
  const closeDraft = useCallback(() => setDraft(null), []);
  const remove = useOwnerAction(removeContact, (r) => ui.showToast(S.contacts.removed(r.contact.name), { undo: undoAction(restoreContact, r.contact, r.at) }), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const save = useOwnerAction(saveContact, (c) => { ui.showToast(S.contacts.saved(c.name)); setDraft(null); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const hasOwner = d.contacts.some((c) => c.role === "owner");
  return (
    <TabLayout title={S.contacts.title} line={S.contacts.line} aside={<Button variant="go" size="m" icon="plus" className={s.leadAction} onClick={() => setDraft({ role: "manager", name: "", phone: "", email: "" })}>{S.contacts.add}</Button>}>
      <Panel pad={false}>
        <ul className={s.rows}>
          {d.contacts.map((c) => (
            <li key={c.id} className={s.row}>
              <Avatar name={c.name} size={40} />
              <span className={s.rowText}>
                <span className="t-body-strong">{c.name}</span>
                <span className={cx("t-caption", sh.secondary)}>{[S.contacts.roles[c.role], phoneFmt(c.phone), c.email ?? S.contacts.noEmail].join(" · ")}</span>
              </span>
              <span className={s.rowActions}>
                <Button variant="ghost" size="s" aria-label={`${S.contacts.edit} ${c.name}`} onClick={() => setDraft({ id: c.id, role: c.role, name: c.name, phone: phoneFmt(c.phone), email: c.email ?? "" })}>{S.contacts.edit}</Button>
                {c.role !== "owner" && <Button variant="ghost" size="s" aria-label={`${S.contacts.remove} ${c.name}`} loading={remove.isPending && remove.variables?.[0] === c.id} onClick={() => remove.mutate([c.id])}>{S.contacts.remove}</Button>}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <SideDrawer open={!!draft} onClose={closeDraft} title={draft?.id ? S.contacts.editTitle : S.contacts.addTitle} closeLabel={W.common.close}>
        {draft && <ContactForm key={draft.id ?? "new"} initial={draft} ownerTaken={hasOwner && draft.role !== "owner"} pending={save.isPending} onSave={(c) => save.mutate([c])} />}
      </SideDrawer>
    </TabLayout>
  );
}

function ContactForm({ initial, ownerTaken, pending, onSave }: { initial: Draft; ownerTaken: boolean; pending: boolean; onSave: (c: Omit<Contact, "id"> & { id?: string }) => void }) {
  const [c, setC] = useState(initial);
  const [touched, setTouched] = useState(false);
  const e164 = toE164(c.phone);
  const errors = {
    name: c.name.trim() ? undefined : S.contacts.needName,
    phone: e164 ? undefined : S.contacts.needPhone,
    email: !c.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim()) ? undefined : S.contacts.needEmail,
  };
  const valid = !errors.name && !errors.phone && !errors.email;
  const roles = ROLES.filter((r) => r !== "owner" || !ownerTaken);
  return (
    <Form onSubmit={() => { setTouched(true); if (valid && e164) onSave({ id: c.id, role: c.role, name: c.name.trim(), phone: e164, email: c.email.trim() || undefined }); }}>
      {c.role === "owner" && initial.role === "owner" ? null : (
        <Select label={S.contacts.role} value={c.role} onChange={(v) => setC({ ...c, role: v as ContactRole })} options={roles.map((r) => ({ value: r, label: S.contacts.roles[r] }))} />
      )}
      <Input label={S.contacts.name} value={c.name} autoComplete="name" onChange={(e) => setC({ ...c, name: e.target.value })} error={touched ? errors.name : undefined} />
      <Input label={S.contacts.phone} value={c.phone} inputMode="tel" autoComplete="tel" placeholder={S.contacts.phonePlaceholder} onChange={(e) => setC({ ...c, phone: e.target.value })} error={touched ? errors.phone : undefined} />
      <Input label={`${S.contacts.email} · ${W.common.optional}`} value={c.email} inputMode="email" autoComplete="email" onChange={(e) => setC({ ...c, email: e.target.value })} error={touched ? errors.email : undefined} />
      <div className={s.formFoot}>
        <Button type="submit" variant="go" size="m" loading={pending}>{S.contacts.save}</Button>
      </div>
    </Form>
  );
}

// ── Sign-in & security: the phone number or email and the password (no codes), and the devices
function SecurityTab({ d }: { d: SettingsView }) {
  const ui = useMerchantUi();
  const now = useMerchantNow();
  const [changing, setChanging] = useState<"id" | "password" | null>(null);
  const closeChange = useCallback(() => setChanging(null), []);
  const out = useOwnerAction(signOutDevice, (name) => ui.showToast(S.security.signedOut(name)), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const outAll = useOwnerAction(signOutOthers, (n) => ui.showToast(S.security.signedOutAll(n)), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const others = d.devices.filter((x) => !x.current);
  return (
    <TabLayout title={S.security.title} line={S.security.phoneNote}>
      <Panel className={s.stack}>
        <SectionHead title={S.security.phone} as="h3" />
        <div className={s.phoneRow}>
          <span className={cx("t-score-m tnum", s.signInId)}>{idText(d.signIn)}</span>
          <Button variant="secondary" size="m" onClick={() => setChanging("id")}>{S.security.change}</Button>
        </div>
      </Panel>
      <Panel className={s.stack}>
        <SectionHead title={S.security.password} as="h3" />
        <div className={s.phoneRow}>
          <span className={cx("t-score-m", s.dots)} aria-hidden="true">••••••••</span>
          <Button variant="secondary" size="m" onClick={() => setChanging("password")}>{S.security.changePassword}</Button>
        </div>
      </Panel>
      <Panel className={s.stack}>
        <SectionHead title={S.security.devices} as="h3" />
        <ul className={s.devices}>
          {d.devices.map((x) => (
            <li key={x.id} className={s.device}>
              <span className={s.rowText}>
                <span className="t-body-strong">{x.name}</span>
                <span className={cx("t-caption", x.current ? s.here : sh.secondary)}>{x.current ? S.security.thisDevice : S.security.lastSeen(`${when(x.lastSeen, new Date(now))} · ${clock(x.lastSeen)}`)}</span>
              </span>
              {!x.current && <Button variant="ghost" size="s" aria-label={`${S.security.signOut} · ${x.name}`} loading={out.isPending && out.variables?.[0] === x.id} onClick={() => out.mutate([x.id])}>{S.security.signOut}</Button>}
            </li>
          ))}
        </ul>
        {others.length > 0 && <Button variant="secondary" size="m" className={s.leadAction} loading={outAll.isPending} onClick={() => outAll.mutate([])}>{S.security.signOutOthers}</Button>}
        {others.length === 0 && <p className={cx("t-caption", sh.secondary, s.flush)}>{S.security.onlyThis}</p>}
      </Panel>
      <SideDrawer open={changing !== null} onClose={closeChange} title={changing === "password" ? S.security.passwordTitle : S.security.changeTitle} closeLabel={W.common.close}>
        {changing === "id" && <ChangeSignIn onDone={(id) => { ui.showToast(S.security.changed(idText(id))); setChanging(null); }} />}
        {changing === "password" && <ChangePassword onDone={() => { ui.showToast(S.security.passwordChanged); setChanging(null); }} />}
      </SideDrawer>
    </TabLayout>
  );
}

/** How the owner logs in, for reading: "0801 234 5678" or the email. */
const idText = (id: SignInId) => (id.phone ? phoneFmt(id.phone) : id.email ?? "");

/** A new sign-in phone number or email (one field, "Phone" · "Email" inside it), confirmed with the password (no code). A
 * wrong password says so on the password. */
function ChangeSignIn({ onDone }: { onDone: (id: SignInId) => void }) {
  const [who, setWho] = useState<PhoneOrEmail>(() => blankPhoneOrEmail());
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const save = useOwnerAction(changeSignIn, (id) => onDone(id));
  const ok = who.mode === "phone" ? !!toE164(who.phone) : emailOk(who.email);
  const code = save.error ? errorCode(save.error) : null;
  const idError = touched && !ok ? (who.mode === "phone" ? S.contacts.needPhone : en.signIn.emailInvalid) : undefined;
  const passwordError = touched && !password ? S.security.needPassword : code === "password_wrong" ? en.errors.password_wrong : undefined;
  return (
    <Form onSubmit={() => { setTouched(true); if (ok && password) save.mutate([who, password]); }}>
      <PhoneOrEmailField value={who} phoneLabel={S.security.newNumber} emailLabel={S.security.newEmail}
        onChange={(v) => { setWho(v); if (save.isError) save.reset(); }} error={idError} />
      <PasswordField label={S.security.yourPassword} value={password} error={passwordError}
        onChange={(e) => { setPassword(e.target.value); if (save.isError) save.reset(); }} />
      {code && code !== "password_wrong" && <p className={cx("t-caption", s.formError)} role="alert">{en.errors[code]}</p>}
      <div className={s.formFoot}><Button type="submit" variant="go" size="m" loading={save.isPending}>{S.security.saveNumber}</Button></div>
    </Form>
  );
}

/** The current password, then a new one with the rule (8 or more characters). */
function ChangePassword({ onDone }: { onDone: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [touched, setTouched] = useState(false);
  const save = useOwnerAction(changePassword, () => onDone());
  const code = save.error ? errorCode(save.error) : null;
  const currentError = touched && !current ? S.security.needPassword : code === "password_wrong" ? en.errors.password_wrong : undefined;
  const nextError = (touched && next.length < 8) || code === "password_weak" ? en.errors.password_weak : undefined;
  const clear = () => { if (save.isError) save.reset(); };
  return (
    <Form onSubmit={() => { setTouched(true); if (current && next.length >= 8) save.mutate([current, next]); }}>
      <PasswordField label={S.security.current} value={current} error={currentError} onChange={(e) => { setCurrent(e.target.value); clear(); }} />
      <PasswordField label={S.security.next} isNew rule={en.signIn.rule} ruleMet={next.length >= 8} ruleMetLabel={en.merchantWeb.ownerStartDesk.account.ruleMet}
        value={next} error={nextError} onChange={(e) => { setNext(e.target.value); clear(); }} />
      {code && code !== "password_wrong" && code !== "password_weak" && <p className={cx("t-caption", s.formError)} role="alert">{en.errors[code]}</p>}
      <div className={s.formFoot}><Button type="submit" variant="go" size="m" loading={save.isPending}>{S.security.savePassword}</Button></div>
    </Form>
  );
}

function SettingsSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={140} height={30} /></div>
      <Skeleton width={720} height={44} radius="var(--radius-pill)" />
      <div className={s.layout}>
        <div className={sh.skeleton}><Skeleton width={160} height={26} /><Skeleton width={240} height={20} /></div>
        <Skeleton height={360} radius="var(--radius-lg)" />
      </div>
    </div>
  );
}
