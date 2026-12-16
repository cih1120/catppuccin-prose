<p align="center">
  <img src="./assets/cover/cover@2x.png" alt="catppuccin-prose: Codex-style replies for Claude Code in your terminal." width="100%">
</p>

<h1 align="center">catppuccin-prose</h1>

<p align="center"><b>Claude Code's terminal replies, drawn the way Codex CLI draws them: soft Catppuccin Mocha colors and a blank line between every block.</b></p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#what-it-changes">What it changes</a> ·
  <a href="#development">Development</a> ·
  <a href="#license">License</a>
</p>

catppuccin-prose is a [Claude Code](https://docs.anthropic.com/en/docs/claude-code) mod (a plugin with function hooks). It takes over how each assistant reply is drawn in the terminal. Your terminal theme, font and line height stay as they are; only the reply's markdown gets new colors and spacing.

## What it changes

| Part | Drawn as |
|---|---|
| `## Headings` | Peach `#fab387`, bold, `##` kept |
| `**Bold**` | Rose `#f38ba8`, bold |
| `[Links](https://…)` and bare URLs | Sky `#89b4fa`, underlined, clickable |
| `` `inline code` `` | Mauve `#cba6f7` |
| List bullets | Teal `#94e2d5` |
| Table header row | Cream `#f9e2af`, bold, with a thin rule under each row |
| Spacing | One blank line between paragraphs, list items, headings and tables |
| Your own prompt rows | Soft gray band `#585b70` with white text and a rose `›`, half a row of padding above and below |

The first line of each reply gets a small gray `•` with everything indented two columns beside it. Column widths in tables count CJK characters as two cells, so mixed Chinese and English tables line up.

Code blocks, block quotes, italics and anything else it does not recognise are handed back to Claude Code's own renderer, so nothing is lost; those blocks simply keep the default colors.

## Screenshots

<p align="center">
  <img src="./assets/screenshots/before.png" alt="Before: Claude Code's default reply rendering" width="49%">
  <img src="./assets/screenshots/after.png" alt="After: the same reply with catppuccin-prose" width="49%">
</p>

<p align="center"><sub>Mock-ups rendered from HTML with the mod's exact colors. Left: default. Right: catppuccin-prose.</sub></p>

## Install

Requirements: a Claude Code build with mods (plugin function hooks). Colors are 24-bit, so use a terminal with truecolor (Ghostty, iTerm2, WezTerm, Kitty and most modern terminals). A dark background suits the palette best.

At the prompt of a Claude Code terminal session:

```text
/plugin install catppuccin-prose --marketplace cih1120/catppuccin-prose
```

Answer `y` to add the marketplace, then pick a scope (user scope applies it to every session). From a shell:

```sh
claude plugin install catppuccin-prose --marketplace cih1120/catppuccin-prose
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `cih1120/catppuccin-prose`, then Add plugin. The mod only draws in the terminal; other surfaces keep their own look.

**Only one reply renderer at a time.** Another mod that also redraws assistant replies (for example `glamour-dark`) takes over the same spot, and whichever runs first wins. Disable the other one if catppuccin-prose does not show:

```sh
claude plugin disable <other-plugin>@<its-marketplace>
```

## Development

```text
hooks/register.tsx   the ui.render hook for AssistantMessage: colors and layout
hooks/blocks.ts      splits a reply into headings, prose, lists and tables
assets/cover/        cover.html, shot.html and render.sh for the images above
```

Run it from a checkout without installing:

```sh
claude --plugin-dir /path/to/catppuccin-prose
```

Check it with `claude plugin validate .`. To redraw the images after changing a color, edit `assets/cover/shot.html` and run `assets/cover/render.sh` (headless Google Chrome).

## License

[MIT](./LICENSE). Colors from the [Catppuccin](https://catppuccin.com) Mocha palette (MIT). Not affiliated with Catppuccin, OpenAI or Anthropic.

## 繁體中文簡介

catppuccin-prose 是一個 Claude Code mod，讓終端機裡的回覆看起來像 Codex CLI：Catppuccin Mocha 的柔和配色（蜜桃橘標題、玫瑰粉粗體、天藍連結、奶油黃表格標題、薄荷綠清單圓點），而且段落、清單項目之間都空一行，讀起來比較鬆。表格欄寬會把中文字算成兩格，中英混排也對得齊。程式碼區塊、引用、斜體仍交給 Claude Code 原本的畫法。
