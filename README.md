# The Solomon Foundation - website

Static HTML/CSS/JS build of the solomonfoundation.org.au redesign, set up for IIS 10 on Windows Server 2022.
No CMS, no build step and no forms. Deploy the repository root as the IIS site root.

## Structure

```
/
├── index.html            Home                    -> /
├── Our-Story.html        Our Story               -> /Our-Story
├── Our-Team.html         Our Team                -> /Our-Team
├── Projects.html         Projects                -> /Projects
├── Patients.html         Patients                -> /Patients
├── Donate.html           Donate                  -> /Donate
├── Contact.html          Contact                 -> /Contact
├── 404.html              Custom 404 (noindex)
├── web.config            IIS: extensionless URLs, redirects, 404, compression, caching, security headers
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── favicon.ico
└── assets/
    ├── css/site.css      Design system, layout, animation
    ├── js/site.js        Header scroll state, mobile menu, scroll reveals, tabs, patient viewer (no dependencies)
    ├── img/              WebP photography, logos (PNG), Open Graph image, grain texture
    └── icons/            Favicons / app icons
```

All existing live URLs (`/Our-Story`, `/Our-Team`, `/Projects`, `/Patients`, `/Donate`, `/Contact`) are preserved.
`web.config` serves them extensionless and 301s any `.html`, `/index.html` or trailing-slash variant back to the canonical URL.

## IIS setup

1. Install the **IIS URL Rewrite 2.1** module (required - the rewrite rules will 500 without it).
2. Make sure the **Static Content Compression** role feature is installed (Web Server > Performance).
3. Create the site (or repoint the existing one) with the physical path set to the repository root.
4. Bindings: `www.solomonfoundation.org.au` and `solomonfoundation.org.au` (the bare domain 301s to www).
5. Recycle only this site's app pool after the first deploy - no `iisreset` needed. Do it outside business hours if the pool is shared.

HTTPS: if the site sits behind Cloudflare, use Cloudflare "Always Use HTTPS" rather than an IIS redirect to avoid redirect loops.
`Strict-Transport-Security` is sent from IIS; remove it from `web.config` if the origin is ever served over plain HTTP without Cloudflare.

## Deploying changes

- CSS and JS are cached for a year. When you change `site.css` or `site.js`, bump the `?v=` number (currently `?v=2`) in the `<link>`/`<script>` tags of every HTML page.
- HTML is cached for 5 minutes.
- Update `<lastmod>` in `sitemap.xml` when page content changes.

## Content still to be supplied by the foundation

Search the HTML for these placeholders before launch:

| Placeholder | Page |
|---|---|
| `[EMAIL ADDRESS]` | Contact.html |
| `[PHONE NUMBER]` | Contact.html |
| `[Bank transfer details and / or online giving link ...]` | Donate.html |
| CT scanner total `$17,000` of `$80,000` (confirm it is current) | index.html, Projects.html |

## Notes

- Fonts: Montserrat + PT Serif from Google Fonts (allowed in the CSP).
- Animations respect `prefers-reduced-motion`. Parallax uses CSS scroll timelines where supported and degrades to static images elsewhere.
- Content-Security-Policy allows inline `style` attributes only; there is no inline script apart from JSON-LD data blocks.
- `.md` files and `.git` are blocked from being served by IIS request filtering.
