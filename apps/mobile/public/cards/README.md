# Player card photos (22 Dec 2026)

The demo player's card photo at card size. The 256 px `tiles/avatar.jpg` is too small to run full bleed on the card, so
these are cut from the same source: the owner's brand poster YOUR COURT IS FREE AT 6
(`references/inbox/2026-12-19-photo-posters/06.jpg`, crop x 650, y 377/450, 923 × 923, framed for the card's
photo area: the face at the centre, the arm leaving the left edge, no ball).

| File | What |
|---|---|
| `avatar-card.jpg` | The photo as taken, 1080 square, for the full-bleed treatment |
| `avatar-cutout.webp` | The player alone (transparent background), 1080 square, made on this Mac with Apple Vision person segmentation (accurate), WebP with alpha |

In production the server makes both from the player's upload (a 1080 photo and its cut-out, `TODO(api)` in
`apps/mobile/src/features/playercard/data.ts`).
