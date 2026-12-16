# Codex Portraits v1.5.0 — token usage and USD estimates

Adds an optional token counter beside the native Codex model selector. Enable **Portrait Settings → Show token usage & context**; new portable installs default **off**.

- Cumulative input/output counts, cached input, cache writes and reasoning output.
- A separate current-context count, percentage and progress bar.
- Latest model-request usage, active-chat switching and graceful unavailable states.
- Reported USD when Codex supplies it; otherwise a labelled, per-recorded-model API-equivalent estimate.
- Standard-rate snapshot checked 16 December 2026; cached input and long-context pricing are handled separately. Duplicate events are not counted twice. Unpriced records show incomplete coverage.

**The fallback is not your bill:** Fast/Ultrafast premiums, subscription allowances, tools, taxes, regional premiums and special discounts are excluded. Cache-write retention assumes 30 minutes. Rates do not auto-update. Separate subagent threads are not summed. Billing data can lag behind live tokens.

The companion makes no model calls for this feature, uploads no local usage histories, and stores no transcript copies. The optional billing request uses Codex's existing signed-in service and permissions. No API key is needed. Turning the setting off stops new reads; a request in flight may finish. Disable/Uninstall removes the integration. Private app interfaces can change after an update.

## Install or upgrade

Download **Codex-Portraits-Windows-1.5.0.zip**, extract it completely and follow **START-HERE.txt**. Existing portable users should disable portraits, preserve only effects.json and appearance.json as described in the guide, fully quit Codex, uninstall the previous portable version and install this one. Setup refuses to overwrite a current install. Source archives require the build step.

The original development installation is already updated. Per-device rollback snapshots and accounts are excluded. Existing portraits, effects, accents and subagent artwork are retained. The known native-pet visibility timeout described in the README is not fixed by this release.

Validated on Codex 26.1212.4238.0 on Windows x64. Includes source, synthetic preview, reproducible tests, validation, checksum and ZIP integrity report. See VALIDATION.json for current and historical coverage. No second physical device or Windows sign-in reboot test.
