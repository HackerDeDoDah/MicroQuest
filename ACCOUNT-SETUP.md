# MicroQuest account setup

MicroQuest remains usable as a guest. Accounts use Supabase Auth and a private
Postgres progress table. GitHub Pages hosts the browser app, while Supabase
hosts authentication and the database.

## Connect a project

1. Open your Supabase project. In **SQL Editor**, run the contents of
   `supabase-setup.sql`. The script creates the progress table, owner-only
   row-level security policies, and a revision-checked save function.
2. In **Authentication → URL Configuration**, set the Site URL to
   `https://hackerdedodah.github.io/MicroQuest/` and add that exact URL to
   the allowed redirect URLs. Add other deployment URLs if needed.
3. In **Project Settings → API Keys**, copy the Project URL and the
   **publishable** key (or legacy `anon` key). Put them in
   `auth-config.js` as `url` and `publishableKey`.
   Never put a secret key, service-role key, or database password in the app.
4. Commit the configuration to the GitHub repository. Pages will redeploy.
5. Under Auth, enable email/password sign-in and configure email confirmation
   and password-reset delivery. For production, configure a suitable SMTP
   provider and review Supabase's email limits and rate limits.

Only the split-file site (`index.html` plus its scripts) reads the separate
configuration file. If distributing the standalone `MicroQuest.html`, rebuild
it after setting the configuration.

## How progress works

Guests keep progress on their device. After signing in, each account loads its
own progress. Guest data is imported only when the user chooses **Import guest
progress**. Signed-in changes sync automatically. When two devices edit at the
same time, completed lessons are merged and conflicting code drafts are
retained as downloadable backups. Failed syncs remain cached locally.

The database policies restrict rows to the authenticated owner's ID. Test with
two separate accounts before inviting users. Verify that neither account can
read or change the other's row and that signed-out requests cannot access it.

## References

- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys
