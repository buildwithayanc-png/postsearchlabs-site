# PostSearchLabs website

Static site for postsearchlabs.com (GitHub Pages). AI search visibility for B2B SaaS and AI startups only.

Links use clean URLs (`/tools`, not `tools.html`). GitHub Pages serves `tools.html` at `/tools` automatically, and the old `.html` addresses still work; each page's canonical tag points to the clean URL.

- `index.html`: home, kept short: hero, signal map, the numbers, what you get, how it works, an Explore grid and the final call to action
- `services.html`: outcomes, deliverables, how it works with the first 30 days, comparison table, how we measure, fit check, promise
- `tools.html`: free shortlist test and pipeline calculator
- `why.html`: what changed, what it costs, the numbers
- `faq.html`: FAQ, with the FAQ schema
- `scorecard.html`: free AI Shortlist Scorecard (12-question self-audit)
- `about.html`: who we are, founder, contact
- `privacy.html`, `terms.html`, `cookies.html`: legal pages
- `tools.js`: shortlist test, pipeline model, scorecard and the phone booking bar. Runs in the browser, sends nothing.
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
`refund.html` is the refund, cancellation and delivery policy that Razorpay asks for. The audit (₹99 in India, US$99 elsewhere) is non-refundable, except for duplicate payments or an audit we cannot deliver. India payments run through Razorpay on the India audit page (repo `postsearchlabs-audit`); see "The paid audit and its price by region" below.

## Changing the design
After editing `styles.css`, change the `?v=` number on the stylesheet link in every page (for example `styles.css?v=20261201`). Browsers keep the old file for 10 minutes otherwise.

## Adding a video
The hero video block was removed until there is a real video. `site.js` still supports one: add a `<div class="video" data-video="home">` block back to the hero (see the git history of `index.html`) and paste the link into `VIDEOS.home` in `site.js` (YouTube embed, Vimeo, Loom embed or a direct .mp4 link).

## Menu
The ☰ button opens the full menu at every screen width. Links are grouped under Services, Free tools, Learn and Company (`.nav__group` inside `.nav__links`). Every page has the same menu, so add a new link on all thirteen pages. `site.js` still contains tab code (`data-tabs`), which no page uses right now.

## Day / night mode
`theme.js` runs in the `<head>` of every page. The site follows the visitor's device setting until they click the toggle (the sun/moon button in the header, or the "Night mode" row in the phone menu). Their choice is saved in the browser as `psl_theme`. Any element with `data-theme-toggle` works as a toggle. Dark colours live in `styles.css` under `:root[data-theme="dark"]`.

## The paid audit and its price by region
The AI visibility audit is paid: **₹99 in India, $99 everywhere else**. The free tools (shortlist test, pipeline calculator, scorecard) stay free.

- `geo.js` runs in the `<head>` of every page and decides the region. India's time zone means India; everything else is international. No location lookup is made. Visitors are not shown a way to switch: India sees only ₹99 and everyone else sees only $99. For testing, open a page with `?region=in` or `?region=intl`; that choice is kept in the browser as `psl_region_test` until you open the other one.
- In the HTML, the two prices sit side by side: `<span class="p-in">₹99</span><span class="p-intl">$99</span>`. The styles in `goji.css` show the right one. Without JavaScript the $99 version shows.
- Every audit button goes to the home page's `#audit` section. The whole order happens there, in the card, in two steps (`leads.js`): the website first, then the details and payment. The website box in the hero opens step two with the website filled in. Nothing redirects to another site.
- India (₹99): the order is saved to the Supabase table `audit_orders` and Razorpay's payment window opens on the page. The Razorpay keys are Supabase secrets used by the Edge Function `audit-checkout` (its source is in the `postsearchlabs-audit` repo); this site must be in that function's `ALLOWED_ORIGINS`. Everyone else ($99): the order is saved to `audit_orders_intl` and we email the payment link, until an international gateway is added.
- The two ads landing pages are separate repos and still work on their own: `postsearchlabs-audit` (https://audit.postsearchlabs.com) and `postsearchlabs-audit-global`. This site no longer links to them.
- To change a price, change it on this site (search for `p-in` and `p-intl`, plus `terms.html`, `faq.html` and `llms.txt`) and on the audit page itself.
- The old free-check form saved to the Supabase table `website_leads`. Nothing writes to it now; the old leads are still there.

## Cookie banner
`consent.js` shows the cookie banner (Accept all / Reject all / Customize) and remembers the choice for 6 months in the `psl_consent` cookie. Every page loads it in the `<head>`, and the "Cookie settings" link in each footer reopens it.

To add a tracking tool, paste its ID into `CONSENT_TOOLS` at the top of `consent.js` (Google Analytics 4, Microsoft Clarity, LinkedIn Insight Tag or Meta Pixel), then raise `CONSENT_VERSION` by 1 so visitors are asked again. The tool loads only after the visitor allows its category. `cookies.html` lists only the tools that have an ID. Name the provider in `privacy.html` too.

For any other script, write it as `<script type="text/plain" data-consent="analytics" src="..."></script>` (or `data-consent="marketing"`). It runs only after consent.
