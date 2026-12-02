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

## Recommendation: GitHub Pages

### What decides it

- **Adopted dogs must come off the site.** That needs a frequent rebuild.
  Public repo on GitHub Pages: free and unmetered. Netlify free: ~20 deploys a
  month against the ~700 an hourly cadence needs.
- **This is not hypothetical.** Measured 2026-12-01, with the rebuild stopped:
  two adoptable dogs with no page, three adopted dogs still listed.
- A rescue website has one job that matters more than the rest. That's it.

### What makes it right for this rescue specifically

- **One account, not two.** Hosting lives in the same account as the code.
  Netlify is a second account to own, fund and keep two admins on.
- **Config survives people.** `deploy.yml` is in the repo. Netlify's settings
  are in a dashboard and leave with whoever holds the login. The Cloudflare
  account was lost this way — not because a volunteer left, but because the
  account itself became unreachable.
- **No meter to run out.** Netlify's free plan already ran out once
  (2026-09-22) and the site froze on a stale build for three hours.

### What it costs us

- **No deploy previews.** This is the real loss. Previews would have caught
  `/proto/editor/` and `/guide/` reaching the public domain. On Pages, changes
  get checked locally, which depends on someone remembering to.
- **Editors need a free GitHub account.** Naomi and Lilly are long-term
  fixtures, so this is a one-time five minutes each, not recurring friction.
- A named account per editor is also better governance than a shared login:
  every change carries who made it and when.

### What would change the answer

Only this: if a volunteer must be able to edit with an email address and no
GitHub account, **and** someone will fund Netlify. Even then it's a weak bet —
Git Gateway depends on Netlify Identity, which is deprecated, so the money buys
a path being retired.

## Pricing

Figures as understood in late 2026. **Confirm before committing** — both
vendors have changed pricing models recently.

### GitHub

| Plan | Pages on private repo | Actions minutes/month | Cost |
| --- | --- | --- | --- |
| Free, public repo | n/a — public is free | Unlimited | $0 |
| Free, private repo | **Not available** | 2,000 | $0 |
| Team | Yes | 3,000 | ~$4 per user |
| Enterprise | Yes | 50,000 | ~$21 per user |

- **Chase GitHub for Nonprofits first.** GitHub offers Team free to verified
  501(c)(3) organizations. If BCSAVE qualifies, a private repo with Pages and
  3,000 Actions minutes costs nothing. This is the single most valuable thing
  to apply for.
- Without it, Team at 5 people is roughly $20/month, $240/year.

### Netlify

- Free: 300 credits/month; a production deploy costs 15 → about **20 deploys**.
- Paid tiers run roughly $19 per member per month.
- Worth asking Netlify about nonprofit terms too, if we end up there.

### The real cost comparison

Public repo on GitHub Pages is **$0 with no ceiling**. Everything else has
either a bill or a meter.

## Public or private repo

Private is the better default, for a reason that isn't obvious.

### The case for private

- **These docs are candid and currently public.** STATUS.md and this file say
  the euthanasia policy is unconfirmed, that copy hasn't been read by anyone at
  the rescue, and tell the story of losing a hosting account. That is internal
  laundry on a public repository belonging to a dog rescue. An applicant or a
  donor can read it.
- It also removes an old personal email address that sits on 30 early commits.
- The built site stays public either way. Going private hides the source, the
  build config, the internal docs and the commit history — not the website.

### What private costs

- **Pages on a private repo needs a paid plan.** Free doesn't offer it. Solved
  if the nonprofit application comes through.
- **Actions stops being free.** Measured over the last 29 successful runs: mean
  2.5 minutes, longest 5m44s, billed about 4 minutes a run across the build and
  deploy jobs.

| Cadence | Minutes/month | Fits Free (2,000)? | Fits Team (3,000)? |
| --- | --- | --- | --- |
| Hourly | 2,880 | No | Barely — no headroom |
| Every 2 hours | 1,440 | Yes | Yes |
| Every 3 hours | 960 | Yes | Yes |
| Every 6 hours | 480 | Yes | Yes |

### The shape that works

- **Private repo + GitHub for Nonprofits Team + rebuild every 2 hours.**
- Free, private, and functional with real headroom.
- The browser live layer already patches `/dogs` against ShelterManager on
  every page load, so the list stays correct between rebuilds. The rebuild is
  what gives a new dog its own page — a two-hour wait for that is fine.
- Hourly on a private repo is a trap: 2,880 of 3,000 minutes leaves nothing for
  a bad month, and the bill or the silence arrives without warning.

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

- **Recommended:** GitHub Pages, private repo, GitHub for Nonprofits, rebuild
  every 2 hours. See above.
- **Still undecided:** which repo is canonical, and how volunteers sign in to
  edit.
- **What would settle the sign-in question:** whether a volunteer must be able
  to edit without a GitHub account. Naomi and Lilly are long-term, so one
  account each looks like the cheaper answer by a wide margin.
- **Blocking everything:** the repo has to stop being a fork, and only the
  source owner can start a transfer.

## History

The site ran on Cloudflare Workers until 2026-08-14, then Netlify, then GitHub
Pages, then Netlify again. The Cloudflare account was lost outright because it
was tied to one personal login — see STATUS.md. Nothing was lost then only
because the site rebuilds completely from the repo. That is the property worth
protecting, whichever host we land on: no state that lives only at the host.
