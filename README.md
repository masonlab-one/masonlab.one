# masonlab.one

Source of [masonlab.one](https://masonlab.one), the MasonLab studio website. Package documentation lives at [docs.masonlab.one](https://docs.masonlab.one).

Built with [Astro](https://astro.build) as a static site.

```sh
npm ci
npm run packages   # refresh src/data/packages.json from the GitHub organization (optional)
npm run build      # writes dist/
npm run preview
```

## Articles

Each article is one Markdown file in `src/content/articles/`; the file name is its address. Add `draft: true` to its
front matter to keep it out of the build (`npm run dev` still shows it). The repository is public, so a pushed draft is
readable on GitHub.

## Updates and deploys

`.github/workflows/site.yml` builds every pull request, and deploys every push to `main` to Hostinger over FTPS.
It also runs hourly: it refreshes the package list from the GitHub organization and rebuilds and uploads only when the
list changed, so a new package release appears on the site within the hour with no manual step. A package repository
can trigger a refresh at once with a `repository_dispatch` event (`packages-updated` or `release-published`).

Deploys need the `hostinger` environment with secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` and variable
`FTP_SERVER_DIR`. The deploy job is skipped while `FTP_SERVER_DIR` is not set.

`public/contact.php` handles the contact form on PHP hosting and mails hello@masonlab.one.

Licensed under MIT or Apache-2.0. The MasonLab name and logo are not licensed.
