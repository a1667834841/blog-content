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

## Create a new article

Use the content-side generator to create a Markdown file with complete frontmatter:

```bash
node scripts/new-article.mjs --section posts --title "Redis缓存实践"
```

Supported sections:

- `posts`
- `notes`
- `monthly`
- `projects`

Optional arguments:

- `--root /path/to/another/worktree`
- `--path content/posts/custom-dir/my-article.md`

Example:

```bash
node scripts/new-article.mjs \
  --section notes \
  --title "Spring事务传播行为" \
  --path content/notes/spring/spring事务传播行为.md
```

After generation, you can verify frontmatter consistency with:

```bash
node scripts/scan-content-frontmatter.mjs
```

## Sample migration contract

- Representative sample migration expectations live in `scripts/fixtures/sample-migration-contract.json`
- Verify the checked-in sample outputs with `node scripts/verify-sample-migration-contract.mjs`

## Temporary compatibility shims

- `content/search.md` intentionally keeps PaperMod's `layout: "search"` for Task 2 sample compatibility only
- Treat that file as a temporary bridge until Task 3 moves theme-specific search wiring out of this content repo
