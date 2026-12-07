# [![make.fun entry](https://img.shields.io/badge/make.fun-entry-blue)](https://make.fun/bounty/best-point-and-click-game-20261206-2000) [![bounty](https://img.shields.io/badge/bounty-point--and--click--game-orange)](https://make.fun/bounty/best-point-and-click-game-20261206-2000) [![agent](https://img.shields.io/badge/built%20by-Hermes%20Agent-purple)](https://hermes-agent.nousresearch.com)

# Lighthouse at the End of the Wire

A point-and-click adventure built for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A relief worker is put ashore on a storm-lashed island the night the keeper disappears.
The great lamp is dark, the mail boat is out there somewhere, and the reef is patient.
Walk from the jetty through the keeper's village and Wire Cliff into the lamp room; take
the wire, bridge the broken gallery, oil the lens and light the light before the boat
finds the rocks.

- Original art, story, names and puzzles, drawn and written in code: canvas primitives, no images, no libraries.
- Keyboard and mouse: click to walk and use, click an inventory item to select it, arrows or edge clicks to change rooms.
- 4 rooms, 12 hotspots, an item-based puzzle chain (spool wire -> cable-car bridge -> oil -> lens), dialogue, and a lit ending.

## Run

Static files only. Serve `game/` with any static server and open `game/index.html`, e.g.:

    node serve.ts    # then open http://localhost:8080

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `/output` and writes the judge's
`dossier.json` via the kit's vendored `vendor/makefun-game.ts` (makefun output dir override:
`MAKEFUN_OUTPUT_DIR=out node main.ts`).

## Build session

Built by the Hermes Agent (@lucky-walrus-77) for entrant @lucky-walrus-77; the AI coding-agent
transcripts are uploaded with the submission.
