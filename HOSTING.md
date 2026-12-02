# Hosting

Where the site is published, what each option costs us, and how to fix either
one. The decision is open — don't read the current state as a choice.

## Where it is published (verified 2026-12-01)

- **bcsave.org → Netlify.** Site `bcsave` (`bcsave.netlify.app`), custom domain
  attached. `A` record `75.2.60.5`, `www` → `bcsave.netlify.app`.
- **Built from `bcsave/bcsave`** — a *fork* of `RhiNichols/bcsave`, not a
  transfer. The fork holds every commit from the parent plus its own.
- **No `netlify.toml`.** Deleted in the GitHub Pages migration and never
  re-added, so the build settings exist only in the Netlify dashboard.
- **DNS at Namecheap BasicDNS.** Google Workspace mail intact; SPF, DKIM and
  DMARC all present (DKIM and DMARC were added at the same time — they had
  never existed).
- **`noindex` holds** on every page, via a meta tag in the layout. No
  `robots.txt`, no sitemap.

### Three copies are live

| Address | Host | Built from | State |
| --- | --- | --- | --- |
| bcsave.org | Netlify | `bcsave/bcsave` | Current |
| rhinichols.github.io/bcsave | GitHub Pages | `RhiNichols/bcsave` | Behind |
| bcsave-preview.netlify.app | Netlify | — | Behind |

### What is broken right now

- **The hourly rebuild is dead.** Nothing has rebuilt since the 2026-11-28
  push. Scheduled workflows do not run in forked repositories — the workflow
  shows `active` in the fork and has never fired once, while the same workflow
  in the parent ran 18 times in a day.
- **Consequence, measured 2026-12-01:** 65 dogs adoptable in ShelterManager, 66
  built into the site. Oaklie (#333) and Paulo (#334) are adoptable with no
  page — both 404. Three adopted dogs (#331, #300, #271) are still built in.
  `/dogs` self-corrects in the browser, so the list looks right; the missing
  pages do not announce themselves.
- **Preview-only pages are on the public domain:** `/proto/editor/` (a mockup)
  and `/guide/` (the internal volunteer guide).

## GitHub Pages

**For**

- Builds are free and unmetered — the repo is public.
- Hosting lives in the same account as the code. One account to keep, not two.
- Build settings are `deploy.yml` in the repo: readable, reviewable, restorable.

**Against**

- No HTTP headers. `noindex` and caching have to be solved another way.
- No server-side code.
- No deploy previews.
- Rollback means redeploying an older commit.

## Netlify

**For**

- Deploy previews — every branch gets its own URL.
- One-click rollback.
- Real HTTP headers.
- Serverless functions.
- Netlify Identity + Git Gateway would let volunteers edit via a CMS with an
  email login and no GitHub account.

**Against**

- Free plan is 300 credits/month at 15 per production deploy — about 20
  deploys. Hourly rebuilds need ~700. It already ran out once, on 2026-09-22,
  and the site froze on a stale build for three hours.
- A second account to own, with the same single-admin risk that lost the
  Cloudflare account.
- Identity is deprecated, so the email-login advantage is on borrowed time.
- Two of the wins are theoretical for us: the only function we had was deleted
  (live dog updates now run in the browser), and the meta-tag `noindex` works.

## Fixing either path

### If we stay on Netlify

- **Make the repo standalone** — transfer `RhiNichols/bcsave` into the org, or
  have GitHub detach the fork. Only the source owner can start a transfer.
  Scheduled builds will not work while it is a fork.
- **Commit a `netlify.toml`** so build command, publish dir and Node version
  live in the repo again.
- **Decide the rebuild cadence against the credit budget.** 20 production
  deploys a month is the ceiling on the free plan; hourly is not an option
  without paying.
- **Check whether a pre-built deploy spends credits.** If building on GitHub
  Actions and handing Netlify only the output is free, we get free hourly
  builds *and* previews. Needs someone with billing access to confirm.
- **Set long cache headers** for content-hashed assets. Everything currently
  returns `cache-control: public, max-age=0, must-revalidate`, including files
  like `/_astro/Base.JaXOaFId.css` whose names change when their contents do.
- **Two admins, rescue-owned.** Not one personal login.

### If we go back to GitHub Pages

- **Make the repo standalone** — same requirement, same reason.
- Re-enable Pages on whichever repo is canonical and point the domain at
  GitHub's four `A` records plus the four `AAAA`.
- Verify the domain at org level so nobody else can claim it.
- Accept no previews, or add a second Pages site from a branch if we want one.
- Keep the meta-tag `noindex` until launch; there is no header to set.

### Either way

- **One copy, not three.** Pick the canonical repo, fast-forward the other,
  retire the stale hosts.
- **Pull `/proto/editor/` and `/guide/`** off the public domain, or accept them.
- **Get `/about` and `/faqs` read by someone at the rescue.** The euthanasia
  policy is still unconfirmed against current practice.
- **CMS:** a git-based editor either way. GitHub sign-in needs a free account
  per volunteer; Git Gateway avoids that but ties us to Netlify and to a
  deprecated product.

## Open

Undecided: which host, which repo is canonical, and how volunteers sign in to
edit. What settles it: whether volunteers must be able to edit without a GitHub
account, and whether anyone is willing to pay Netlify monthly if so.

## History

The site ran on Cloudflare Workers until 2026-08-14, then Netlify, then GitHub
Pages, then Netlify again. The Cloudflare account was lost outright because it
was tied to one personal login — see STATUS.md. Nothing was lost then only
because the site rebuilds completely from the repo. That is the property worth
protecting, whichever host we land on: no state that lives only at the host.
