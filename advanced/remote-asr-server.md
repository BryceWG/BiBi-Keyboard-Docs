---
description: "把说点啥作为语音识别服务渠道，通过 OpenAI 兼容 HTTP 与 BiBi 流式 WebSocket 提供识别、AI 润色与翻译能力，介绍配置与接口规范"
---

# 远程语音服务与 API

开启远程语音服务后，说点啥就可以作为一个语音识别服务渠道：对外提供 OpenAI 兼容 HTTP 与 BiBi 流式 WebSocket 接口，让任何支持自定义语音接口的工具、客户端或脚本（包括桌面端语音输入工具、自动化脚本等）直接把说点啥当作语音识别后端来用。它可以经由本机、局域网或 Tailscale 等组网环境接入，并统一复用手机端已配置好的语音识别能力。本页介绍手机端配置与启停方式，以及面向开发者的 HTTP / WebSocket 接口规范。

## 概述与定位

说点啥本身已经可以使用键盘、悬浮球、外部输入法联动或系统语音识别接口完成语音输入，但这些入口都只服务于说点啥自身或同一台手机上的应用。远程语音服务把说点啥变成一个通用的语音识别服务渠道，让其他软件和设备也能直接复用你已经配置好的识别能力，无需在每个软件里重复配置 API Key、模型与后处理选项：

- 复用手机端完整的识别链路，包括当前选用的在线或本地 ASR 插件、主备引擎策略、AI 润色、翻译与识别历史。
- 调用方不能覆盖手机端的供应商和模型配置；OpenAI 兼容接口里传入的部分参数会被接受但不生效。
- 支持标准 OpenAI 兼容 HTTP 与 BiBi 流式 WebSocket 接口，任何支持自定义语音接口的工具、客户端或脚本都可以直接接入。
- 仅接收客户端推送的音频或上传的音频文件，**不会在手机端远程打开麦克风**；录音始终由调用方或调用脚本完成。
- 采用**单会话互斥**模型：同一时间只处理一个远程识别会话，其他并发请求会收到 `409` 忙状态。
- 远程识别完成后同样会写入识别历史，来源标注为「远程调用」。

```mermaid
sequenceDiagram
  participant Client as 外部客户端或工具
  participant Server as 说点啥语音服务
  participant Engine as 当前识别与后处理链路
  Client->>Server: 携带访问令牌发起请求
  Server->>Engine: 使用手机端当前供应商与会话配置
  Client->>Server: 上传音频文件或推送 PCM 音频帧
  Engine-->>Server: 返回识别与润色结果
  Server-->>Client: 返回最终文本或流式事件
```

::: tip 与外部输入法联动的区别
[外部调用与联动](/advanced/aidl-integration) 面向本机 Android 输入法联动与系统语音接口，通过 AIDL、插件协议或 Android 语音识别接口调用说点啥；远程语音服务则把说点啥作为一个通用的 HTTP / WebSocket 语音识别服务渠道，供各类软件和设备接入。
:::

## 使用方式

### 开启与停止

1. 打开说点啥设置，进入 `设置 → 输入 → 输入设置 → 音频与联动`。
2. 在「允许外部输入法联动（AIDL）」开关下方找到并进入「远程语音服务」。
3. 打开「开启远程语音服务」开关。

也可以在系统下拉控制中心添加「远程语音服务」快捷磁贴，点按即可快速启停。

### 后台保活

远程语音服务作为常驻前台服务运行，建议同时完成以下设置：

- **显示常驻通知**：默认开启，通过前台通知降低被系统回收的概率；关闭后服务仅以后台方式运行，稳定性会下降。
- **后台保活设置**：点击后会直接跳转到「其他设置 → 后台保活」，可在同一页面统一配置前台保活、增强保活与忽略电池优化。
- 服务开启后，如果应用被系统重启或设备开机，会自动恢复远程语音服务。

### 地址与凭据

连接信息区域会列出手机当前可用的网络地址。说点啥会尝试识别并归类 Tailscale、Wi-Fi、热点、USB、VPN 与局域网地址；点击「服务地址」可以重新扫描并在弹层中选择要显示和使用的地址。

| 信息 | 说明 |
| ---- | ---- |
| OpenAI 接口地址 | 形如 `http://<host>:16482/v1`，点击即可复制，供 OpenAI 兼容语音工具填写 Base URL |
| BiBi 流式地址 | 形如 `ws://<host>:16482/v1/bibi/ws`，点击即可复制，供支持 BiBi 流式协议的客户端使用 |
| 访问令牌 | 首次打开时自动生成，默认以密文输入框显示，点击输入框右侧显隐图标即可切换明文与密文 |
| 访问令牌操作 | 访问令牌下方并排提供「复制」「重新生成」按钮：「复制」一键复制完整访问令牌；「重新生成」生成新令牌并立即使旧令牌失效，已配置的客户端需要同步更新 |

「服务参数 → 监听端口」直接提供数字输入框，开源版默认 `16482`，Pro 版默认 `16483`，有效范围 `1024–65535`；输入有效端口后自动保存，服务运行中会自动重启生效。

「允许无鉴权访问」默认关闭。开启后，同一网络内的任何设备都无需访问令牌即可调用服务，仅建议在可信内网调试时临时使用。

### 接入第三方语音工具

如果第三方语音工具或客户端支持 OpenAI 兼容的语音转写接口，可以把说点啥直接填作它的语音识别渠道。以桌面端语音输入工具为例：

1. 在工具中选择 OpenAI 兼容语音接口或自定义转写端点。
2. 将 Base URL 填写为设置页复制出的「OpenAI 接口地址」，例如 `http://192.168.1.10:16482/v1`。
3. 将 API Key 或访问令牌填写为点击访问令牌下方「复制」按钮复制出的令牌。
4. 模型可随意使用 `bibi-default` 或 `whisper-1` 等 ID；实际识别引擎仍由手机端当前配置决定。

如需从其他设备或公网访问，建议在手机与调用方之间使用 Tailscale 等组网方案，并选择 Tailscale 地址；不建议直接将明文 HTTP 服务暴露到公网。

### 支持 BiBi 自有协议的客户端

如果希望获得流式预览、上下文传递、应用专属 Prompt 与编辑反馈等完整能力，可以使用支持 BiBi 自有 WebSocket 协议的客户端：

| 平台 | 客户端 | 说明 |
| ---- | ------ | ---- |
| macOS | [type4me-bibi](https://github.com/BryceWG/type4me-bibi) | 基于开源项目修改适配的 macOS 客户端，原生支持 BiBi 自有流式 WebSocket 协议和完整能力 |
| Windows | 暂未提供 | 暂可先使用支持 OpenAI 兼容语音接口的工具接入，后续有适配客户端后会再补充 |

### 配置项一览

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| 开启远程语音服务 | Boolean | `false` | 启用后启动本地 HTTP / WebSocket 服务 |
| 显示常驻通知 | Boolean | `true` | 以前台通知方式保活；关闭后仅后台运行 |
| 监听端口 | Integer | 开源版 `16482` / Pro 版 `16483` | 数字输入框，有效范围 `1024–65535`，输入有效端口后自动保存；服务运行中会自动重启生效；双版本同机安装时默认端口不同，互不冲突 |
| 允许无鉴权访问 | Boolean | `false` | 跳过访问令牌校验，仅建议可信内网调试时开启 |
| 访问令牌 | String | 自动生成 | 32 位随机十六进制字符串，可重新生成 |

## API 设计与调用规范

### 通用约定

服务默认监听 `0.0.0.0`，所有接口都基于手机的 `<host>:<port>` 访问。除健康检查外，接口都需要鉴权；当手机端开启「允许无鉴权访问」时，所有接口都会跳过令牌校验。

| 方法与路径 | 鉴权 | 用途 |
| ---------- | ---- | ---- |
| `GET /health` | 否 | 健康检查、协议版本与能力协商 |
| `GET /v1/models` | 是 | OpenAI 兼容模型列表 |
| `POST /v1/audio/transcriptions` | 是 | OpenAI 兼容非流式转写 |
| `WS /v1/bibi/ws` | 是 | BiBi 自有流式 WebSocket 会话 |
| `POST /v1/bibi/feedback` | 是 | 异步编辑反馈 |

- **鉴权方式**：HTTP 接口在请求头携带 `Authorization: Bearer <token>`；WebSocket 除请求头外，也支持通过查询参数 `?token=<token>` 传递同一个访问令牌。
- **单会话互斥**：任意时刻只允许一个活跃识别会话。会话进行中，新的 OpenAI 转写请求会返回 `409 session_busy`，新的 WebSocket 会话会收到 `409` 错误事件。
- **错误格式**：HTTP 错误统一返回 OpenAI 风格的 JSON：`{"error":{"message":"...","type":"...","code":"..."}}`；WebSocket 在连接内返回 `{"type":"error","code":<HTTP 风格状态码>,"message":"..."}`。
- **宽容解析**：请求中的未知字段会被忽略，客户端也应当忽略响应中新增的未知字段与未知事件类型，以便后续协议扩展保持兼容。
- **明文传输**：服务使用 `http://` 与 `ws://`，不对网络流量加密，请仅在本机、可信局域网或 Tailscale 等安全隧道内使用。

### 健康检查与能力协商

#### `GET /health`

健康检查不需要访问令牌，返回当前服务版本、忙碌状态和协议能力：

```json
{
  "status": "ok",
  "busy": false,
  "version": "4.4.5",
  "protocolVersion": 1,
  "capabilities": ["post_process_control", "context_text"]
}
```

| 字段 | 说明 |
| ---- | ---- |
| `status` | 服务正常时固定为 `ok` |
| `busy` | 当前是否有远程识别会话正在运行 |
| `version` | 手机端说点啥的版本名 |
| `protocolVersion` | 当前协议版本，目前为 `1` |
| `capabilities` | 服务实际公布的可选能力列表 |

客户端应读取 `capabilities` 决定是否使用可选扩展：

| 能力标识 | 含义 |
| -------- | ---- |
| `post_process_control` | 支持在流式会话中通过 `options.postProcess` 控制是否启用手机端 AI 润色 |
| `context_text` | 支持在 `start` 中提交 `context.text` 与 `context.app`；已直接接入手机端的输入框上下文辅助与应用专属 Prompt 匹配 |
| `edit_feedback` | 服务端已接入编辑反馈处理能力，可调用 `POST /v1/bibi/feedback` |

说点啥开源版与 Pro 版默认均公布 `post_process_control` 与 `context_text`；`edit_feedback` 仅在运行环境或 Pro 扩展注册反馈处理后出现。

#### `GET /v1/models`

需要鉴权，返回两个 OpenAI 兼容模型 ID，客户端可任选其一，模型选择不会改变手机端实际使用的识别引擎：

```json
{
  "object": "list",
  "data": [
    { "id": "bibi-default", "object": "model", "created": 0, "owned_by": "bibi" },
    { "id": "whisper-1", "object": "model", "created": 0, "owned_by": "openai" }
  ]
}
```

### OpenAI 兼容非流式转写协议

`POST /v1/audio/transcriptions` 使用 `multipart/form-data` 上传音频文件，等待手机端识别完成后一次性返回结果。

#### 请求字段

| 字段 | 必填 | 默认值 | 说明 |
| ---- | ---- | ------ | ---- |
| `file` | 是 | — | 音频文件，最大 **25 MB**，支持 `wav`、`m4a`、`mp3`、`ogg`、`webm`、`flac` |
| `response_format` | 否 | `json` | 支持 `json`、`text`、`verbose_json`；其他值按 `json` 处理 |
| `model` | 否 | — | 接受 `bibi-default` 或 `whisper-1` 等值，但不会改变手机端实际识别引擎 |
| `language` | 否 | — | 接受并忽略，语言由手机端当前供应商配置决定 |
| `prompt` | 否 | — | 接受并忽略；如需 AI 润色请在手机端开启后处理设置 |

上传的音频会在手机端统一解码为 16 kHz 单声道 PCM，`wav` 支持 16 位整数 PCM 与 32 位浮点 PCM，其余格式使用系统解码器处理。

#### 成功响应

| `response_format` | Content-Type | 响应体 |
| ----------------- | ------------ | ------ |
| `json` | `application/json` | `{"text":"识别文本"}` |
| `text` | `text/plain; charset=utf-8` | 纯文本识别结果 |
| `verbose_json` | `application/json` | `{"task":"transcribe","text":"识别文本","duration":12.34}`，其中 `duration` 为音频时长（秒） |

#### 错误响应

所有错误都使用 OpenAI 风格错误体，例如：

```json
{
  "error": {
    "message": "File exceeds maximum allowed size of 25 MB",
    "type": "invalid_request_error",
    "code": "file_too_large"
  }
}
```

| HTTP 状态码 | 常见 `code` | 触发场景 |
| ----------- | ----------- | -------- |
| `400` | `invalid_request`、`missing_file`、`invalid_audio` | multipart 解析失败、缺少 `file`、音频无法解码或不含有效采样 |
| `401` | `invalid_api_key` | 访问令牌缺失或不正确 |
| `409` | `session_busy` | 已有其他远程识别会话正在运行 |
| `413` | `file_too_large` | 上传文件超过 25 MB |
| `500` | `internal_error`、`engine_not_ready`、`session_error` | 服务内部错误、识别引擎在 30 秒内未就绪或会话异常 |
| `503` | `503` | 当前识别引擎不可用或会话启动失败 |
| `504` | `upstream_timeout` | 识别在限定时间内未返回最终结果（约 120 秒） |

#### `curl` 示例

```bash
curl -X POST "http://192.168.1.10:16482/v1/audio/transcriptions" \
  -H "Authorization: Bearer <token>" \
  -F "file=@sample.wav" \
  -F "response_format=json" \
  -F "model=whisper-1"
```

### BiBi 自有流式 WebSocket 协议

`WS /v1/bibi/ws` 提供一个面向实时语音输入的自有协议：客户端推送 PCM 音频帧，服务端持续返回状态、音量、流式预览和最终结果。

#### 连接与生命周期

1. 客户端连接 `/v1/bibi/ws`，通过 `Authorization` 请求头或 `?token=` 参数完成鉴权。
2. 一个 WebSocket 连接只对应一个识别会话；连接建立后，客户端必须在 **10 秒**内发送第一条 `start` 文本消息。
3. 服务端校验参数并启动手机端识别链路，返回 `ready` 消息，告知会话 ID、当前供应商标识与生效选项。
4. 客户端发送二进制 `PCM16LE` 音频帧；发送完音频后发送 `stop` 并等待 `final`，或发送 `cancel` 直接中止会话。
5. 收到 `final` 或 `error` 后服务端会关闭连接并释放会话；连接异常断开时也会取消并释放当前会话。

空闲超过 **30 秒**未收到任何音频帧时，服务端会返回 `408` 错误并关闭连接。

#### 上行消息

首条消息必须是文本帧中的 `start` JSON：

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
      "before": "光标前的文本",
      "after": "光标后的文本",
      "selected": "选中的文本"
    }
  }
}
```

| 字段 | 必填 | 默认值 | 说明 |
| ---- | ---- | ------ | ---- |
| `type` | 是 | — | 必须为 `start` |
| `version` | 否 | `1` | 协议版本，目前只支持 `1` |
| `sampleRate` | 否 | `16000` | 输入采样率，范围 `8000–192000` |
| `channels` | 否 | `1` | 声道数，范围 `1–2` |
| `format` | 否 | `pcm_s16le` | 音频格式，目前只支持 `pcm_s16le` |
| `client` | 否 | — | 客户端信息，可包含 `name`、`version`、`platform` |
| `options.postProcess` | 否 | `server_default` | `server_default` 按手机端配置决定是否 AI 润色；`none` 本次会话跳过 AI 润色 |
| `context.app` | 否 | — | 当前应用信息，包含可选 `id`、`name`；用于应用专属 Prompt 匹配 |
| `context.text` | 否 | — | 光标上下文，可包含 `before`（最多 500 字符）、`after`（最多 200 字符）、`selected`（最多 500 字符）；用于输入框上下文辅助 |

`context.text` 的 `before` / `after` / `selected` 已直接接入手机端的「使用输入框上下文辅助」链路，会作为自动预设选择和最终 AI 润色的参考；需在手机端开启 AI 润色与「使用输入框上下文辅助」并配置可用的 LLM。

`context.app` 的 `id` / `name` 已直接接入手机端「应用专属 Prompt」匹配：优先按 `id` 忽略大小写匹配已配置的应用 ID 或包名，未命中时再按 `name` 匹配已配置的显示名称或包名。可在「应用专属 Prompt」页面点击「添加桌面端软件标识」，为通过远程语音服务使用说点啥的桌面端软件（如 `com.apple.Notes`、`com.microsoft.VSCode`）绑定专属 Prompt，弹窗中可直接选择对应的润色 Prompt；需先在手机端开启「应用专属 Prompt」，远程匹配无需开启 Android 无障碍服务。

未知字段会被忽略，便于客户端携带额外扩展信息。

音频通过二进制帧发送，内容为小端 16 位有符号 PCM（`PCM16LE`）。服务端会自动把双声道混为单声道，并把非 16 kHz 音频重采样到 16 kHz；建议客户端按约 100 ms 一帧稳定发送，避免瞬时灌入整段音频。

发送完音频后，发送文本帧控制消息：

```json
{ "type": "stop" }
```

或直接取消当前会话：

```json
{ "type": "cancel" }
```

- `stop`：结束音频输入并进入最终处理，客户端继续等待 `final` 或 `error`。
- `cancel`：立即取消当前会话并释放资源，不保证再返回最终文本。

#### 下行消息

服务端所有消息都是 JSON 文本帧，通过 `type` 字段区分：

| `type` | 字段 | 说明 |
| ------ | ---- | ---- |
| `ready` | `sessionId`、`vendor`、`capabilities`、`effectiveOptions.postProcess` | 会话已就绪；`sessionId` 为不透明字符串（形如 `sess_...`），`vendor` 为手机端当前供应商 ID，`effectiveOptions.postProcess` 实际取值为 `full` 或 `none` |
| `state` | `state`、`message` | 状态变化；`state` 取值为 `recording`、`processing`、`idle` 或 `error` |
| `amplitude` | `value` | 录音音量浮点值，服务端约每 60 ms 节流发送一次 |
| `partial` | `text`、`stage` | 流式预览文本；`text` 是当前累计全文而非增量片段，`stage` 为 `asr`（识别阶段）或 `post_process`（后处理阶段） |
| `final` | `sessionId`、`text`、`rawText`、`polished`、`durationMs` | 最终结果；`text` 为最终文本，`rawText` 为润色前文本，`polished` 表示是否经过 AI 润色，`durationMs` 为本次会话音频时长（毫秒） |
| `error` | `code`、`message` | 会话错误，随后服务端关闭连接 |

典型消息示例：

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
  "text": "整理好的最终文本",
  "rawText": "整理好的最终文本",
  "polished": true,
  "durationMs": 3240
}
```

#### WebSocket 错误码与释放

WebSocket 在关闭连接前会发送 `error` 事件，`code` 沿用 HTTP 风格状态码：

| `code` | 触发场景 |
| ------ | -------- |
| `400` | 首条消息不是 `start`、JSON 非法、`version` 不支持、采样率 / 声道 / 格式不合规 |
| `401` | 鉴权失败（WebSocket 握手后立即返回并关闭） |
| `408` | 等待 `start` 超过 10 秒，或超过 30 秒未收到音频 |
| `409` | 已有其他远程识别会话正在运行 |
| `500` | 服务内部错误 |
| `503` | 当前识别引擎不可用或会话启动失败 |

收到 `final`、`error`、`cancel`、超时或连接断开后，服务端都会释放单会话占用；客户端不应复用同一个连接发起第二次识别。

### 异步反馈接口

`POST /v1/bibi/feedback` 用于在客户端完成结果展示后异步回报用户行为，供手机端学习纠正或调整后续后处理。请求体为 JSON，最大 64 KB，需要携带访问令牌。

| 字段 | 必填 | 说明 |
| ---- | ---- | ---- |
| `event` | 是 | 反馈类型，只接受 `user_edit`、`accepted`、`reverted` |
| `originalText` | 是 | 服务端返回的原始识别文本，不能为空白 |
| `editedText` | 条件必填 | 当 `event` 为 `user_edit` 时必填且不能为空白，表示用户修改后的文本 |
| `version` | 否 | 反馈协议版本，默认 `1` |
| `sessionId` | 否 | 对应的流式会话 ID，便于关联上下文 |
| `app` | 否 | 当前应用信息，包含可选 `id`、`name` |
| `timestampMs` | 否 | 客户端时间戳（毫秒） |

未知字段会被忽略；事件类型非法、缺少 `originalText`、`user_edit` 缺少 `editedText` 或 JSON 非法时返回 `400`。

成功时返回 `202 Accepted`：

```json
{ "accepted": true }
```

| HTTP 状态码 | 常见 `code` | 触发场景 |
| ----------- | ----------- | -------- |
| `202` | — | 反馈已接收 |
| `400` | `invalid_feedback`、`invalid_request` | 反馈体不合法或 JSON 解析失败 |
| `401` | `invalid_api_key` | 访问令牌缺失或不正确 |
| `413` | `payload_too_large` | 请求体超过 64 KB |

客户端协商策略：先调用 `/health` 查看 `capabilities`，只有在包含 `edit_feedback` 时再发送反馈；同理，只有在包含 `context_text` 时才在 `start` 中附带 `context`。即使服务当前未注册对应处理能力，接口仍会返回 `202`，因此不要把 `202` 视为一定已被业务消费。

```bash
curl -X POST "http://192.168.1.10:16482/v1/bibi/feedback" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{
    "version": 1,
    "sessionId": "sess_1700000000_1",
    "event": "user_edit",
    "originalText": "原始识别文本",
    "editedText": "用户修改后的文本",
    "app": { "id": "com.example.notes", "name": "Notes" },
    "timestampMs": 1700000000000
  }'
```

::: warning 隐私说明
`context` 与反馈可能包含用户输入文本，客户端只会把它们发送到你自己手机上的远程语音服务；当手机端开启 AI 润色与「使用输入框上下文辅助」时，`context.text` 会作为参考随识别结果发送给当前 LLM 供应商。请确保只在可信网络中开启无鉴权模式，并避免在公共网络中传输敏感内容。
:::

### 联调验证

源码仓库提供了仅依赖 Python 3 标准库的联调脚本 `scripts/test_remote_asr.py`，可用于在本机或局域网内快速验证鉴权、OpenAI 兼容接口、WebSocket 流式协议与反馈接口。

`health` 模式检查健康检查、模型列表、错误令牌 `401` 以及反馈接口的成功与校验错误：

```bash
python3 scripts/test_remote_asr.py \
  --base-url http://192.168.1.10:16482 \
  --token <token> \
  --mode health
```

`openai` 模式上传一个音频文件，依次验证 `json` 与 `text` 两种响应格式：

```bash
python3 scripts/test_remote_asr.py \
  --base-url http://192.168.1.10:16482 \
  --token <token> \
  --mode openai \
  --file sample.wav
```

`ws` 模式按真实节奏推送 PCM 帧并等待 `final`，需要未压缩的 PCM WAV 文件：

```bash
python3 scripts/test_remote_asr.py \
  --base-url http://192.168.1.10:16482 \
  --token <token> \
  --mode ws \
  --file sample.wav
```

如果手机端已开启「允许无鉴权访问」，可以省略 `--token`。脚本还支持 `--timeout` 调整网络与等待超时。

## 安全与使用建议

- 访问令牌在首次读取时自动生成 32 位随机十六进制字符串；不要把令牌泄露给不可信设备，怀疑泄露时立即点击「重新生成」。
- 服务默认使用未加密的 HTTP 与 WebSocket，仅适合在本机、可信局域网或 Tailscale 等私有网络中运行，不建议通过端口转发直接暴露到公网。
- 无鉴权模式仅用于临时调试；在公共 Wi-Fi 或不可信网络中请保持关闭。
- 单会话模型意味着同一部手机同一时间只能服务一个识别请求；多客户端场景下请在调用方自行排队，并在收到 `409` 时稍后重试。
- 开启「显示常驻通知」，并在「其他设置 → 后台保活」中配置前台保活与忽略电池优化，有助于降低后台被系统结束的概率；如服务意外停止，可检查通知栏状态或重新打开开关。
- 远程调用的识别记录会像普通输入一样进入识别历史，可在[识别历史与诊断](/advanced/diagnostics)中查看来源「远程调用」、供应商与耗时信息。

## 相关功能

- [外部调用与联动](/advanced/aidl-integration) - 本机其他输入法与系统语音识别接口
- [识别历史与诊断](/advanced/diagnostics) - 查看远程调用记录与排查问题
- [语音输入基础](/features/voice-input) - 了解 ASR 供应商与识别流程
