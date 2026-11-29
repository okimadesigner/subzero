# Branches

Stacked, so one preview of the top branch shows everything.

```
main  (tag hero-v1-backup)
 └─ feature/hero-v2          Hero 2 (?hero=2), the live theme wall
     └─ feature/section-dots  vertical section dots (Hero 1 + Hero 2)
         └─ feature/hero-v1-enhance  Hero 1 tactile layer (js/hero-fx.js)
```

## Merge order

1. `feature/hero-v2`
2. `feature/section-dots`
3. `feature/hero-v1-enhance`

Each branch contains the one before it, so merging the top branch alone also works.

## Restore v1

```
git checkout hero-v1-backup          # the exact v1 site
git checkout -b restore-v1 hero-v1-backup
```

## A/B without checkout

- `index.html?fx=off` loads Hero 1 with no enhancement layer (no intro, parallax, captions, landings, snap or sound).
- `index.html?hero=2` loads Hero 2.
- `#p=0` … `#p=1` seeks the Hero 1 timeline (dev).

## Removing the sound only

Delete the sound section in `js/hero-fx.js` and the `.fx-snd` rules in `css/hero-fx.css`.
