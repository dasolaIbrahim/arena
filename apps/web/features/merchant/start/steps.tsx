"use client";
// The four steps after the account (the phone's M02, laid out for a laptop): business · NIN · ID photo · review. Each
// is told its values and errors; Start.tsx owns the state, the checks and the moves between steps.
import type { ReactNode } from "react";
import { en } from "@arena/copy";
import { Chip, Icon, Input, Rows, cx } from "@arena/ui-web";
import { showPhone, type StartBusiness, type StartState, type StartStep } from "../data-start";
import { DropZone, NinResult, type DropState, type NinCheck } from "./parts";
import s from "./start.module.css";

const D = en.merchantWeb.ownerStartDesk;
const M = en.merchant.signup;

export type BusinessField = keyof StartBusiness;
export type BusinessErrors = Partial<Record<BusinessField, string>>;
export const BUSINESS_ID: Record<BusinessField, string> = { name: "os-name", type: "os-type", phone: "os-phone", email: "os-email", address: "os-address" };

export function BusinessStep({ b, errors, onChange, onBlur }: { b: StartBusiness; errors: BusinessErrors; onChange: (p: Partial<StartBusiness>) => void; onBlur: (f: BusinessField) => () => void }) {
  return (
    <>
      <Input id={BUSINESS_ID.name} label={M.business.name} value={b.name} autoComplete="organization" onChange={(e) => onChange({ name: e.target.value })} onBlur={onBlur("name")} error={errors.name} />
      <div className={s.group}>
        <span id="os-type-label" className="t-label">{M.business.type}</span>
        <div id={BUSINESS_ID.type} className={s.chips} role="radiogroup" aria-labelledby="os-type-label" aria-describedby={errors.type ? "os-type-error" : undefined}>
          {M.business.types.map((t, i) => (
            <Chip key={t} role="radio" aria-checked={b.type === t} aria-pressed={undefined} selected={b.type === t} data-focus={i === 0 ? "" : undefined} onClick={() => onChange({ type: t })}>{t}</Chip>
          ))}
        </div>
        {errors.type && <p id="os-type-error" className={cx("t-caption", s.fieldError)} role="alert"><Icon name="alert" size={16} />{errors.type}</p>}
      </div>
      <div className={s.pair}>
        <Input id={BUSINESS_ID.phone} label={M.business.phone} value={b.phone} inputMode="tel" autoComplete="tel-national" onChange={(e) => onChange({ phone: e.target.value.replace(/[^\d+\s]/g, "").slice(0, 16) })} onBlur={onBlur("phone")} error={errors.phone} />
        <Input id={BUSINESS_ID.email} label={M.business.email} value={b.email} type="email" autoComplete="email" onChange={(e) => onChange({ email: e.target.value })} onBlur={onBlur("email")} error={errors.email} />
      </div>
      <Input id={BUSINESS_ID.address} label={M.business.address} value={b.address} autoComplete="street-address" onChange={(e) => onChange({ address: e.target.value })} onBlur={onBlur("address")} error={errors.address} />
    </>
  );
}

export function NinStep({ nin, check, name, showShort, onNin, onRetry }: { nin: string; check: NinCheck; name: string | null; showShort: boolean; onNin: (digits: string) => void; onRetry: () => void }) {
  const short = nin.length > 0 && nin.length < 11;
  const error = check === "nomatch" ? M.nin.noMatch : showShort && nin.length < 11 ? M.nin.short : undefined;
  return (
    <>
      <Input
        id="os-nin"
        className={s.narrow}
        label={M.nin.label}
        value={nin}
        inputMode="numeric"
        autoComplete="off"
        maxLength={11}
        spellCheck={false}
        onChange={(e) => onNin(e.target.value.replace(/\D/g, "").slice(0, 11))}
        helper={short ? D.nin.count(nin.length) : M.nin.helper}
        error={error}
      />
      <NinResult state={check} name={name} onRetry={onRetry} />
    </>
  );
}

export function PhotoStep({ state, progress, preview, error, onFiles, onRetry }: { state: DropState; progress: number; preview: string | null; error: string | null; onFiles: (f: FileList) => void; onRetry: () => void }) {
  return <DropZone inputId="os-photo" state={state} progress={progress} preview={preview} error={error} onFiles={onFiles} onRetry={onRetry} />;
}

export function ReviewStep({ st, onEdit }: { st: StartState; onEdit: (step: StartStep) => void }) {
  const b = st.business;
  const row = (key: string, label: string, value: ReactNode, step: StartStep) => (
    <div key={key} className={s.reviewRow}>
      <span className={s.reviewText}>
        <span className={cx("t-caption", s.secondary)}>{label}</span>
        {value}
      </span>
      <button type="button" className={cx("t-label", s.linkButton)} onClick={() => onEdit(step)} aria-label={`${M.review.edit} ${label}`}>{M.review.edit}</button>
    </div>
  );
  return (
    <>
      <Rows className={s.review}>
        {row("business", D.review.business, <span className="t-body">{b.name.trim()} · {b.type}</span>, "business")}
        {row("contact", D.review.contact, <span className="t-body">{showPhone(b.phone)} · {b.email.trim()}</span>, "business")}
        {row("address", D.review.address, <span className="t-body">{b.address.trim()}</span>, "business")}
        {row("nin", D.review.nin, <span className="t-body tnum">{D.review.ninMasked(st.nin.slice(-3))}{st.ninName ? ` · ${st.ninName}` : ""}</span>, "nin")}
        {row("photo", D.review.photo, (
          <span className={s.reviewPhoto}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL of the owner's own photo */}
            {st.photo?.thumb && <img className={s.thumb} src={st.photo.thumb} alt="" />}
            <span className="t-body">{M.photo.sharp}</span>
          </span>
        ), "photo")}
      </Rows>
      <p className={cx("t-caption", s.secondary, s.agree)}>{D.review.agree}</p>
    </>
  );
}

/** Moves focus to a field by id: the input itself, or the first control inside a group. */
export function focusById(id: string) {
  const el = document.getElementById(id);
  const target = el?.matches("input, textarea, select, button") ? el : el?.querySelector<HTMLElement>("[data-focus], input, button");
  if (!target) return;
  target.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  target.focus({ preventScroll: true });
}

