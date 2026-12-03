# Cybersecurity Learning Hub

A personal, single-page learning hub for cybersecurity, networking, Linux, Python, and Java. The site includes a professional resume section, interactive security tools, a learning progress tracker, a phishing quiz, and a searchable reference.

## Live site

https://kafran387-pro.github.io/Cybersecurity-Learning-Hub/

## Features

- **Responsive design** for mobile, tablet, and desktop
- **Dark and light themes** with the choice saved in the browser
- **Resume section** with a print / save-as-PDF layout, current Careem role, and Cisco certifications
- **Password tools** — strength analysis and a secure random generator
- **Encoder / decoder** — Base64, hex, URL, ROT13, and Caesar cipher
- **Hash generator** — SHA-1, SHA-256, SHA-384, and SHA-512
- **IPv4 subnet calculator** with CIDR support
- **Learning progress tracker** saved in `localStorage`
- **Phishing Spotter quiz** with explanations
- **Searchable glossary and Linux command reference**
- **Curated learning resources**
- Keyboard-accessible navigation, tabs, and form controls
- Respects `prefers-reduced-motion`

## Project structure

```text
Cybersecurity-Learning-Hub/
├── index.html   # Page structure and content
├── style.css    # Design system, responsive layout, print styles
├── script.js    # Navigation, theme, scroll effects, print
├── tools.js     # Interactive security tools and learning features
├── assets/      # Images (profile photo used in the hero background)
└── README.md    # Project documentation
```

The empty `Resume` file from the original repository is left in place. The resume itself is built into `index.html` so it can be viewed and printed directly.

## Run locally

No build step or dependencies are required. Open `index.html` directly, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

A local server is recommended for the hash tool because the Web Crypto API works best in a secure context such as `localhost` or HTTPS.

## Privacy

All tools run entirely in the browser. Passwords, text, and hashes are never sent to a server or stored. Learning progress is saved only in the browser's local storage.

## Deploy

The site is hosted with GitHub Pages from the `main` branch. Push changes to update the live site.

## Disclaimer

These tools are for education and practice only. They are not a substitute for professional security software or advice.
