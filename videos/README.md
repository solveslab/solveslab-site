# Adding a weekly clip

**You never edit HTML.** Everything lives in `clips.json` at the site root.

## The two-minute version

1. Record 25–30 seconds on your phone.
2. Upload it to YouTube. **Unlisted is fine** — unlisted videos still play when
   embedded on your own page, they just don't show up in search or on your
   channel. Copy the address.
3. Open **`solveslab.com/add-clip.html`** on any device. It is not linked from
   anywhere and it is marked `noindex`, so nobody finds it by accident.
4. Fill the form. Paste the whole YouTube address — the tool pulls the id out.
5. Press **Download clips.json**.
6. Upload the site folder to Cloudflare as usual, with the new `clips.json` in
   it. Reload the page. The clip is live.

## Why YouTube rather than hosting the file

A self-hosted MP4 is served from your site every time somebody presses play.
YouTube carries that for free, transcodes for slow connections, and works on
every phone. The clip stays yours either way.

If you would rather host it yourself: leave the YouTube field empty, name the
clip `noisy-pump`, and upload `videos/noisy-pump.mp4` plus an optional poster
image `videos/noisy-pump.jpg`. Keep it 720p and under about 8 MB so it opens on
a phone with two bars of signal in a plant.

## If something looks wrong

The page keeps a built-in copy of the clip list. If `clips.json` is missing,
malformed, or fails to load, the section quietly falls back to that copy rather
than going blank. So a bad upload can't break the site — it just won't show the
new clip.

To check a file before uploading, paste it into any JSON validator. The tool
only ever produces valid JSON, so this matters only if you hand-edit it.

## What a clip entry looks like

```json
{
  "id": "noisy-pump",
  "tag": "Observation",
  "ready": true,
  "youtube": "dQw4w9WgXcQ",
  "en": ["The noisy pump", "A fault everyone could hear and nobody had measured."],
  "es": ["La bomba ruidosa", "Una falla que todos oían y nadie había medido."]
}
```

`tag` is the SOLVES step: Statement, Observation, Localization, Verification,
Elimination, Standardization. `ready: false` leaves it as an *in production*
card — useful for announcing a clip before it exists.
