# Chunyu Luo

Source for [norcx.github.io](https://norcx.github.io/), built with Hugo Extended and PaperMod.

## Preview locally

Install Hugo Extended 0.149.1, then run these commands from the repository root.

```sh
git submodule update --init --recursive
hugo server
```

Edit the bio and news in `content/_index.md`.
Use `YYYY-MM` for each news item.
Both the home page and the publications page read `data/publications.yaml`.
Keep blog posts in `content/posts/` and public downloads in `static/`.

## Publish

Push to `main` to build and deploy through GitHub Actions. GitHub Pages serves the
generated `public/` directory directly from the workflow artifact. Keep generated
files out of Git.
