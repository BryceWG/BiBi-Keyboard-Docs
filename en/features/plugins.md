---
description: "Extend BiBi Keyboard with the Provider Manager and Plugin Market: install extension plugins, add custom market sources, import scripts, and review permissions"
---

# Plugins & Plugin Market

BiBi Keyboard manages speech recognition engines through a unified plugin system. Alongside the built-in cloud and on-device providers, you can install additional extension plugins from the Plugin Market or from a single `.bibi-asr.js` file without waiting for an app release.

You can also browse all official built-in and extension plugins on the [Official Plugin Market page](https://bibi.brycewg.com/en/plugins/).

## Built-in vs. Extension Plugins

- **Built-in plugins**: Bundled with the app, covering mainstream cloud ASR services and common on-device models ready to configure out of the box.
- **Extension plugins**: Distributed separately by the official repository or the community (such as Cohere Transcribe 2.0 Nano and Mistral) so they do not bloat the APK; install them on demand from the Plugin Market.
- **Settings stay separate**: Plugin scripts and your saved API keys or parameters are stored independently. Updating, deleting, or restoring a built-in version preserves your saved configuration by default, and [Backup and Sync](/en/advanced/backup-restore) (including WebDAV sync) covers plugin configurations as well.

```mermaid
flowchart TD
  need[Need another ASR engine] --> market[Open Providers → Plugin Market]
  market --> browse[Search or filter plugins]
  browse --> pick[Tap Install or Update]
  pick --> review[Review allowed domains and permissions]
  review --> ready[Configure and select it in ASR Settings]
```

## Using the Plugin Market

Path: `Settings → Intelligence → ASR Settings → Providers → Plugin Market`.

1. Opening the Plugin Market automatically refreshes the selected source in the background (when offline, cached data is shown with a retry option)
2. Plugins are sorted by **Updates → Not installed → Installed** so new items and upgrades appear at the top
3. Use the search bar at the top to match names, IDs, descriptions, or capabilities; switch market sources or filter by All / Online / Local / Not installed / Updates below
4. Tap any plugin card to open its full details: version, author, description, tags, capabilities, script host, and SHA-256 checksum
5. Use the action button on the right to manage a plugin:
   - **Install / Update**: Downloads the script, verifies its SHA-256 digest, and asks for permission confirmation before activating
   - **Delete**: Removes an installed extension plugin
   - **Restore**: If you previously overrode a built-in plugin with a custom or market version, switches back to the bundled built-in script
   - **Built-in**: Already bundled and not overridden
   - **Update required**: The plugin requires a newer app plugin API or on-device model family; update BiBi Keyboard first

### Managing Custom Market Sources

BiBi Keyboard ships with the **Official Plugin Market** built in (it can be disabled, though not deleted). To subscribe to a community or self-hosted market:

1. Tap **Manage market sources** in the top-right corner of the Plugin Market
2. Enter the market index **HTTPS URL** (pointing to a `market-index.json`) and an optional display name
3. Tap **Add market source** to save it and switch to it from the source bar
4. Enable, disable, or delete custom sources anytime in the same dialog

::: warning Security note
Market source URLs must use HTTPS without embedded credentials or URL fragments. Only add third-party sources you trust.
:::

## Provider Manager

Path: `Settings → Intelligence → ASR Settings → Providers`.

Manage all built-in cloud providers, built-in local models, and user-installed plugins from one place:

- **View details**: Tap any row to see its icon, version, author, description, tags, capabilities, allowed network domains, and update source. Plugins with an update source can check for updates directly from the dialog
- **Show / Hide**: Toggle whether a provider appears in the everyday engine picker (the active primary provider cannot be hidden; hiding an active backup provider prompts to turn off backup)
- **Reorder**: Long-press and drag the handle on the left to customize picker order
- **Refresh icon cache**: For plugins with remote icons, use the row menu’s **Refresh icon cache** action to re-fetch the icon
- **Check all updates**: Check every plugin that declares an update URL from the toolbar menu

### Deleting Plugins & Clearing Saved Settings

When deleting an installed extension plugin (from either Provider Manager or Plugin Market):

- If the plugin is currently selected as the **primary** or **enabled backup** provider, deletion is blocked until you switch providers or disable backup
- The confirmation dialog includes optional checkboxes:
  - **Also clear saved configuration** (off by default): Leave it off to keep API keys and settings so reinstalling requires no re-entry; turn it on to wipe saved settings as well
  - **Also delete downloaded weights** (shown for local models with downloaded files): Removes model weight files to free storage

## Manual Import & Permission Checks

Besides the Plugin Market, you can install a standalone `.bibi-asr.js` file from `Providers → Add → Import plugin`:

- **Choose JS file**: Pick a `.bibi-asr.js` file from device storage
- **Paste JS from clipboard**: Import script source directly from the clipboard
- **Import from link**: Download and validate a script from an HTTPS URL

Before any installation or update is committed, BiBi Keyboard shows a **permission confirmation dialog** displaying:

- Plugin name, ID, and version transition
- Allowed network domain whitelist
- Whether access to a user-configured custom endpoint host is permitted
- On updates/overwrites: newly added domains, newly enabled custom endpoint access, added/removed credential fields, and any declared or changed update source URL

::: tip Install only trusted scripts
Online plugins run inside an isolated sandbox and can only reach domains you approved—they cannot read other providers’ API keys. Still, only install scripts from sources you trust.
:::

## Built-in Script Editor & Trial Runner

If you want to tweak an existing plugin’s endpoint or test a community script directly on your phone, open `Providers → New / Clone plugin` or use **Edit script / Clone / Export script** in a row menu:

- The editor provides live validation, a Trial runner (test with a bundled audio clip or live recording), and source-only export (saved API keys are never exported)
- If an uninstalled draft expands network domains or downgrades previously sensitive fields, the Trial runner automatically strips saved credentials and notifies you

To build a new cloud or local offline plugin from scratch, inspect the full `manifest` contract, or publish a custom market index, see the developer-focused [Plugin Development Guide](/en/advanced/plugin-development).

## FAQ

### Where do I enter my API key or download model weights after installing a plugin?

Installing a plugin does not switch your active engine automatically. Go back to `Settings → Intelligence → ASR Settings`, pick the newly installed provider from the selector, and fill in its configuration form or download its model files.

### Why does an on-device plugin show “Update required” in the market?

On-device plugins rely on model families compiled into the app’s inference runtime. If a plugin requires a newer plugin API or model family than your installed app provides, update BiBi Keyboard first.

### Will restoring a built-in version erase my saved settings?

No. Restoring the built-in version only removes your user override script and switches back to the bundled script; your API keys and parameters remain intact.

## Related Docs

- [ASR Providers](/en/getting-started/asr-providers) - Setup guides for mainstream cloud and local engines
- [Backup and Sync](/en/advanced/backup-restore) - How plugin configurations are backed up and restored
- [Plugin Development Guide](/en/advanced/plugin-development) - Developer SDK, manifest specification, and publishing workflow
