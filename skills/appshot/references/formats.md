# Formats and upload rules

`node scripts/appshot.mjs presets` prints the same table. Platforms change their specs: before an upload, compare against the platform's current page. The App Store figures were checked on 5 November 2026; the others are long-standing values to confirm at upload time.

## App Store (Apple)

| Preset | Size | Notes |
|---|---|---|
| `app-store-iphone-6.3` | 1206x2622 (1179x2556 also accepted) | Optional medium Dynamic Island iPhone group. Apple can use scaled screenshots from the large Face ID display group |
| `app-store-iphone-6.9` | 1320x2868 (1290x2796, 1260x2736 accepted) | Large iPhone group |
| `app-store-ipad-13` | 2064x2752 (2048x2732 accepted) | Required when the app supports iPadOS. Capture real tablet layouts; a stretched phone screen does not explain a tablet UI |

- 1 to 10 screenshots per device size and per localization, PNG or JPEG, **no alpha channel or transparency** (`check` flags it).
- Without an app preview video, the first one to three screenshots can appear in search results. Plan them as a unit.
- Match the display groups App Store Connect shows for the release. [Apple's screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) list the accepted sizes and scaling rules for each group.
- Landscape sets use the same sizes rotated; pass a custom preset (`{"name": "ios-landscape", "w": 2868, "h": 1320}`).

## Google Play

| Preset | Size | Notes |
|---|---|---|
| `play-phone` | 1080x1920 | 9:16. Play accepts 320 to 3840 px per side, 16:9 or 9:16, up to 8 MB, JPEG or 24-bit PNG without alpha |
| `play-tablet` | 1600x2560 | 10-inch tablet set |
| `play-feature` | 1024x500 | Feature graphic. Keep the key content in the middle; Play may overlay a play button or crop the edges |

At least 2, up to 8 screenshots per device type. Promotional text inside screenshots must not claim rankings, awards or "best" without proof; no calls to action like "Download now".

## README and docs

| Preset | Size | Use |
|---|---|---|
| `readme-hero` | 1600x900 | First image under the title |
| `readme-feature` | 1600x1000 | One image per feature section |
| `readme-banner` | 1600x560 | Slim header strip |
| `og-image` | 1200x630 | Repository social preview (Settings → Social preview) and link cards |

GitHub shows README images at about 830 px wide; 2x sources stay sharp on high-density screens. Budget about 1.5 MB per image. Details in `readme.md`.

## In-app

`in-app-phone` (1170x2532, 3x of 390x844) for onboarding pages and what's-new sheets. Usually the app renders these natively from its own components; use the preset for a static image only when the app shows one (a changelog card, a help article). Match the app's own type scale and safe areas.

## Social

| Preset | Size | Where |
|---|---|---|
| `x-post` | 1600x900 | X in-feed, 16:9 |
| `linkedin-post` | 1200x1200 | LinkedIn feed |
| `instagram-square` | 1080x1080 | Instagram feed |
| `instagram-portrait` | 1080x1350 | Instagram feed, takes the most screen space |
| `story` | 1080x1920 | Stories, Reels, TikTok, Shorts covers. Keep text out of the top 250 px and the bottom 340 px, where the platform draws its own UI |
| `og-image` | 1200x630 | What X, LinkedIn, Slack and messengers show for a shared link |

## Ads

| Preset | Size | Where |
|---|---|---|
| `ad-square` | 1080x1080 | Meta and most social placements |
| `ad-portrait` | 1080x1350 | Meta feed, 4:5 |
| `story` | 1080x1920 | Meta Stories and Reels, TikTok |
| `ad-landscape` | 1200x628 | Google Display, LinkedIn single image |

Ad rules worth checking before a run: text kept short and away from edges, no fake UI controls (a play button or close button that does nothing), claims the product can back, and each network's policy on health, finance and before/after imagery. The owner buys and launches ads.

## Custom sizes

A preset entry in the spec can be an object: `{"name": "producthunt-gallery", "w": 1270, "h": 760}`. Even sizes above 1000 px render at 2x density. Run `check --preset 1270x760` with the output files to verify their dimensions.
