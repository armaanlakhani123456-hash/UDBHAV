# UDBHAV

Custom agency website built with vanilla HTML, CSS and JavaScript, with a Vercel enquiry endpoint.

## Local preview

Run `python3 -m http.server 4173` and open http://localhost:4173.

## Deployment

Import this repository into Vercel with the Other framework preset, no build command, and the repository root as the output directory. The `/api/enquiry.js` function requires server-side `RESEND_API_KEY` and `ENQUIRY_FROM` environment variables. See ENQUIRY-SETUP.txt. Never commit credentials.

Local edits are not automatically uploaded. Commit and push changes to GitHub; Vercel can deploy those commits after integration.
