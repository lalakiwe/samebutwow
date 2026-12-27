# Changelog

<a id="samebutwow-migration"></a>

## 1.0.0 — Unreleased

SameButWow starts its own version sequence at 1.0.0. The earlier v1.1.0 tag belongs to the previous package. This release changes the CLI and agent skill names. Existing project JSON and source assets can be reused. Back up custom scripts before upgrading.

- Check the installed version with `node bin/samebutwow.mjs --version` from the repository root or the installed skill directory. Both should print `1.0.0`.
- Mixed Chinese and English narration now keeps long product names together while timing surrounding characters individually. For example, `用SameButWow做影片` receives five timing cues.

### Breaking changes for SameButWow

- Run `git remote set-url origin https://github.com/lalakiwe/samebutwow.git` in an existing clone. After updating, run `npm ci` and reinstall the agent skill. The installer leaves the previous skill directory intact.
- Update scripts to call `node bin/samebutwow.mjs`, use the `SAMEBUTWOW_` environment prefix and read `samebutwowVersion` in render metadata. To reuse an existing Python environment, point `SAMEBUTWOW_VENV_DIR` at it. The default cache and virtual environment are now `~/.samebutwow-cache` and `~/.samebutwow-venv`.
- In custom Mode 1C JavaScript, assign the drawing object to `SAMEBUTWOW_SCENE`. Keep your source footage and project JSON. Finish active renders before switching versions because lock files and cache paths have changed.
- New exports use `samebutwow:draft` and `samebutwow:silent-by-request` markers. Use the matching release to check older drafts or pass `--silent-ok` for intentionally silent files. The v1.1.0 archive retains its original commands.

## [1.1.0](https://github.com/lalakiwe/samebutwow/releases/tag/v1.1.0) — 2026-12-27 (UTC)

### Getting started

- Follow a prompt from an eight-second landscape Focus timer to a vertical revision. The English and Traditional Chinese guides show four local MP4s, four Flow prompt packs, a character turnaround and an asset list.
- Install a standalone skill with its CLI, locked dependencies, examples and on-demand workflow references. Codex, Claude, Cursor, Windsurf and Gemini are supported by the installer.
- Use the Windows setup guide for PowerShell and Git Bash. Check the platform requirements before choosing automatic segmentation or a local voice.

### Rendering

- Build a slideshow, motion graphic, procedural animation or Blender scene. Review the result with frame samples, audio checks and a contact sheet.
- Preserve the end of the music bed while ducking under narration. Retry a transient Chromium capture error on the same frame.

### Project history

| Date (UTC) | Merged changes |
|---|---|
| 2026-12-26 | Full Blender checks on Apple Silicon [#33](https://github.com/lalakiwe/samebutwow/pull/33), on-demand skill guides and standard Apache 2.0 license text [#34](https://github.com/lalakiwe/samebutwow/pull/34) |
| 2026-12-26 | Windows support [#12](https://github.com/lalakiwe/samebutwow/pull/12), guided examples [#13](https://github.com/lalakiwe/samebutwow/pull/13), parallel CI [#30](https://github.com/lalakiwe/samebutwow/pull/30), audio and frame capture fixes [#31](https://github.com/lalakiwe/samebutwow/pull/31), separate Apple Silicon validation [#32](https://github.com/lalakiwe/samebutwow/pull/32) |
| 2026-12-23 | Slideshow, CJK timing and silent media smoke tests [#6](https://github.com/lalakiwe/samebutwow/pull/6) |
| 2026-12-22 | Shared environment detection and media quality checks [#5](https://github.com/lalakiwe/samebutwow/pull/5) |
