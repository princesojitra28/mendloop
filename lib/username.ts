export const USERNAME_PATTERN = /^[a-z][a-z0-9_]{2,19}$/;
export const BLOCKED_USERNAMES = new Set(["admin", "support", "mendloop", "root"]);

export function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string) {
  const username = normalizeUsername(value);
  return USERNAME_PATTERN.test(username) && !BLOCKED_USERNAMES.has(username);
}
