# CFI Website

## Run the website

Install the project dependencies with `npm install`, then start the development website with `npm run dev`. The admin API is included in the Vite development server.

## Club content administration

Copy `.env.example` to `.env` and set a unique bootstrap admin username and password. On first sign-in, the password is stored as a salted scrypt hash in the private `server/data/adminUsers.json` file. Visit `/admin` on the development website to manage administrator accounts and club profiles. The editor supports page copy, floor placement, brand colors, club links, image uploads, achievements, projects, activities, and additional custom sections. Saved club content is stored in `src/data/clubs.json` and loaded by the public club pages.

For a production run with the admin API, build the site with `npm run build`, then use `npm start`. The Node server serves the built site and admin API on port 3001 by default; set `PORT` to change it. Admin sessions use HttpOnly, SameSite cookies, CSRF tokens, idle and absolute expiry, and sign-in rate limits. Keep `.env` and `server/data/adminUsers.json` private and use HTTPS in production.

Club information ships with a bundled fallback, so public pages can still display their existing content if the API is temporarily unavailable.

The GitHub Pages deployment serves a static site. It reads committed club data from `src/data/clubs.json`; use the local admin editor, then commit and push content changes to publish them. GitHub Pages cannot run the login or API backend, so `/admin` on the hosted site explains the local editing workflow. The Node backend is designed for one persistent server: password hashes are local files and sessions live in that server process. Keep `server/data/` and `public/uploads/` on persistent storage. A multi-server deployment should move these records and sessions to a shared database and session store before scaling out.
