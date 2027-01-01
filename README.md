# Our Hub

Public projects are discovered on GitHub when the directory loads and every five minutes while it is visible. The owner can sign in with GitHub to see private projects. Private links stay out of public routing.

## Adding a project

Create a public SeaBoiii repository such as `our_travel`. The wildcard router uses `travel.aleemxnurul.love` for it. The public repository index is cached for two minutes per location. The address redirects to GitHub until Pages is enabled. Publish a static site with GitHub Pages to serve it at the project address. Keep the standard Pages URL and use relative assets or the repository base path.

Names are lowercased. Runs of dots and underscores become a hyphen, so `our_road_trip` becomes `road-trip`. Choose a unique DNS label of at most 63 characters. Existing hosts, reserved labels and conflicting names are excluded from automatic assignment. The hub keeps its normal GitHub or Pages link for excluded projects. The existing Flight and Misses shortcuts retain their original destinations.

## Maintenance

GitHub Pages publishes the frontend from main. Run `node --test worker/*.test.mjs` with Node 24 before changing the Worker. Deploy the Worker separately with `wrangler deploy --config worker/wrangler.jsonc`.

Cloudflare has a proxied wildcard A record with a documentation-only address. The Worker handles requests at the edge. Keep the existing host exclusions in the comma-separated EXISTING_HOSTS Worker secret. Add a new independently managed hostname there before provisioning a separate service on the same zone. Keep CLIENT_ID, CLIENT_SECRET, SESSION_KEY and PRIVATE_LINKS in Cloudflare secrets. Never commit credential files or private hostnames.

## Project library

The separate directory at /projects/ excludes our_ repositories. The AMD tab is at /projects/#amd. Existing public projects have curated titles in projects/catalog.js. New projects use their repository names, descriptions and topics for automatic grouping. Use the amd_ prefix or amd topic to put a new repository on the AMD tab. Unclassified repositories appear under Other.

The owner session is shared. The /api/library endpoint returns only private repositories outside the original hub. The browser keeps those cards in memory and clears them on sign-out.

## Directory exceptions

The main hub includes aleemxnurul without a rename. Our First RSVP uses first-rsvp.aleemxnurul.love, where the Worker maps legacy /rsvp/ assets to /our_rsvp/. The current invitation stays at rsvp.aleemxnurul.love. Our Journey and the first invitation sort last.

The AMD page lists Games first, followed by Experiences. Coursework lists Hardware and Software together. Older subcategory links open their parent category.
The All tab groups projects by category and keeps each category in section order. The Games tab groups titles by genre. Public game artwork and genre rules live in projects/games.js. New titles get an automatic pixel icon until a custom mark is added.
