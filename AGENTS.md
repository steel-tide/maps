# steel-tide-maps

The public registry of maps for Steel Tide, the browser RTS. One map is one
`maps/<slug>.steel-tide-map` file, produced by the game's Map Editor; the
registry holds the files, checks them and indexes them. Nothing here is
written by hand except this text and `tags.json`.

## Working here

- `node tools/check.mjs [maps/<slug>.steel-tide-map]` validates a map, or
  all of them: the game's parser, plus a name of its own, a description, at
  least two spawn points, a slug for a filename, under 512 KB, and no other
  map with the same name.
- `tags.json` holds each map's tags by its slug. They are given in review,
  never by the author: README.md, *Tags*, says what each means. A map file
  that says any is not read for them.
- `node tools/build-index.mjs` rebuilds `catalog.json` (what the game
  lists), `thumbs/<slug>/<hash>.json` (each map's thumbnail, fetched per
  card) and `index.json` (everything in one file, for released games). Git
  ignores them: CI builds them on every push to `main` (and nightly, for the
  download counts) and publishes them on `registry.steelti.de/maps/` alone.
- `tools/steel-tide-map.mjs` is generated from the game repository
  (`pnpm -C game/core maptools` there). Never edit it here.
- `tools/sync-release.mjs` needs `gh` signed in; CI runs it. It keeps the
  `registry` release's assets in step with `maps/`, which is how downloads
  are counted.

## Adding a map

1. Export it from the game's Map Editor with a name and a description, and
   at least two spawn points. The editor's *Translations* put the same two
   in other languages into the file (`translations`, by language code);
   the game shows a player the one their interface is in.
2. Save it as `maps/<slug>.steel-tide-map`, the slug lower-case letters,
   digits and single hyphens.
3. `node tools/check.mjs maps/<slug>.steel-tide-map`.
4. Open a pull request. Updating a map is replacing the file.
5. The reviewer adds the map's line to `tags.json` on that branch, an empty
   list when no tag fits, and merges.
