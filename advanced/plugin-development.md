---
description: "说点啥 ASR 插件开发者指南：QuickJS 在线插件与 local_sherpa 本地模型插件架构、manifest 契约、HostBridge API、调试及自定义市场发布"
---

# 编写语音识别插件

本页面向插件作者与社区开发者，说明如何为说点啥编写、调试与分发自定义语音识别（ASR）插件。如果你只想在应用内安装和使用插件，请查看面向普通用户的[插件与插件市场](/features/plugins)。

官方插件源码、TypeScript SDK 与打包工具统一维护在 [BiBi-Keyboard-Plugins](https://github.com/BryceWG/BiBi-Keyboard-Plugins) 仓库。

::: tip AI 辅助开发
插件仓库内置了 `skills/bibi-asr-plugin-dev/SKILL.md` 技能文件。你可以将其加载到 Claude Code、OpenCode、Codex 或 Antigravity 等编程助手中，按当前 v1 契约自动生成、校验并打包插件。
:::

## 插件运行形态

每个插件都是一个独立的 ES2020 模块文件（`.bibi-asr.js`，UTF-8，不超过 2 MiB），通过 `export default plugin` 导出，不允许外部 `import` 或分包 chunk。

| 运行形态 | `manifest.runtime` | 适用场景 | 音频与推理执行位置 |
| -------- | ------------------ | -------- | ------------------ |
| **在线 JS 插件** | `"js"`（默认） | 云端 HTTP 非流式、WebSocket 流式、双模服务 | 协议逻辑运行在应用内 QuickJS 沙箱；网络、编解码与音频缓存由 Kotlin `host` 托管 |
| **本地离线插件** | `"local_sherpa"` | 接入应用内置 sherpa-onnx 支持的离线模型族 | 推理与 PCM 热路径全部留在 Kotlin/JNI；插件只负责声明模型变体、文件校验与字段绑定 |

```mermaid
flowchart LR
  script[.bibi-asr.js 插件] --> reader[Manifest 校验与权限检查]
  reader -->|runtime = js| qjs[QuickJS 沙箱 + HostBridge]
  qjs --> net[域名白名单 / 日志脱敏 / 零拷贝音频]
  reader -->|runtime = local_sherpa| sherpa[声明式绑定 → 本地推理引擎]
```

## 快速上手：两种最小模板

### 1. 在线非流式插件（`runtime: "js"`）

在 [BiBi-Keyboard-Plugins](https://github.com/BryceWG/BiBi-Keyboard-Plugins) 中，你可以直接复制 `templates/batch-plugin/index.ts` 到 `standalone/<id>/index.ts`（独立扩展插件）或 `plugins/<id>/index.ts`（内置基线）：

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
      default: "Batch speech transcription via My ASR.",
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
      return { error: { code: "MISSING_API_KEY", message: "请先填写 API 密钥", retryable: false } };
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
    const text = typeof data?.text === "string" ? data.text.trim() : "";
    if (!text && typeof data?.text !== "string") {
      host.http.markBusinessError(res.requestId, "INVALID_RESPONSE", "Missing text field");
      return { error: { code: "INVALID_RESPONSE", message: "服务返回格式异常" } };
    }
    return { text };
  },
};

export default plugin;
```

### 2. 声明式本地模型插件（`runtime: "local_sherpa"`）

当目标模型属于应用内置 `sherpa-onnx` 已编译的模型族时，无需编写任何推理代码，只需声明变体下载链接、文件校验规则与字段绑定（完整范例见 `standalone/cohere_nano/index.ts`）：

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

::: warning 本地插件约束
`runtime: "local_sherpa"` 插件不得导出 `recognize`、`createStreamSession`、`prepare` 或 `syncHotwords` 等在线钩子；仅支持可选的 `buildSherpaConfig`（模型加载时调用一次）与 `postProcessText`（最终文本整理时调用一次），不参与音频帧热路径。
:::

## Manifest 契约参考

权威类型定义位于插件仓库 `sdk/plugin.d.ts`，构建期与宿主加载期均执行严格校验。

### 核心元数据字段

| 字段 | 必填 | 约束与说明 |
| ---- | ---- | ---------- |
| `id` | 是 | 唯一标识，正则 `^[a-z0-9][a-z0-9._-]{1,63}$`；不得占用宿主保留 ID（如 `siliconflow_free`） |
| `runtime` | 否 | `"js"`（默认）或 `"local_sherpa"` |
| `name` | 是 | `LocalizedText`（字符串或 `{ default, "zh-CN", "zh-TW", ja, ar }`） |
| `description` | 否 | `LocalizedText`，展示在插件市场与详情弹窗 |
| `releaseNotes` | 否 | `LocalizedText`（单语言 ≤ 1000 字符），当前版本简明更新说明，展示在插件市场、详情与更新确认弹窗 |
| `author` / `homepage` | 否 | 作者名与项目主页 |
| `version` | 是 | 严格 SemVer，如 `"1.0.0"` |
| `minApiVersion` | 是 | 当前必须为 `1` |
| `icon` | 否 | 单个 HTTPS 图标 URL，或 `{ light, dark? }`；不支持凭据或 `#fragment`，≤ 2048 字符，支持 PNG/WebP（宿主限制 256 KiB） |
| `updateUrl` | 否 | 稳定的 HTTPS `.bibi-asr.js` 直链；开启单插件检查更新，要求同 ID 且 SemVer 严格递增 |
| `tags` | 否 | 展示标签：`online`、`local`、`recommended`、`streaming`、`non_streaming`、`pseudo_streaming`、`custom`、`chinese_dialect`、`russian`、`accurate` |
| `capabilities` | 是 | 能力声明（见下表） |
| `allowedDomains` | 是 | 允许访问的域名白名单（支持通配符如 `*.aliyuncs.com`）；纯本地插件填 `[]` |
| `allowUserConfiguredEndpointHost` | 否 | 设为 `true` 时，自动放行用户在 `role: "endpoint"` 字段填写的自定义域名 |
| `batchAudioFormat` | 否 | 默认 `"wav_16k_mono"`，可选 `pcm_16k_mono`、`pcm_24k_mono`、`ogg_opus_16k`、`mp3_16k`、`aac_adts_16k`、`m4a_aac_16k` |
| `streamSampleRate` / `streamFrameMs` | 否 | 流式采样率（`16000` 或 `24000`）与建议推帧步长（`40..500` ms，默认 `200`） |
| `logRedaction` | 否 | `{ redactPath?, redactErrorBody?, sensitiveHeaders? }`，强烈建议对鉴权 Header 和可能回显密钥的错误体脱敏 |
| `configSchema` | 是 | 声明式设置表单字段数组 |

### 能力声明（`capabilities`）

| 能力值 | 含义与宿主联动 |
| ------ | -------------- |
| `batch` | 支持非流式文件识别；`js` 插件必须导出 `recognize` |
| `streaming` | 支持实时流式识别；`js` 插件必须导出 `createStreamSession` |
| `pseudo_streaming` | 本地离线模型支持分段伪流式预览（需配合 `localSherpa.supportsPseudoStreaming: true`） |
| `local` | 声明为本地离线引擎 |
| `backup_candidate` | 允许被选作主备识别中的备用引擎 |
| `hotwords` | 会话期直接消费 `ctx.hotwords` |
| `precompiled_hotwords` | 消费宿主后台同步后的 `ctx.precompiledHotwordId`；配合 `hotwordSync` 导出 `syncHotwords` |
| `context_prompt` | 消费上下文提示 `ctx.contextPrompt` |
| `language_hint` | 支持语种提示 |
| `voice_edit_native` | 支持原生多模态语音编辑（需配合 `nativeVoiceEdit` 声明） |
| `multi_profile` | 支持多配置档案切换 |

### 表单字段（`configSchema`）

支持 9 种字段类型：`text`、`secret`、`secret_list`、`select`、`multi_select`、`switch`、`int`、`slider`、`action_link`。

- **敏感字段**：凡是 API Key、Token、Secret 必须标记为 `type: "secret"` 或 `type: "secret_list"`（并建议加 `role: "credential"`），宿主会自动加密保存、脱敏日志并在 Trial 草稿权限变化时隔离。
- **自定义端点**：允许用户改写服务域名时，将对应字段标为 `role: "endpoint"` 并在 manifest 设 `allowUserConfiguredEndpointHost: true`。
- **条件显隐**：通过 `visibleWhen`（单个条件或 AND 条件数组，支持 `equals`、`notEquals`、`in`、`custom`）按当前模型或开关动态显示字段；引用的 `field` 必须存在于 `configSchema` 中。
- **多 Key 轮询**：使用 `type: "secret_list"` 后，可通过 `host.secrets.nextKey(fieldKey)` 与 `host.secrets.reportKeyFailed(fieldKey, key, cooldownSec)` 自动轮换密钥。

## 高级声明能力

### 原生语音编辑（`nativeVoiceEdit`）

适合支持直接向模型提交「原文 + 语音指令」的多模态服务：

```ts
capabilities: ["batch", "streaming", "voice_edit_native"],
nativeVoiceEdit: {
  when: { field: "asrMode", equals: "transcribe" },
  maxSourceBytes: 65536,
},
```

条件命中时，识别上下文中的 `ctx.voiceEditSourceText` 会传入待编辑原文。

### 历史录音重识别路由（`recordedAudioReplay`）

决定用户在「识别历史」中点击「重新识别」时，宿主如何处理已保存录音：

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

支持四种模式：`direct_file`（直接文件识别）、`replay_stream`（按流式回放重识别）、`mapped_fallback`（映射到非流式模型重识别）、`unsupported`（明确提示不支持并展示 `notice` / `defaultNotice`）。

### 后台预编译热词同步（`hotwordSync`）

如果服务商要求先通过管理接口创建/更新云端热词表、识别时只传 `vocabulary_id`：

1. 在 `manifest` 中声明 `capabilities: [..., "precompiled_hotwords"]` 与 `hotwordSync: { scopeConfigKeys: ["apiKey", "region", "model"], maxWords: 2000 }`
2. 导出 `async syncHotwords(ctx, host)`，仅使用 `host.http` 完成词表创建、更新、复用或删除，并返回 `{ status: "synced" | "deleted" | "not_applicable", vocabId }`
3. 在 `recognize` / `createStreamSession` 中**只读 `ctx.precompiledHotwordId`**，绝不在识别热路径触发远端同步或拼接原始 `ctx.hotwords` 替代预编译词表

## 运行时 API 与流式开发

### 会话生命周期钩子（`AsrPlugin`）

- `resolveMode?(ctx)`：双模插件按当前配置动态返回 `"batch"` 或 `"streaming"`。
- `resolveAudioSpec?(ctx)`：按当前模型/端点覆盖音频编码格式（`batchFormat` / `compressedBatchFormat`）或流式采样率（`streamSampleRate`）。
- `prepare?(ctx)`：可选预热钩子。
- `recognize?(audio, ctx)`：非流式识别；直接把 `audio`（`AudioHandle`）交给 `host.http.request` 的 `multipart` / `rawAudioHandle` 或 `host.crypto.base64Encode(audio)`，**避免把整段音频拷贝到 JS 堆**。
- `createStreamSession?(ctx, emitter)`：流式识别，返回 `{ start, onAudioFrame?, finish, cancel }`，通过 `emitter.emitPartial` / `emitter.emitFinal` / `emitter.emitError` 输出结果。

### 流式音频直通（`audioTransport`）

调用 `host.ws.connect(options)` 时，优先选用宿主直通模式以降低 JS 堆与桥接开销：

| `audioTransport.type` | 行为 |
| --------------------- | ---- |
| `"raw_binary"` | 宿主直接发送原始 PCM 二进制帧，不进入 JS |
| `"json_base64"` | 宿主按 `templateJson` 替换 `{{base64}}`（及可选 `{{eventId}}`）后发送文本帧 |
| `"binary_gzip_frame"` | 宿主拼接 4 字节协议头 + 4 字节大端长度 + `gzip(PCM)` 发送 |
| `"custom"` | 逐帧回调 `onAudioFrame(audio, seq, isLast)`，配合 `ws.sendBinaryParts` 零拷贝拼接协议头与音频句柄 |

若服务端需要先完成 JSON 握手再接收音频帧，设置 `deferAudioUntilReady: true`，并在收到握手确认后调用 `ws.setAudioReady(true)` 冲刷宿主预缓冲。

::: warning 流式连接关闭陷阱
不要在 `onClose` 中把未收到终稿的异常断连伪装成成功或空字符串结果；仅在正常结束且确有终稿时调用 `emitter.emitFinal`，异常关闭必须调用 `emitter.emitError` 并确保终态只发射一次。
:::

### `host` 全局桥接能力一览

QuickJS 沙箱中**没有** Node.js（`Buffer`、`fs`、`process`）或浏览器全局对象（`fetch`、`WebSocket`、`setTimeout`），所有宿主能力统一通过全局 `host` 访问：

- `host.http.request(options)` / `host.http.markBusinessError(requestId, code, summary)`（禁止重定向，强制检查域名白名单）
- `host.ws.connect(options)`（同样受域名白名单与帧队列上限保护）
- `host.crypto`：`hmacSha1`、`hmacSha256`、`sha256`、`md5`、`base64Encode`、`base64Decode`、`hexEncode`、`uuid`
- `host.codec`：`gzipCompress`、`gzipDecompress`、`utf8Encode`、`utf8Decode`
- `host.cache`：`get` / `set(key, value, ttlSeconds?)` / `remove`
- `host.secrets`：`nextKey` / `reportKeyFailed`
- `host.sleep(ms)` 与 `host.log.{debug, info, warn, error}`（严禁在日志中输出识别原文、API Key 或敏感响应体）

## 构建、调试与发布

### 本地构建与校验

在 [BiBi-Keyboard-Plugins](https://github.com/BryceWG/BiBi-Keyboard-Plugins) 仓库根目录执行：

```bash
npm install
npm run typecheck                 # TypeScript 类型检查
npm run build:standalone          # 构建 standalone/<id>/index.ts 到 dist-standalone/
npm run build:market              # 构建 dist-market/（market-index.json + 稳定脚本 + 图标）
npm run check                     # 全量校验：typecheck + build + build:standalone + build:market
```

构建器会自动检查单文件无外部依赖、文件体积 ≤ 2 MiB、manifest 规则与能力/导出一致性，以及 `market-index.json` 的全部 SHA-256 摘要。

### 在手机上真机调试

1. 将生成的 `dist-standalone/plugins/<id>-<version>.bibi-asr.js` 传到手机或托管到 HTTPS 链接
2. 在说点啥进入 `设置 → 智能 → 语音识别设置 → 供应商管理 → 添加 → 导入插件`
3. 使用内置编辑器的**试跑（Trial）**功能，直接用示例录音或现场说话验证识别链路与 API Log
4. 完成后回到 `设置 → 智能 → 语音识别设置` 真实录音，检查 `设置 → 识别历史` 与 `API Log` 中无密钥泄漏、错误状态清晰

### 发布自定义插件市场（`market-index.json` v1）

任何静态 HTTPS 站点（如 GitHub Pages、Cloudflare Pages）都可以托管自定义市场源，目录结构如下：

```text
market-root/
  market-index.json
  plugins/<id>.bibi-asr.js
  icons/<file>.webp        # 可选
```

`market-index.json` 顶层结构：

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
      "description": { "default": "Batch transcription.", "zh-CN": "非流式语音转写。" },
      "author": "YourName",
      "tags": ["online", "non_streaming"],
      "capabilities": ["batch", "backup_candidate"],
      "icon": "icons/my_asr.webp",
      "scriptUrl": "plugins/my_asr.bibi-asr.js",
      "sha256": "<64 位小写十六进制脚本 SHA-256>",
      "minApiVersion": 1
    }
  ]
}
```

关键校验规则：

- `market-index.json` 必须通过 HTTPS 提供（不跟随重定向，文件上限 1 MiB）
- `scriptUrl` 与 `icon` 支持相对路径（相对 `market-index.json` 解析）或完整 HTTPS URL
- 宿主下载脚本后会严格比对 `sha256` 与实际字节，不一致立即拒绝安装
- `local_sherpa` 插件建议同时提供 `requiresSherpaFamily` 与 `requiresSherpaFamilyClass`，以便宿主在安装前判断当前应用是否兼容

### 向官方插件仓库提交 PR

1. 在 `standalone/<id>/index.ts` 新增插件源码（目录名必须与 `manifest.id` 一致），提供 `zh-CN` / `default`（推荐补齐 `zh-TW`、`ja`、`ar`）文案
2. 如需品牌图标，可在 `scripts/lib/builtin-icons.mjs` 映射 `@lobehub/icons-static-webp` 或提交 256×256 WebP 到 `icons/custom/<id>.webp`
3. 本地运行 `npm run check` 确保全部校验通过，并附真机测试截图或 API Log 脱敏摘要后提交 PR
