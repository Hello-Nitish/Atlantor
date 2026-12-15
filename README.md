# ATLANTOR

> *The strength beneath every structure.*

Website for **ATLANTOR**, a dry fly ash logistics business serving brick, block and concrete makers in Chennai.

![ATLANTOR og image](og-image.png)

## 🧭 About the site

- **Sectors:** fly ash supply and logistics, with more sectors planned after the first one is run properly.
- **How we work:** a five-step load process, from authorization to invoice.
- **Trust Centre:** company documents and what paperwork each load produces.
- **Pages:** sectors, how we work, who we serve, projects, insights, trust centre, contact, and legal (privacy, terms, disclaimer).

## 🛠️ Stack

- Static site generated with **Astro**. Built assets are in `_astro/`.
- Hosted as a static site. Pages are served under the `/Atlantor/` path.
- Content-Security-Policy set in the page `<head>`, limiting scripts and forms to the site itself.

## 📦 What is in this repository

This repository contains the **built static site**: HTML, CSS, JavaScript, images and the Astro asset bundle. The source project is not included here.

| Path | Contents |
| :--- | :--- |
| `index.html` | Home page |
| `about/`, `sectors/`, `how-we-work/`, `projects/` | Section pages |
| `trust-centre/`, `insights/`, `who-we-serve/`, `contact/`, `thank-you/` | Further pages |
| `legal/` | Privacy policy, terms, disclaimer |
| `img/` | Page and sector images |
| `_astro/` | Compiled CSS and JavaScript |

## 🚧 Status

Company details are still being finalised: partner biographies, registered address, phone and email are marked "to be added" on the site. The `index.html` page sets `robots: noindex, nofollow`, so search engines are asked not to index it yet.

## 📄 License

© 2026 ATLANTOR. All rights reserved. Images on the site are illustrative and are not photographs of ATLANTOR's own operations.
