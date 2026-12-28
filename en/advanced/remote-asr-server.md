---
description: "Use BiBi Keyboard as a speech recognition service channel via OpenAI-compatible HTTP and BiBi streaming WebSocket, with setup and API reference"
---

# Remote Speech Service & API

With the remote speech service enabled, BiBi Keyboard works as a speech recognition service channel: it exposes OpenAI-compatible HTTP and BiBi streaming WebSocket APIs so any tool, client, or script that supports a custom speech endpoint—including desktop dictation tools and automation scripts—can use BiBi Keyboard directly as its speech recognition backend. It can be reached on the same device, over a local network, or through a mesh network such as Tailscale, while reusing the speech recognition setup already configured on your phone. This page covers phone-side configuration and operation, as well as the HTTP / WebSocket API specification for developers.

## Overview and Positioning

BiBi Keyboard already supports voice input through the keyboard, floating ball, external IME linking, and Android system speech recognition, but those entry points only serve BiBi Keyboard itself or apps on the same phone. The remote speech service turns BiBi Keyboard into a general-purpose speech recognition service channel, so other software and devices can reuse the recognition setup you already have without configuring API keys, models, and post-processing options again in every app:

- It reuses the phone's complete recognition pipeline, including the active cloud or local ASR plugin, primary/backup engine policy, AI polish, translation, and recognition history.
- Callers cannot override the phone's provider or model configuration; some parameters accepted by the OpenAI-compatible endpoint are ignored.
- It exposes standard OpenAI-compatible HTTP and BiBi streaming WebSocket APIs, so any tool, client, or script that supports a custom speech endpoint can connect directly.
- It only accepts audio pushed by the client or uploaded as a file and **never opens the phone's microphone remotely**; recording always happens in the caller or calling script.
- It uses a **single-session mutex** model: only one remote recognition session runs at a time, and concurrent requests receive a `409` busy status.
- Remote recognitions are likewise saved to Recognition History with the source shown as **Remote call**.

```mermaid
sequenceDiagram
  participant Client as External client or tool
  participant Server as BiBi speech service
  participant Engine as Active recognition and post-processing pipeline
  Client->>Server: Send request with access token
  Server->>Engine: Use phone's active provider and session options
  Client->>Server: Upload audio file or stream PCM frames
  Engine-->>Server: Return recognition and polish result
  Server-->>Client: Return final transcript or streaming events
```

::: tip Difference from external IME linking
[External Integrations](/en/advanced/aidl-integration) covers on-device Android IME linking and system speech interfaces, calling BiBi Keyboard over AIDL, plugin protocols, or Android speech recognition APIs. The remote speech service turns BiBi Keyboard into a general HTTP / WebSocket speech recognition service channel for tools, apps, and devices to connect to.
:::

## Usage

### Start and Stop

1. Open BiBi Keyboard settings and go to `Settings → Input → Input Settings → Audio & External Link`.
2. Find and open **Remote speech service** right below the **Allow external IME linking (AIDL)** switch.
3. Turn on **Enable remote speech service**.

You can also add the **Remote speech service** Quick Settings tile to the system quick panel. Tap it to quickly start or stop the service.

### Background Keep-Alive

The remote speech service runs as a foreground service. For best reliability, we recommend also configuring the following settings:

- **Show persistent notification**: enabled by default. A foreground notification reduces the chance of the system killing the service; when disabled, the service only runs in the background and becomes less reliable.
- **Background keep-alive**: tapping it jumps directly to `Other Settings → Background Keep-Alive`, where foreground keep-alive, enhanced keep-alive, and ignoring battery optimization are configured together.
- Once enabled, the remote speech service is restored automatically if the app is restarted by the system or the device reboots.

### Addresses and Credentials

The connection info section lists the network addresses currently available on the phone. BiBi Keyboard attempts to identify and classify Tailscale, Wi-Fi, hotspot, USB, VPN, and LAN addresses. Tap **Service address** to rescan and choose the address to display and use from a bottom sheet.

| Item | Description |
| ---- | ----------- |
| OpenAI API URL | In the form `http://<host>:16482/v1`; tap to copy. Enter it as the Base URL in OpenAI-compatible voice tools |
| BiBi streaming URL | In the form `ws://<host>:16482/v1/bibi/ws`; tap to copy for clients using BiBi's streaming protocol |
| Access token | Generated automatically on first access and shown as a password field by default; tap the show/hide icon on the right side of the field to switch between plain and masked text |
| Access token actions | Below the access token are two side-by-side buttons, **Copy** and **Regenerate**: **Copy** copies the full access token in one click; **Regenerate** creates a new token and invalidates the old one immediately, so configured clients must update |

**Service parameters → Listening port** provides a numeric input field directly. The OSS default is `16482` and the Pro default is `16483`, and the valid range is `1024–65535`; entering a valid port saves it automatically, and the running service restarts automatically to apply it.

**Allow unauthenticated access** is off by default. When enabled, any device on the same network can call the service without a token. Only use it temporarily for debugging on a trusted LAN.

### Connecting Third-Party Voice Tools

If a third-party voice tool or client supports an OpenAI-compatible transcription endpoint, you can fill in BiBi Keyboard directly as its speech recognition channel. For example, with a desktop dictation tool:

1. Choose an OpenAI-compatible speech or custom transcription endpoint in the desktop tool.
2. Set the Base URL to the **OpenAI API URL** copied from the settings page, for example `http://192.168.1.10:16482/v1`.
3. Set the API key / access token to the token copied with the **Copy** button below the access token.
4. You can use any model ID such as `bibi-default` or `whisper-1`; the actual recognition engine still follows the phone's current configuration.

For access from other devices or over the public internet, we recommend a networking solution such as Tailscale between the phone and the caller, and selecting the Tailscale address. Avoid exposing the plain HTTP service directly to the public internet.

### Clients Supporting the BiBi WS Protocol

For full capabilities such as streaming previews, cursor context, App-Specific Prompts, and edit feedback, use a client that supports BiBi's native WebSocket protocol:

| Platform | Client | Notes |
| -------- | ------ | ----- |
| macOS | [type4me-bibi](https://github.com/BryceWG/type4me-bibi) | Modified macOS desktop client adapted for BiBi Keyboard with native BiBi streaming WebSocket support and full capabilities |
| Windows | Not available yet | Use any tool supporting OpenAI-compatible transcription endpoints for now; a compatible client will be listed once available |

### Settings Reference

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| Enable remote speech service | Boolean | `false` | Starts the local HTTP / WebSocket server |
| Show persistent notification | Boolean | `true` | Keeps the foreground service alive; when off, runs only in the background |
| Listening port | Integer | OSS `16482` / Pro `16483` | Numeric input field with valid range `1024–65535`; saves automatically after a valid port is entered, and the running service restarts to apply it; the different defaults let both editions coexist on the same device without conflicts |
| Allow unauthenticated access | Boolean | `false` | Skips token verification; only for trusted LAN debugging |
| Access token | String | Auto-generated | 32-character random hex string; can be regenerated |

## API Design and Usage

### General Conventions

The service binds to `0.0.0.0` by default, and all endpoints are accessed through the phone's `<host>:<port>`. Every endpoint requires authentication except the health check; when **Allow unauthenticated access** is enabled on the phone, all endpoints skip token verification.

| Method and Path | Auth | Purpose |
| --------------- | ---- | ------- |
| `GET /health` | No | Health check, protocol version, and capability negotiation |
| `GET /v1/models` | Yes | OpenAI-compatible model list |
| `POST /v1/audio/transcriptions` | Yes | OpenAI-compatible non-streaming transcription |
| `WS /v1/bibi/ws` | Yes | BiBi native streaming WebSocket session |
| `POST /v1/bibi/feedback` | Yes | Asynchronous edit feedback |

- **Authentication**: HTTP endpoints use the `Authorization: Bearer <token>` header. WebSocket also accepts the same access token through the `?token=<token>` query parameter.
- **Single-session mutex**: Only one active recognition session is allowed at a time. While busy, new OpenAI transcription requests receive `409 session_busy`, and new WebSocket sessions receive a `409` error event.
- **Error format**: HTTP errors use OpenAI-style JSON: `{"error":{"message":"...","type":"...","code":"..."}}`. WebSocket returns `{"type":"error","code":<HTTP-style status>,"message":"..."}` inside the connection.
- **Lenient parsing**: Unknown request fields are ignored, and clients should ignore unknown fields and event types in responses so future protocol extensions remain compatible.
- **Plain transport**: The service uses unencrypted `http://` and `ws://`. Use it only on the same device, on a trusted LAN, or inside a secure tunnel such as Tailscale.

### Health Check and Capability Negotiation

#### `GET /health`

The health check requires no access token and returns the service version, busy state, and protocol capabilities:

```json
{
  "status": "ok",
  "busy": false,
  "version": "4.4.5",
  "protocolVersion": 1,
  "capabilities": ["post_process_control", "context_text"]
}
```

| Field | Description |
| ----- | ----------- |
| `status` | Fixed to `ok` when the service is healthy |
| `busy` | Whether a remote recognition session is currently running |
| `version` | BiBi Keyboard version name on the phone |
| `protocolVersion` | Current protocol version, currently `1` |
| `capabilities` | Optional capabilities advertised by the running service |

Clients should read `capabilities` to decide whether to use optional extensions:

| Capability | Meaning |
| ---------- | ------- |
| `post_process_control` | The streaming session supports controlling phone-side AI polish through `options.postProcess` |
| `context_text` | Supports `context.text` and `context.app` in `start`; wired directly into phone-side input field context and App-Specific Prompt matching |
| `edit_feedback` | The server has a feedback handler registered and accepts `POST /v1/bibi/feedback` |

Both OSS and Pro builds advertise `post_process_control` and `context_text` by default; `edit_feedback` is advertised only when a feedback handler is registered by the runtime environment or a Pro extension.

#### `GET /v1/models`

Requires authentication. It returns two OpenAI-compatible model IDs; clients may pick either one, and the model choice does not change the recognition engine actually used on the phone:

```json
{
  "object": "list",
  "data": [
    { "id": "bibi-default", "object": "model", "created": 0, "owned_by": "bibi" },
    { "id": "whisper-1", "object": "model", "created": 0, "owned_by": "openai" }
  ]
}
```

### OpenAI-Compatible Non-Streaming Transcription Protocol

`POST /v1/audio/transcriptions` uploads an audio file as `multipart/form-data` and returns the result once the phone finishes recognition.

#### Request Fields

| Field | Required | Default | Description |
| ----- | -------- | ------- | ----------- |
| `file` | Yes | — | Audio file up to **25 MB**; supports `wav`, `m4a`, `mp3`, `ogg`, `webm`, `flac` |
| `response_format` | No | `json` | Supports `json`, `text`, `verbose_json`; any other value falls back to `json` |
| `model` | No | — | Accepts values such as `bibi-default` or `whisper-1`, but does not change the phone's actual engine |
| `language` | No | — | Accepted and ignored; language follows the phone's current provider configuration |
| `prompt` | No | — | Accepted and ignored; enable AI polish in the phone's post-processing settings instead |

Uploaded audio is decoded on the phone into 16 kHz mono PCM. WAV supports 16-bit integer PCM and 32-bit float PCM; other formats are decoded by the system decoder.

#### Success Responses

| `response_format` | Content-Type | Body |
| ----------------- | ------------ | ---- |
| `json` | `application/json` | `{"text":"transcript"}` |
| `text` | `text/plain; charset=utf-8` | Plain-text transcript |
| `verbose_json` | `application/json` | `{"task":"transcribe","text":"transcript","duration":12.34}`, where `duration` is audio duration in seconds |

#### Error Responses

All errors use the OpenAI-style error body, for example:

```json
{
  "error": {
    "message": "File exceeds maximum allowed size of 25 MB",
    "type": "invalid_request_error",
    "code": "file_too_large"
  }
}
```

| HTTP Status | Common `code` | When It Happens |
| ----------- | ------------- | --------------- |
| `400` | `invalid_request`, `missing_file`, `invalid_audio` | Multipart parsing failed, `file` is missing, or audio cannot be decoded / has no valid samples |
| `401` | `invalid_api_key` | Access token is missing or incorrect |
| `409` | `session_busy` | Another remote recognition session is already running |
| `413` | `file_too_large` | Uploaded file exceeds 25 MB |
| `500` | `internal_error`, `engine_not_ready`, `session_error` | Internal error, recognition engine not ready within 30 seconds, or session failure |
| `503` | `503` | Current recognition engine is unavailable or the session failed to start |
| `504` | `upstream_timeout` | Recognition did not produce a final result within the limit (about 120 seconds) |

#### `curl` Example

```bash
curl -X POST "http://192.168.1.10:16482/v1/audio/transcriptions" \
  -H "Authorization: Bearer <token>" \
  -F "file=@sample.wav" \
  -F "response_format=json" \
  -F "model=whisper-1"
```

### BiBi Native Streaming WebSocket Protocol

`WS /v1/bibi/ws` provides BiBi's own protocol for real-time voice input: the client pushes PCM frames while the server sends state, amplitude, streaming previews, and the final result.

#### Connection and Lifecycle

1. Connect to `/v1/bibi/ws` and authenticate with the `Authorization` header or the `?token=` query parameter.
2. One WebSocket connection corresponds to one recognition session. After connecting, the client must send the first `start` text message within **10 seconds**.
3. The server validates the parameters, starts the phone-side recognition pipeline, and returns a `ready` message with the session ID, active provider identifier, and effective options.
4. The client sends binary `PCM16LE` audio frames. After the audio ends, send `stop` and wait for `final`, or send `cancel` to abort the session.
5. After `final` or `error`, the server closes the connection and releases the session. An unexpected disconnect also cancels and releases the active session.

If no audio frame arrives for **30 seconds**, the server returns a `408` error and closes the connection.

#### Upstream Messages

The first message must be a `start` JSON text frame:

```json
{
  "type": "start",
  "version": 1,
  "sampleRate": 16000,
  "channels": 1,
  "format": "pcm_s16le",
  "client": {
    "name": "my-desktop-client",
    "version": "1.0",
    "platform": "windows"
  },
  "options": {
    "postProcess": "server_default"
  },
  "context": {
    "app": { "id": "com.example.notes", "name": "Notes" },
    "text": {
      "before": "Text before cursor",
      "after": "Text after cursor",
      "selected": "Selected text"
    }
  }
}
```

| Field | Required | Default | Description |
| ----- | -------- | ------- | ----------- |
| `type` | Yes | — | Must be `start` |
| `version` | No | `1` | Protocol version; only `1` is supported |
| `sampleRate` | No | `16000` | Input sample rate, range `8000–192000` |
| `channels` | No | `1` | Channel count, range `1–2` |
| `format` | No | `pcm_s16le` | Audio format; only `pcm_s16le` is supported |
| `client` | No | — | Client info with optional `name`, `version`, `platform` |
| `options.postProcess` | No | `server_default` | `server_default` follows the phone's AI polish setting; `none` skips AI polish for this session |
| `context.app` | No | — | Current app info with optional `id` and `name`; used for App-Specific Prompt matching |
| `context.text` | No | — | Cursor context with optional `before` (up to 500 chars), `after` (up to 200 chars), and `selected` (up to 500 chars); used for input field context |

`context.text` (`before` / `after` / `selected`) is wired directly into the phone-side "Use input field context" pipeline and is used as reference for automatic preset selection and final AI polish; enable AI polish and "Use input field context" on the phone with a working LLM configuration.

`context.app` (`id` / `name`) is wired directly into phone-side "App-Specific Prompt" matching: `id` is matched case-insensitively against configured app IDs or package names first, and if nothing matches, `name` is matched against configured display names or package names. Open the **App-Specific Prompt** page on the phone and tap **Add desktop app ID** to bind desktop apps that use BiBi Keyboard through the remote speech service—such as `com.apple.Notes` or `com.microsoft.VSCode`—to a prompt preset; you can pick the corresponding polish prompt directly in the dialog. Enable **App-Specific Prompt** on the phone first. Remote matching does not require the Android accessibility service.

Unknown fields are ignored, so clients can carry extra extension fields.

Audio is sent in binary frames containing little-endian signed 16-bit PCM (`PCM16LE`). The server automatically mixes stereo to mono and resamples non-16 kHz input to 16 kHz. Sending steady ~100 ms chunks is recommended; avoid bursting an entire recording at once.

After sending the audio, send a text control message:

```json
{ "type": "stop" }
```

Or cancel the session directly:

```json
{ "type": "cancel" }
```

- `stop`: ends audio input and starts final processing; keep waiting for `final` or `error`.
- `cancel`: cancels the session and releases resources immediately; a final transcript is not guaranteed.

#### Downstream Messages

All server messages are JSON text frames distinguished by `type`:

| `type` | Fields | Description |
| ------ | ------ | ----------- |
| `ready` | `sessionId`, `vendor`, `capabilities`, `effectiveOptions.postProcess` | Session ready; `sessionId` is an opaque string (like `sess_...`), `vendor` is the phone's active provider ID, and `effectiveOptions.postProcess` is actually `full` or `none` |
| `state` | `state`, `message` | State change; `state` is `recording`, `processing`, `idle`, or `error` |
| `amplitude` | `value` | Recording amplitude float, throttled by the server to roughly every 60 ms |
| `partial` | `text`, `stage` | Streaming preview text; `text` is the full accumulated transcript rather than a delta, and `stage` is `asr` or `post_process` |
| `final` | `sessionId`, `text`, `rawText`, `polished`, `durationMs` | Final result; `text` is the final transcript, `rawText` is the text before polish, `polished` indicates whether AI polish was applied, and `durationMs` is the session audio duration in milliseconds |
| `error` | `code`, `message` | Session error; the server then closes the connection |

Typical message examples:

```json
{
  "type": "ready",
  "sessionId": "sess_1700000000_1",
  "vendor": "openai",
  "capabilities": ["post_process_control", "context_text"],
  "effectiveOptions": { "postProcess": "full" }
}
```

```json
{
  "type": "final",
  "sessionId": "sess_1700000000_1",
  "text": "The final polished transcript",
  "rawText": "The final polished transcript",
  "polished": true,
  "durationMs": 3240
}
```

#### WebSocket Error Codes and Release

Before closing the connection, WebSocket sends an `error` event whose `code` uses HTTP-style status codes:

| `code` | When It Happens |
| ------ | --------------- |
| `400` | First message is not `start`, invalid JSON, unsupported `version`, or invalid sample rate / channels / format |
| `401` | Authentication failed (sent immediately after the WebSocket handshake, then closed) |
| `408` | `start` not received within 10 seconds, or no audio for over 30 seconds |
| `409` | Another remote recognition session is already running |
| `500` | Internal server error |
| `503` | Current recognition engine is unavailable or the session failed to start |

After `final`, `error`, `cancel`, timeout, or disconnect, the server releases its single-session lock. Clients should not reuse the same connection for a second recognition.

### Asynchronous Feedback Endpoint

`POST /v1/bibi/feedback` lets clients asynchronously report user behavior after presenting a result so the phone can learn corrections or adjust future post-processing. The request body is JSON, up to 64 KB, and requires the access token.

| Field | Required | Description |
| ----- | -------- | ----------- |
| `event` | Yes | Feedback type; only `user_edit`, `accepted`, and `reverted` are accepted |
| `originalText` | Yes | Original transcript returned by the service; must not be blank |
| `editedText` | Conditional | Required when `event` is `user_edit` and must not be blank; the user's edited text |
| `version` | No | Feedback protocol version, default `1` |
| `sessionId` | No | Matching streaming session ID for correlation |
| `app` | No | Current app info with optional `id` and `name` |
| `timestampMs` | No | Client timestamp in milliseconds |

Unknown fields are ignored. Invalid event types, missing `originalText`, missing `editedText` for `user_edit`, or invalid JSON return `400`.

On success the server returns `202 Accepted`:

```json
{ "accepted": true }
```

| HTTP Status | Common `code` | When It Happens |
| ----------- | ------------- | --------------- |
| `202` | — | Feedback received |
| `400` | `invalid_feedback`, `invalid_request` | Invalid feedback payload or JSON parsing failed |
| `401` | `invalid_api_key` | Access token is missing or incorrect |
| `413` | `payload_too_large` | Request body exceeds 64 KB |

Client negotiation strategy: call `/health` first and send feedback only when `capabilities` includes `edit_feedback`; similarly, include `context` in `start` only when `context_text` is advertised. The endpoint still returns `202` even when no handler is currently registered, so do not treat `202` as proof that the feedback was consumed by business logic.

```bash
curl -X POST "http://192.168.1.10:16482/v1/bibi/feedback" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{
    "version": 1,
    "sessionId": "sess_1700000000_1",
    "event": "user_edit",
    "originalText": "Original transcript",
    "editedText": "User edited text",
    "app": { "id": "com.example.notes", "name": "Notes" },
    "timestampMs": 1700000000000
  }'
```

::: warning Privacy
`context` and feedback may contain user text, and clients send them only to the remote speech service on your own phone; when AI polish and "Use input field context" are enabled on the phone, `context.text` is sent to the active LLM provider as reference along with the transcript. Only enable unauthenticated mode on trusted networks, and avoid sending sensitive content over public networks.
:::

### Testing and Troubleshooting

The source repository includes `scripts/test_remote_asr.py`, a small end-to-end script that uses only the Python 3 standard library to verify authentication, the OpenAI-compatible endpoint, the WebSocket streaming protocol, and the feedback endpoint on your local device or LAN.

The `health` mode checks `/health`, `/v1/models`, invalid-token `401` responses, and feedback success and validation errors:

```bash
python3 scripts/test_remote_asr.py \
  --base-url http://192.168.1.10:16482 \
  --token <token> \
  --mode health
```

The `openai` mode uploads an audio file and verifies both the `json` and `text` response formats:

```bash
python3 scripts/test_remote_asr.py \
  --base-url http://192.168.1.10:16482 \
  --token <token> \
  --mode openai \
  --file sample.wav
```

The `ws` mode pushes PCM frames at real-time pace and waits for `final`; it requires an uncompressed PCM WAV file:

```bash
python3 scripts/test_remote_asr.py \
  --base-url http://192.168.1.10:16482 \
  --token <token> \
  --mode ws \
  --file sample.wav
```

If **Allow unauthenticated access** is enabled on the phone, omit `--token`. The script also supports `--timeout` to adjust network and wait timeouts.

## Security and Usage Tips

- The access token is automatically generated as a 32-character random hex string on first access. Do not leak it to untrusted devices; click **Regenerate** immediately if you suspect it was exposed.
- The service defaults to unencrypted HTTP and WebSocket, so it is only suitable on the same device, a trusted LAN, or a private network such as Tailscale. Avoid exposing it directly to the public internet via port forwarding.
- Unauthenticated mode is for temporary debugging only. Keep it off on public Wi-Fi or untrusted networks.
- Because of the single-session model, one phone can serve only one recognition request at a time. Multi-client callers should queue requests and retry later after receiving `409`.
- Keep **Show persistent notification** enabled and configure foreground keep-alive and battery optimization under **Other Settings → Background Keep-Alive** to reduce the chance of the system stopping the service in the background. If the service stops unexpectedly, check the notification bar status or turn the switch back on.
- Remote recognitions are saved to Recognition History like regular input. In [History & Diagnostics](/en/advanced/diagnostics), inspect the source **Remote call**, provider, and timing details.

## Related

- [External Integrations](/en/advanced/aidl-integration) - On-device AIDL linking and Android system speech recognition
- [History & Diagnostics](/en/advanced/diagnostics) - Inspect remote call records and troubleshoot
- [Voice Input Basics](/en/features/voice-input) - ASR providers and recognition flow
