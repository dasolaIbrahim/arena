"use client";
// The help search field: 56 px, a pill, the search mark at the left and a 44 px clear button at the right once there is
// something to clear. Labelled for screen readers (the placeholder is not a label). Focus is a 2 px ring.
import type { KeyboardEvent, Ref } from "react";
import { site } from "@arena/copy";
import { Icon } from "@arena/ui-web";
import c from "./help.module.css";

export function SearchField({ value, onChange, inputRef, describedBy, id }: {
  value: string;
  onChange: (next: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  /** The id of the line that says how many guides matched. */
  describedBy?: string;
  id?: string;
}) {
  const t = site.help.search;
  const clear = () => {
    onChange("");
    if (inputRef && typeof inputRef === "object") inputRef.current?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && value) {
      e.preventDefault();
      onChange("");
    }
  };
  return (
    <div className={c.field}>
      <Icon name="search" size={24} />
      <label htmlFor={id} className={c.sr}>{t.label}</label>
      <input
        id={id}
        ref={inputRef}
        type="search"
        name="q"
        className={c.input}
        value={value}
        placeholder={t.placeholder}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKey}
      />
      {value && (
        <button type="button" className={c.clear} aria-label={t.clear} onClick={clear}>
          <Icon name="close" size={20} />
        </button>
      )}
    </div>
  );
}
