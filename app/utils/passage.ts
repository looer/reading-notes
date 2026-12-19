// Passages short enough to read at a glance on the home page
const MIN_LENGTH = 40
const MAX_LENGTH = 420

export function isPassage(text: string): boolean {
  const length = text.trim().length
  return length >= MIN_LENGTH && length <= MAX_LENGTH
}
