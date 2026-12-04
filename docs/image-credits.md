# Site photos

Put photos in `public/images/` using these exact names (`.webp` or `.jpg`). They appear on the next reload; no code change needed.
Only use photos that are free for commercial use (Unsplash licence or Pexels licence). **Not "Unsplash+"**, which is paid.

| File name | What to look for |
|---|---|
| `hero.jpg` | A pro working in a bright, modern home (landscape, ≥ 2000px wide) |
| `hero-scroll.mp4` (optional) | Scroll hero clip (spray → foam → wipe → smile), 5–8 s, landscape, ≤ 8 MB. Before adding, re-encode for smooth scrubbing: `ffmpeg -i in.mp4 -an -vf scale=1920:-2 -c:v libx264 -crf 24 -g 1 -movflags +faststart hero-scroll.mp4` |
| `service-electrical.jpg` | Electrician at a panel or installing a light (portrait) |
| `service-plumbing.jpg` | Plumber fixing a sink or pipe (portrait) |
| `service-cleaning.jpg` | Cleaner in a bright kitchen or living room (portrait) |
| `service-handyman.jpg` | Handyman mounting a shelf or TV (portrait) |
| `service-snow-removal.jpg` | Shovelling or ploughing a snowy driveway (portrait) |
| `why.jpg` | Close-up of careful work: hands and tools (portrait) |
| `results.jpg` | A finished, bright, spotless kitchen or living room (wide) |
| `become-a-pro.jpg` | Smiling tradesperson with tools or a van (landscape) |

## Credits

| File | Photographer | Licence | Source link |
|---|---|---|---|
| `service-electrical.jpg` | ranjeet | Pexels | https://www.pexels.com/photo/a-man-is-working-on-an-electrical-panel-27928762/ |
| `service-plumbing.jpg` | (see link) | Unsplash (free) | https://unsplash.com/photos/a-plumber-repairs-plumbing-in-a-bathroom-jaP5ClBdIyU |
| `service-cleaning.jpg` | RDNE Stock project | Pexels | https://www.pexels.com/photo/a-person-cleaning-a-kitchen-counter-5591908/ |
| `service-handyman.jpg` | (see link) | Pexels | https://www.pexels.com/photo/crop-man-installing-metal-hinge-5691498/ |
| `service-snow-removal.jpg` | Filip Mroz | Unsplash (free) | https://unsplash.com/photos/person-shoveling-snow-TDiWmXb9-qk |
| `why.jpg` | Los Muertos Crew | Pexels | https://www.pexels.com/photo/close-up-shot-of-a-carpenter-measuring-a-wood-plank-8447774/ |
| `results.jpg` | Curtis Adams | Pexels | https://www.pexels.com/photo/modern-house-kitchen-interior-design-6035312/ |
| `become-a-pro.jpg` | Kindel Media | Pexels | https://www.pexels.com/photo/woman-in-orange-reflective-vest-8487370/ |

Downloaded 2026-12-05 at 1000px wide. Pexels and Unsplash licences allow commercial use without credit; we list them anyway.

Provider portraits in `public/avatars/` are generated, fictional people from the Chronicle template (MIT).
