import { importAccountData } from './accountStore';

const parse = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
  catch { return fallback; }
};

let pendingMigration = null;

export function removeLegacyPasswords() {
  const users = parse('plota_registered_users', []);
  if (Array.isArray(users) && users.length) {
    localStorage.setItem('plota_registered_users', JSON.stringify(users.map(({ password, ...user }) => {
      void password;
      return user;
    })));
  }
  localStorage.removeItem('plota_user');
}

export function migrateLegacyAccount(user) {
  if (pendingMigration) return pendingMigration;
  pendingMigration = (async () => {
    const marker = `plota_legacy_migrated_${user.id}`;
    if (localStorage.getItem(marker)) return false;
    const accounts = parse('plota_registered_users', []);
    const legacy = Array.isArray(accounts)
      ? accounts.find((account) => account.email?.toLowerCase() === user.email?.toLowerCase())
      : null;
    if (!legacy) return false;
    const key = legacy.id || legacy.email || legacy.name;
    const reviews = parse('plota_global_reviews', []);
    const data = {
      favorites: parse(`plota_favorites_${key}`, []),
      watchlist: parse(`plota_watchlist_${key}`, []),
      customLists: parse(`plota_custom_lists_${key}`, []),
      userReviews: Array.isArray(reviews)
        ? reviews.filter((review) => review.userId === legacy.id || review.author === legacy.name)
        : [],
    };
    if (Object.values(data).every((value) => value.length === 0)) {
      localStorage.setItem(marker, 'empty');
      return false;
    }
    const skipped = await importAccountData(user.id, data);
    localStorage.setItem(marker, skipped ? `partial:${skipped}` : 'complete');
    return true;
  })().finally(() => { pendingMigration = null; });
  return pendingMigration;
}
