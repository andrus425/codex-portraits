# Codex Portraits

Reversible portrait themes for the **Windows Codex desktop app**. The background portrait changes with the selected reasoning level, and the selected person's accent color follows you across the interface.

**[Download the Windows release](https://github.com/andrus425/codex-portraits/releases/latest)** · [Setup guide](START-HERE.txt) · [Credits and asset rights](THIRD-PARTY-NOTICES.txt)

![Example generated portrait progression](docs/Kiisler-latest-portraits.png)

The portraits and miniature characters are generated or stylized interpretations. This is an unofficial customization, inspired by [dsh-liang-skin](https://github.com/kingOfSoySauce/dsh-liang-skin), and is not affiliated with OpenAI or endorsed by the people or organizations depicted.

## Install

1. Use **Windows 10/11 x64** with the Codex desktop app installed. Open Codex and sign in once, then quit it completely.
2. Download `Codex-Portraits-Windows-1.5.0.zip` from [Releases](https://github.com/andrus425/codex-portraits/releases/latest) and extract the **entire** ZIP.
3. Run **`Setup.cmd`**. For automatic launch at Windows sign-in, use `Setup-with-startup.cmd` instead.
4. Open Codex through the new **Codex with Portraits** shortcut. For taskbar launches, pin this launcher using the instructions in [START-HERE.txt](START-HERE.txt).
5. Choose a person with the portrait picker and adjust effects in **Portrait Settings**.

The release includes Node.js; no separate Node, Python, npm install, API key or image generation is needed. Each device uses its own Codex account and profile. Setup refuses to overwrite an existing installation or close Codex for you.

**Use the release ZIP for installation.** GitHub's automatic “Source code” ZIP does not contain Node. To install from a source checkout, first run the build command below and use the generated package.

## Features

- Optional token usage counter, detailed breakdown, separate context figure and reported USD/API-equivalent estimates.
- Optional model-themed Moon, Sun, Earth or brighter constellation backgrounds.
- Seven reasoning portraits per person: Low/Light, Medium, High, Extra High, Max, Ultra and a distinct Persistent stage.
- Fast-mode laser eyes for the five previously supported portrait sets, including their new Persistent images.
- Portrait opacity and size controls, idle fade, optional accent particles, and particle density/speed sliders.
- Person-colored buttons, borders, links and hover glow, with an intensity slider.
- **28 subagent emblems per person**: 168 designs, each with dark/light artwork. Stable native avatar-slot assignments and an on/off toggle.
- A matching local animated pet for each person: nine states and 36 poses per character.
- An option to show the pet **only when all main Codex windows are minimized**.

| Person | Accent |
| --- | --- |
| Siim Valmar Kiisler | Parempoolsed orange `#FF6100` |
| Liang | Blue `#539BE8` |
| Martin Helme | Blue `#1A60A6` |
| Emil Fürstenberg | White `#FFFFFF` |
| Varro Vooglaid | SAPTK red `#9C231F` |
| Jürgen Ligi | Reformierakond yellow `#FFE200` |

![Animated companion preview](docs/All-six-pets.gif)

<details>
<summary>View all 168 subagent emblems</summary>

![Complete themed subagent icon gallery](docs/Subagent-icons.png)

</details>

Codex determines which models, reasoning levels, Fast options and native pet features are available to your account. The customization follows those settings; it does not unlock them. Two agents that share the same native avatar slot may still share an emblem.

## Token usage and USD estimates (v1.5.0)

Enable **Portrait Settings → Show token usage & context** to add a compact counter beside the native model selector. The portable package defaults **off**. Hover or click the counter to see cumulative input/output/cached/reasoning counts, latest-request usage, a separate context-used figure and USD information. It follows the active chat; unknown data stays unavailable. Separate subagent threads are not summed. Cached input and reasoning output are subsets, not extra tokens.

When details open, the helper tries the read-only, signed-in Codex per-thread usage endpoint at most once per minute. **Reported USD takes priority** when the service provides it. If unavailable, the helper streams local Codex session files, retaining only model/usage metadata, to calculate a clearly labelled **API-equivalent estimate**, using current Standard API rates checked **16 December 2026**. It prices recorded models separately, accounts for cached input and long-context pricing, and leaves unsupported/ambiguous records unpriced with explicit coverage. Duplicate cumulative events are not charged twice.

**The fallback is not your bill.** Fast/Ultrafast premiums, subscription allowances, tools, taxes, regional premiums and special discounts are excluded. Cache-write retention is assumed to be 30 minutes. Prices are a bundled snapshot; they do not update automatically. See [OpenAI pricing](https://developers.openai.com/api/docs/pricing) and [runtime details](payload/TOKEN-USAGE.txt).

The companion stores no transcript copies and uploads no counts, billing responses or history. Accounting history stays in memory; the helper’s local status file includes the current token/context/cost summary. That status file is not distributed. The optional billing request uses the app's existing Codex connection and respects its permissions; no API key is needed. Turning the toggle off removes the counter and stops new polling. Disable/Uninstall removes it with the other helper components. A request already in flight may finish. The feature uses private renderer interfaces and can need adjustment after an app update.

![Synthetic token usage preview — demo values](docs/Token-usage-demo.png)

## Unique Persistent portraits (v1.4.0)

Persistent now has its own seventh portrait for all six people, including when using GPT-6.3 Astra. Ultra retains its original image. Helme’s new design uses the EKRE cornflower on the clasp, armor and main background emblem. All original 36 portrait images, earlier particle intensities and the existing model-background options are retained. The library now contains **42 portraits**.

![Ultra and Persistent portrait comparison](docs/Ultra-vs-Persistent.png)

Choose a model supporting Persistent and select that reasoning level normally. Astra stars appear when Model-themed background is enabled. No native model/reasoning setting is changed, and all required images are bundled locally. Existing Disable and Uninstall controls apply.

## Model backgrounds (v1.3.0)

Enable **Portrait Settings → Model-themed background** to add celestial artwork matching the selected model family. This optional setting is **off by default**, saves across people/app launches, and leaves each person's accent and reasoning outfit independent of the model.

| Model family | Background |
| --- | --- |
| Luna | Detailed Moon |
| Sol | Textured Sun and soft corona |
| Terra | Earth with clouds and atmospheric rim |
| Astra | Brighter stars and constellation lines |

Sun, Earth and Moon are pre-generated transparent PNGs bundled with the helper. No API key, runtime image generation or artwork download is needed. A soft face/torso mask and the existing edge fade preserve face visibility. Unknown model families keep the original artwork. Turn the option off to remove the celestial layer immediately; Reset appearance also turns it off.

![Model background comparison at High reasoning](docs/Model-backgrounds-high.png)

[View the Ultra reasoning comparison](docs/Model-backgrounds-ultra.png). Both previews use the original portraits in the leftmost column. Family detection reads only the native composer model-label marker, never chat message text.

## Ligi background alignment (v1.3.1)

Ligi uses wider framing than the closer portraits. His Moon, Sun and Earth now use a smaller scale, head-relative placement and a tighter face/shoulder mask across all six reasoning images. The other five people and Ligi’s Astra stars keep their existing layouts. The portrait PNGs, eye coordinates and yellow accent are unchanged.

[View the before/after comparison](docs/Ligi-background-layout.png). The Model-themed background toggle remains optional and off by default.

## Startup recovery (v1.2.1)

The launcher now activates an already-running window, verifies its local portrait connection, and gracefully restarts a background instance that started without portrait support. If an open window needs a restart, it asks first and defaults to No. There is no five-minute wait or forced Codex shutdown. Avoid enabling both the native Codex Windows-startup entry and the portrait startup shortcut.

For existing portable installations, disable portraits, save the two appearance preference files as described in START-HERE.txt, fully quit Codex, uninstall the previous portable version and install the new release. The original development PC has been updated separately.

## Disable or uninstall

- **Portrait Settings → Show token usage & context** hides the counter and stops new reads.
- **Portrait Settings → Model-themed background** turns celestial artwork off independently.
- **Portrait Settings → Themed subagent icons** turns the icon artwork off independently.
- **Desktop → Codex Portrait Controls → Disable portraits** removes the appearance layer and keeps it disabled on later launches through the launcher.
- **Enable portraits** turns it back on.
- To remove the installation, fully quit Codex and run **Uninstall portraits** from the same controls folder.

The installer creates its own helper and shortcuts. It does not patch Codex app archives or replace the original app shortcut. Native avatar sources, labels, status indicators and event handlers are retained. The one native pet-open preference managed by the helper is saved and restored. Per-device rollback snapshots from the development machine are not included.

## Build from this checkout

Use **Windows PowerShell 5.1**:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tools\Build-Package.ps1
```

The build script downloads the pinned official Node.js Windows x64 archive, verifies its SHA-256 checksum, and creates a new package under `dist`. It copies only files listed in `PACKAGE-FILES.json`, regenerates integrity manifests, and includes the bundled Node license notices. The small Windows helpers are checked in alongside their C# source. It does not install or launch Codex.

To check the source tree with an existing Node installation:

```powershell
node .\tools\verify-source.cjs
```

Token accounting tests run without Codex: `node .\tools\test-token-accounting.cjs`. To run the token UI fixture, set `CODEX_PORTRAIT_TEST_PROFILE` to a running test profile with local debugging enabled and run `node .\tools\test-token-renderer.cjs`. Both write only disposable fixtures/reports under `.cache`; the UI test uses synthetic values in a temporary off-screen frame.

To run the model-background renderer fixture against a running Codex test profile with local debugging enabled, set `CODEX_PORTRAIT_TEST_PROFILE` to that profile and run `node .\tools\test-model-backgrounds.cjs`. It uses a temporary off-screen frame, leaves native selections alone, and writes reports only under `.cache`.

## Current pet compatibility

On the development installation with **Codex 26.1209.5187.0**, native pet visibility requests time out. Portrait rendering works independently, but native pet visibility is not verified on this version. The original pet-preference recovery snapshot was preserved during local development; this release does not repair the pet protocol. Fully quit Codex before upgrading or uninstalling, following START-HERE.txt.

## Compatibility and validation

Token usage and portrait integration for this release were checked against **Codex 26.1212.4238.0** on Windows x64. macOS, Linux and Windows ARM64 are not supported. Future Codex UI changes may need an updated avatar allowlist or selectors; disable the customization if an app update breaks it.

Current v1.5.0 validation is recorded in [VALIDATION.json](VALIDATION.json) and [validation scope](docs/VALIDATION.txt). The current package reruns token accounting, isolated renderer behavior, integration, portrait/model regression and isolated setup/uninstall checks. Earlier release reports are historical. The final ZIP has a separate integrity report. A second physical PC, other operating systems and a Windows sign-in reboot have not been tested.

The launcher uses a local, loopback-only Electron debugging connection while the helper is enabled. Helpers are unsigned local binaries; source is included. No Codex account, login session, chats, raw reference photos or machine-specific rollback backups are distributed here.

Current release checks are recorded in [VALIDATION.json](VALIDATION.json). Historical validation records are retained and labeled; tests against the current package are listed separately.

## Source layout

- `payload/`: runtime source, portraits, pet atlases, themes and Windows helper source/binaries.
- `Setup.ps1`, `Portable.Common.ps1` and command wrappers: per-device installation.
- `docs/`: previews, generation prompts, provenance and validation records.
- `tools/`: source validation and portable-package build script.
- `PACKAGE-FILES.json`: explicit release-file allowlist.

The portable runtime includes the v1.2.0 icon library, v1.2.1 startup recovery, v1.3.0 model backgrounds, v1.3.1 Ligi alignment v1.4.0 Persistent portraits and v1.5.0 token usage. Other customizations installed separately on the development machine are outside this release.

## Credits and licensing

Liang artwork and the original idea come from [kingOfSoySauce/dsh-liang-skin](https://github.com/kingOfSoySauce/dsh-liang-skin). Generated artwork, reference credits and applicable third-party terms are recorded in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) and `docs/provenance`.

This repository does not apply a blanket open-source license to all code and artwork, or grant new rights to third-party images and marks. Node.js and its bundled dependencies retain the notices in [NODE-LICENSE.txt](payload/runtime/NODE-LICENSE.txt). Codex and its icon belong to OpenAI.
