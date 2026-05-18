# blog-content

This repository stores only authored content and content-adjacent assets.

## Sections

- `content/posts`: tutorials and tool-focused articles
- `content/notes`: evergreen knowledge-base notes
- `content/monthly`: monthly reflections and diaries
- `content/projects`: project pages
- `content/about`: author and static pages

## Asset rules

- Repository-managed images go in `static/images/...`
- Markdown references images with absolute paths such as `/images/java/proxy.png`
- Hugo, themes, build scripts, and deployment workflows do not belong here

## Sample migration contract

- Representative sample migration expectations live in `scripts/fixtures/sample-migration-contract.json`
- Verify the checked-in sample outputs with `node scripts/verify-sample-migration-contract.mjs`

## Temporary compatibility shims

- `content/search.md` intentionally keeps PaperMod's `layout: "search"` for Task 2 sample compatibility only
- Treat that file as a temporary bridge until Task 3 moves theme-specific search wiring out of this content repo
