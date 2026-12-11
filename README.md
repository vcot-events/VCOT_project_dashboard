# VCOT Project Dashboard

A browser-based project dashboard built with React and Vite.

## Deploy to GitHub Pages

The `main` branch workflow at `.github/workflows/static.yml` builds the site and deploys `dist` to GitHub Pages whenever changes are pushed. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The site is configured for the repository URL `https://vcot-events.github.io/VCOT_project_dashboard/`.

To build locally:

```sh
npm ci
npm run build
npm run preview
```

Project data is saved in the current browser's local storage. It is not shared between users or devices.
