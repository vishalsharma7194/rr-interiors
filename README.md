# RR Interior – Website (MVP)

Static single-page site. No build step, so you can upload the `website/` folder as it is to any static host (Netlify, Vercel, GitHub Pages, Hostinger, cPanel and so on).

```
index.html     page markup (all sections)
styles.css     design system and responsive styles
script.js      nav, scroll reveal, hero slideshow, project filter, lightbox, form
assets/        logo (transparent), favicon, images/ (1600px), thumbs/ (760px)
serve.ps1      optional local preview server (http://localhost:8080)
```

## Enquiry form → rrinteriors.mumbai@gmail.com
The form posts through FormSubmit.co, a free service that needs no backend. The address is set in `script.js` (`FORM_EMAIL`).

**One-time activation:** the **first** time the form is submitted from the live site, FormSubmit sends an activation email to `rrinteriors.mumbai@gmail.com`. Click **Activate Form** in that email. Enquiries are delivered after that. Check the spam folder if the email doesn't show up.

Each email includes Name, Phone, Email, Location, Service, Property Type and Message. If you reply to it, the reply goes to the client.

## Local preview
```
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Then open http://localhost:8080.
