---
description: "Use BiBi Keyboard’s voice recognition from any keyboard with the floating ball: custom gestures and menus, AI editing, text insertion, keep-alive and permissions"
---

# Floating Ball

The floating ball lets you trigger BiBi Keyboard's voice recognition even when you are using other keyboards, enabling true cross-app voice input.

## Overview

The floating ball is a draggable circular button overlay. It provides:

- **Works with any IME**: use BiBi Keyboard ASR even when a third-party keyboard is active
- **Global**: available in any app (settings, browser, chat apps, etc.)
- **State indicator**: color/animation indicates current status
- **Custom gestures and menu**: assign recording, menu, movement, and AI editing gestures to your preference, and reorder or hide menu items
- **Floating-ball AI editing**: read text from the current input field, speak an edit instruction, and replace the text in place
- **Free positioning**: drag anywhere; auto snap to screen edge
- **Edge semi-hidden handle**: when always visible and resting on an edge, it can collapse to an arrow handle to reduce obstruction
- **Stable across rotation**: remembers edge anchor so portrait/landscape switches keep edge side and relative position as much as possible

## States

| State          | Description                                         |
| -------------- | --------------------------------------------------- |
| **Idle**       | waiting; trigger with the configured recording gesture |
| **Recording**  | recording audio with volume glow and peak ripples   |
| **Processing** | recognizing; processing animation continues from the recording visual state |
| **Done**       | checkmark; result has been inserted                 |

```mermaid
flowchart TD
  idle[Idle] -->|Recording gesture| rec[Recording]
  rec -->|stop| proc[Processing]
  rec -->|cancel| idle
  proc -->|success| doneNode[Done]
  proc -->|fail| idle
  doneNode --> idle
```

### Recording screen animation

When "Show screen animation while recording" is on in [Shared recording settings](#shared-recording-settings) (default), floating-ball, volume-key, and shake recording show a color ribbon at the bottom of the screen that reacts to volume. After you stop recording, it changes to a loading animation until recognition finishes. The animation area does not intercept touches, so interaction passes through to the app behind it.

::: warning Overlay permission required
The screen animation requires the "Display over other apps" permission. Without it, the app prompts you to grant it and the animation is not shown.
:::

## Setup & Configuration

Floating-ball settings live under `Settings → Input → More Input Methods`, divided into five sections: "Shared recording settings", "Floating Ball Recording Mode", "Volume Key Recording Mode", "Shake Recording Mode", and "Advanced". Keep-alive lives under `Settings → System → Other Settings → Background Keep-Alive`.

### Shared recording settings

These settings are shared by floating-ball, volume-key, and shake recording; they do not apply to microphone recording inside the BiBi Keyboard panel.

| Setting | Default | Description |
| ------- | ------- | ----------- |
| Stop recording when keyboard disappears | On | Stops these three recording modes when the keyboard disappears; other auto-stop rules still apply |
| Recording status reminder | On | Shows a short toast when recording starts or stops; error prompts are unaffected |
| Show screen animation while recording | On | Shows a volume-reactive animation at the bottom of the screen; see [Recording screen animation](#recording-screen-animation) |
| Feedback when recording starts or stops | Off | Off / Sound / Vibration / Sound + vibration |

### Floating Ball Settings

| Setting                              | Default             | Description                             |
| ------------------------------------ | ------------------- | --------------------------------------- |
| Use floating ball for voice recognition | off              | master switch; the ball is hidden when off |
| Only show floating ball when keyboard is visible | on     | hide automatically when the keyboard is hidden |
| Customize floating ball menu         | -                   | reorder, move up/down, and show or hide menu items |
| Recording gesture                    | Single tap          | Single tap / Double tap / Press and hold (single choice) |
| Menu gestures                        | Press and hold, then swipe | Swipe directly / Press and hold, then swipe / Double tap / Long press (multiple) |
| Movement gestures                    | Drag directly, Move button in the floating ball menu | Drag directly / Press and hold, then drag / Double tap to enter move mode / Move button in the floating ball menu |
| AI edit gestures                     | Press and hold      | Single tap / Double tap / Press and hold / Use menu button; defaults to Use menu button when Press and hold is used by recording or the menu's Press and hold option |
| Floating ball transparency           | `100%`              | 30%–100%; lower values reduce obstruction |
| Floating ball size                   | `44dp`              | 28–96dp                                 |

#### Gestures and menu

You can assign recording, menu, movement, and AI editing gestures independently on the settings page. Any gesture already assigned to another action is disabled automatically to prevent conflicts. Recording uses a single gesture, while the other three actions allow multiple triggers (each group keeps at least one active trigger).

In **Customize floating ball menu**, you can drag items to reorder them or turn off items you rarely use. Clipboard upload and pull are hidden by default and can be enabled once clipboard sync is turned on. If a menu entry is currently the only trigger for moving the ball or starting AI editing, it cannot be hidden.

#### Display & appearance

**Visibility condition** ("Only show floating ball when keyboard is visible"):

- On (default): show only when the keyboard panel is visible
- Off: always show; when keyboard hidden, it becomes semi-transparent and sticks to the edge

```mermaid
flowchart TD
  check[Check visibility] --> en{Floating ball enabled?}
  en -->|no| hide[Hide]
  en -->|yes| overlay{Overlay permission granted?}
  overlay -->|no| hide
  overlay -->|yes| imeOnly{Only show when keyboard is visible?}
  imeOnly -->|no| show[Show floating ball]
  imeOnly -->|yes| vis{Keyboard visible or busy recording?}
  vis -->|yes| show
  vis -->|no| hide
```

**Edge semi-hidden and anchor positioning**:

- After snapping to the left/right edge and staying idle, the floating ball can enter a semi-hidden state and show only an arrow handle; tap or drag the handle to expand quickly
- On portrait/landscape rotation, it tries to keep the original edge side and relative height to reduce unexpected jumps to center

### Volume Key Recording Mode

If you prefer physical buttons, you can use volume keys to start or stop voice recognition while the keyboard is visible.

1. Open `Settings → Input → More Input Methods → Volume Key Recording Mode`
2. Enable "Use volume keys for voice recognition"
3. Choose an action mode:
   - Volume+ starts / stops recording
   - Volume- starts / stops recording
   - Volume+ starts, Volume- stops
   - Volume- starts, Volume+ stops
4. Adjust options such as "Recording status reminder" and "Stop recording when keyboard disappears" in [Shared recording settings](#shared-recording-settings)

::: warning Permission note
Volume key recording uses the Accessibility Service to detect keyboard visibility and volume-key clicks.
:::

### Shake Recording

If you'd rather not tap the floating ball, enable Shake Recording: shake the phone to start or stop recording. Useful when the phone is on a desk or when tapping is inconvenient.

1. Open `Settings → Input → More Input Methods → Shake Recording Mode`
2. Enable "Shake to start or stop recording"
3. Adjust **Shake sensitivity**: Very sensitive / Sensitive / Default / Conservative / Very conservative. Move toward "Conservative" if it triggers too often, or toward "Sensitive" if it is hard to trigger
4. Adjust options such as "Feedback when recording starts or stops", "Recording status reminder", and "Stop recording when keyboard disappears" in [Shared recording settings](#shared-recording-settings)

Like volume key recording, enabling Shake Recording requires the Accessibility Service permission.

::: warning Note
Shake detection relies on the accelerometer. Body movement while walking or riding may be recognized as shakes; if it triggers too often, lower the sensitivity.
:::

### Advanced

Located under `Settings → Input → More Input Methods → Advanced`:

- **Compatibility write allowlist**: search by app name or package name, select multiple apps, and save. Listed apps skip streaming previews during floating-ball recording and use compatibility mode to write only the final result, reducing failed insertions, mixed-up text, or layout issues.
- **IME Hook module**: when the current third-party keyboard has a compatible LSPosed / LSPatch bridge module enabled, final floating-ball recognition text is inserted through that keyboard's own `InputConnection`, and keyboard visibility is reported by the keyboard itself. Best for apps that restrict accessibility insertion, or setups where third-party IME panel visibility should control the floating ball more accurately.

::: warning Advanced option
The IME Hook module requires an additional bridge module. It does not read existing input text. If the bridge is not ready, the floating ball continues using Accessibility insertion or clipboard fallback. See [IME Bridge Module](/en/advanced/ime-bridge) for downloads, LSPosed/LSPatch setup, scope configuration, and troubleshooting.
:::

**Record inside a bridged IME**: after enabling bridge text insertion, you can also enable "Record inside bridged IME". With an updated compatible LSPosed/LSPatch module, hold the control in the third-party keyboard to record; BiBi Keyboard then recognizes the audio using your current ASR and post-processing settings. See [IME Bridge Module](/en/advanced/ime-bridge#record-inside-a-third-party-ime) for the full procedure.

- In "IME Hook module status," confirm that the PCM recording area is shown as supported
- Focus a normal text field and keep the third-party keyboard open; sensitive fields are blocked
- If recording fails, it does not automatically switch to the floating ball or BiBi Keyboard's own microphone; trigger it again

## Floating Ball AI Editing

Trigger AI editing with your AI edit gesture (Press and hold by default, or the menu button if Press and hold is already used by another action) or by tapping **AI editing** in the floating ball menu. If text is selected, only the selection is edited; otherwise the entire input field is edited.

1. Focus a regular input field containing text (password and other sensitive fields are skipped)
2. Trigger AI editing to start recording and speak your edit instruction, such as "make it more concise" or "translate to English"
3. Trigger the gesture again or wait for auto-stop; once processing finishes, the text is replaced automatically

::: info Requirements
- Accessibility service must be enabled so BiBi Keyboard can read and replace text in the current field.
- Standard mode requires a configured LLM. If you enable [native editing by the recognition provider](./ai-postprocess.md#native-ai-editing) and use a supported provider, that provider handles editing directly.
- If replacing the text fails, the edited result is copied to your clipboard with a prompt so you can paste it manually.
:::

Normal floating-ball dictation gestures are paused while AI editing is active to prevent accidental triggers.

## How results are inserted

Accessibility does not provide a true IME-style "insert text" API, and some apps (e.g. WeChat, QQ, some games) may restrict text input. Results follow the fallback chain below: when the IME Hook module is ready, the current keyboard inserts the text; otherwise Accessibility is used. A later step runs only if the previous one fails.

```mermaid
flowchart TD
  start[Result ready to insert] --> bridge{IME Hook module ready?}
  bridge -->|yes| brOk[Insert via current IME]
  brOk -->|fail| brInsertFail[Show a toast, do not fall back to Accessibility]
  bridge -->|no| a11y{Accessibility enabled?}
  a11y -->|no| clipToast[Copy to clipboard and prompt to paste manually]
  a11y -->|yes| compat{On compatibility allowlist or no preview written?}
  compat -->|yes| ime[Try Accessibility IME commit]
  ime -->|success| doneNode[Done]
  ime -->|fail| paste[Try pasting the final result]
  compat -->|no| setText[Replace the whole field with the final result]
  setText -->|success| doneNode
  setText -->|fail| clipToast
  paste -->|success| restoreClip[Restore clipboard]
  paste -->|fail| clipToast
```

### Insertion methods & advanced options

The floating ball inserts results at the active cursor via the accessibility service. Configure under `Settings → Input → More Input Methods → Advanced`:

- **Compatibility write allowlist**: in listed apps, streaming previews are not shown and only the final result is written in compatibility mode. Useful for apps with failed insertions, mixed-up text, or layout issues. You can also quickly enable/disable compatibility writing for the current app from the floating ball menu ("Enable compatibility writing for ..." / "Disable compatibility writing for ...").
- **IME Hook module**: when enabled, the current keyboard inserts text through its own `InputConnection` first, useful when apps restrict accessibility insertion or when accurate keyboard visibility matters.

::: tip Tip
Compatibility writing helps with some apps but app restrictions can still interfere. If insertion fails, try adding the app to the compatibility write allowlist, using the IME Hook module, or using the BiBi Keyboard IME or AIDL linking.
:::

## Keep-alive

If your device aggressively kills background services and the floating ball/accessibility gets reclaimed, enable keep-alive under `Settings → System → Other Settings → Background Keep-Alive`:

- **Foreground keep-alive (recommended first)**: suitable for most users. It shows a persistent notification and improves background survival.
- **Persistent notification status**: after foreground keep-alive is enabled, the notification refreshes basic floating-service status so you can confirm it is still working.
- **Persistent notification tap**: after keep-alive is enabled, choose which settings page opens when you tap the persistent notification (Input, UI, Floating, ASR, AI, Recognition History, or Usage Stats). The default is Recognition History.
- **Enhanced keep-alive** can be enabled on its own if background features are interrupted frequently. Start and authorize Porter or Shizuku, or grant root access. BiBi Keyboard restores the accessibility service when an enabled feature needs it.

::: warning Keep-alive risk note
Enhanced keep-alive requires Porter, Shizuku, or root access. Enable it only if your device/security policy allows it. Some systems or enterprise policies may restrict this and it may increase battery usage.
:::

## Permissions

The floating ball requires the following system permissions:

### 1. Overlay permission

**Purpose**: show the floating ball over other apps.

**How to grant**:

1. When enabling the feature, the app jumps to system settings
2. Find BiBi Keyboard and allow "Display over other apps"

### 2. Accessibility permission

**Purpose**: insert recognition results into the active editor, support compatibility writing, and read/replace text for floating AI editing. Floating ball, volume-key, and shake recording also rely on this service.

**How to grant**:

1. Settings → Accessibility
2. Enable "BiBi Keyboard speech accessibility service"

::: warning Privacy
BiBi Keyboard's accessibility service only accesses necessary information for text insertion, foreground app detection, floating-ball AI editing, and input-field context when you enable it. It does not read other screen content, and password or other sensitive fields are rejected.
:::

::: info Insertion without accessibility
With the "IME Hook module" (LSPosed / LSPatch bridge module) installed and enabled, results can be inserted through the current keyboard, so no accessibility permission is needed; see [How results are inserted](#how-results-are-inserted).
:::

### 3. Microphone permission

**Purpose**: record audio.

**How to grant**:

1. On first use, Android shows a permission prompt
2. Tap "Allow"

::: info Android 14+
On newer Android versions, a microphone foreground-service notification may appear while the floating ball is recording. This is a system requirement for background microphone use and helps keep recording from being interrupted silently.
:::

## Usage

### Basic

1. **Start recording**: use the configured recording gesture; by default, tap the floating ball
2. **Stop recording**: repeat the configured recording gesture (for example, tap again by default, or release when using hold)
3. **Cancel processing**: trigger the recording gesture again while recognition is processing to cancel the session

### Advanced

- **Floating ball menu**: open with the configured menu gesture (by default, long-press and drag toward the screen center), then release on an item to trigger it. Items and order are customizable in "Customize floating ball menu".
- **Move**: drag directly by default, or pick "Move floating ball" from the menu; you can also choose press-and-hold then drag or double tap to enter move mode in movement gestures
- **AI editing**: trigger with the AI edit gesture or the "AI editing" menu item; see above
- **Reset**: tap "Reset floating ball position" in settings

### Continuous speaking with floating ball <Badge type="warning" text="Pro" />

In Pro, continuous speaking mode can also run from the floating ball. When enabled, the floating ball listens locally, starts a segment when VAD detects speech, submits the segment after silence, and then keeps waiting for the next segment.

This is useful when you want continuous dictation in the current app without switching to the BiBi Keyboard panel. It keeps the microphone listening longer than normal recording, so battery usage is higher; in noisy environments, switch back to normal recording mode. Toggle it from the floating ball menu.

### Input field context <Badge type="warning" text="Pro" />

When Pro's "Use input field context" is enabled, floating-ball recordings inserted through Accessibility or IME Bridge capture text near the cursor at recording start as reference for automatic preset selection and final AI polish; password and other sensitive fields are skipped. See [Input Field Context](/en/pro/features#input-field-context) for setup and privacy details.

## Common issues

### Floating ball not visible

Possible causes:

1. Overlay permission not granted
2. Master switch off → check `Settings → Input → More Input Methods → Floating Ball Recording Mode → Use floating ball for voice recognition`
3. "Only show when keyboard is visible" enabled (you need to show keyboard first)
4. System battery optimization/background restrictions kill the app or its accessibility service
   - You can enable "Foreground keep-alive" under `Settings → System → Other Settings → Background Keep-Alive`, and request battery whitelist

### Cannot insert text

Possible causes:

1. Accessibility permission not granted → check accessibility settings, or use the IME Hook module instead
2. The target app blocks accessibility input or produces mixed text/layout issues → add the app to the "Compatibility write allowlist", or quickly enable compatibility writing from the floating ball menu
3. If insertion still fails, the result is copied to the clipboard with a prompt to paste manually

## Related

- [Gestures](./gestures.md)
- [Voice Input Basics](./voice-input.md)
- [Recording Modes](./recording-modes.md)
- [AI Post-processing](./ai-postprocess.md)
- [Auto-stop on Silence (VAD)](./vad.md)
