# Марлен: GitHub Pages + Supabase, подготовка

This is a **private-by-default cloud migration shell**, not a replacement for `Marlen_App_v3_1.html`. It preserves the imported v3.1 JSON structure inside one private `marlen_state.payload` per authenticated user. The original app stays intact as the reference and backup.

1. Create a **separate** Supabase project under the chosen organization. Never apply SQL to `brickburo-nadzor` (УЖАС).
2. Apply `schema.sql` in the new project's SQL editor or migration tool; test RLS with 2 users and run security advisors.
3. In Supabase Auth, create the owner's confirmed email/password user and disable open signups. This app now uses password sign-in (not email magic links), so redirect URL setup is not needed for ordinary login.
4. Copy `config.example.js` to `config.js` and fill only the project URL and a **publishable** key. This key may appear in browser code; never use a secret key.
5. Deploy `index.html`, `config.js`, and optionally an icon to the separate **public** GitHub Pages repository `marlen`. Do NOT commit any personal JSON, photos, or `Marlen_App_v3_1.html`: the existing HTML contains private seed data.
6. Log in with the owner email/password, open Marlen v3.1 locally, use Export data, and upload that export via **Import legacy backup** in cloud Marlen. Legacy state is carried into Supabase without copying it to public GitHub. Preserve the JSON export separately as a recovery snapshot.
7. Test login, adding activities, reloading, signing in on another device, media upload and private signed URL. Confirm anonymous access is denied. Do not claim this is deployed until tests pass on the real URL.

Caveats: The cloud shell uses its own editable views for imported tasks/menus/seasons and wardrobe media. It does not yet replicate all the highly specific v3.1 widgets and psychology exercises, which remain preserved in the imported JSON and original v3.1 artifact. A later UI migration can bring them back without altering the underlying JSON. Concurrent edits show a conflict rather than silently overwrite other devices. No connector from ChatGPT to this new project has been authorized yet.