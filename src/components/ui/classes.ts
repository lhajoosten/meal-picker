export function classes(...values: (string | undefined)[]): string {
  return values.filter(Boolean).join(" ");
}

/** Retain component styling when consumers supply a class or a state-based class function. */
export function styledClass<T>(base: string, value?: string | ((state: T) => string)) {
  if (typeof value === "function") {
    return (state: T) => classes(base, value(state));
  }
  return classes(base, value);
}
