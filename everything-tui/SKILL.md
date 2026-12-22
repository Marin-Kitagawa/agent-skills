---
name: everything-tui
description: >-
  Search Windows files instantly through a native reader for voidtools Everything's
  index (Everything.db). Use when the user wants to find, list, filter, sort, open
  or reveal files by name, extension, size, modified date or path pattern on Windows,
  or asks about the Everything index/database format. Provides JSON/JSONL/path output
  for agents plus an interactive Bubble Tea TUI for people.
---

# everything-tui

A single Go binary that reads the index written by **voidtools Everything 1.4.x** (`Everything.db`, `ESDb` format) directly — no Everything process, service or admin rights needed — and exposes it as scriptable subcommands and a full-screen TUI.

- **Binary:** `bin/everything-tui.exe` (build with `go build -o bin/everything-tui.exe ./cmd/everything-tui` from the repo root)
- **Source of truth for behavior:** `README.md`, `docs/DESIGN.md`, `docs/REVERSE_ENGINEERING.md`, `docs/TEST.md`
- **Backend:** the saved vendor database (snapshot), not a live indexer

## Installation

```powershell
cd everything-tui
go build -o bin/everything-tui.exe ./cmd/everything-tui
```

Requirements: Windows x64 (for shell actions), Go 1.24+ to build, and an existing `Everything.db` from Everything 1.4.x. Auto-discovery checks `--db`, `EVERYTHING_DB`, `%LOCALAPPDATA%\Everything\Everything.db`, `%APPDATA%\Everything\Everything.db`, Program Files, `~/Software/Everything*/Everything.db`, `~/Downloads/Everything*/Everything.db`, Scoop — newest file wins. If no database exists, ask the user to run Everything once or pass `--db`.

## Agent workflow

1. **Confirm the index** (once per session, cheap):

   ```powershell
   everything-tui info --json
   ```

   Check `entries`, `source.path`, `source.format_version` and `source.snapshot_at`. Tell the user if the snapshot is old.

2. **Search with JSON** for anything programmatic:

   ```powershell
   everything-tui search "ext:pdf dm:lastweek" --json --limit 20
   everything-tui search "*.go path:src size:>10kb" --sort modified --json
   ```

   Read `results[].path`, `results[].kind`, `results[].size`, `results[].modified`, `total`, `truncated` and `took_ms`. Never reconstruct paths from names; use the returned `path`.

3. **Widen or narrow deliberately:**

   - No hits? `facets` shows the counts in every tab before filtering. Try `--filter files`, drop terms, or switch sort; `truncated: true` means more hits exist than `shown`.
   - Need paths only for a shell pipeline? `--format paths`.
   - Streamed hits? `--format jsonl` (one JSON object per line).
   - Long queries can be piped via stdin: `"ext:log dm:today" | everything-tui search --json`.

4. **Act only when the user asked:** `everything-tui open <path>` launches the file's handler; `everything-tui reveal <path>` opens Explorer with the file selected. Check that `path` exists first; both commands refuse missing paths with a clear error.

5. **Humans who want to explore:** `everything-tui` (or `everything-tui <query>`) opens the TUI. Do not try to drive the TUI from an agent when `search --json` answers the question.

## Commands

| Command | Use |
| --- | --- |
| `everything-tui search [query...] [flags]` | One-shot search. Query may come from arguments or piped stdin. |
| `everything-tui info [--json]` | Index source, version, snapshot time, counts, facets, filesystems. |
| `everything-tui db inspect [path] [--json] [--sample N]` | Low-level `ESDb` header/filesystems/sample records (for debugging the vendor DB). |
| `everything-tui open <path>` | Open with default app / folder in Explorer. |
| `everything-tui reveal <path>` | Select in Explorer (or open a folder). |
| `everything-tui tui [query...] [--theme midnight\|ember\|paper] [--no-preview] [--limit N]` | Interactive UI. |
| `everything-tui version` | Tool version. |
| `everything-tui completion <shell>` | Shell completion. |

Persistent flag: `--db <path>` on every command. `search` flags:

| Flag | Values / default |
| --- | --- |
| `--json` / `--format` | `table` (default), `json`, `jsonl`, `paths` |
| `-n, --limit` | integer ≥ 1, default 50 |
| `-s, --sort` | `name` (default), `name-desc`, `modified`, `modified-asc`, `size`, `size-asc`, `path`, `path-desc` |
| `-f, --filter` | `all` (default), `files`, `folders`, `recent` (30 days), `docs`, `media`, `code` |
| `--case`, `-w/--whole-word`, `-p/--match-path`, `-r/--regex` | global matching switches (default off) |
| `--no-color` | plain table |

Out-of-range limits, unknown filters/sorts/formats, unreadable databases and invalid queries return a non-zero exit code with `error: ...` on stderr. Zero matches is a successful result (`total: 0`, exit 0).

## JSON contract

```json
{
  "query": "ext:pdf dm:lastweek",
  "filter": "all",
  "sort": "name",
  "total": 5,
  "matched": 5,
  "shown": 2,
  "truncated": true,
  "took_ms": 283.72,
  "facets": { "all": 5, "files": 5, "folders": 0, "recent": 5, "docs": 5, "media": 0, "code": 0 },
  "flags": { "case_sensitive": false, "whole_word": false, "match_path": false, "regex": false },
  "source": { "path": "C:\\...\\Everything.db", "format_version": "1.7.20", "snapshot_at": "2026-12-20T22:00:25+05:30", "entries": 2304407, "load_ms": 2873.69 },
  "results": [
    {
      "name": "blank.pdf", "path": "C:\\...\\blank.pdf", "dir": "C:\\...",
      "is_dir": false, "type": "file", "kind": "PDF document", "category": "doc",
      "size": 12345, "size_human": "12.1 KB", "modified": "2026-12-19T18:20:00+05:30",
      "modified_unix": 1797000000, "attributes": 0
    }
  ]
}
```

- `matched` = hits before the tab filter; `total` = hits after it; `shown` = array length; `truncated` = `total > shown`.
- `category` is one of `folder`, `doc`, `media`, `code`, `archive`, `binary`, `other`.
- `modified` is RFC 3339 local time and omitted when unknown. `attributes` is the raw value from the snapshot (often 0 because the vendor DB does not save attributes in the 0x2505 header).
- `source.snapshot_at` is the database file's mtime, not the time it was generated.

## Query language quick reference

| Expression | Meaning |
| --- | --- |
| `report annual` | AND (space is tighter than `\|`) |
| `report \| invoice` | OR |
| `!backup`, `!path:backup` | NOT (term, field, or group) |
| `"annual report"`, `(a \| b) c` | phrase, grouping |
| `*.go`, `report*.pdf`, `?ain.go` | wildcard (anchored to basename) |
| `ext:pdf;docx` | extension list (`;` or `,`) |
| `size:>100mb`, `size:1mb..5mb`, `size:>=10kb` | binary units `b kb mb gb tb`; ranges inclusive; reversed range is an error |
| `dm:today`, `dm:lastweek`, `dm:2026-12`, `dm:2026-01-01..2026-03-31`, `dm:>=2026-12-20` | modified date in local time |
| `path:src`, `path:"Default Project"`, `path:regex:...` | full path matching |
| `parent:projects` | parent folder contains |
| `name:index` | basename only |
| `type:folder\|file\|doc\|media\|image\|audio\|video\|code\|archive\|exe` | kind filter |
| `file:main`, `folder:src`, `file:`, `folder:` | type + optional name term |
| `attrib:h`, `attrib:!h` | attribute filter (ineffective when snapshot lacks attributes) |
| `regex:^main.*\.go$`, `wholeword:plan`, `case:on` | per-query modes; quote regex containing spaces/`\|`/parentheses |

**Unavailable from this snapshot:** `dc:` and `da:` return an explicit error because the DB header omits created/accessed timestamps. `case:`/`wholeword:`/`regex:` as inline switches are parsed but only `wholeword:` and `regex:` take effect as term prefixes; use `--case`, `--whole-word`, `--match-path`, `--regex` (or palette toggles) for global modes.

## TUI cheat sheet (for telling the user)

`Ctrl+K` palette · `Ctrl+S` sort · `Ctrl+T` theme · `Ctrl+P` inspector · `Ctrl+R` reveal · `Ctrl+Y` copy path · `Enter` open · `Tab`/`Shift+Tab` tabs · `↑↓ PgUp PgDn Home End` navigate · `F1` help · `Esc` close modal / clear search / reset tab · `Ctrl+Q` quit. Themes: Midnight, Ember, Paper. Inspector hides automatically below 116 columns. `NO_COLOR` is respected.

## Safety, side effects, state

- `search`, `info`, `db inspect` are **read-only**. There is no mutation of files or of `Everything.db`, so no dry-run/undo is needed.
- `open`, `reveal` and the TUI's Enter / `Ctrl+R` / `Ctrl+Y` interact with the Windows shell and clipboard. Use them only when intended; prefer `search --format paths` when you just need locations.
- There is no session file to lock; every invocation is stateless. Recent-search persistence is not implemented.
- The TUI may need several seconds and ~600–800 MB to load a 2.3 M-entry database; prefer one-shot `search --json` in scripts to avoid paying that cost per call when a single query is enough.

## Limits and pitfalls

- **Snapshot, not live:** results reflect `Everything.db`'s save time. If a path no longer exists, the TUI inspector shows `Not on disk · index snapshot`. Ask the user to update Everything (or run it with `-update`) and reload if freshness matters.
- **Format support:** validated on Everything 1.4.1.1032 format 1.7.20 and synthetic 1.7.20 fixtures. `BZh9`-compressed DBs are handled in code but untested; 1.5-alpha and other layouts may be rejected with a descriptive error.
- **Windows-first:** open/reveal/clipboard are Windows-specific; non-Windows fallbacks compile but are not part of the validated surface.
- **`|` inside `ext:`:** not supported (it is parsed as OR). Use `;` or `,`.
- **Quoting regex:** characters `|`, `(`, `)` and spaces split tokens unless quoted. Inside quotes, `\"` and `\\` are escapes; other backslashes are preserved for regex.
- **Not implemented:** live IPC/ETP/HTTP, service management, journal updates, multi-file renamer, saved file lists, run history, bookmarks, `dc:`/`da:`.

## Verification checklist for agents

```powershell
go test ./... -count=1
go vet ./...
everything-tui search "ext:go" --json --limit 1   # source.version should be 1.7.20 on a 1.4.1 DB
everything-tui info --json                          # entries > 0, snapshot_at present
```

Expected baseline on the reference machine: 2,304,407 entries, `ESDb 1.7.20`, 119 passing tests (+1 real-DB test when `EVERYTHING_TEST_DB` is set → 120). Details in `docs/TEST.md`.
