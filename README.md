# :arrow_up_small: Tops

A customizable ranked list web application built with React, TypeScript, and Tailwind CSS. Create "Top 10" style lists for comics, albums, films, games, or anything else you want to rank and share.

**Demo:** [Jenny & Jacob's Top 10 Comic Series](https://comics.jacobkrch.com) 

<img height="400" alt="image" src="https://github.com/user-attachments/assets/7f2dffc4-2bef-4833-b38d-884466e52c53" />

---

## Features

- Responsive accordion-style list, plus a cover grid view that morphs to and from it
- Configurable branding, theming, and content; each item picks up a glow color from its own cover
- Blur-up image loading, sample page strips, and a lightbox viewer
- Sticky rank rail with scroll progress, keyboard shortcuts (`j`/`k`, `Esc`, `[`/`]`), and shareable item links (`#3`)
- Social preview card and meta tags generated at build time
- Attribution system for credits (writers, artists, etc.)
- Free hosting via GitHub Pages
- No backend required—just static files

---

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/)
- A GitHub account (for free hosting)

### 1. Fork the Repository

1. Visit [github.com/jekrch/tops](https://github.com/jekrch/tops)
2. Click the **Fork** button in the top-right corner
3. Select your account as the destination
4. (Optional) Rename the repository to match your list theme (e.g., `my-top-albums`)

### 2. Clone Your Fork
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### 3. Install Dependencies
```bash
bun install
```

### 4. Run the Development Server
```bash
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) to see your list.

---

## Customizing Your List

Each year gets its own file in `src/data/lists/`, named after the year (e.g. `2025.ts`, `2026.ts`). Files there are picked up automatically, and when more than one exists the header shows a year switcher. The selected year is kept in the URL (`?year=2025`), so every year has a shareable link; the default year uses the bare URL.

### Yearly Lists

```bash
bun run list:new 2027 --default   # scaffold an empty 2027 list and make it the default
bun run list:new 2027             # scaffold without changing the default
bun run list:default 2026         # change which year is shown by default
```

`list:new` copies branding, theme, and header settings from the newest existing year, clears the intro text, and starts with no items (the page shows a "still in the works" message until you add some). New lists are marked `draft: true`: drafts appear in the year switcher but can only be opened when running locally. Remove `draft: true` from the file to publish the year. The default year lives in `DEFAULT_YEAR` in `src/data/lists.ts`; if no file exists for it, the newest year is shown.

### `lists/<year>.ts` — List Configuration & Items

Each year file defines a `config` and an `items` array and exports them as `export default { config, items } satisfies YearList;` (add `draft: true` to keep it local-only).

#### `config` — Page Header & Branding
```typescript
const config: ListConfig = {
  branding: {
    authorName: "Your Name's",      // Shown above the title
    authorInitials: "YN",           // Badge display (2 characters)
    authorLink: "https://your.site", // Optional link
    footerLinks: ["https://photos.your.site"] // Optional extra links in the footer
  },
  meta: {
    title: "Top {n} {subject}",     // {n} and {subject} are interpolated
    listSize: 10,                   // Number of items
    subject: "Albums",              // What you're ranking
    subtitle: "My Favorites of {year}",
    year: 2025,
    pageTitle: "My {year} Top Albums", // Optional browser tab title
    shareTitle: "our favs from {year}" // Optional link preview title (defaults to pageTitle)
  },
  content: {
    introText: "A paragraph introducing your list...",
    headerLink: { text: "see more at", linkText: "my site", href: "https://your.site" }, // Optional small line under the intro
    expandPrompt: "{tap} to expand", // Hint when nothing is expanded ({tap} = "tap"/"click")
    reviewLabel: "YN",              // Optional label on review comments (defaults to authorInitials)
    featureTop: true,               // Optional: larger featured row for #1 (default true)
    gridView: true                  // Optional: offer the cover grid view (default true)
  },
  theme: {
    accentColor: "#5b8592"          // Any CSS color (see Theming below)
  }
};
```

#### `items` — Your Ranked Items
```typescript
const items: RankItem[] = [
  {
    rank: 1,
    name: "Item Name",
    category: "Publisher / Label / Studio",  // Optional
    attributions: [
      { label: "Director", values: ["Jane Doe"], showOnCard: true },
      { label: "Writer", values: ["John Smith"] }
    ],
    cover_image: "/images/items/item-cover.jpg",
    sample_images: [
      "/images/items/item-sample-1.jpg",
      "/images/items/item-sample-2.jpg"
    ],
    description: "Publisher or official description of the item.",
    description_source: {           // Optional attribution
      name: "Official Site",
      link: "https://example.com"
    },
    review_comment: "Your personal take on why this item made the list.",
    link: "https://example.com/item"
  },
  // ... more items
];
```

### Type Reference

See `src/types/RankTypes.ts`, `src/types/ListConfig.ts`, and `src/types/YearList.ts` for the complete type definitions.


## Adding Images

Images go in the `public/images/` directory:
```
public/
└── images/
    └── items/
        ├── item-name-cover.jpg
        ├── item-name-1.jpg
        └── item-name-2.jpg
```

Reference them in your config with paths starting from `/images/`:
```typescript
cover_image: "/images/items/item-name-cover.jpg"
```

`bun run dev` and `bun run build` generate resized WebP copies of every list image in `public/images/generated/` (gitignored), which the cards, grid, thumbnails, header, and lightbox use (zooming in the lightbox loads the original). Remote image URLs in your list files are downloaded once into `.cache/remote-images/` and resized the same way; one that can't be downloaded falls back to its original URL.

The same step writes `src/generated/imageMeta.ts` (gitignored) with each image's size, a tiny blurred preview shown while it loads, and a vivid color picked from it, which tints that item's row, detail panel, and lightbox. Run `bun run images` to regenerate everything by hand.

### Link previews

`bun run build` also runs `bun run og`, which renders a 1200×630 preview card of the top three covers for the default year (`public/images/generated/og.jpg`) and writes the page title and Open Graph / Twitter tags into `index.html`. Image URLs are absolute when `public/CNAME` names your domain.


## Theming

Set `config.theme.accentColor` in your year file to any CSS color:
```typescript
theme: {
  accentColor: "#c2410c"
}
```

The color is applied as the `--accent` CSS variable and is available as the `accent` Tailwind color (`bg-accent`, `text-accent/70`, etc.), so it applies to the header, cards, detail panels, lightbox, browser theme color, and tab icon. Lighter and translucent versions (`accent-ink` for small text, `accent-soft` for tints) are mixed from it, so any accent stays readable. The default is the teal `#5b8592`.

The rest of the palette lives as tokens in `src/App.css`: surfaces (`surface-0`…`surface-3`), hairlines (`line`, `line-strong`), and text (`ink-1`…`ink-4`), plus `item` for the current item's cover color.


## Deploying to GitHub Pages (Free)

Your fork includes a GitHub Action that automatically builds and deploys your site.

### Setup

1. In your forked repository, go to **Settings → Pages**

2. Under "Build and deployment", set:
   - **Source:** GitHub Actions

3. Delete `public/CNAME`, which names this repo's own domain, or replace its contents with yours.

   Image paths start at the root of the domain, so the site has to be served from there: either use a custom domain (below), or name your repository `YOUR_USERNAME.github.io`. Under `YOUR_USERNAME.github.io/YOUR_REPO_NAME/`, images won't load. Leave `base: '/'` in `vite.config.ts` as it is.

4. Commit and push your changes:
```bash
git add .
git commit -m "Configure for deployment"
git push
```

5. The GitHub Action will automatically build and deploy your site

6. Your site will be available at `https://YOUR_USERNAME.github.io/`, or at your custom domain

### Custom Domain (Optional)

To use a custom domain like `mytopten.com`:

1. Go to **Settings → Pages**
2. Enter your domain under "Custom domain"
3. Update your DNS settings as prompted
4. Put the domain in `public/CNAME`, so link previews use its address


## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server |
| `bun run build` | Build for production |
| `bun run preview` | Preview production build locally |
| `bun run deploy` | Build and push `dist` to a `gh-pages` branch (not needed with the GitHub Action) |
| `bun run lint` | Run ESLint |
| `bun run images` | Generate resized image variants, previews, and colors |
| `bun run og` | Generate the link preview card and meta tags |
| `bun run list:new <year> [--default]` | Scaffold an empty draft list for a new year |
| `bun run list:default <year>` | Set the year shown by default |


## Built With

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind 4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) (icons)



## License

[MIT](LICENSE): use this however you like.
