# Infinite Canvas

An illustrated portfolio with an interactive Three.js room. The website is already built in `docs/`. All rendering assets, fonts, demos, audio code and videos travel with this folder.

[Open the portfolio](https://shoyokage.github.io/infinite-canvas/) · [Play Roof Rush](https://shoyokage.github.io/infinite-canvas/#room/game-boy/play)

## GitHub Pages

GitHub Pages serves `docs/` on the `main` branch. Keep the hidden file `docs/.nojekyll` alongside the site. The [Pages settings](https://github.com/Shoyokage/infinite-canvas/settings/pages) show the active publishing source and deployment status.

To verify a deployment against the local release, run this command from the repository using Node.js 22 or later. It downloads about 190 MiB and compares every public file, including the movies, textures and 3D mesh.

```sh
node test/verify.mjs https://shoyokage.github.io/infinite-canvas/
```

## Visitor analytics

The hosted build loads GoatCounter once when someone opens the portfolio on GitHub Pages. The room iframe, project navigation and game actions add no extra pageviews. Local previews and offline copies skip analytics. Keep dashboard sharing and the public visitor counter disabled in GoatCounter. The repository contains only the public collection address.

## Where to look

Each case study opens on the artwork or trailer. Swipe or use the arrows to browse, tap an image to enlarge it, or use the grid button to see thumbnails. The miniature **Back to room** illustration returns directly to the 3D room. The header arrow returns to the current project collection.

| Route | Experience |
| --- | --- |
| `#room` | Orbit, zoom, select figures, switch between the room and the five downloadable prints |
| `#room/desk` | Butterfly Effect, Silk and Hive Studio |
| `#room/desk/butterfly-effect` | Beverage identity, team credits, seven images and three visual stories |
| `#room/desk/silk` | Editorial illustration, the interactive reference board, Midnight Radio, product workflow and motion |
| [`#room/desk/hive-studio`](https://shoyokage.github.io/infinite-canvas/#room/desk/hive-studio) | Independent Mac app for the Kreo Hive 65. Seven visuals and a captioned 30-second film with a six-part chapter dial. |
| `#room/game-boy` | Five Blender projects, 48 stills and four videos. Select Game Boy again to play Roof Rush |
| `#room/game-boy/play` | Flick the joystick up or tap Jump to jump. Repeat in midair for a double jump. Flick down or tap Slam to dive. With a keyboard use Space and ↓. Centre a landing on a bot to triple the bounce score. Grab five bolts for a four-second boost. Press P to pause or Esc to return. |
| `#room/game-boy/zombie-crash` | PS1 Zombie Movie, 49 seconds with the original soundtrack |
| `#room/phone` | Saahieel’s portrait, Blender work, links to Silk and Port 09, email, LinkedIn and Instagram |
| `#room/tv` | Port 09 preview and development status |
| `#room/tv/port-09` | 30-second trailer with audio and seven full-resolution game stills |
| `#room/prints/room` | The five print editions, navigable with the scene bar, arrow keys or swipes |

Use the full site address before each hash. The room uses WebGL 2. Browsers without WebGL 2 or streaming decompression receive the corresponding illustrated views with project access. Playback starts when permitted or on the first interaction. If autoplay is blocked, the hero offers Start with music and a mute button. The waveform toggles sound. Skip moves to the next of five original lo-fi instrumentals. The movie lowers the music while its own audio plays.

## Local use and updates

The hosted version needs an HTTP server. For a double-clickable copy use the separate offline archive or run `npm run offline` after installing dependencies and open `offline/index.html`. The offline page embeds the same mesh and textures. Keep the rest of the folder with it. External source links require internet access.

Use Node.js 22 or later and Google Chrome for the development checks.

```sh
npm ci
npm run build
npm test
```

The browser test starts its own local server beneath a repository path. It checks the WebGL canvas, music, navigation, image viewer, clips, credits, Silk details and direct links at desktop and mobile sizes. For a two-thumb test using mobile Chrome emulation, run `BASE=https://shoyokage.github.io/infinite-canvas/ node test/gamepad.cjs` after deployment. It checks the joystick, simultaneous touches, pause and exit at three phone sizes. The audio check renders each track in memory. For a WAV export run `EXPORT_AUDIO=../soundtrack node test/score.cjs` on macOS.

* Edit the hero, room interface and music in `src/`. The build writes the HTML and bundles into `docs/`.
* The miniature room and nine original sketches are in `docs/illustrations/`. Each project can set `sketch` to a relative SVG path and `titleLines` to an array of uppercase lines. Leave those fields out to use a plain title and notes.
* The Hive Studio dial in `src/desk.html` links to six points in the film. Select a chapter to play it, or focus the dial and use the arrow keys and Enter. The centre button pauses and resumes. The 30-second introduction combines a 3D keyboard animation, the Mac interface and an original score. The portfolio only contains the presentation media.
* Edit project records directly in `docs/projects.js`, `docs/renders.js` and `docs/television.js`. Keep filenames and relative paths case-correct. Keep the original media, fonts, licenses and scene assets in `docs/`. The build uses these as inputs.
* After intentional changes, rebuild, inspect the changes, then refresh the integrity record with `node test/verify.mjs --record` and rerun `npm test`. Commit both the source and the updated site.
* The downloaded Blender source scenes, intermediate frames, timestamped project folders and personal Silk library stay outside this repository. The room mesh is preserved as a compressed binary. The project galleries present selected renders at full pixel dimensions in WebP or PNG and unchanged MP4 exports.

## Asset notes

The Phone section includes a public email address, LinkedIn and Instagram links, and a portrait. Port 09 is a preview. The trailer uses the original flight footage and Port 09 Radio soundtrack. Port 09 is shown in development and its game files stay outside the site.

## Credits and references

Butterfly Effect was made with Varad Kulkarni and Vedanta Maheshwari. See the [original project](https://sgkwd.framer.website/projects/butterflyeffect) and [Behance presentation](https://www.behance.net/gallery/194005453/Butterfly-Effect-Beverage-Brand-Identity).

The featured Silk reference is [Credit card debts by Elly Walton](https://dribbble.com/shots/20997910-Conceptual-editorial-spot-illustration-Credit-card-debts). The editorial sample shows 15 third-party illustrations for design research. Each links to its source in Details and `src/editorial.json`. The examples are curated locally. Live web search belongs to the Mac product. The reference illustrations belong to their respective artists.

The boardroom scenes are personal fan studies. Oxblood uses Microsoft Rocketbox figures and Poly Haven and ambientCG scans. Biotechnica uses [Z-Anatomy](https://github.com/LluisV/Z-Anatomy) skeletons based on BodyParts3D, segmented and posed for the scene under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Additional software, audio and texture notices are in `docs/licenses/`.
