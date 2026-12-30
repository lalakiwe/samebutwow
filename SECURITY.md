# Security Policy

## Supported versions

Security fixes are applied to the latest release on the default branch (`main`).

| Version / Branch | Supported |
|---|---|
| `1.x` (`main`) | Yes |
| Older snapshots / forks | No |

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Report privately using either of:

1. **GitHub Private Vulnerability Reporting** (if enabled on the repository): Security tab → **Report a vulnerability**.
2. **Email**: `lalakiwe@gmail.com` with subject `[Security] samebutwow: <short summary>`.

Include reproduction steps, affected command/file, OS/Node version, and impact if known.

## Safe handling of untrusted URLs and files

SameButWow runs locally with your user permissions and executes FFmpeg, Python helpers, and headless Chrome (`playwright-core`). Treat external inputs as untrusted:

- **`capture <url>` and `record <url>`**: Load the exact URL you pass in headless Chrome (`engine/capture.mjs`, `engine/record.mjs`). There is no domain allowlist or SSRF filter built into the CLI—do not run these commands against untrusted URLs, especially on machines with access to private/internal networks or authenticated services.
- **Reference URLs (`scripts/analyze_ref_video.py`)**: Passing an `http://` or `https://` URL invokes `yt-dlp` to download the media and captions. Pass a local file path to avoid remote fetching, and keep `yt-dlp` up to date.
- **Local `steps` in `record`**: Step actions (`click`, `fill`, `scroll`) run directly against the target page. Review step JSON files before running them.
- **Generated HTML & output paths**: Project/catalog/beat IDs used as path segments are sanitized via `toSafeId()` (`engine/project.mjs`), and data embedded into generated HTML `<script>` blocks is escaped via `safeJson()` (`engine/html.mjs`). Both are covered by `test/security.test.mjs`.
- **Network isolation for sensitive projects**: Use `samebutwow render <dir> --offline` (with a local `piper` voice or `--no-tts`) to prevent `edge-tts` narration uploads and Google Fonts requests.
- **Third-party packages**: `scripts/setup.sh` and `npm install` install packages from Homebrew, PyPI, npm, and Playwright. `edge-tts` uses an unofficial Microsoft endpoint; review its terms and behavior for your environment.

## Disclosure of external services

See [PRIVACY.md](PRIVACY.md#declared-external-services) for the full declared-services table and opt-out flags.
