# steel-tide-maps

The public registry of maps for [Steel Tide](https://steelti.de), the browser
RTS. A map is one `.steel-tide-map` file, painted in the game's **Map Editor**
and played exactly as painted, and every file under `maps/` here is listed in
the game under *Community maps…* on the Conquest, Frontline and
multiplayer setup screens.

- **Play one:** in the game, on a setup screen's map grid, *Community
  maps…* → pick it. Or download the file from `maps/` and *Upload map…*.
- **Make one:** the game's Map Editor (home menu → *Map Editor*). Give it a
  name and a description, at least two spawn points, and *Export*. Under
  *Translations* you can give the name and description in the game's other
  languages too; a player sees the map in the language their game is in.
- **Publish one:** sign in and press the editor's **Publish**; it opens the pull
  request here. Or fork, add `maps/<slug>.steel-tide-map`, run the check,
  open a pull request yourself.
- **Change or take down your own:** the game's *Editor → Published* lists the maps
  sent from your account. An update there opens a pull request here; a take-down is a commit to `main`.

## Adding a map

```
maps/<slug>.steel-tide-map    the file the editor exports; <slug> is lower-case
                              letters, digits and single hyphens (two-fords)
```

```sh
node tools/check.mjs maps/<slug>.steel-tide-map   # what the game will say about it
node tools/build-index.mjs                          # what its entry in the index will be
```

The check is the game's own parser plus what the registry asks: a name of its
own (not *Untitled*), a description (a line or two on what kind of fight it
is: it is what players read beside the map), at least two spawn points, a
slug for a filename, under 512 KB, and a name no other map here has. CI runs
the same check on every pull request; once merged, the catalogue is rebuilt
on `main` and the map is in the game.

A map's tags (*Teams*, *Naval battle*, *Chokepoints* …) are not the author's to choose, and
nothing in a map file says any. The review gives them, in [`tags.json`](#tags);
leave that file out of your pull request.

To update a map, replace the file. Its download count carries over.

When renaming a published map, add its old and new slugs to
`tools/map-renames.mjs`, rename its line in `tags.json`, and move its record the same day, or its author can no longer change it:
`update public.maps set slug = '<new>' where slug = '<old>'` in the account service. The release sync renames the existing asset and
transfers its stored count and hash to the new slug, preserving download
history. The index builder also recognizes old slugs in cached counts.

## Tags

`tags.json` holds the tags of every map here, by its slug. Whoever reviews a map
adds its line on the request's own branch before merging:

```json
"two-fords": ["duel", "naval"]
```

The words answer four questions a player asks of a map. Give every one that is true
of it, and none that is only nearly so:

| Question | Tag | Shown as | What it claims of a map |
| --- | --- | --- | --- |
| Sides | `duel` | Duel | two seats |
|  | `teams` | Teams | laid out for teams: the starts are gathered by side, allies next to each other |
|  | `freeForAll` | Free-for-all | each start stands alone, at even distances round the map |
|  | `uneven` | Uneven sides | the sides are unequal by design: one against many, or an attacker and a defender |
| Fighting | `naval` | Naval battle | the sea is a front: about a third of the map is water, and warships from two starts can fight on it |
|  | `amphibious` | Amphibious | the enemy is out of reach by land: no more than half the starts can drive to one another |
|  | `chokepoints` | Chokepoints | the ground between the sides narrows to a few bridges, passes or causeways |
|  | `urban` | City fighting | the fighting goes through city blocks, about a tenth of the land or more |
| Match | `large` | Large scale | thirty thousand tiles or so and up |
|  | `headStart` | Head start | a side opens with more than a headquarters and engineers: a built base, defences or an army |
|  | `rich` | Rich in ore | ore lies thick: ten deposits a seat or more, and at least fifteen to a thousand tiles of land |
| Setting | `realPlace` | Real place | traced from a real place, not only named after one |
|  | `snow` | Snow | a third of the land or more is snow and ice |
|  | `desert` | Desert | arid country: a third of the land or more is sand, and it is not a beach |
|  | `volcanic` | Volcanic | lava shapes the ground |

At most one of `duel`, `teams` and `freeForAll` fits a map, and none does when the
starts are scattered; `uneven` can stand beside any. The words are the game's
(`COMMUNITY_TAG_SPECS` in its `game/mapTags.ts`): a new one is added there first and
comes here with the rebuilt checker.

A map that is none of these has an empty list, which says it was reviewed. The
check refuses a word that is not a tag, and points out a map with no line and a line
with no map. An author's update leaves the tags as they are.

## Download counts

The game counts a map taken with Steel Tide's account service. Games from before
December 2026 fetch the map's asset on the rolling
[`registry` release](../../releases/tag/registry) instead, and GitHub counts
downloads of release assets. `tools/sync-release.mjs` keeps the release in step
with `maps/` (a new file is uploaded, a changed one replaced with its count
carried, a removed one taken down) and `tools/build-index.mjs` bakes both counts
into `catalog.json` and `index.json`, nightly and on every push. The release is
not for people: the game reads the maps and their list from
`https://registry.steelti.de/maps/`.

## What is here

| Path | What |
| --- | --- |
| `maps/<slug>.steel-tide-map` | one map each |
| `tags.json` | every map's tags, given in review |
| `tools/check.mjs` | validate one map or all of them, and the tags |
| `tools/build-index.mjs` | build `catalog.json`, `thumbs/` and `index.json` (below) |
| `tools/sync-release.mjs` | the release the maps are counted on (CI) |
| `tools/steel-tide-map.mjs` | the game's own map code: the parser, the check, the index entry and its thumbnail, bundled from the game repository; do not edit here |

On every push to `main`, and nightly for the counts, CI builds three files from
`maps/` and publishes them at `https://registry.steelti.de/maps/`, the only place
they are. Git ignores them, so nothing but a map or its tags changes this repository:

| Built | What |
| --- | --- |
| `catalog.json` | what the game lists: name, description and their translations, size, seats, tags, author, downloads and the name of its thumbnail per map |
| `thumbs/<slug>/<hash>.json` | a map's thumbnail (its terrain at up to 64 cells a side, spawns and deposits), named by its content's hash and fetched only when its card is drawn |
| `index.json` | every entry with its thumbnail inline, in one file, for released games that read it |

## The file

A `.steel-tide-map` is JSON: `format` (`steel-tide-map`), `v` (`1`), `name`,
`description`, `translations` (the same two in other languages, by language
code: `{"en": {"name": …, "description": …}}`; `name` and `description`
are the author's own words and what any reader without a translation of
their own falls back on, after English), `w` and `h` in tiles (16 to 512 a
side), `terrain` (the tile grid run-length coded, base64), `deposits` and
`spawns` (tile coordinates), and `decor` (the props standing on it). The
editor writes it; nothing needs to be written by hand.

## Map source credits

- **Middle East** (`middle-east`), by YYY: the original submission credits
  铁锈盒子 as the base-map source and includes the source label 末忆铁锈.
- **Two Coast Lanes** (2v2, 3v3 and 4v4): inspired by the Rusted Warfare
  maps Across the Shore (隔岸之争) and Coastline (海岸线).

- **Ice Lake** (`ice-lake-by-hxyy`), submitted by YYY: the original title
  credits hxyy.

- **Japanese Archipelago** (`japanese-archipelago`): generated with the
  game's China/Europe geography pipeline from [Natural Earth 1:10m vectors](https://www.naturalearthdata.com/downloads/10m-physical-vectors/)
  (coastlines, islands, rivers, lakes and the continental shelf), its
  [country outlines and populated places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/),
  and [NASA's GEBCO elevation raster](https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73934/gebco_08_rev_elev_21600x10800.png).
  Uses an Albers equal-area projection at about 4.7 km per tile, covering
  Hokkaido through the Ryukyus and the Izu–Ogasawara chain; remote
  Minami-Tori-shima is outside the frame. Roads, clearings, resource deposits
  and narrow straits are adapted for play.

- **Indonesia** (`indonesia`): generated with the game's geography pipeline
  (`pnpm -C game/core map:indonesia`) from [Natural Earth 1:10m vectors](https://www.naturalearthdata.com/downloads/10m-physical-vectors/)
  (coastlines, islands, rivers, lakes and the continental shelf), its
  [country outlines and populated places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/),
  and [NASA's GEBCO elevation raster](https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73934/gebco_08_rev_elev_21600x10800.png).
  Uses an Albers equal-area projection opened almost to a cylinder (7°S and
  8°N about 118°E) at about 10 km per tile, covering Weh to the Papua New
  Guinea border and the Natuna Islands to Rote. Roads, clearings, resource
  deposits and the Bali Strait are adapted for play; Madura joins Java at
  Surabaya, where the strait narrows to the Suramadu bridge.

- **Antarctic** (`antarctic`): generated from [Natural Earth 1:10m vectors](https://www.naturalearthdata.com/downloads/10m-physical-vectors/),
  [research-station coordinates](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/),
  and [NASA's GEBCO elevation raster](https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73934/gebco_08_rev_elev_21600x10800.png).
  The [ice-shelf layer](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-antarctic-ice-shelves/)
  is based on the 2003–2004 Mosaic of Antarctica; it does not depict current
  or seasonal ice extent. Byrd Surface Camp's coordinates come from the
  [USAP 2019–2020 science plan](https://www.usap.gov/scienceSupport/documents/2019-2020%20Science%20Planning%20Summaries.pdf).
  Uses a South-Pole-centred Lambert azimuthal equal-area projection at about
  11 km per tile. Starting clearings sit near the reference stations;
  resources, snow passes and camp props are adapted for play.

## Licence

The tooling is MIT. Each map, and its thumbnail, is published under CC-BY-4.0
and belongs to its author; see [LICENSE](LICENSE). By opening a pull request
you confirm the map is yours to publish under that licence. To have a map
taken down, write to hi@steelti.de.
