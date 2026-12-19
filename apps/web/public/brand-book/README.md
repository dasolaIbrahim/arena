# ARENA brand identity: the brand book

The final ARENA brand book, as the owner published it ("ARENA brand identity", 19 Dec 2026): 69 pages, the video gallery, the photos, posters, the Sora font and the films. Floodlight's Brand page shows it (`app/design-system/brand/BrandBook.tsx`); it also opens on its own at `/brand-book/index.html`.

Two changes from the published copy, both in `index.html`:

1. The artifact host's outer page wrapper is removed, so this is one valid HTML document. Its few base rules are kept at the top of the head.
2. A short block before `</head>`: with `?embed` in the address the book hides its own header and contents list (Floodlight has both), and a fix for narrow screens, where each page now reaches both edges (it stopped 39 px short of the right edge).

To update the book, replace these files with the new export and apply the two changes again.
