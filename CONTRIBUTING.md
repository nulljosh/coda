# Contributing to Coda

## Setup

```
git clone https://github.com/nulljosh/coda.git
cd coda
open ios/Quotable.xcodeproj   # native apps; the web game needs no install
```

## Run

Web: `sh scripts/build-site.sh && npx wrangler pages dev dist`. Native apps: build from Xcode.

## Test

```
for t in *.test.js; do node $t; done
```

CI runs `node --test` and checks the README's file references.

## Making a change

- Keep the diff scoped to what you're fixing or adding — no drive-by refactors.
- Match the existing code style in the file you're touching.
- Open a PR with a short description of the why, not just the what.

## Reporting a bug

Open a GitHub issue with steps to reproduce — the smaller the repro, the faster it gets fixed.
