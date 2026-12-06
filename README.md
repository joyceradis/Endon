# Endon
Modular endocrinology and metabolism platform — clinical knowledge, evidence governance and structured workflows.

## v0.1.0 — Foundation
Static Portuguese-language interface, module navigation, search and editorial governance overview. No validated clinical protocols, patient data, authentication, persistence or AI ingestion are implemented in this release.

## Development
Run `node scripts/check.mjs` (Node.js 20+). Serve `public/` using a local static server for manual browser testing.

## CI/CD
GitHub Actions validates the static files on pushes and pull requests to main. Vercel's native Git integration is the intended deployment mechanism: main is production; other branches may generate previews. Vercel also runs the same check before serving public/. No CI credentials are required for this architecture.

## Content governance
Review source, version, date, intended scope and validation status before publication. Never store patient-identifiable material, credentials or clinical records in this repository or its public output.
