# Putting solveslab.com live

## The one decision already locked: no `www`

The QR code going into the printed book encodes exactly this:

    https://solveslab.com/library/what-intuition-cannot-see/

Apex, no `www`. Once the book is printed that string cannot change, so the site
must answer at the apex. Point `www.solveslab.com` at the apex with a 301 if you
want it, but never the other way round.

## What goes where

Upload the **contents** of `site/` so that `index.html` sits at the web root:

    solveslab.com/                                     -> site/index.html
    solveslab.com/library/                             -> site/library/index.html
    solveslab.com/library/what-intuition-cannot-see/   -> the QR target
                 .../companion-workbook.xlsx           -> downloads directly
                 .../what-intuition-cannot-see-repo.zip-> downloads directly

The two packages are files inside the site. No GitHub release, no external host,
nothing to expire. The download buttons are relative links with a `download`
attribute, so they work the moment the site answers.

`print-assets/` does **not** go on the web. It holds the QR for the book.

## Cloudflare Pages (recommended — you are already there for email)

1. Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> Upload assets.
2. Drag the **contents** of `site/` in. Deploy.
3. Custom domains -> add `solveslab.com`, then add `www.solveslab.com`.
4. Cloudflare writes the DNS itself. Apex works here because Cloudflare flattens
   the CNAME — this is why it is the easier host for an apex domain.
5. Redirect Rules -> `www.solveslab.com/*` -> `https://solveslab.com/$1`, 301.

`CNAME` in this folder is harmless on Cloudflare; it only matters on GitHub Pages.

## GitHub Pages (if you prefer it)

1. New **public** repo. Push the contents of `site/` to `main`, root.
2. Settings -> Pages -> Custom domain -> `solveslab.com` -> Enforce HTTPS.
3. DNS at Cloudflare, four A records for the apex, proxy **off** (grey cloud):
   185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
4. `CNAME` (already in this folder) must stay at the repo root.

## Before you announce it

Two links are still unfilled, and both hide themselves rather than shipping dead:

| In | Key | Fill with |
|---|---|---|
| `index.html`, book page | `LINKS.repo` | your public GitHub repo URL |
| `index.html` | `LINKS.amazonBadLuck` | the Amazon link for *The End of Bad Luck* |

Until you fill them the "Browse the code" card and that book's link do not
appear. Nothing breaks. Fill them and they come back.

Also: `BRAND.email` is `ruben@solveslab.com`. Confirm it receives mail before
the address goes out on a printed page.

## Smoke test

- Open `solveslab.com` on a phone. Toggle EN/ES. Nothing should scroll sideways.
- Scan the printed QR with the actual proof copy, not a screen.
- On the book page tap both download buttons — the `.xlsx` and the `.zip` should
  save, not open a GitHub 404.
- In the calculator type `service = 1` and `service = 95`; both should be refused
  rather than returning nonsense.
