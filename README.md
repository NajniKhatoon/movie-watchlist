# Reel List: Movie Watchlist

A responsive single page application for browsing films, adding your own, and commenting on them.
Built with React, TypeScript, Vite, React Router and Zustand for 5COSC026W Advanced Client-Side Development.

**Live site:** https://YOUR-USERNAME.github.io/movie-watchlist/
**Repository:** https://github.com/YOUR-USERNAME/movie-watchlist

## Setup and running

Requires Node.js 18 or later.

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173/movie-watchlist/)
npm test         # run the unit and component tests (Vitest + React Testing Library)
npm run build    # type-check and create the production build in dist/
npm run deploy   # build and publish dist/ to the gh-pages branch
```

Demo sign-in: username `demo`, password `watch123`. Admin sign-in: `admin` / `Admin@123`. These are fake credentials stored in `public/data/users.json`.

## Features

- **Routing** with React Router (`HashRouter`, so routes work on GitHub Pages): home, login, sign up, movie list, movie details (dynamic `/movies/:id`), add and edit forms, dashboard, information pages (`/info/:page`) and a not-found page, all inside a shared layout.
- **Data** read from `public/data/movies.json` with `fetch()` through a service layer, with loading, error (with retry) and empty states.
- **CRUD** in client-side state. Any signed-in user can add a film; edit and delete are for the film's owner and the admin. Delete asks for confirmation, edit forms are pre-populated and the list updates immediately.
- **Forms** are controlled, with six film rules, three sign-in rules and four sign-up rules, inline errors and a submit button disabled while invalid.
- **Authentication** is simulated: sign in, sign up, a session token with a 30 minute expiry, protected routes, and sign out.
- **State**: `useState` for local UI state (fields, filters, dialogs) and Zustand for global session state.
- **Browsing**: search, category filter, sorting, a featured carousel, and wide scrolling rows on the home page.
- **Comments** with star ratings, spoiler warnings, likes and reporting.
- **Dashboards**: each user sees their profile, time on the site and reviews. The admin also gets moderation, user management, category management (add, rename, delete), carousel choices, page editing and an activity log.
- **Responsive and accessible**: layouts for about 375 px and 1280 px, semantic HTML, labelled inputs, ARIA for errors and dialogs, a skip link and visible keyboard focus.
- **Reusable components**: `FormField`, `ConfirmDialog`, `Spinner`, `ErrorMessage`, `EmptyState`, `Poster`, `AddCategoryButton`, plus `MovieCard`, `Carousel`, `Row`, `Tile`, `GenreFilter` and `ProtectedRoute`.

## Project structure

```
public/data/     movies.json, users.json (served as static files)
src/components/  reusable UI components
src/pages/       one component per route
src/services/    movieService, authService, categories, commentStore, siteSettings, activityLog, screenTime
src/hooks/       useMovies, useMovie, useCategories, useCanManage, useIsAdmin, usePoster, useScreenTime
src/store/       authStore.ts (Zustand)
src/types/       shared TypeScript types
src/utils/       validation rules
docs/            screenshots
```

## JSON data structure

`movies.json` is an array of objects:

| Field | Type | Notes |
| --- | --- | --- |
| id | number | unique |
| title | string | required, up to 100 characters |
| year | number | 1888 to current year + 5 |
| genre | string | one of the categories |
| director | string | optional |
| runtimeMinutes | number | 1 to 500 |
| status | `"to-watch" \| "watching" \| "watched"` | starter data, used for the home rows |
| rating | number or null | 1 to 10, required when watched |
| notes | string | up to 300 characters |
| color | string | hex colour shown if no poster loads |
| synopsis, cast, posterUrl | optional | film details; posters otherwise come from Wikipedia at runtime |
| addedBy | string, optional | username of the person who added the film (not in the starter file) |

`users.json` is an array of `{ username, password, name }` objects used only for the simulated login.

## Server state and persistence

The JSON file stands in for a server. `movieService.ts` fetches it once and keeps an in-memory copy that create, update and delete change after a short simulated delay. Hooks (`useMovies`, `useMovie`) hold loading and error state for each page. I used a service layer with hooks instead of TanStack Query because the app has one resource and no cache invalidation needs.

**Changes to the starter films are lost on refresh**, and the movie list page says so. Films people add, accounts, comments, categories and carousel choices are saved in the browser's `localStorage`, so they survive a refresh on that browser only.

## Security notes

Authentication is simulated and not secure: credentials are compared against a public JSON file in the browser, so anyone can read them. The session token is stored in `sessionStorage`, which clears when the tab closes but can be read by any script on the page, so a cross-site scripting (XSS) flaw could steal it. `localStorage` would be worse because it lasts longer. Keeping the token in memory only is safer but logs the user out on refresh. A real app should use an HttpOnly, Secure, SameSite cookie set by a server. React escapes rendered text, and no user input is inserted as raw HTML.

Passwords for new accounts are salted and hashed with SHA-256 before being saved in `localStorage`. This is for the demo only: anyone with access to the browser can still copy the data and try guesses offline. Admin and owner rules are checked in the browser only, so a real site must also check them on a server.

## Testing

`npm test` runs 25 tests in 8 files with Vitest and React Testing Library (configured in `vite.config.ts` and `src/test/setup.ts`). They cover validation rules, the movie service (fetch, create, update, delete, error), the category and activity services, `MovieCard`, `MovieForm` (including disabled submit) and `ProtectedRoute`.

## Deployment (GitHub Pages)

1. Create a GitHub repository. If it is not called `movie-watchlist`, change `base` in `vite.config.ts` to match.
2. Push the code, then run `npm run deploy`. This builds the app and publishes `dist/` to the `gh-pages` branch.
3. In the repository, open Settings, then Pages, and choose the `gh-pages` branch and the root folder.
4. Open the live URL and check the home page, a sub-route such as `/#/movies`, and the not-found page.

## Screenshots

Add these images to `docs/screenshots/` (see the list in that folder), then they appear below.

![Home page](docs/screenshots/home.png)
![Movie list](docs/screenshots/movies-list.png)
![Film details](docs/screenshots/film-details.png)
![Form with errors](docs/screenshots/form-invalid.png)
![Valid form](docs/screenshots/form-valid.png)
![Login](docs/screenshots/login.png)
![User dashboard](docs/screenshots/dashboard.png)
![Admin dashboard](docs/screenshots/admin-dashboard.png)
![Mobile, 375 px](docs/screenshots/mobile-375.png)
![Laptop, 1280 px](docs/screenshots/laptop-1280.png)

## Reflection (250 to 400 words)

_Write this yourself, in your own words. Cover what you built and why, technical challenges and how you solved them, what you learned, what you would improve, the AI tools you used, and your token-storage choice and its security implications. Then delete this line._

## AI declaration

**Tool used:** Claude (Anthropic), through the claude.ai chat interface.

**Purpose:** Claude wrote and edited most of the code from my instructions: the React components, pages, service layer, Zustand store, validation, tests, CSS and this README, and it drafted the evidence document. I chose the features and design changes and asked for them step by step.

**Amount:** My estimate is that most of the submitted code (over 90%) was written or edited by Claude. Adjust this if you disagree.

**My checking:** _Edit this to say what you ran, tested and reviewed yourself, and confirm you can explain the code._

## Admin account

Sign in with username `admin` and password `Admin@123`. These are fake demo credentials stored in `public/data/users.json`; change them before sharing the project. Nobody can register the username `admin`.

| Role | Can do |
| --- | --- |
| Admin | Edit and delete films; choose the home carousel films; delete any comment and review reported ones; suspend or delete password accounts; edit the About, Help, Contact, Privacy and Terms pages |
| Signed-in user | Add films, browse, comment, like and report comments, delete their own comments |

These rules are enforced in the browser only. A real site must also check them on a server. Film changes are lost on refresh (see above); accounts, comments, carousel choices and edited pages are saved in the browser's local storage.

## Dashboards

- **My dashboard** (`/dashboard`, any signed-in user): profile details, time on the site (total, today, visits, last 7 days), the user's comments and star ratings, and, for the admin, the films they added (kept in this browser).
- **For the admin**, the same Dashboard page also shows totals, a list of admin powers and their controls: add, edit and delete films, redact or delete comments, review reported comments, suspend or delete users (with their time on site), add film categories, choose carousel films, edit site pages, and an activity log.

Time on site, comments and the activity log are saved in this browser's local storage, so they cover only people who used this browser.
