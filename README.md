# Vibe Picker

A responsive mood picker with eight themed pages, interactive artwork, browser-generated instrumental radio, Spotify playlist links, and saved vibes.

## Open locally

Open `index.html` in a browser. Select a mood and press Play to start the radio. Spotify links require an internet connection.

## Publish the site

This is a static site. Keep the files together and place `index.html` at the root of the folder you publish. No installation or build command is required.

### GitHub Pages

If your repository is on GitHub

1. Upload the **contents** of this folder to the root of your repository. Make sure `index.html` is visible at the repository root.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch containing the files and the **/ (root)** folder, then select **Save**.
5. When publishing finishes, open the URL shown in the Pages settings. You can share that URL in Discord.

To make the repository itself public, use **Settings → Change repository visibility** and follow GitHub's confirmation steps. Website publishing and repository visibility are separate settings.

See [GitHub's publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [visibility guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).

For another static host, publish this folder as-is and use `index.html` as the entry page.

## What's included

- `index.html` and the mood, saved-vibes, and audio-notes pages
- `styles.css`, `app.js`, `interactions.js`, and `scroll.js` for the interface
- `data.js`, `playlists.js`, `audio.js`, and `tracks.js` for content and radio
- `mark.svg` and `hero-art.svg` for artwork
- `build.cjs` to regenerate the HTML after editing content
- `.nojekyll` to keep GitHub Pages from processing the static files with Jekyll

## Customize

Edit `data.js` for moods and artwork, `playlists.js` for Spotify picks, or `tracks.js` for radio arrangements. Run `node build.cjs` from this folder to regenerate the HTML. Node.js is only needed for regeneration.

## Audio and playlists

The radio synthesizes notes and noise in the browser without sampled recordings. The original radio arrangements and generated audio are dedicated under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) to the extent permitted by law. This dedication excludes site code, artwork, and third-party music.

Spotify playlists open on Spotify and may contain copyrighted music. See `audio-notes.html` for details.
