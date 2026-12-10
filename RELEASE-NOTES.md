# Codex Portraits v1.2.1 — startup recovery

Fixes the launcher waiting five minutes for an existing Codex/ChatGPT background process to quit.

- Activates an already-running Codex window on taskbar/launcher use.
- Verifies that its local debugging endpoint belongs to the expected app/profile.
- Requests a normal restart for a background non-debug instance, then launches with portraits.
- Asks before restarting an open window, with No as the default.
- Gives a newly starting Electron instance time to initialize and avoids duplicate healthy controllers.
- Coalesces repeat launcher clicks instead of reporting another action is running.

No forced Codex termination is used. If the app refuses a normal shutdown, the launcher stops and explains how to quit normally. Keep only the portrait Windows-startup route enabled to avoid a launch race.

Download the named Windows x64 ZIP, extract it, fully quit Codex and run Setup.cmd. Existing portable installations must be uninstalled first; preserve the appearance preference files as described in START-HERE.txt.

All six portrait themes, 168 subagent emblems, animated pets and appearance controls are retained. The startup fix passed 20 checks, including an isolated production-app background recovery. Normal signed-in Codex stayed running. Windows sign-in itself was not tested by rebooting. Prior v1.2.0 renderer/artwork checks remain available as historical validation.

A SHA-256 checksum is attached to the release. Source and third-party notices are included. This is an unofficial customization.
