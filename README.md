# Bridal Biceps

An installable, cat-themed training app for a wedding crew. A static site for GitHub Pages: no build step and no secrets.

- **Data** lives in a private Google Sheet. `setup/Code.gs` runs as an Apps Script web app next to it and answers only requests that carry the crew code. Its address goes in `config.js`.
- **Codes and the Hevy key** are kept in the Sheet's `settings` tab. Never put them, or anyone's data, in this repository.
- `bridge.js` handles the crew code, offline changes, syncing, installing and Biscuit's ready-made answers. `app.js` is the app itself.

Fonts: Baloo 2 and Nunito, SIL Open Font License (see `fonts/`).
