CODEX PORTRAITS - WINDOWS PORTABLE SETUP
Version 1.5.0 - 16 December 2026

QUICK SETUP

1. Use a Windows 10/11 x64 PC with the Codex desktop app installed for your
   Windows account. Open Codex and sign in normally once, then QUIT Codex
   completely using its Quit command. Minimizing the window is not quitting.
2. Extract this ENTIRE ZIP to a normal folder. Do not run Setup inside the ZIP.
3. Double-click Setup.cmd. Administrator privileges are not required.
4. Open Codex using the new "Codex with Portraits" Desktop or Start-menu
   shortcut. Setup normally opens it for you the first time.
5. Use the person picker and Portrait Settings gear inside Codex.

Setup installs its own files in %LOCALAPPDATA%\CodexPortrait and detects this
PC's Codex package, normal profile and Codex home. Node 24.22.3 x64 is included;
no Python, npm install, API key, image generation or separate Node installation
is needed. The ordinary Codex app still needs its usual account/network access.
The ZIP contains artwork and code, not a Codex account, chats or login session.
You sign in separately on each device. Settings on different PCs are independent.

For startup at Windows sign-in, run Setup-with-startup.cmd INSTEAD of Setup.cmd.
It adds one "Codex Portraits" sign-in shortcut. Normal Setup adds no sign-in item.
If Codex already starts at sign-in by another route, turn that existing Codex
startup entry off in Windows Settings > Apps > Startup to avoid opening Codex
before the portrait launcher. Setup never changes another startup entry.

TASKBAR

The original pinned Codex app bypasses this launcher. To get portraits every
time, unpin the original Codex icon, then open Start > All apps > Codex Portraits,
right-click "Codex with Portraits", and choose More > Pin to taskbar. Depending
on Windows, the same command is under "Show more options" on the Desktop link.
If Windows does not offer pinning for a shortcut, right-click the installed
%LOCALAPPDATA%\CodexPortrait\Codex Portrait.exe and choose Pin to taskbar. Run
that pinned launcher with no arguments. Windows may show a separate Codex
window icon; use the portrait launcher's pin to launch after fully quitting.
Protocol links and the original app shortcut can still bypass the launcher.

INCLUDED

Six people: Siim Valmar Kiisler (latest likeness update, Parempoolsed orange),
Liang (blue), Martin Helme (blue), Emil Furstenberg (white), Varro Vooglaid
(SAPTK red), and Jurgen Ligi (official Reformierakond yellow #FFE200). Each has seven reasoning portraits and a 36-pose animated companion.
Reasoning-level mapping: Low/Light, Medium, High, Extra High, Max, Ultra, Persistent.
The original Liang artwork supplies his own high-level costume progression.

Portrait Settings includes opacity/size, idle fade, optional accent particles,
particle density/speed, UI accent colors, hover-glow intensity, themed subagent
icons (28 distinct motifs per person; 168 total), portrait-linked pets, and "Only show pet when minimized".
Fast mode adds separately aligned laser eyes for the generated people.
Codex controls which reasoning levels/Fast options are available for your model
and account. This package does not unlock models, features or reasoning levels.

Pets follow the selected portrait automatically. They appear in Codex's native
floating pet window, preserving its controls and the account's selected pet.
With minimized-only enabled, ALL main Codex windows must be minimized. Putting
another window in front of Codex does not count. A native pet-capable version
and account are required for pets; the other effects can be used without pets
by disabling "Portrait-linked pet" in Portrait Settings.

EASY DISABLE AND UNINSTALL

Desktop > Codex Portrait Controls > Disable portraits removes the temporary
appearance while Codex stays open. It restores the saved native pet-open
preference and keeps effects off on future launches through this launcher.
Use Enable portraits to turn the feature back on. Enabling may require you
to quit/reopen Codex once if it was started directly without the helper.

To uninstall, QUIT Codex completely, then run Uninstall portraits in that control
folder. It removes only the tracked portable files and its own shortcuts; it
preserves unknown files you added. Unpin the portrait launcher manually if you
pinned it, and use the original Codex Start-menu entry again. If you enabled an
alternative existing sign-in entry yourself, re-enable it yourself if wanted.
Original app files, original shortcuts, chats, model choices and native pet
selection are not replaced. Uninstall first restores the one native pet-open
preference this integration temporarily manages. If restoration is pending,
it stops and tells you to fully quit/retry instead of discarding the backup.

The package has no machine-specific pre-feature rollback snapshots. Those
belong to the original PC. Disable and Uninstall provide clean reversibility
on each new PC. Existing installations are never silently overwritten.

HOW IT WORKS / COMPATIBILITY

This is an unofficial local appearance helper for the Windows Codex app, tested
with OpenAI.Codex 26.1212.4238.0. It is not a supported Codex extension API.
It does not edit app.asar or webview.asar. It launches the installed app with a
loopback-only, dynamically chosen local debugging port and injects temporary
visual layers into the verified app/profile. The bundled local Node helper
and pet-window watcher run while Codex is open, then stop after the app closes.
App updates can change native selectors, icon assets or pet APIs. Setup checks
package layout; a successful layout check cannot guarantee future UI support.
macOS, Linux and Windows ARM64 are not supported by this package.

The injected code observes the composer reasoning/Fast indicators and relevant
UI elements for decoration. It never submits messages or changes native model,
reasoning, Fast or selected-pet settings. The native pet-open flag is snapshotted
and restored when management stops. Artwork is loaded from local files.
The helper has no external telemetry or artwork download step. The debugging
port is accessible to other programs on the same PC while this launcher is
used. Disable, fully quit, and open the original Codex app to run without it.

TROUBLESHOOTING

- Start with Check-Compatibility.cmd. It validates file hashes, the bundled
  runtime, the installed Codex layout, and your profile without installing.
- "Existing folder": Setup refuses to overwrite a current CodexPortrait folder.
  Your current setup was preserved. Use its controls, or uninstall the previous
  portable version before reinstalling. The older original-device helper has
  its own rollback instructions; do not overwrite it with this installer.
- No portrait: launch "Codex with Portraits", select a person, and choose a
  supported reasoning level in Codex. Fully quit and reopen if needed.
- No pet: enable both pet toggles, minimize every main window, and ensure the
  native floating-pet feature is available to this account. Turn the pet toggle
  off if the app version lacks it; the portraits/effects are independent.
- Defender/SmartScreen: the small portrait launcher/watcher are unsigned local
  helpers. Source code is included. Respect your device's policy; the installer
  does not change antivirus, global PowerShell policy, or administrator settings.
- Error details are in %LOCALAPPDATA%\CodexPortrait\state\errors.log or
  controller.log. These LOCAL logs are not included when sharing this ZIP.
- If a future app update breaks effects, disable them and use the original app.

ADVANCED SETUP (Windows PowerShell, from the extracted folder)

  .\Setup.ps1 -NoLaunch
  .\Setup.ps1 -Person ligi
  .\Setup.ps1 -StartWithWindows
  .\Setup.ps1 -ProfilePath 'D:\My Codex Profile' -CodexHome 'D:\My Codex Home'
  .\Setup.ps1 -InstallDirectory 'D:\Tools\Codex Portraits' -NoLaunch
  .\Setup.ps1 -CheckOnly

Use a NEW dedicated install folder. Custom profile/home folders must already
exist. Setup uses CODEX_HOME when set, otherwise %USERPROFILE%\.codex. The normal
profile default is %APPDATA%\Codex\web\Codex. This package targets the installed
OpenAI.Codex Windows package, not arbitrary renamed/unpacked Electron builds.
For a setup without Desktop/Start-menu links use -NoShortcuts; launch the
installed Codex Portrait.exe manually. Uninstall.ps1 -KeepFiles disables the
helper and removes its owned shortcuts while retaining its files/settings.

SETTINGS ON ANOTHER DEVICE

Setup starts with the packaged appearance defaults, including the current
portrait sizing/glow/particles, and Kiisler selected. To migrate your later
preferences, disable portraits on both PCs and copy only state\effects.json
and state\appearance.json between installed helper folders. Enable afterwards.
NEVER copy connection.json, installation.json, the whole state folder, the
Codex profile/home, or pet-session.json: those belong to one PC/account.

CONTENTS AND SOURCES

payload\ contains the complete runtime source, 42 portraits, six local pet
atlases, the launcher/watcher source and binaries, Node, and art attribution.
docs\ contains provenance, generation prompts, previews and test information.
PAYLOAD-MANIFEST.json and PACKAGE-MANIFEST.json record SHA-256 file hashes.
See THIRD-PARTY-NOTICES.txt and payload\runtime\NODE-LICENSE.txt.

The native Windows integration and pictures were tested on the original PC.
The installer/uninstaller are tested in isolated fixture folders. A second
physical device has not been tested; see VALIDATION.json for exact coverage.

MODEL BACKGROUNDS (v1.3.0)

Enable Portrait Settings > Model-themed background (off by default).
Luna: realistic Moon; Sol: realistic Sun; Terra: Earth; Astra: brighter stars.
All celestial artwork is bundled locally and needs no API key or downloads.
The setting saves across people and launches. Unknown families keep the
original art. Off removes the extra layer; Reset appearance turns it off.
Native model, reasoning and Fast choices are not changed. The standard Disable
and Uninstall controls remove the integration on any supported device.

LIGI BACKGROUND ALIGNMENT (v1.3.1)

Ligi uses a smaller, head-relative Moon/Sun/Earth and a tighter face/shoulder
mask to match his wider portrait framing. All six reasoning images are
covered. Other people and Astra retain their existing layouts. The same
Model-themed background toggle, Disable and Uninstall controls apply.

UNIQUE PERSISTENT PORTRAITS (v1.4.0)

Persistent uses a distinct seventh image for every person. Ultra retains its
previous image. Select GPT-6.3 Astra or another model supporting Persistent,
then select Persistent normally. Helme uses the EKRE cornflower in this stage.
All images are bundled locally; no API key or image generation is needed.
The optional model-themed backdrop, accents and previous particle intensity
remain independent. The usual Disable and Uninstall controls still apply.

PET COMPATIBILITY ON THE CURRENT APP

Native pet visibility requests time out on the development installation with
Codex 26.1209.5187.0. Portraits work independently. This release does not repair
the pet protocol. Existing recovery snapshots were preserved locally. Fully
quit Codex before upgrading/uninstalling, and retain any pending preference
backup until the normal recovery flow succeeds. Do not copy another device's
state, connection or preference-recovery files into this installation.

TOKEN USAGE AND USD (v1.5.0)

This option defaults OFF. Enable Portrait Settings > Show token usage & context.
The counter appears next to the model selector. Hover/click for exact totals,
cached/reasoning subsets, latest request, separate context usage and dollars.
The signed-in Codex service supplies reported USD when available. Otherwise,
local model/usage metadata supplies an API-equivalent Standard-rate estimate.
This is not a bill. Fast/Ultrafast premiums, subscription allowances, tools,
taxes, regional premiums and special discounts are excluded. Cache writes
assume 30 minutes. Prices were checked 16 December 2026 and do not auto-update.
Partial/unknown data is labelled. No account, chats, usage files, credentials
or original-device backups are bundled. Calculations stay in memory and the
companion uploads no histories. An already-started billing request may finish
after Off. Disable/Uninstall removes the feature. See payload/TOKEN-USAGE.txt
(or TOKEN-USAGE.txt inside the installed helper) for details.
