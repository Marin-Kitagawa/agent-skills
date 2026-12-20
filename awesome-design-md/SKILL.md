---
name: awesome-design-md
description: Curated library of 134 ready-to-use DESIGN.md brand design studies (Anthropic, Apple, Airbnb, Stripe, Vercel, Notion, Figma, GitHub, and more). Use when the user wants a page, app, or UI to match a named brand's visual language, asks for a DESIGN.md or "design like <brand>", wants to drop a design system document into a project, or wants to compare design tokens across brands. Pick the closest design-md/<brand>/DESIGN.md, copy it into the project, and build to it.
license: MIT
metadata:
  homepage: https://github.com/VoltAgent/awesome-design-md
  upstream-commit: f263c872e7ca1d41581cfee762df0017ce9018cc
  version: "2026-12-11"
---

# Awesome DESIGN.md

A local copy of the VoltAgent `awesome-design-md` collection: 134 plain-text
`DESIGN.md` design-system documents extracted from real, design-forward websites.
Each document captures analyzed patterns, colors, type, spacing, components, and
rules that an AI coding agent can read and build toward. No Figma exports, JSON
schemas, or extra tooling are required.

## Where things live

- `design-md/<brand>/DESIGN.md` — the design system to use. There are 134 brands.
- `design-md/<brand>/README.md` — optional per-brand notes and analysis metadata.
- `README.md` — the upstream catalog with one-line descriptions of every brand.
- `LICENSE` — MIT license for the collection. Brand names and visual identities
  remain the property of their owners; use the files as design references, not as
  permission to copy logos, trademarks, or proprietary assets.

## How to use it

1. **Resolve the brand.** If the user names a brand, look for
   `design-md/<brand>/DESIGN.md`. If the slug is not obvious, list
   `design-md/` or search `README.md` for the brand name. Examples of slugs:
   `anthropic`, `apple`, `airbnb`, `stripe`, `claude`, `vercel`, `notion`,
   `figma`, `github`, `openai`, `cursor`, `spotify`, `tesla`.
2. **Read the file first.** Load the full `DESIGN.md`; it is short enough to keep
   in context and contains the concrete tokens and rules the implementation
   must follow.
3. **Put it in the project.** Copy it to the project root as `DESIGN.md` (or to
   the path the user's project already uses for design guidance) and tell the
   agent to treat it as the visual contract. One DESIGN.md per project is the
   normal pattern; keep it in version control next to `AGENTS.md`.
4. **Build and check.** Use the document's tokens and component rules while
   implementing. Compare the rendered page against the document's stated
   palette, type, spacing, and interaction behavior; prefer the document over
   generic defaults when they disagree.
5. **No exact brand?** If the user asks for a mood or unnamed style, pick the
   closest one or two files as references, explain the choice, and combine them
   into a new project-level `DESIGN.md` instead of implying the project is the
   original brand.

## Notes

- These files are design references. Do not use a brand's logo or proprietary
  imagery unless the user has the right to use it.
- The upstream collection is at https://github.com/VoltAgent/awesome-design-md and
  is copied here at commit `f263c872e7ca1d41581cfee762df0017ce9018cc`.
- This wrapper `SKILL.md` is local to this collection; the rest of the files come
  from the upstream MIT-licensed repository.
