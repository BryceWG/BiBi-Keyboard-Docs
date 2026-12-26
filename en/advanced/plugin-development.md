---
description: "Developer guide for BiBi Keyboard ASR plugins: QuickJS online and declarative local_sherpa architecture, manifest schema, HostBridge API, debugging, and custom markets"
---

# Plugin Development Guide

This page is for plugin authors and community developers building, debugging, and publishing custom ASR plugins for BiBi Keyboard. If you are looking to install and use plugins inside the app, see the user-facing [Plugins & Plugin Market](/en/features/plugins) guide.

Official plugin sources, TypeScript SDK definitions, and build scripts live in [BiBi-Keyboard-Plugins](https://github.com/BryceWG/BiBi-Keyboard-Plugins).

::: tip AI-assisted authoring
The plugin repository ships a `skills/bibi-asr-plugin-dev/SKILL.md` agent skill. Load it into Claude Code, OpenCode, Codex, or Antigravity to scaffold, validate, and bundle v1-compliant plugins faster.
:::

## Runtime Modes

Every plugin compiles to a single self-contained ES2020 module (`.bibi-asr.js`, UTF-8, max 2 MiB) exporting `export default plugin`, with no external imports or chunks.

| Runtime | `manifest.runtime` | Best for | Where audio & inference run |
| ------- | ------------------ | -------- | --------------------------- |
| **Online JS plugin** | `"js"` (default) | Cloud HTTP batch, WebSocket streaming, or dual-mode APIs | Protocol logic runs in an embedded QuickJS sandbox; networking, codecs, and audio handles are hosted in Kotlin |
| **Local offline plugin** | `"local_sherpa"` | On-device models supported by the bundled sherpa-onnx runtime | Inference and PCM hot paths stay in Kotlin/JNI; the plugin declaratively describes variants, file checksums, and field bindings |

```mermaid
flowchart LR
  script[.bibi-asr.js plugin] --> reader[Manifest validation & permission check]
  reader -->|runtime = js| qjs[QuickJS sandbox + HostBridge]
  qjs --> net[Domain whitelist / log redaction / zero-copy audio]
  reader -->|runtime = local_sherpa| sherpa[Declarative bindings → Local runtime]
```

## Quick Start Templates

### 1. Online Non-streaming Plugin (`runtime: "js"`)

In [BiBi-Keyboard-Plugins](https://github.com/BryceWG/BiBi-Keyboard-Plugins), copy `templates/batch-plugin/index.ts` to `standalone/<id>/index.ts` (for an extension plugin) or `plugins/<id>/index.ts` (for a built-in baseline):

```ts
import type {
  AsrPlugin,
  AsrSessionContext,
  AudioHandle,
  BatchRecognizeResult,
} from "../../sdk/plugin";

const plugin: AsrPlugin = {
  manifest: {
    id: "my_asr",
    name: { default: "My ASR", "zh-CN": "我的语音识别" },
    description: {
      default: "Non-streaming speech transcription via My ASR.",
      "zh-CN": "通过 My ASR 进行文件语音转写。",
    },
    author: "YourName",
    version: "1.0.0",
    minApiVersion: 1,
    tags: ["online", "non_streaming"],
    capabilities: ["batch", "backup_candidate"],
    allowedDomains: ["api.example.com"],
    batchAudioFormat: "wav_16k_mono",
    logRedaction: {
      sensitiveHeaders: ["authorization"],
      redactErrorBody: true,
    },
    configSchema: [
      {
        key: "apiKey",
        type: "secret",
        role: "credential",
        required: true,
        label: { default: "API Key", "zh-CN": "API 密钥" },
      },
    ],
  },

  async recognize(audio: AudioHandle, ctx: AsrSessionContext): Promise<BatchRecognizeResult> {
    const apiKey = String(ctx.config.apiKey ?? "").trim();
    if (!apiKey) {
      return { error: { code: "MISSING_API_KEY", message: "Configure your API key first.", retryable: false } };
    }

    const res = await host.http.request({
      url: "https://api.example.com/v1/audio/transcriptions",
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      multipart: [
        { name: "model", value: "asr-v1" },
        { name: "file", audioHandle: audio, fileName: "audio.wav", contentType: "audio/wav" },
      ],
      logModel: "asr-v1",
      logRequestStructure: "multipart fields=model, file",
    });

    if (!res.ok) {
      return {
        error: {
          code: res.status,
          message: `HTTP ${res.status}`,
          retryable: res.status === 429 || res.status >= 500,
        },
      };
    }

    const data = res.json<{ text?: string }>();
    if (typeof data?.text !== "string") {
      host.http.markBusinessError(res.requestId, "INVALID_RESPONSE", "Missing text field");
      return { error: { code: "INVALID_RESPONSE", message: "Unexpected response format." } };
    }
    return { text: data.text.trim() };
  },
};

export default plugin;
```

### 2. Declarative On-device Plugin (`runtime: "local_sherpa"`)

When a model belongs to a family compiled into the app’s `sherpa-onnx` runtime, you write zero inference code—just declare variants, file verification rules, and Sherpa config bindings (see `standalone/cohere_nano/index.ts` for a complete real-world example):

```ts
import type { LocalSherpaPlugin } from "../../sdk/plugin";

const plugin: LocalSherpaPlugin = {
  manifest: {
    id: "my_local_model",
    runtime: "local_sherpa",
    name: "My Local ASR",
    description: { default: "Offline ASR model.", "zh-CN": "离线语音识别模型。" },
    version: "1.0.0",
    minApiVersion: 1,
    tags: ["local"],
    capabilities: ["batch", "local", "backup_candidate"],
    allowedDomains: [],
    localSherpa: {
      family: "offline_transducer",
      familyConfigClass: "com.k2fsa.sherpa.onnx.OfflineTransducerModelConfig",
      modelConfigProperty: ["transducer"],
      storageRoot: "my_local_model",
      bindings: [
        { target: "family", fields: ["encoder"], source: { kind: "file", slot: "encoder" } },
        { target: "family", fields: ["decoder"], source: { kind: "file", slot: "decoder" } },
        { target: "family", fields: ["joiner"], source: { kind: "file", slot: "joiner" } },
        { target: "model", fields: ["tokens"], source: { kind: "file", slot: "tokens" } },
        { target: "model", fields: ["numThreads", "num_threads"], source: { kind: "config", key: "numThreads" }, cast: "int" },
        { target: "model", fields: ["provider"], source: { kind: "const", value: "cpu" } },
      ],
      variants: [
        {
          id: "default-int8",
          label: "INT8 (~180 MB)",
          subDir: "default-int8",
          downloadUrl: "https://example.com/models/my-local-model-int8.zip",
          estimatedSizeMb: 180,
          files: [
            { slot: "tokens", fileName: "tokens.txt", minBytes: 1024 },
            { slot: "encoder", fileName: "encoder.int8.onnx", minBytes: 1000000 },
            { slot: "decoder", fileName: "decoder.int8.onnx", minBytes: 100000 },
            { slot: "joiner", fileName: "joiner.int8.onnx", minBytes: 100000 },
          ],
        },
      ],
    },
    configSchema: [
      {
        key: "numThreads",
        type: "slider",
        role: "runtime_option",
        defaultValue: 2,
        min: 1,
        max: 8,
        step: 1,
        label: { default: "Threads", "zh-CN": "线程数" },
      },
    ],
  },
};

export default plugin;
```

::: warning Local plugin constraints
`runtime: "local_sherpa"` plugins must not export online hooks (`recognize`, `createStreamSession`, `prepare`, or `syncHotwords`). Only optional `buildSherpaConfig` (invoked once at model load) and `postProcessText` (invoked once on final text) are supported.
:::

## Manifest Contract Reference

The authoritative TypeScript contract lives in `sdk/plugin.d.ts` and is strictly validated at build time and when loaded by the host app.

### Core Metadata Fields

| Field | Required | Rules & notes |
| ----- | -------- | ------------- |
| `id` | Yes | Unique ID matching `^[a-z0-9][a-z0-9._-]{1,63}$`; cannot collide with reserved native IDs (e.g. `siliconflow_free`) |
| `runtime` | No | `"js"` (default) or `"local_sherpa"` |
| `name` | Yes | `LocalizedText` (string or `{ default, "zh-CN", "zh-TW", ja, ar }`) |
| `description` | No | `LocalizedText` shown in the market and details dialog |
| `releaseNotes` | No | `LocalizedText` (≤ 1000 chars per locale) summarizing what changed in the current version; shown in the market, details, and update confirmation dialogs |
| `author` / `homepage` | No | Author name and project URL |
| `version` | Yes | Strict SemVer, e.g. `"1.0.0"` |
| `minApiVersion` | Yes | Must currently be `1` |
| `icon` | No | Single HTTPS URL or `{ light, dark? }`; no credentials or `#fragment`, max 2048 chars, PNG/WebP (host limit 256 KiB) |
| `updateUrl` | No | Stable HTTPS `.bibi-asr.js` URL for single-plugin update checks (requires same ID and strictly newer SemVer) |
| `tags` | No | Display tags: `online`, `local`, `recommended`, `streaming`, `non_streaming`, `pseudo_streaming`, `custom`, `chinese_dialect`, `russian`, `accurate` |
| `capabilities` | Yes | Declared capabilities (see below) |
| `allowedDomains` | Yes | Domain whitelist (supports wildcards such as `*.aliyuncs.com`); use `[]` for local plugins |
| `allowUserConfiguredEndpointHost` | No | When `true`, allows requests to a host entered by the user in a `role: "endpoint"` field |
| `batchAudioFormat` | No | Default `"wav_16k_mono"`; also supports `pcm_16k_mono`, `pcm_24k_mono`, `ogg_opus_16k`, `mp3_16k`, `aac_adts_16k`, `m4a_aac_16k` |
| `streamSampleRate` / `streamFrameMs` | No | Streaming sample rate (`16000` or `24000`) and preferred frame size (`40..500` ms, default `200`) |
| `logRedaction` | No | `{ redactPath?, redactErrorBody?, sensitiveHeaders? }` — redact auth headers and error bodies that may echo secrets |
| `configSchema` | Yes | Declarative settings form schema |

### Capabilities

| Capability | Behavior & host integration |
| ---------- | --------------------------- |
| `batch` | Non-streaming file recognition; `js` plugins must export `recognize` |
| `streaming` | Real-time streaming; `js` plugins must export `createStreamSession` |
| `pseudo_streaming` | Segmented pseudo-streaming preview for local models (`localSherpa.supportsPseudoStreaming: true`) |
| `local` | Marks the provider as an offline on-device engine |
| `backup_candidate` | Eligible to serve as a backup ASR provider |
| `hotwords` | Consumes `ctx.hotwords` during recognition |
| `precompiled_hotwords` | Consumes host-synced `ctx.precompiledHotwordId`; pair with `hotwordSync` and export `syncHotwords` |
| `context_prompt` | Consumes `ctx.contextPrompt` |
| `language_hint` | Supports language hints |
| `voice_edit_native` | Supports native multimodal voice editing (pair with `nativeVoiceEdit`) |
| `multi_profile` | Supports multiple configuration profiles |

### Config Schema (`configSchema`)

Supported field types: `text`, `secret`, `secret_list`, `select`, `multi_select`, `switch`, `int`, `slider`, and `action_link`.

- **Secrets**: Always declare API keys and tokens as `type: "secret"` or `type: "secret_list"` (with `role: "credential"`). The host stores them securely, redacts logs, and strips them during Trial runs if a draft expands permissions.
- **Custom endpoints**: Mark user-editable base URL fields with `role: "endpoint"` and set `allowUserConfiguredEndpointHost: true` on the manifest.
- **Conditional visibility**: Use `visibleWhen` (single condition or AND array supporting `equals`, `notEquals`, `in`, `custom`); every referenced `field` must exist in `configSchema`.
- **Key rotation**: Pair `type: "secret_list"` with `host.secrets.nextKey(fieldKey)` and `host.secrets.reportKeyFailed(fieldKey, key, cooldownSec)`.

## Advanced Declarative Capabilities

### Native Voice Editing (`nativeVoiceEdit`)

For multimodal models that accept existing text plus spoken edit instructions directly:

```ts
capabilities: ["batch", "streaming", "voice_edit_native"],
nativeVoiceEdit: {
  when: { field: "asrMode", equals: "transcribe" },
  maxSourceBytes: 65536,
},
```

When active, `ctx.voiceEditSourceText` provides the text to edit.

### Recorded Audio Replay (`recordedAudioReplay`)

Controls how the host re-recognizes saved audio from Recognition History:

```ts
recordedAudioReplay: {
  rules: [
    {
      when: { field: "model", equals: "my-realtime-model" },
      mode: "mapped_fallback",
      fallbackModel: "my-batch-model",
      fallbackModelLabel: { default: "My Batch Model", "zh-CN": "非流式模型" },
      notice: { default: "Re-recognized with batch model.", "zh-CN": "已自动改用非流式模型重识别。" },
    },
    { when: { field: "streaming", equals: true }, mode: "replay_stream" },
  ],
  defaultMode: "direct_file",
},
```

Modes: `direct_file`, `replay_stream`, `mapped_fallback`, and `unsupported` (with optional localized `notice` / `defaultNotice`).

### Background Hotword Sync (`hotwordSync`)

For services that require precompiling a remote vocabulary and passing only a vocabulary ID during recognition:

1. Declare `capabilities: [..., "precompiled_hotwords"]` and `hotwordSync: { scopeConfigKeys: ["apiKey", "region", "model"], maxWords: 2000 }`
2. Export `async syncHotwords(ctx, host)` using `host.http` only (no WebSocket) to create, update, reuse, or delete the remote list and return `{ status: "synced" | "deleted" | "not_applicable", vocabId }`
3. Inside `recognize` / `createStreamSession`, **read only `ctx.precompiledHotwordId`**—never trigger remote sync or mix raw `ctx.hotwords` into recognition requests

## Runtime API & Streaming

### Session Lifecycle (`AsrPlugin`)

- `resolveMode?(ctx)`: Dual-mode plugins return `"batch"` or `"streaming"` dynamically from active config.
- `resolveAudioSpec?(ctx)`: Dynamically override `batchFormat` / `compressedBatchFormat` or `streamSampleRate`.
- `prepare?(ctx)`: Optional warm-up hook.
- `recognize?(audio, ctx)`: Non-streaming recognition. Pass `audio` (`AudioHandle`) directly to `host.http.request` (`multipart` / `rawAudioHandle`) or `host.crypto.base64Encode(audio)` to avoid copying large buffers into the JS heap.
- `createStreamSession?(ctx, emitter)`: Returns `{ start, onAudioFrame?, finish, cancel }` and emits results via `emitter.emitPartial`, `emitter.emitFinal`, and `emitter.emitError`.

### Streaming Audio Passthrough (`audioTransport`)

Prefer host passthrough modes in `host.ws.connect(options)` to keep PCM frames off the JS heap:

| `audioTransport.type` | Behavior |
| --------------------- | -------- |
| `"raw_binary"` | Host sends raw PCM binary frames directly |
| `"json_base64"` | Host fills `{{base64}}` (and optional `{{eventId}}`) in `templateJson` and sends text frames |
| `"binary_gzip_frame"` | Host writes 4-byte header + 4-byte big-endian length + `gzip(PCM)` |
| `"custom"` | Calls `onAudioFrame(audio, seq, isLast)`; use `ws.sendBinaryParts` for zero-copy framing |

If the server requires a handshake message before receiving audio, set `deferAudioUntilReady: true` and call `ws.setAudioReady(true)` once the handshake completes.

::: warning Handling abnormal WebSocket closes
Never turn an unexpected `onClose` without a final transcript into an empty success. Emit `emitter.emitError` on abnormal close and guard terminal callbacks so a session emits at most one final or error event.
:::

### Global `host` Bridge

The QuickJS sandbox has **no** Node.js globals (`Buffer`, `fs`, `process`) and **no** browser globals (`fetch`, `WebSocket`, `setTimeout`). Use `host` instead:

- `host.http.request(options)` / `host.http.markBusinessError(requestId, code, summary)` (redirects disabled, domain whitelist enforced)
- `host.ws.connect(options)` (domain whitelist and bounded event queues enforced)
- `host.crypto`: `hmacSha1`, `hmacSha256`, `sha256`, `md5`, `base64Encode`, `base64Decode`, `hexEncode`, `uuid`
- `host.codec`: `gzipCompress`, `gzipDecompress`, `utf8Encode`, `utf8Decode`
- `host.cache`: `get`, `set(key, value, ttlSeconds?)`, `remove`
- `host.secrets`: `nextKey`, `reportKeyFailed`
- `host.sleep(ms)` and `host.log.{debug, info, warn, error}` (never log transcripts, API keys, or raw sensitive responses)

## Building, Debugging & Publishing

### Local Build & Validation

From the root of [BiBi-Keyboard-Plugins](https://github.com/BryceWG/BiBi-Keyboard-Plugins):

```bash
npm install
npm run typecheck                 # TypeScript checks
npm run build:standalone          # Build standalone/<id>/index.ts -> dist-standalone/
npm run build:market              # Build dist-market/ (market-index.json + scripts + icons)
npm run check                     # Full check: typecheck + build + build:standalone + build:market
```

### On-device Testing

1. Transfer `dist-standalone/plugins/<id>-<version>.bibi-asr.js` to your phone or host it over HTTPS
2. Open `Settings → Intelligence → ASR Settings → Providers → Add → Import plugin`
3. Use the editor’s **Trial** runner with the bundled sample audio or live microphone input
4. Verify real dictation in `Settings → Intelligence → ASR Settings`, then check Recognition History and API Log to confirm clean error reporting and zero leaked credentials

### Hosting a Custom Plugin Market (`market-index.json` v1)

Any static HTTPS host (GitHub Pages, Cloudflare Pages, etc.) can serve a custom market source:

```text
market-root/
  market-index.json
  plugins/<id>.bibi-asr.js
  icons/<file>.webp        # optional
```

Top-level `market-index.json` format:

```json
{
  "schemaVersion": 1,
  "market": {
    "id": "my-community-market",
    "name": { "default": "My ASR Market", "zh-CN": "我的插件市场" },
    "description": { "default": "Community ASR plugins.", "zh-CN": "社区语音识别插件。" },
    "homepage": "https://example.com/plugins"
  },
  "updatedAt": "2026-12-23T00:00:00Z",
  "plugins": [
    {
      "id": "my_asr",
      "version": "1.0.0",
      "runtime": "js",
      "name": { "default": "My ASR", "zh-CN": "我的语音识别" },
      "description": { "default": "Non-streaming transcription.", "zh-CN": "非流式语音转写。" },
      "author": "YourName",
      "tags": ["online", "non_streaming"],
      "capabilities": ["batch", "backup_candidate"],
      "icon": "icons/my_asr.webp",
      "scriptUrl": "plugins/my_asr.bibi-asr.js",
      "sha256": "<64-char lowercase hex SHA-256 of the script bytes>",
      "minApiVersion": 1
    }
  ]
}
```

Validation rules enforced by the app:

- `market-index.json` must be served over HTTPS (redirects disabled, max 1 MiB)
- `scriptUrl` and `icon` may be relative paths (resolved against the `market-index.json` URL) or full HTTPS URLs
- Downloaded scripts are rejected immediately if their SHA-256 differs from `sha256`
- Include `requiresSherpaFamily` and `requiresSherpaFamilyClass` for `local_sherpa` plugins so the app can check compatibility before installation

### Contributing to the Official Repository

1. Add your source under `standalone/<id>/index.ts` (folder name must match `manifest.id`) with at least `default` and `zh-CN` localization (`zh-TW`, `ja`, and `ar` recommended)
2. Optionally map a brand icon in `scripts/lib/builtin-icons.mjs` via `@lobehub/icons-static-webp` or add a 256×256 WebP at `icons/custom/<id>.webp`
3. Run `npm run check` and include redacted on-device API Log or Trial results in your PR
