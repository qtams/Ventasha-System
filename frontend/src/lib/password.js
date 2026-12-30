const COMMON = /pass(word)?|qwerty|admin|ventasha|abc|123|(.)\2\2/i

// level 0 = the server refuses it (needs 8 characters with letters and numbers), 1 weak, 2 good, 3 strong.
export function passwordStrength(password) {
  if (password.length < 8) return { level: 0, label: 'Too short' }
  if (!/\p{L}/u.test(password)) return { level: 0, label: 'Add a letter' }
  if (!/\p{N}/u.test(password)) return { level: 0, label: 'Add a number' }
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}]/u].filter((kind) => kind.test(password)).length
  // Easy to guess parts count as nothing.
  const length = password.replace(new RegExp(COMMON, 'gi'), '').length
  if (length >= 12 && kinds >= 3) return { level: 3, label: 'Strong' }
  if (length >= 8 && (kinds >= 3 || length >= 12)) return { level: 2, label: 'Good' }
  return { level: 1, label: 'Weak' }
}
