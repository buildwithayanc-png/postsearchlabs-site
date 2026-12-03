# PostSearchLabs website

Static site for postsearchlabs.com (GitHub Pages). AI search visibility for B2B SaaS and AI startups only.

Links use clean URLs (`/tools`, not `tools.html`). GitHub Pages serves `tools.html` at `/tools` automatically, and the old `.html` addresses still work; each page's canonical tag points to the clean URL.

- `index.html`: home, kept short: hero, signal map, the numbers, what you get, how it works, an Explore grid and the free AI visibility check
- `services.html`: outcomes, deliverables, how it works with the first 30 days, comparison table, how we measure, fit check, promise
- `tools.html`: free shortlist test and pipeline calculator
- `why.html`: what changed, what it costs, the numbers
- `faq.html`: FAQ, with the FAQ schema
- `pricing.html`: free check, $99 audit and the sprint (quoted after the audit), with an OfferCatalog schema
- `what-is-geo.html`, `geo-vs-seo.html`: answer-first guides with Article and FAQ schema, written so AI assistants can quote them
- `scorecard.html`: free AI Shortlist Scorecard (12-question self-audit)
- `about.html`: who we are, founder, contact
- `privacy.html`, `terms.html`, `cookies.html`: legal pages
- `tools.js`: shortlist test, pipeline model, scorecard and the phone bottom bar. Runs in the browser, sends nothing.
- `atlas.js`: scroll-driven signal map animation on the home page
- `consent.js`: cookie banner (see below)
- `local.html`, `startups.html`: redirects to the home page for old links

## Open TODOs
Search the HTML files for `TODO(Ayan)`. Each one marks something only the founder can supply: photo, LinkedIn URL, short bio, legal entity and address, payment and termination terms, and a legal review of `terms.html`.

## Logo
The logo is the wordmark alone, in Lexend Bold: "PostSearch" in the text colour and "Labs" in blue (`.brand__name` in the header and footer of every page). `og-image.png` carries the same wordmark. The P mark is used only as the icon: `favicon.svg` (the master, orange `#FA4D1E`), `favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` and `logo.png` (used in the schema). The PNG and ICO files are rendered from `favicon.svg`, so change the SVG first and re-render the rest. When you replace an icon file, raise the `?v=` number on the icon links in every page, because browsers keep favicons for a long time.

## Header and footer
Every page has the same header and footer. If you change one, change it on all thirteen pages (`index`, `services`, `tools`, `why`, `faq`, `about`, `scorecard`, `privacy`, `terms`, `cookies`, `refund`, `contact`, `404`). `404.html` uses links that start with `/`.

## Contact details
Contact details live on `contact.html` (linked in every footer under Company): team@postsearchlabs.com, +91 96411 07973 (phone and WhatsApp) and Kolkata, West Bengal 743247, India. The same details appear on `refund.html`, `privacy.html`, `terms.html` and `llms.txt`. The email only works once the domain has a mailbox (MX records); set that up before relying on it. Still to add once the mailbox works: the home page final call to action, the About page and the schema in `index.html` and `about.html` (`"email"`).

## Refunds and payments
`refund.html` is the refund, cancellation and delivery policy that Razorpay asks for. The paid audit is non-refundable, except for duplicate payments or an audit we cannot deliver. India payments run through Razorpay on the India audit page (repo `postsearchlabs-audit`), which links to this policy; see "The free AI visibility check and the $99 full breakdown" below.

## Changing the design
After editing `styles.css`, change the `?v=` number on the stylesheet link in every page (for example `styles.css?v=20261201`). Browsers keep the old file for 10 minutes otherwise.

## Adding a video
The hero video block was removed until there is a real video. `site.js` still supports one: add a `<div class="video" data-video="home">` block back to the hero (see the git history of `index.html`) and paste the link into `VIDEOS.home` in `site.js` (YouTube embed, Vimeo, Loom embed or a direct .mp4 link).

## Menu
The ☰ button opens the full menu at every screen width. Links are grouped under Services, Free tools, Learn and Company (`.nav__group` inside `.nav__links`). Every page has the same menu, so add a new link on all thirteen pages. `site.js` still contains tab code (`data-tabs`), which no page uses right now.

## Day / night mode
`theme.js` runs in the `<head>` of every page. The site follows the visitor's device setting until they click the toggle (the sun/moon button in the header, or the "Night mode" row in the phone menu). Their choice is saved in the browser as `psl_theme`. Any element with `data-theme-toggle` works as a toggle. Dark colours live in `styles.css` under `:root[data-theme="dark"]`.

## The free AI visibility check and the $99 full breakdown
The home page's `#audit` section is a free AI visibility check. Every "Free AI check" button on the site goes there.

- The visitor types a website (in the hero box or in the card). `leads.js` sends the address to our scan service, which reads the site's public pages (home page, `robots.txt`, `llms.txt`, `sitemap.xml`) and returns a real score out of 100, which AI engines may read the site, and three findings. The other findings are locked: the service sends only their names, never their results.
- The scan service is a separate small project, `psl-ai-check`, on Vercel (code in `C:Usersayancpsl-ai-check`, the file `api/check.js`). The scores and the wording of each finding live there. Its address is `CHECK_URL` at the top of `leads.js`. It only answers this site.
- "Unlock the full breakdown · $99" asks for a name and an email. The order is saved to the Supabase table `audit_orders_intl` with `country` and `stage` set to "Not asked" (country is "India" for visitors in India's time zone) and the free score saved inside `utm` (`source: free_ai_check`, `free_score`, `free_band`). Next the card shows PayPal buttons (PayPal balance or card). `leads.js` holds the public PayPal Client ID; the Secret is only in Vercel (project `psl-ai-check`, variables `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`), and `api/paypal.js` there sets the $99 price and confirms each payment with PayPal. A paid order is not marked in Supabase automatically: match it by email in the PayPal dashboard (each PayPal payment carries "website | email") and set `status` to `paid` by hand. If PayPal cannot load, or the visitor chooses "Email me the payment link instead", the order stays `pending_payment` and we email a link by hand. An Indian PayPal account cannot take payments from buyers in India. The full breakdown is delivered within 48 hours of payment.
- **The price on this site is $99 for everyone.** A separate local offer lives only on https://audit.postsearchlabs.com (repo `postsearchlabs-audit`). This site does not show that offer anywhere and does not link to that page. The legal pages (`terms.html`, `refund.html`, `privacy.html`) are linked from both audit landing pages, so they say "at the price shown on the page where you order it" instead of naming a rupee price.
- `geo.js` now only notes whether the visitor is in India (from the time zone), for the saved country. The `p-in` / `p-intl` classes in `goji.css` still work but no page uses them.
- To test on this computer: run `node C:Usersayancpsl-ai-checkdev.mjs` and open http://localhost:4173.
- The old tables `audit_orders` (India) and `website_leads` are no longer written to from this site.

## Cookie banner
`consent.js` shows the cookie banner (Accept all / Reject all / Customize) and remembers the choice for 6 months in the `psl_consent` cookie. Every page loads it in the `<head>`, and the "Cookie settings" link in each footer reopens it.

To add a tracking tool, paste its ID into `CONSENT_TOOLS` at the top of `consent.js` (Google Analytics 4, Microsoft Clarity, LinkedIn Insight Tag or Meta Pixel), then raise `CONSENT_VERSION` by 1 so visitors are asked again. The tool loads only after the visitor allows its category. `cookies.html` lists only the tools that have an ID. Name the provider in `privacy.html` too.

For any other script, write it as `<script type="text/plain" data-consent="analytics" src="..."></script>` (or `data-consent="marketing"`). It runs only after consent.

## Search and AI visibility (SEO, AEO, GEO)
Every indexable page has a title, description, canonical, robots snippet controls (`max-snippet:-1`), Open Graph and Twitter tags (`og:locale` en_US) and JSON-LD (WebPage + BreadcrumbList at least). The Organization entity (`#org` in `index.html` and `about.html`) links the company LinkedIn and X profiles in `sameAs`; keep those identical everywhere. When you add a page: copy a guide page, add it to `sitemap.xml` (with `lastmod`), to `llms.txt`, and to the footer Company list on every page. Keep the answer to the page question in its first two sentences.

IndexNow: the file `27557c6c959261bfefc8c5dba0e58f68.txt` at the root is the IndexNow key. After publishing changed pages, ping `https://api.indexnow.org/indexnow` with that key and the changed URLs so Bing (which feeds ChatGPT search and Copilot) and other engines recrawl them quickly. Do not delete the file.
