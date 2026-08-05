<p align="center">
  <img src="./assets/herobanner-frame.png" alt="DevFolio Hero Banner" width="100%">
</p>

# DevFolio

<p>
  A visual portfolio builder for developers — drag, drop, and export a production-ready site.
</p>

<p>
  <a href="https://dev-folio-pe4rl.vercel.app/"><strong>Live Demo* →</strong></a>
</p>

<p align="right">
  <sub>Login required — demo credentials below *</sub>
</p>


## What it does

Most portfolio builders lock you into their hosting or spit out bloated, hard-to-edit code. DevFolio doesn't.

You assemble your portfolio from modular sections — Navbar, Hero, About, Contact, custom sections you define yourself — and reorder or delete them from a sidebar as you go. Click into any block of text on the canvas and you get a real inline editor: bold, italic, underline, font controls, text and fill color pickers with a full Tailwind palette and opacity control. Need more than the visual tools allow? Drop into the built-in Monaco code editor and edit the section's raw HTML and Tailwind classes directly, with a live-updating preview next to the code so you can see exactly what your change does before applying it.

Check your layout at desktop, tablet, and mobile breakpoints without leaving the builder, then export the whole thing as a real, ownable codebase — either static HTML/CSS/JS or a full React + Vite + TypeScript project.

No lock-in. No black-box output. Just a project you can open in your own editor and keep building on.

## Features

- **Section-based builder** — compose your portfolio from modular, reorderable sections (Navbar, Hero, About, Expertise, and more), each independently editable
- **Inline rich-text editing** — format text directly on the canvas: bold, italic, underline, font styling, text/fill color with a Tailwind color picker and opacity control
- **Code-level control** — every section's raw HTML and Tailwind markup is editable in a Monaco-powered editor with syntax highlighting and Emmet, with a live preview pane so changes apply instantly
- **Responsive preview** — toggle between desktop, tablet, and mobile views to check your layout at every breakpoint
- **Reusable sections & designs** — save section designs and reuse them across portfolios
- **Firebase Auth** for accounts, **Supabase** for asset storage
- **Two export formats**:
  - Plain HTML + CSS + JavaScript, zipped and ready to host anywhere
  - React 19 + Vite + TypeScript + Tailwind CSS v4 project, zipped and ready to `npm install` & `npm run dev`

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Auth | Firebase v11 |
| Storage | Supabase |
| Code editor | Monaco |
| Animation | Framer Motion |
| Drag & drop | @hello-pangea/dnd |
| Deployment | Vercel |

## Try it live

DevFolio requires an account to access the dashboard and builder. Use the demo login below to explore it without signing up:

**[→ Live Demo](https://dev-folio-pe4rl.vercel.app/)** *(login required — credentials below)*

- **Email:** demo@devfolio.app
- **Password:** demo1234

Once logged in, scroll to the **Other Templates** section on the Dashboard and click **Use Template** on one of the sample portfolios to open it in the Builder. From there you can try editing sections, switching visual breakpoints, and exporting.

## Screenshots

A walkthrough GIF is on the way. In the meantime, the demo account above is the fastest way to see the builder in action.

## Project structure

```text
src/
├── assets/
├── components/
│   ├── auth/
│   ├── builder/
│   │   └── sidebars/
│   ├── common/
│   ├── dashboard/
│   ├── design/
│   └── section/
├── constants/
├── context/
├── hooks/
├── pages/
├── services/
├── styles/
│   └── toast/
├── types/
└── utils/
```

## License
This project is licensed under the MIT License.

---
<p align="center">Built with React 19, TypeScript, and Tailwind CSS v4.</p>