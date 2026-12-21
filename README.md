<div align="center">

<img src="Website/img/profile-180.png" alt="Fahed Alhammadi profile picture" width="88" height="88">

<h1>uaealhammadi.com</h1>

The official website of Fahed Alhammadi.<br>
One home for free, open-source software you run yourself.

<p>
  <a href="https://www.uaealhammadi.com"><img alt="Website" src="https://img.shields.io/badge/website-uaealhammadi.com-0A84FF"></a>
  <a href="https://github.com/Fahed-Alhammadi/Wabby"><img alt="Served by Wabby" src="https://img.shields.io/badge/served%20by-Wabby-1E3A8A"></a>
  <img alt="Static site" src="https://img.shields.io/badge/stack-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-34D399">
</p>

<p>
  <a href="https://www.uaealhammadi.com">Website</a> ·
  <a href="#projects">Projects</a> ·
  <a href="https://github.com/Fahed-Alhammadi">GitHub</a>
</p>

<img src="Website/img/site-2026-12-21.png" alt="The uaealhammadi.com home page in dark mode: the headline 'Software you run yourself' on the left and a live project status panel listing Cloudy, PassAuth, RemoteSSH, SubGen, PDFoundry, BoxShip, Wabby and Remvanta on the right" width="860">

</div>

## About

This repository holds the source of [uaealhammadi.com](https://www.uaealhammadi.com). The site is a single page that
introduces my open-source projects, shows how recently each one was updated, and links to its own website and
source code.

The site is served by [Wabby](https://github.com/Fahed-Alhammadi/Wabby), my own web server, which deploys it straight
from this repository. Every file here is part of the live site.

## Projects

| Project | What it does | Links |
| --- | --- | --- |
| **Cloudy** | Your own cloud for files, photos and sharing | [Website](https://fahed-alhammadi.github.io/Cloudy/) · [Source](https://github.com/Fahed-Alhammadi/Cloudy) |
| **PassAuth** | Self-hosted, zero-knowledge password manager | [Website](https://fahed-alhammadi.github.io/PassAuth/) · [Source](https://github.com/Fahed-Alhammadi/PassAuth) |
| **RemoteSSH** | SFTP, FTP and FTPS client for macOS, Windows and Linux | [Website](https://fahed-alhammadi.github.io/RemoteSSH/) · [Source](https://github.com/Fahed-Alhammadi/RemoteSSH) |
| **SubGen** | Offline subtitle generator for media libraries | [Website](https://fahed-alhammadi.github.io/SubGen/) · [Source](https://github.com/Fahed-Alhammadi/SubGen) |
| **PDFoundry** | Private PDF reader and editor on every platform | [Website](https://fahed-alhammadi.github.io/PDFoundry/) · [Source](https://github.com/Fahed-Alhammadi/PDFoundry) |
| **BoxShip** | Web app for managing Docker containers and hosts | [Website](https://fahed-alhammadi.github.io/BoxShip/) · [Source](https://github.com/Fahed-Alhammadi/BoxShip) |
| **Wabby** | Web server, reverse proxy and security gateway | [Website](https://fahed-alhammadi.github.io/Wabby/) · [Source](https://github.com/Fahed-Alhammadi/Wabby) |
| **Remvanta** | Self-hosted remote desktop (early preview) | [Website](https://fahed-alhammadi.github.io/Remvanta/) · [Source](https://github.com/Fahed-Alhammadi/Remvanta) |

## Features

- **Live project status.** Shows each project's latest release and when it was last updated, read from GitHub.
  Results are cached in the browser for an hour.
- **Filter by platform.** Narrow the projects to self-hosted, desktop, mobile or browser.
- **Light and dark mode.** Follows the system setting, with a switch that remembers your choice.
- **Works without JavaScript.** The page is complete in plain HTML. The script only adds the live status and filters.
- **Accessible.** Skip link, labelled sections and controls, keyboard navigation, and reduced-motion support.
- **No tracking.** No analytics, cookies, fonts or scripts from other sites. The only outside request is to the
  public GitHub API for the status panel.

## Tech stack

Plain HTML, CSS and JavaScript. No framework, no build step and no dependencies.

## Project structure

```
.
├── README.md
└── Website/         # Everything the site serves
    ├── index.html   # The whole page
    ├── style.css    # Styles, light and dark themes
    ├── app.js       # Optional extras: live GitHub status, relative times, filters, theme switch
    ├── robots.txt   # Lets search engines crawl the site
    ├── sitemap.xml  # The one page, for search engines
    └── img/         # Profile photo, project logos, screenshots and the link preview (og.png)
```

## Run it locally

Open `Website/index.html` in a browser, or serve the `Website` folder:

```bash
python3 -m http.server 8000 --directory Website
```

Then visit `http://localhost:8000`.

## Contact

Questions or ideas: use **Get in touch** on [uaealhammadi.com](https://www.uaealhammadi.com), or open an issue in
the repository of the project it is about.

## License

The projects listed here are each MIT licensed in their own repositories. The content, design and images of this
website are not licensed for reuse.

© 2026 Fahed Alhammadi. All rights reserved.
