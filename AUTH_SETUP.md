# Supabase Auth setup

The application uses Supabase Auth for email/password sign-in. Supabase stores and verifies password hashes; Plota never stores a password in its own tables. Personal data uses the RLS-protected tables in `database/001_schema.sql`.

1. Apply `database/004_auth_profiles.sql` after `001_schema.sql`. It is already applied to the current Plota project.
2. In Supabase Dashboard, open **Settings → API Keys**. Copy only the **publishable** key (`sb_publishable_...`), or the legacy **anon** key if your project has no publishable key. Never use a secret or `service_role` key in the frontend.
3. Copy `.env.example` to `.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then restart Vite. `.env.local` is ignored by Git. The project URL is already written in the local `.env.local` on this computer.
4. In **Authentication → Sign In / Providers → Email**, choose whether **Confirm email** is required. Supabase hosted projects enable it by default. For a coursework demo without SMTP, it can be disabled, but then anyone can register using an email address they do not own; enable verification before launching to the public. Password recovery is not implemented in Plota.
5. Register a fresh account. Previous browser-only accounts cannot sign into Supabase because their credentials were never stored there. When the same email is used, Plota attempts to migrate that browser's old favorites, watchlist, custom lists and reviews once. Existing JSON exports can also be imported from the profile. Records whose film is absent from the database are skipped.

To verify: register, save a film, write a review, reload, sign out, sign in, and check that the data returns. Check the same account from a second browser; reviews should be visible to everyone, personal lists only to their owner. For the coursework defense, the database diagram and SQL migrations are in `database/` and the Express API docs are at `/api/docs`.
