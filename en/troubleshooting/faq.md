---
description: "Fixes for common BiBi Keyboard problems: failed recognition, exporting diagnostic logs, slow first run of local models, floating ball issues, AIDL 403 errors and more"
---

# FAQ

This page collects common BiBi Keyboard issues and practical troubleshooting steps.

## Voice recognition fails

```mermaid
flowchart TD
  fail[Recognition fails] --> mic{Microphone permission granted?}
  mic -->|no| grantMic[Grant it and retry]
  mic -->|yes| kind{Cloud or local?}
  kind -->|cloud| net{Network, API key, and quota OK?}
  net -->|no| fixCloud[Fix network, key, or quota]
  net -->|yes| env
  kind -->|local| model{Model downloaded or imported?}
  model -->|no| dl[Finish model setup first]
  model -->|yes| env
  env{"Too short, noisy, or silent?"}
  env -->|yes| retry[Try a short sentence in a quieter place]
  env -->|no| log[Export diagnostic logs]
```

1. Check microphone permission.
2. For cloud ASR, confirm network connectivity, API key validity, and account quota.
3. For local models, confirm the model has been downloaded or imported.
4. Test with a short sentence to rule out very short audio, noisy environments, or no audio input.

## How do I export diagnostic logs?

BiBi Keyboard records basic diagnostic information to help troubleshoot crashes, recording failures, and model-loading problems.

1. Open `Settings → About`
2. Find the diagnostic log entry
3. Export the logs. Tap “Contact the Author” to copy the email address, then attach the logs when reporting the issue

## Local models are slow on first recognition

Local models need to be loaded into memory the first time they run. The delay depends on device performance and model size. In the local model settings, enable "Aggressive model loading" to prepare the model when the keyboard or floating ball appears, and use "Model unload policy" to control how long the model stays in memory after recognition (keep never / 5 / 15 / 30 minutes / always), avoiding repeated loads.

## OpenAI Realtime has no streaming output

In the OpenAI ASR channel, enable "Streaming recognition" (Realtime), and make sure the endpoint supports the Realtime API. Some compatible services only support `/v1/audio/transcriptions` file transcription.

## The modified IME / IME Bridge does not work

1. Check the "IME Hook module status" under `Settings → Input → More Input Methods → Advanced`; tap the status to refresh it
2. Make sure the LSPosed scope selects only the target keyboard, then force-stop and reopen it (reboot if needed); with LSPatch, patch the keyboard again after it is updated

See [IME Bridge Module](/en/advanced/ime-bridge).

## AIDL linking reports unauthorized (403)?

A 403 usually means the linking switch in BiBi Keyboard is off: open `Settings → Input → Input Settings → Audio & External Link` and enable "Allow external IME linking (AIDL)", then retry. See [External IME Linking (AIDL)](/en/advanced/aidl-integration).

## Floating ball disappears often

Under `Settings → System → Other Settings → Background Keep-Alive`, enable foreground keep-alive and request a battery optimization exemption. If the floating ball still disappears frequently, consider [enhanced keep-alive](/en/features/floating-ball#keep-alive).

## Floating ball results fail to insert, mix characters, or break layout

Some apps restrict accessibility insertion. Add the app to the **Compatibility write allowlist** under `Settings → Input → More Input Methods → Advanced`, enable compatibility writing for the current app from the floating ball menu, or try the IME Hook module. If insertion still fails, the result is copied to the clipboard so you can paste it manually. See [How results are inserted](/en/features/floating-ball#how-results-are-inserted).

## Importing an encrypted backup fails with a password error

Make sure you enter the encryption password you set when exporting that file. WebDAV sync and auto backup use the separate encryption password configured in WebDAV settings. If the password is correct and decryption still fails, the backup file may be damaged. See [Backup and Sync](/en/advanced/backup-restore).

## Native AI editing does not take effect

**Native editing by the recognition provider** currently works only when Gemini is active with its call mode set to Transcribe API and the source text is within the supported length limit. Otherwise BiBi Keyboard falls back to regular LLM editing, so check your Gemini settings or configure an LLM. See [Native AI Editing](/en/features/ai-postprocess#native-ai-editing).
