---
description: "Back up and restore BiBi Keyboard settings with selective exports, password encryption, file import, encrypted WebDAV sync, and Pro auto backup"
---

# Backup and Sync

BiBi Keyboard supports full config backup and restore, including file backup, WebDAV sync, and Pro auto backup. When exporting, you can choose to include app settings, prompts and speech presets, services and accounts (including built-in and installed plugin configs), and personal data.

The backup page lives in `Settings → System → Backup and Sync`.

## File backup

File backup exports config into a JSON file for manual save and restore, with optional section selection and an encryption password.

### Export to File

In `Settings → System → Backup and Sync → File Backup`, tap **Export to File**, select the sections you want to include, and optionally enter an encryption password:

| Section | Contents |
| ------- | -------- |
| App settings | UI, input, recording, translation, floating ball, and other app preferences (selected by default) |
| Prompts and speech presets | AI polish prompts, AI Edit system prompt, speech presets, and regex rules |
| Services and accounts (includes keys and passwords) | ASR and AI provider settings, credentials, and built-in or installed plugin configurations |
| Personal data (history, pinned clips and statistics) | Recognition history, pinned clipboard items, and usage statistics |

Select at least one section. When an encryption password is provided, the exported file is encrypted before saving; leaving it blank exports plain JSON.

::: warning Sensitive data
Backup files can contain API keys, passwords, and other secrets. Keep them safe and never upload them publicly. Setting an encryption password and storing it separately is recommended.
:::

### Import from File

In `Settings → System → Backup and Sync → File Backup`, tap **Import from File** and pick a previously exported backup file. If the file is password-protected, BiBi Keyboard prompts for the password to decrypt and apply it.

::: tip Partial restore
When you only want to transfer part of your configuration, choose the desired sections in the export dialog instead of editing JSON files by hand, which can easily break formatting.
:::

## WebDAV sync

WebDAV sync stores your config on a WebDAV server so it can be restored across devices. It is available in the open-source edition.

### WebDAV settings

In `Settings → System → Backup and Sync → WebDAV Sync`, fill in the server info:

| Setting | Description |
|---------|-------------|
| Server address | WebDAV server URL (e.g. `https://dav.example.com`) |
| Username | WebDAV username (optional) |
| Password | WebDAV password (optional) |
| Encryption password | Same as file encryption; blank uploads plaintext. Auto backup shares this password |

### Upload / Restore

- **Upload**: uploads your full current configuration to the WebDAV server, encrypting it first if an encryption password is set.
- **Restore**: downloads and applies the configuration from WebDAV, prompting for the password if the remote backup is encrypted.

## Auto backup (Pro) <Badge type="warning" text="Pro" />

Pro supports scheduled auto backup: the config is uploaded to WebDAV automatically at the configured interval.

1. Open `Settings → System → Backup and Sync → Auto Backup (Pro)`
2. Enable **Enable auto backup** and fill in the WebDAV server info
3. Set the backup interval: an interval value plus a unit (hours/days), minimum 6 hours
4. The page shows the next scheduled backup time and the last backup status

::: info Note
WebDAV auto backup content matches manual upload, shares the encryption password set in WebDAV Sync, and stores only one config file on the server.
:::

## Troubleshooting

### Import failed

Possible causes:

1. wrong password for an encrypted backup or damaged file ("Incorrect backup password or damaged file")
2. invalid JSON (file corrupted or edited incorrectly)
3. incompatible version (backup from a future app version)
4. invalid values (out of range)

Fix:

- confirm the encryption password set at export
- validate JSON format for unencrypted files
- ensure file is complete
- avoid editing unknown fields

### WebDAV backup failed

Checklist:

- verify network and WebDAV config
- test WebDAV URL in browser
- delete old backups to free server space
- check the error message shown in the app

## Appendix: backup file structure

::: info Backup file structure
The backup file is standard JSON and can be edited manually (do so carefully). 

Example snippet:

```json
{
  "_version": 2,
  "app_language_tag": "zh-Hans",
  "keyboard_height_tier": 2,
  "providerConfigs": {},
  "trim_final_trailing_punct": true
}
```

Common keys:

- `providerConfigs`: built-in and plugin provider configurations (models, endpoints, keys, etc.)
- `asr_history`: recognition history (included when "Personal data" is exported)
- `clip_pinned`: pinned clipboard items (unpinned history is not exported)

When exported with a password, the backup file is stored in encrypted form rather than plain JSON. The importer also remains compatible with older backup formats.
:::

::: warning Privacy
Recognition history contains recognized text. If you are concerned about privacy:

1. enable "Disable recognition history" under `Settings → System → Other Settings`
2. clear history before exporting
3. or uncheck "Personal data (history, pinned clips and statistics)" when exporting
:::
