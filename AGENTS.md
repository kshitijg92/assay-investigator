<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Editorial source preservation

- Everything under public/ except favicon.ico and robots.txt is the supplied anthology site (home.html, art, assets, assay-lab, methods-reader, notebook, play, films, the-footnote, the-missing-page, ink-samples, publication, checks); keep every file byte-identical to the owner's checksum manifest, because the approved archive is the product and must not depend on the network.
- Serve only the supplied site: when a new edition replaces a folder, remove the superseded files so retired pages and drafts are never served.
- Keep the import ZIP and checksum manifest outside the repo; they are verification input only.
- Serve the supplied HTML as standalone documents, not React content or iframes; native links preserve browser history and the original interactions.
- Framework routes only redirect: / and /index.html to /home.html, each folder alias to its index.html, and the legacy /comic, /comic-v2 and /lab-comic aliases to the comic that replaced them, all keeping search and hash.
- Each supplied file must stay under the 10 MB per-file save limit; never re-encode, split or host one elsewhere, ask for a smaller original instead.
- Every alias route has a case in src/test/editorial-redirects.test.ts, so clean paths stay reload-safe.
- Keep noindex,nofollow in framework metadata; the owner publishes, so never deploy, sync GitHub or add tracking, accounts, cloud integrations or dependencies.
- Lint authored framework source and configuration, not the immutable supplied static archive; preserving original bytes takes priority over restyling vendor JavaScript.

## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.
