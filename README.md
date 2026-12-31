# MiracleMint website: copy of the live Webflow site

This branch is a like-for-like copy of www.miraclemint.com.au as published on Webflow (4 June 2026), taken on 1 January 2027.
It is the starting point for changing the site one module at a time. It shares no history with `main`, `v3` or `v4`.

- One folder per page, same addresses as the live site.
- `assets/site.css` is the full Webflow stylesheet. `assets/img` holds the pictures and fonts, `assets/js` the Webflow scripts.
- Google Tag Manager only loads on miraclemint.com.au, so visits to the preview are not counted.
- Forms do not send from the preview. They were handled by Webflow, so they need to be connected before this goes live (see the `lead-pipeline` branch).
- Older ad and booking pages still load some pictures from Webflow's servers. Copy those before closing the Webflow account.
