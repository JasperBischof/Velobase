# Velobase

Frame data for maintenance and upgrades – road and gravel frames, every value with its source.

## Why

As a bike enthusiast I kept searching for the same details whenever I wanted to upgrade my bike or
replace a part: bottom bracket, axle standard, headset bearings, tire clearance, seatpost. My first
road bike was a Cannondale SuperSix EVO SE2, so I know how weird proprietary frames and parts can
be. The information is out there, but scattered across manuals and the deepest corners of websites
that may no longer be maintained.

Velobase makes these frame details accessible to everyone in one place:

- One data sheet per frame (brand → model → year → material → size)
- Every value shows its source
- Values that couldn't be found online or measured are marked `unknown` instead of guessed
- Standards (bottom brackets, axles, headsets, …) come from strict lists, explained in the wiki

This is a one-person project. Not everything is correct or complete, and there is always an open
to-do – please check the source before ordering parts.

## Development

Built with Vue 3, TypeScript and [Vite+](https://viteplus.dev). Pages are pre-rendered at build
time with vite-ssg.

```sh
vp install      # install dependencies
vp dev          # start the dev server
vp check        # format, lint and type check
vp test         # run tests
vp run build    # type check and pre-render the static site into dist/
```

## Frame data

Frame data lives in `data/frames/`, one folder per brand and one YAML file per frame
(generation), named after the frame:

```
data/frames/trek/madone-gen-8.yaml           # specs, variants, sources
data/frames/trek/madone-gen-8.geometry.csv   # geometry table, one row per size
```

- Data points that are left out show as "unknown" on the page.
- `specs` at the top apply to every variant; a variant only lists what differs.
- `geometry_source` names the source of the geometry table. A variant with its own geometry sets
  `geometry_source` and `geometry_table` (e.g. `endurace-cfr.geometry.csv`).
- A value can also differ per frame size (`by_size: { "54": 0, "56": 15 }`) or per drivetrain
  (`by_drivetrain: { "Shimano 2×12": 44.5, "SRAM 2×12": 45 }`).
- Frames with the same `series` are grouped together on the site.

The files are validated at build time against the schema in `src/data/schema.ts`; invalid
standards, misspelled data points, undeclared sources, broken geometry tables or file names that
don't match the frame fail the build.
