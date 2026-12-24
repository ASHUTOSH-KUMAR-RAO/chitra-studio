export { cn } from "cn"

/** Keeps a setting when the new choices include it, else takes the first. */
export function keepIfOffered<T>(options: readonly T[], current: T) {
  return options.includes(current) ? current : options[0]
}
