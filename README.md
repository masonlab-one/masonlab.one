# masonlab.one

Source of [masonlab.one](https://masonlab.one), the MasonLab studio website. Package documentation lives at [docs.masonlab.one](https://docs.masonlab.one).

Built with [Astro](https://astro.build) as a static site.

```sh
npm ci
npm run packages   # refresh src/data/packages.json from the GitHub organization (optional)
npm run build      # writes dist/
npm run preview
```

`public/contact.php` handles the contact form on PHP hosting and mails hello@masonlab.one.

Licensed under MIT or Apache-2.0. The MasonLab name and logo are not licensed.
