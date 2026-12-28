---
description: "各家语音识别服务的注册、开通和 API Key 获取方法，以及在说点啥里的配置步骤，包括火山引擎、硅基流动、阿里千问、腾讯云、OpenAI、Soniox、DeepSeek 和本地模型"
---

# ASR 供应商配置教程

本页汇总各 ASR 供应商的注册、开通与密钥获取方法，并说明如何在说点啥中完成对应配置。

## 开始前

- 进入应用 `设置 → 智能 → 语音识别设置`，在「语音识别服务商」中选择目标供应商
- 在「语音识别供应商管理」中可打开「供应商管理」与「插件市场」，安装、管理和更新扩展插件，详见[插件与插件市场](/features/plugins)
- 云端供应商通常需要填写 `API Key` / `Access Token` 等凭证
- 本地模型需先下载/导入模型文件（首次加载可能需要几秒）

::: warning 安全提示
API Key / Access Token 属于敏感信息，请勿截图公开或分享给他人；如怀疑泄露，请立即在对应平台控制台删除并重新创建。
:::

## 供应商一览

| 供应商                                                                                       | 类型 | 流式支持 | 适合场景                                           |
| -------------------------------------------------------------------------------------------- | ---- | -------- | -------------------------------------------------- |
| **SiliconFlow**<br>硅基流动                                                                  | 云端 | ❌       | 新手开箱即用 / 低成本                              |
| **Volcengine**<br>火山引擎                                                                   | 云端 | ✅/❌      | 追求低延迟与流式实时出字                           |
| **ElevenLabs**                                                                               | 云端 | ✅/❌    | 识别精度高，按模型区分流式                         |
| **OpenAI**（兼容接口）                                                                       | 云端 | ✅/❌    | 使用 OpenAI/兼容端点，支持文件识别与 Realtime 流式 |
| **OpenRouter**                                                                               | 云端 | ❌       | 使用 OpenRouter API Key 调用兼容 ASR 模型          |
| **Alibaba Qianwen**<br>阿里千问（原 DashScope）                                                            | 云端 | ✅/❌      | 性价比与识别效果均衡                               |
| **Tencent Cloud ASR**<br>腾讯云 ASR                                                          | 云端 | ✅/❌      | Hy ASR（流式）、大模型/普通流式与录音文件识别极速版 |
| **Gemini**                                                                                   | 云端 | ✅/❌      | 原生多模态或 Transcribe API，支持文件与 Live API 流式 |
| **MiMo**<br>小米                                                                             | 云端 | ❌       | MiMo v2.5 ASR / 音频理解模型                       |
| **Soniox**                                                                                   | 云端 | ✅/❌      | 海外服务、流式稳定性较好                           |
| **StepAudio**                                                                                | 云端 | ✅/❌      | 阶跃星辰在线 ASR，支持非流式与流式识别、中英文与 ITN |
| **Zhipu**<br>智谱 GLM                                                                        | 云端 | ❌       | 低成本、简单接入                                   |
| **Cohere**                                                                                   | 云端 | ❌       | Cohere Transcribe 文件识别与多语言转写             |
| **DeepSeek**                                                                                 | 云端 | ❌       | 非流式文件识别，需单独配置 DeepSeek ASR API Key    |
| **本地模型**（SenseVoice / FunASR Nano / Qwen3-ASR / Parakeet / GigaAM / FireRedASR V2 / X-ASR） | 本地 | 部分 ✅  | 隐私优先、离线可用                                 |

## 推荐供应商

语音识别设置中的供应商列表会根据「推荐语言」优先显示适合该语言的服务。推荐语言默认跟随系统首选语言，也可在列表顶部手动选择。

推荐供应商按以下规则整理：

- **按语言推荐**：根据「推荐语言」优先显示适合该语言的供应商；默认跟随系统首选语言，也可以在供应商列表顶部手动选择。
- **兼顾在线与本地**：每种语言同时提供在线服务和本地模型选项，方便按网络条件、隐私需求和设备性能选择。
- **推荐数量**：每种语言通常推荐 3～5 个供应商。
- **保持选择自由**：推荐只影响列表中的优先顺序，其他供应商仍可正常选择和配置。

## 硅基流动（SiliconFlow）

硅基流动提供**内置免费 ASR**（无需 Key）以及可选的付费模型。

### 快速使用（无需 API Key）

1. 在 `设置 → 智能 → 语音识别设置` 中选择 **SiliconFlow**
2. 保持「免费 ASR」相关开关为开启
3. 免费模型为 `FunAudioLLM/SenseVoiceSmall`，保持选中即可使用

### 使用自有 API Key（可选）

使用自己的 SiliconFlow API Key 时，除 `FunAudioLLM/SenseVoiceSmall` 外还可使用付费模型：`Qwen/Qwen3-Omni-30B-A3B-Instruct`、`Qwen/Qwen3-Omni-30B-A3B-Thinking`、`Qwen/Qwen3-ASR-1.7B`，以及 XingChen 系列（`XingChenAGI/XingChenASR-V3.2`、`XingChenAGI/XingChenASR-V3.2-Ultra`、`XingChenAGI/XingChenGSR-V1.0`）。

1. 注册并登录：[硅基流动官网](https://cloud.siliconflow.cn/)
2. 在控制台进入「API 密钥」，创建并复制 Key
3. 粘贴到说点啥对应的 SiliconFlow 配置项中

![在控制台获取 API Key](/images/getting-started/asr-providers/siliconflow-api-key.png)

## 火山引擎（Volcengine）

火山引擎（豆包语音）中文识别能力较强，API 功能完善，支持**流式**与**非流式**。

### 1. 创建应用并开通服务

1. 进入控制台创建应用：[火山引擎控制台](https://console.volcengine.com/speech/app?opt=create)
2. 在「接入能力」中勾选：
   - `流式语音识别大模型`
   - `录音文件识别大模型极速版`

![创建应用并勾选能力](/images/getting-started/asr-providers/volcengine-create-app.png)

### 2. 获取 APP ID 与 Access Token

1. 进入服务详情页：[火山引擎语音服务](https://console.volcengine.com/speech/service/10011)
2. 在「服务接口认证信息」中复制 `APP ID` 与 `Access Token`

![获取 APP ID 与 Access Token](/images/getting-started/asr-providers/volcengine-credentials.png)

### 3. 在说点啥中配置

1. 打开 `设置 → 智能 → 语音识别设置`
2. 选择 **Volcengine（火山引擎）**
3. 将 `APP ID` 填入 `X-Api-App-Key`
4. 将 `Access Token` 填入 `X-Api-Access-Key`
5. 在「识别模型」中直接选择要使用的豆包模型：
   - 流式（边说边出字，网络需较稳定）：`豆包流式语音识别 2.0`（默认）、`豆包流式语音识别 1.0`
   - 非流式（录音结束后上传完整音频）：`豆包普通文件识别 2.0`、`豆包普通文件识别 1.0`、`豆包极速文件识别 1.0`（速度更快）

![在应用内填写凭证](/images/getting-started/asr-providers/volcengine-app-settings.png)

::: tip 提示
若创建应用时已同时开通流式与录音文件识别，二者使用同一套密钥，无需重复获取。
:::

## ElevenLabs

ElevenLabs 使用 `scribe_v3` 进行非流式识别，使用 `scribe_v3_live` 进行流式识别。

### 获取 API Key

1. 进入 API Keys 页面：[ElevenLabs API Keys](https://elevenlabs.io/app/settings/api-keys)
2. 点击 Create Key
3. 为 Key 开启 `Speech to Text` 权限

![创建 Key](/images/getting-started/asr-providers/elevenlabs-create-key.png)
![开启 Speech to Text 权限](/images/getting-started/asr-providers/elevenlabs-stt-permission.png)

<a id="openai-兼容接口"></a>

## OpenAI（兼容接口） {#openai-compatible-endpoints}

OpenAI 供应商支持使用 OpenAI 格式的 ASR 端点（也可填写兼容 OpenAI Audio Transcriptions、Chat Completions 或 Realtime 的第三方端点）。

1. 在 `设置 → 智能 → 语音识别设置` 选择 **OpenAI**
2. 通过「新增渠道」建立一个或多个 OpenAI ASR 配置，用于区分官方接口、代理接口或不同模型
3. 填写：
   - `ASR 端点`（如 `https://api.openai.com/v1/audio/transcriptions`、`https://api.openai.com/v1/chat/completions` 或兼容端点）
   - `API Key`（请求自动携带，无需额外配置）
   - `模型名称`（如 `gpt-4o-mini-transcribe` / `whisper-1`）
4. 如果端点是多模态 Chat Completions 接口，开启「使用 Completions 接口」，并按需填写自定义 Prompt
5. 如果端点支持 Realtime API，可开启「启用流式识别（Realtime）」以边说边显示结果

![OpenAI 配置示例](/images/getting-started/asr-providers/openai-settings.png)

::: tip 选择哪种 OpenAI 接口
`audio/transcriptions` 适合标准转写模型；`chat/completions` 适合支持音频输入的多模态模型；Realtime 适合需要边说边出字的流式体验。需要确认你的 OpenAI 渠道支持哪种调用方式。
:::

::: info 自定义兼容端点
使用自定义兼容的 `audio/transcriptions` 端点时，说点啥会上传 WAV 音频以提高兼容性；此时「上传音频前压缩」不会对该 OpenAI 自定义转写端点生效。
:::

## OpenRouter

OpenRouter 供应商用于通过 OpenRouter 调用兼容的 ASR / 多模态转写模型，目前以非流式方式使用。

1. 进入 OpenRouter 控制台创建 API Key：[OpenRouter Keys](https://openrouter.ai/settings/keys)
2. 在 `设置 → 智能 → 语音识别设置` 中选择 **OpenRouter**
3. 填写：
   - `ASR Endpoint`（通常保持默认或填写兼容的 `/audio/transcriptions` 端点）
   - `OpenRouter API Key`
   - `模型`（例如 `qwen/qwen3-asr-flash-2026-02-10`）
4. 保存后可先到 `设置 → 输入 → 录音测试` 验证是否可用

<a id="阿里云百炼-dashscope-qwen"></a>

## 阿里千问（Alibaba Qianwen，原 DashScope） {#alibaba-qwen}

识别精度不错、性价比高；支持非流式，流式部分支持。应用内该供应商名称已由「DashScope（阿里云百炼）」更名为**阿里千问（Alibaba Qianwen）**，提供中国大陆、国际与自定义三种选择。

### 1. 创建并复制 API Key

1. 进入 API Key 页面：[阿里千问开放平台](https://platform.qianwenai.com/home/api-keys)
2. 创建并复制 API Key

### 2. 在说点啥中配置

1. 打开 `设置 → 智能 → 语音识别设置`，选择 **阿里千问（Alibaba Qianwen）**
2. 填入 API Key 并保存
3. 在「请求端点」中选择区域：中国大陆（`maas.qianwenaiapi.com`，默认）、国际（`maas.qwencloudapi.com`），或选择「自定义」
4. 选择「自定义」后，在「自定义端点」中填写自建服务或代理地址。API Key 与其它端点共用同一输入框，切换端点时会保留已填写的 Key
5. 根据需要选择模型：
   - 流式：`Qwen-Audio-3.0-ASR-Flash-Streaming`（默认）、`Qwen-Audio-3.1-ASR-Flash-Streaming`、`Qwen-Audio-3.1-ASR-Flash-Message`、`Fun-ASR-Realtime`、`Qwen3-ASR-Flash-Realtime`
   - 非流式：`Qwen-Audio-3.0-ASR-Flash`（默认）、`Qwen-Audio-3.1-ASR-Flash`、`Fun-ASR-Flash`、`Qwen3-ASR-Flash`、`Qwen3.8-Omni-Flash`、`Qwen3.5-Omni-Flash`、`Qwen3.5-Omni-Plus`

## 腾讯云 ASR（Tencent Cloud ASR） {#tencent-cloud-asr}

腾讯云语音识别支持**实时流式识别**与**录音文件识别（极速版）**两条路径，通过「识别引擎」切换：前者边说边出字，后者在录音结束后一次性上传识别。

### 1. 开通服务并创建密钥

1. 进入语音识别控制台并开通后付费服务：[腾讯云语音识别控制台](https://console.cloud.tencent.com/asr)
2. 进入访问管理 CAM 的 API 密钥页面：[API 密钥管理](https://console.cloud.tencent.com/cam/capi)
3. 新建密钥并复制 `SecretId` 与 `SecretKey`
4. 进入[腾讯云账号中心](https://console.cloud.tencent.com/developer)查看当前用户的 `AppId`，并复制

### 2. 在说点啥中配置

1. 打开 `设置 → 智能 → 语音识别设置`，选择 **腾讯云 ASR**
2. 填入 `AppId`、`SecretId`、`SecretKey`
3. 在「识别引擎」中选择类型：
   - 流式：`Hy ASR（流式）`、`大模型流式语音识别 2.0`、`大模型流式语音识别 1.0`、`普通流式语音识别`（默认）
   - 非流式：`大模型录音文件识别极速版`、`普通录音文件识别极速版`
4. 在「识别语言」中选择语言。

## Gemini

Gemini 支持 Gemini 原生多模态与 Transcribe API 两种调用模式；Transcribe API 除文件转写外，还可通过 Live API 进行流式识别。

1. 进入 API Keys 页面：[Google AI Studio](https://aistudio.google.com/api-keys)
2. 创建并复制 Key
3. 在 `设置 → 智能 → 语音识别设置` 中选择 **Gemini** 并填写配置

![创建 Gemini Key](/images/getting-started/asr-providers/gemini-api-key.png)

### 调用模式

在「调用模式」中选择：

- **Gemini 原生多模态**：使用 Gemini 多模态模型进行非流式音频转写。填写 Endpoint、API Key、识别模型（默认 `gemini-2.5-flash`）和可选的转录提示词后即可使用；开启「最低思考强度」可以获得更快、更接近原文的结果。
- **Transcribe API**：使用 Gemini Transcribe 专用转写接口，同时支持非流式与流式模型：
  - **识别模型**：内置 `gemini-3.5-transcribe`（默认，非流式）、`gemini-transcribe-1`（非流式）、`gemini-3.5-transcribe-live`（流式）和 `gemini-transcribe-live-1`（流式），也可以填写自定义模型 ID。填写自定义模型时，可按模型能力开启或关闭「Live API」流式开关。
  - **识别语言**：支持多选常见语言或填写自定义语言代码，留空时由服务端自动识别。
  - **Smart 润色**：开启后会自动移除语气词、纠正口误并整理格式（可能会改写部分措辞）；关闭时则尽量保持逐字转录。

## MiMo（小米） {#mimo-xiaomi}

MiMo 供应商支持 `mimo-v2.5-asr` 与 `mimo-v2.5` 音频理解模型，适合希望尝试小米 MiMo 转写效果的用户。

1. 准备 MiMo API Key（两种方案按需选择）：
   - Token Plan：套餐在 [MiMo 套餐管理](https://platform.xiaomimimo.com/console/plan-manage) 开通，Key 在 [API Key 管理](https://platform.xiaomimimo.com/console/api-keys) 创建
   - 按量付费：在 [API Key 管理](https://platform.xiaomimimo.com/console/api-keys) 创建 Key，并确认账户已充值
2. 在 `设置 → 智能 → 语音识别设置` 中选择 **MiMo**
3. 选择请求端点：
   - Token Plan（中国大陆 / 新加坡 / 欧洲）
   - 按量付费
   - 自定义端点
4. 填写当前端点对应的 MiMo API Key。不同端点预设会分别保存 Key，切换端点时请确认当前槽位已配置
5. 选择模型、识别语言（自动 / 中文 / 英文）
6. 使用 `mimo-v2.5` 音频理解模型时，可填写 System Prompt；如不需要推理过程，可开启「禁用推理」

## Soniox

Soniox 支持流式与非流式；流式稳定性较好。

### 获取 API Key

1. 登录控制台：[Soniox Console](https://console.soniox.com)
2. 在项目侧边栏进入 `API keys`
3. 创建并复制 API KEY

![进入 API keys](/images/getting-started/asr-providers/soniox-nav.png)

### 识别模式

在 Soniox 设置中通过「识别模式」选择端点检测行为：

- **低延迟**：更快的端点检测，适合实时输入
- **默认**：平衡延迟与准确率
- **高精度**：更敏感的端点检测，适合对准确率更敏感的场景

## StepAudio {#stepaudio}

StepAudio 是阶跃星辰提供的在线 ASR 服务，支持非流式和流式两种识别方式。

1. 打开 [StepFun 控制台](https://platform.stepfun.com/)，按控制台入口进入 API Key 页面，创建并复制 Key
2. 在 `设置 → 智能 → 语音识别设置` 中选择 **StepAudio**
3. 选择请求端点（**按量付费**、**Coding Plan** 或 **自定义**）。如果选择「自定义」，请分别填写非流式 Endpoint 和以 `wss://` 开头的流式 Endpoint
4. 填入当前端点对应的 `StepFun API Key`。不同端点预设会分别保存 Key，切换端点后请重新确认
5. 选择模型（`stepaudio-2.5-asr` 为默认非流式模型，另有 `stepaudio-3-asr-max`、流式模型 `stepaudio-2.5-asr-stream` 或自定义模型 ID），再设置识别语言和是否开启 ITN

## 智谱 GLM {#zhipu-glm}

智谱 GLM 供应商简单易用、价格较低，通常为非流式。

1. 进入控制台获取 API Key：[智谱 BigModel 控制台](https://bigmodel.cn/usercenter/proj-mgmt/apikeys)
2. 将 Key 填入说点啥对应的智谱配置项

## Cohere {#cohere}

Cohere Transcribe 在说点啥中以非流式文件识别方式使用。

1. 登录 [Cohere Dashboard](https://dashboard.cohere.com/api-keys)，创建并复制 Trial API Key
2. 打开 `设置 → 智能 → 语音识别设置`，选择 **Cohere**
3. 填入 `Cohere API Key`
4. 选择模型：
   - `cohere-transcribe-03-2026`：通用多语言模型
   - `cohere-transcribe-arabic-07-2026`：阿拉伯语 / 英语模型
5. 选择与语音匹配的识别语言；若填写自定义模型 ID，请同时确认该模型接受所选语言代码

::: tip 免费限制
Cohere Trial API Key 限制为 5 RPM（每分钟请求数）。
:::

::: tip 语言选择
通用模型支持中文、英语、阿拉伯语、日语、韩语及多种欧洲语言；阿拉伯语模型仅提供阿拉伯语和英语选项。
:::

## DeepSeek ASR {#deepseek-asr}

DeepSeek ASR 使用非流式文件识别：录音结束后上传完整音频并返回转写结果。该配置只需要 DeepSeek ASR API Key，不提供模型或识别语言选项；识别语言由服务自动判断。

1. 在 [DeepSeek 开放平台](https://platform.deepseek.com/api_keys) 创建 API Key
2. 打开 `设置 → 智能 → 语音识别设置`，选择 **DeepSeek**
3. 填入 DeepSeek ASR API Key 并保存

::: warning 注意
DeepSeek ASR 的 API Key 与 AI 后处理使用的 DeepSeek 凭证分别配置。
:::

<a id="本地模型配置指南"></a>

## 本地模型配置指南 {#local-model-setup}

本地模型适合隐私优先与离线使用。不同模型在速度、效果、是否流式上各有取舍。

### 模型选择建议

- **SenseVoice（推荐）**：非流式；轻量速度快、均衡；支持语言设置
- **FunASR Nano**：非流式；支持语言选择、原生 ITN，并提供 MLT Nano 多语言变体
- **Qwen3-ASR（推荐）**：非流式；本地 0.6B / 1.7B 模型，中文效果较好
- **Parakeet**：非流式；V3 适合多种欧洲语言，V2 适合英语
- **GigaAM**：非流式；v3 俄语，v4 俄语与英语，含标点（v4 含大小写）
- **FireRedASR V2**：非流式 / 伪流式；替代旧版 TeleSpeech，支持中英本地识别
- **X-ASR（推荐）**：本地流式；中英 480ms 模型，支持线程数、模型卸载策略与可选 ITN

### 在应用内下载（推荐） {#download-in-app}

1. 选择本地模型供应商（如 SenseVoice / X-ASR）
2. 在模型管理页选择版本并点击下载
3. 如已授予通知权限，可在通知栏查看下载与解压进度

如果 GitHub 下载速度较慢，可在 `设置 → 其他设置 → GitHub 下载镜像` 添加自己的镜像前缀。镜像用于应用内 GitHub 下载，下载时会在前缀后拼接完整 GitHub 链接。

下载被取消或网络中断时，未完成的下载任务会暂存在本机；再次下载同一模型时会尝试从断点继续。缓存最长保留 7 天，总占用上限约 2 GB，超过限制时会优先清理较旧文件。若下载源不支持断点续传，应用会自动重新下载完整文件。

::: tip 减小首次识别等待
本地模型首次加载可能需要几秒钟。各本地供应商均支持「积极加载模型」选项：开启后会在键盘或悬浮球首次显示时提前加载模型，减小首次识别时的等待时间。
:::

![模型管理页下载与进度](/images/getting-started/asr-providers/local-models-download.png)

### 通过本地文件导入（可选）

如果你偏好通过本地文件添加模型，可先下载 ZIP，再在模型管理页选择“从本地导入”。

::: info 模型直链
以下为 `BiBi-Keyboard` 模型 ZIP 直链；如遇到 404/下载慢，请前往 [模型库（Releases: models）](https://github.com/BryceWG/BiBi-Keyboard/releases/tag/models) 或使用 GitHub 镜像站下载。
:::

#### SenseVoice（非流） {#sensevoice}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- small-int8（约 153MB）：[sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.zip)
- small-fp32（约 980MB）：[sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.zip)

#### X-ASR（流式） {#x-asr}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- 中英 480ms（约 530MB）：[sherpa-onnx-streaming-x-asr-480ms-zh-en.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-streaming-x-asr-480ms-zh-en.zip)

#### FireRedASR V2（非流 / 伪流） {#fireredasr}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- Zh + En CTC int8（约 740MB）：[sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25.zip)

#### FunASR Nano（非流） {#funasr-nano}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- int8（约 690MB）：[sherpa-onnx-funasr-nano-int8-2025-12-30.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-funasr-nano-int8-2025-12-30.zip)
- MLT Nano int8（约 690MB）：[sherpa-onnx-funasr-mlt-nano-int8-2026-03-21.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-funasr-mlt-nano-int8-2026-03-21.zip)

#### Qwen3-ASR（非流） {#qwen3-asr}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- 0.6B int8（约 806MB）：[sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25.zip)
- 1.7B int8（约 2.0GB）：[sherpa-onnx-qwen3-asr-1.7B-int8-2026-08-04.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-qwen3-asr-1.7B-int8-2026-08-04.zip)

#### GigaAM（非流） {#gigaam}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- GigaAM v3 Russian：[sherpa-onnx-nemo-transducer-punct-giga-am-v3-russian-2025-12-16.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-transducer-punct-giga-am-v3-russian-2025-12-16.zip)
- GigaAM v4 Russian & English（约 236MB）：[sherpa-onnx-nemo-transducer-punct-giga-am-v4-ru-en-2026-11-28.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-transducer-punct-giga-am-v4-ru-en-2026-11-28.zip)

#### Parakeet（非流） {#parakeet}

应用内下载见[在应用内下载](#download-in-app)，下面的 ZIP 直链用于手动导入。

- 0.6B V3 int8（约 456MB）：[sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.zip)
- 0.6B V2 int8（约 451MB）：[sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.zip)

<a id="通用标点模型-可选"></a>

#### 通用标点模型（可选） {#punctuation}

- int8（约 59MB）：[sherpa-onnx-punct-ct-transformer-zh-en-vocab272727-2024-04-12-int8.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-punct-ct-transformer-zh-en-vocab272727-2024-04-12-int8.zip)
