/** Join class names, skipping empty ones. */
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
