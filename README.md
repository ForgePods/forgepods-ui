# ForgePods frontend

The Next.js App Router serves the landing page at / and the playable lobby at /lobby. Install dependencies with npm ci and run npm run dev. Open http://localhost:3000. Use the Dockerfile for production. It packages the standalone Next.js server and static files.

The public lobby works independently of the backend. For local account features, run the migrated API in development mode with APP_ORIGIN matching the browser origin exactly. During npm run dev, Next.js forwards /auth endpoints, /templates and /forges to FORGEPODS_API_ORIGIN (default http://127.0.0.1:3001).

## Production dashboard routing

Production builds require a reverse proxy. Running npm start alone serves the UI only. Browsers continue using relative API URLs. The proxy must preserve the public Host, Origin, request path and query string. The API checks Host against APP_ORIGIN in production.

1. Deploy the frontend with label app=forgepods-frontend on port 3000 and the API behind the API repo's k8s/service.yaml in the forgepods namespace.
2. In a deployment copy of k8s/dashboard.yaml replace both occurrences of dashboard.example.com with your dashboard hostname. Set the API's APP_ORIGIN to the corresponding HTTPS origin without a trailing slash. Keep workspace hosts separate.
3. Provide the matching forgepods-dashboard-tls certificate secret in that namespace. This manifest targets Traefik's websecure entrypoint. For another controller adapt the class and TLS configuration, retain the original Host and configure HTTP to HTTPS redirection at the edge. Set TRUST_PROXY_HOPS for your actual proxy chain.
4. Confirm the target cluster, review the manifest diff and apply the configured copy. Route /auth, /forges and /templates directly to forgepods-api and all other dashboard paths to forgepods-frontend. Leave editor and preview Ingresses with the orchestrator.
5. Run `node scripts/check-routing.mjs https://dashboard.example.com` with your real dashboard origin. This checks page delivery and anonymous API responses without signing in or changing data.

app/Landing.jsx presents Pip’s scrolling expedition. Visitors earn up to 600 tour XP per visit, unlock a bonus sky, and can stop and reopen a demo workspace. app/Lobby.jsx handles keyboard and pointer movement. app/Panel.jsx holds the field guide and noticeboard. The lobby gates lead to /login and /signup. app/(gates)/Gate.jsx handles sessions and account forms. Room.jsx animates the scanner or quill locally as users type. The artwork and font are served locally. The scene is a static 720×320 image with HTML interaction targets. scripts/world.py regenerates the source SVG. Rasterize it with sharp to update public/lobby.png.
 
Circuit Yard at /dashboard is a bird’s-eye map with ten workstations in each yard. Walk with WASD or the arrow keys and press E to interact, or tap a building or desktop. Registration accepts a Forge name and starter template. A restored station launches that Forge’s editor. The records office edits the account username and manages workspaces. The changing room saves the outfit. Visitors can save their player card and outfit locally. Apply the API migrations through 20261202000000_circuit_yard before using account persistence and station allocation. scripts/yard.py bakes the map and app/dashboard/yard-map.js defines walkable tiles.

Registration, records and wardrobe each have a walkable interior. scripts/interiors.py renders the room maps, yard-map.js defines the interaction points and obstacles, and World.jsx handles doorway transitions and camera placement. Outfit stands preview a look before the player confirms it.

Inside registration, the writing table and starter shelf fill the same application as Mara’s desk. The receipt appears after the create API succeeds. Records has a searchable Forge cabinet and a press that exports a player card as SVG. The studio lets a player wear a swatch temporarily on the runway, inspect it in the mirror and save it. Temporary outfits are discarded on exit. RoomActivities.jsx contains the cabinet, press and mirror interactions.

## Browser tests

Install dependencies with `npm ci` and run `npx playwright install chromium` or set CHROME_CHANNEL=chrome for installed Chrome. Build the adjacent forgepods-api repository, migrate a dedicated empty local PostgreSQL test database, and export its connection string as TEST_DATABASE_URL. Keep other workers away from that database. Run `npm test` in this directory. It starts Next.js and the API on loopback ports 28700 and 28701. Verification uses the queued email link without sending email. A simulated failed upload tests the recovery controls. The API and orchestrator suites cover the worker lifecycle separately.

The public pages are /support, /privacy and /terms. The verification page /verify-email accepts a one-time fragment and also lets existing users request a new link.

## Administration

After the API migration and role setup in the API README, sign in again and open /admin or the Records office link. The dashboard loads counts on demand. Search by exact username or email, inspect a user's workspaces, or filter by active and failed workspaces. Refresh to see updated state. Stop requests preserve files through the normal save process. Suspension also signs the user out. No additional service is required.
