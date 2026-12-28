---
description: "How to sign up, get API keys and configure each speech recognition provider in BiBi Keyboard, including Volcengine, SiliconFlow, Qwen, OpenAI, Soniox, DeepSeek and local models"
---

# ASR Provider Setup

This page covers how to register, obtain credentials, and configure ASR providers in BiBi Keyboard (说点啥).

## Before you start

- Open `Settings → Smart → Speech Recognition Settings` and select your provider under "Speech Recognition Provider".
- In "Speech Recognition Provider Management", open **Provider Management** and **Plugin Market** to install, manage, and update extension plugins; see [Plugins & Plugin Market](/en/features/plugins).
- Cloud providers usually require an `API Key` / `Access Token`.
- Local models require downloading/importing model files (first load may take a few seconds).

::: warning Security
API keys and access tokens are sensitive. Do not share them publicly. If you suspect leakage, revoke the key/token immediately and create a new one.
:::

## Provider overview

| Provider                                                                                   | Type  | Streaming  | Best for                                             |
| ------------------------------------------------------------------------------------------ | ----- | ---------- | ---------------------------------------------------- |
| **SiliconFlow**                                                                            | Cloud | ❌         | Beginner-friendly, low cost                          |
| **Volcengine**                                                                             | Cloud | ✅/❌      | Low-latency, real-time streaming                     |
| **ElevenLabs**                                                                             | Cloud | ✅/❌      | High accuracy (model-dependent)                      |
| **OpenAI** (compatible)                                                                    | Cloud | ✅/❌      | OpenAI/compatible file or Realtime transcription     |
| **OpenRouter**                                                                             | Cloud | ❌         | Use an OpenRouter API key with compatible ASR models |
| **Alibaba Qianwen** (formerly DashScope)                                                    | Cloud | ✅/❌      | Balanced accuracy and cost                           |
| **Tencent Cloud ASR**                                                                      | Cloud | ✅/❌      | Hy ASR (streaming), large-model/standard streaming, and file ASR (Flash) |
| **Gemini**                                                                                 | Cloud | ✅/❌      | Native multimodal or Transcribe API; file and Live API streaming |
| **MiMo (Xiaomi)**                                                                          | Cloud | ❌         | MiMo v2.5 ASR / audio-understanding models           |
| **Soniox**                                                                                 | Cloud | ✅/❌      | Stable streaming, international usage                |
| **StepAudio**                                                                              | Cloud | ✅/❌      | StepFun online ASR supporting non-streaming and streaming, Chinese/English, and ITN |
| **Zhipu GLM**                                                                              | Cloud | ❌         | Simple integration, lower cost                       |
| **Cohere**                                                                                 | Cloud | ❌         | Cohere Transcribe file-based multilingual ASR        |
| **DeepSeek**                                                                               | Cloud | ❌         | Non-streaming file recognition |
| **Local models** (SenseVoice / FunASR Nano / Qwen3-ASR / Parakeet / GigaAM / FireRedASR V2 / X-ASR) | Local | Partial ✅ | Privacy-first, offline usage                         |

## Recommended providers

The provider list in Speech Recognition Settings prioritizes services recommended for the selected **Recommendation language**. It follows the system's preferred language by default, and you can change it at the top of the list.

Recommendations follow these rules:

- **Language-based**: providers suited to the selected **Recommendation language** are shown first. The setting follows the system's preferred language by default, and can be changed at the top of the provider list.
- **Online and local options**: each language includes both online services and local models, so you can choose based on network access, privacy needs, and device performance.
- **List**: each language usually has 3–5 recommended providers.
- **Choice remains open**: recommendations only affect the display order; other providers remain available to configure and use.

## SiliconFlow

SiliconFlow provides a built-in free ASR option (no key required) and paid models (own key).

### Quick start (no API key required)

1. In `Settings → Smart → Speech Recognition Settings`, select **SiliconFlow**
2. Keep the “Free ASR” toggles enabled
3. The free model is `FunAudioLLM/SenseVoiceSmall`; keep it selected

### Use your own API key (optional)

With your own SiliconFlow API key, paid models are also available: `Qwen/Qwen3-Omni-30B-A3B-Instruct`, `Qwen/Qwen3-Omni-30B-A3B-Thinking`, `Qwen/Qwen3-ASR-1.7B`, and the XingChen series (`XingChenAGI/XingChenASR-V3.2`, `XingChenAGI/XingChenASR-V3.2-Ultra`, `XingChenAGI/XingChenGSR-V1.0`).

1. Sign up / log in: https://cloud.siliconflow.cn/
2. Create an API key in the console
3. Paste it into the SiliconFlow section in BiBi Keyboard

![SiliconFlow API key](/images/getting-started/asr-providers/siliconflow-api-key.png)

## Volcengine

Volcengine (Doubao Voice) has strong Chinese recognition and supports both streaming and non-streaming.

### 1. Create an app and enable ASR services

1. Open the console: https://console.volcengine.com/speech/app?opt=create
2. Enable these capabilities:
   - `Streaming Speech Recognition Large Model`
   - `Audio File Recognition Large Model (Express)`

![Create app and enable capabilities](/images/getting-started/asr-providers/volcengine-create-app.png)

### 2. Get APP ID and Access Token

1. Open the service page: https://console.volcengine.com/speech/service/10011
2. Copy `APP ID` and `Access Token` under the credential section

![APP ID and Access Token](/images/getting-started/asr-providers/volcengine-credentials.png)

### 3. Configure in BiBi Keyboard

1. Open `Settings → Smart → Speech Recognition Settings`
2. Select **Volcengine**
3. Paste `APP ID` into `X-Api-App-Key`
4. Paste `Access Token` into `X-Api-Access-Key`
5. Pick a Doubao model directly under `Recognition model`:
   - Streaming (live results, needs a stable network): `Doubao streaming speech recognition 2.0` (default), `Doubao streaming speech recognition 1.0`
   - Non-streaming (uploads the full recording after you stop): `Doubao standard file recognition 2.0`, `Doubao standard file recognition 1.0`, `Doubao turbo file recognition 1.0` (fastest)

![Configure Volcengine in app](/images/getting-started/asr-providers/volcengine-app-settings.png)

::: tip Note
If you enabled both streaming and audio-file recognition when creating the app, they share the same credentials.
:::

## ElevenLabs

ElevenLabs uses `scribe_v3` for file transcription and `scribe_v3_live` for streaming.

### Get an API key

1. Open: https://elevenlabs.io/app/settings/api-keys
2. Create an API key
3. Enable `Speech to Text` permission for the key

![Create ElevenLabs key](/images/getting-started/asr-providers/elevenlabs-create-key.png)
![Enable Speech to Text permission](/images/getting-started/asr-providers/elevenlabs-stt-permission.png)

## OpenAI (compatible endpoints) {#openai-compatible-endpoints}

The OpenAI provider supports OpenAI-format transcription endpoints, plus compatible third-party Audio Transcriptions, Chat Completions, or Realtime endpoints.

1. In `Settings → Smart → Speech Recognition Settings`, select **OpenAI**
2. Use "Add channel" to create one or more OpenAI ASR configurations, for separating official endpoints, proxy endpoints, or different models
3. Fill in:
   - `ASR Endpoint` (e.g. `https://api.openai.com/v1/audio/transcriptions`, `https://api.openai.com/v1/chat/completions`, or a compatible endpoint)
   - `API Key` (sent automatically with requests; no extra configuration needed)
   - `Model name` (e.g. `gpt-4o-mini-transcribe` / `whisper-1`)
4. If the endpoint is a multimodal Chat Completions API, enable `Use Completions API` and optionally fill in a custom prompt
5. If the endpoint supports the Realtime API, enable "Streaming (Realtime)" for live partial results

![OpenAI settings example](/images/getting-started/asr-providers/openai-settings.png)

::: tip Which OpenAI API should I use?
Use `audio/transcriptions` for standard transcription models, `chat/completions` for multimodal models that accept audio input, and Realtime when you need live partial results. You should check the API format with your OpenAI provider.
:::

::: info Custom compatible endpoints
For custom compatible `audio/transcriptions` endpoints, BiBi Keyboard uploads WAV audio to improve compatibility. In this case, "Compress audio before upload" does not apply to that custom OpenAI transcription endpoint.
:::

## OpenRouter

OpenRouter lets BiBi Keyboard call compatible ASR / multimodal transcription models through OpenRouter. It is currently used in non-streaming mode.

1. Create an API key in [OpenRouter Keys](https://openrouter.ai/settings/keys)
2. In `Settings → Smart → Speech Recognition Settings`, select **OpenRouter**
3. Fill in:
   - `ASR Endpoint` (usually keep the default or use a compatible `/audio/transcriptions` endpoint)
   - `OpenRouter API Key`
   - `Model` (for example `qwen/qwen3-asr-flash-2026-02-10`)
4. Save, then use `Settings → Input → Recording Test` to verify the setup

<a id="alibaba-qianwen-formerly-dashscope"></a>

## Alibaba Qianwen (formerly DashScope) {#alibaba-qwen}

Alibaba Qianwen offers good accuracy and cost efficiency, with partial streaming support. In the app, this provider was renamed from "DashScope" to **Alibaba Qianwen**, and you can now choose between Mainland China, International, and a custom endpoint.

### 1. Create an API key

1. Open the API keys page: https://platform.qianwenai.com/home/api-keys
2. Create and copy an API key

### 2. Configure in BiBi Keyboard

1. Open `Settings → Smart → Speech Recognition Settings` and select **Alibaba Qianwen**
2. Paste the API key and save
3. Under **Request endpoint**, choose Mainland China (`maas.qianwenaiapi.com`, default), International (`maas.qwencloudapi.com`), or **Custom**
4. With **Custom**, fill in **Custom endpoint** with your self-hosted service or proxy address. The API key uses the same input for all endpoints and is kept when you switch, so replace it if your custom service needs a different key
5. Choose a model:
   - Streaming: `Qwen-Audio-3.0-ASR-Flash-Streaming` (default), `Qwen-Audio-3.1-ASR-Flash-Streaming`, `Qwen-Audio-3.1-ASR-Flash-Message`, `Fun-ASR-Realtime`, or `Qwen3-ASR-Flash-Realtime`
   - Non-streaming: `Qwen-Audio-3.0-ASR-Flash` (default), `Qwen-Audio-3.1-ASR-Flash`, `Fun-ASR-Flash`, `Qwen3-ASR-Flash`, `Qwen3.8-Omni-Flash`, `Qwen3.5-Omni-Flash`, or `Qwen3.5-Omni-Plus`

## Tencent Cloud ASR {#tencent-cloud-asr}

Tencent Cloud Speech Recognition supports **real-time streaming** and **file-based recognition (Flash)**, selectable through **Recognition engine**: streaming shows results as you speak, while the file path uploads the recording once you stop. 

### 1. Enable the service and create credentials

1. Open the Speech Recognition console and enable the service: https://console.cloud.tencent.com/asr
2. Open the CAM API keys page: https://console.cloud.tencent.com/cam/capi
3. Create a key and copy `SecretId` and `SecretKey`
4. Enter the [Tencent Cloud account center](https://console.cloud.tencent.com/developer) to view your `AppId` and copy it

### 2. Configure in BiBi Keyboard

1. Open `Settings → Smart → Speech Recognition Settings` and select **Tencent Cloud ASR**
2. Enter `AppId`, `SecretId`, and `SecretKey`
3. Choose a **Recognition engine**:
   - Streaming: `Hunyuan Hy ASR (Streaming)` (model `Hy-ASR`; `Hy-ASR-3.0-preview` migrates automatically), `Large model streaming ASR 2.0`, `Large model streaming ASR 1.0`, `Standard streaming ASR` (default)
   - File: `Large model file ASR (Flash)`, `Standard file ASR (Flash)`
4. Choose a **Language**. 

## Gemini

Gemini supports both native multimodal mode and the Transcribe API. The Transcribe API can use file transcription or Live API streaming.

1. Open: https://aistudio.google.com/api-keys
2. Create and copy a key
3. In `Settings → Smart → Speech Recognition Settings`, select **Gemini** and fill in the configuration

![Gemini API key](/images/getting-started/asr-providers/gemini-api-key.png)

### Call mode

Choose under **Call mode**:

- **Gemini native multimodal**: uses a Gemini multimodal model for non-streaming transcription. Fill in the Endpoint, API key, recognition model (default `gemini-2.5-flash`), and optional prompt; enabling **Minimal thinking** produces faster, more literal output.
- **Transcribe API**: uses the dedicated Gemini Transcribe interface and supports both non-streaming and streaming models:
  - **Recognition model**: choose from `gemini-3.5-transcribe` (default, non-streaming), `gemini-transcribe-1` (non-streaming), `gemini-3.5-transcribe-live` (streaming), `gemini-transcribe-live-1` (streaming), or enter a custom model ID. When using a custom model, toggle the **Live API** switch based on whether that model supports streaming.
  - **Recognition language**: pick one or more common languages or enter custom language codes; leave it empty for automatic detection.
  - **Smart polish**: when enabled, removes fillers, fixes speech corrections, and tidies formatting (which may adjust exact wording); when disabled, keeps transcription closer to verbatim.

## MiMo (Xiaomi) {#mimo-xiaomi}

MiMo supports `mimo-v2.5-asr` and `mimo-v2.5` audio-understanding models.

1. Prepare a MiMo API key for the plan you use:
   - Token Plan: manage the plan at [MiMo plan management](https://platform.xiaomimimo.com/console/plan-manage) and create the key at [API key management](https://platform.xiaomimimo.com/console/api-keys)
   - Pay-as-you-go: create the key at [API key management](https://platform.xiaomimimo.com/console/api-keys) and make sure the account is topped up
2. In `Settings → Smart → Speech Recognition Settings`, select **MiMo**
3. Choose an endpoint preset:
   - Token Plan (Mainland China / Singapore / Europe)
   - Pay-as-you-go
   - Custom endpoint
4. Fill in the MiMo API key for the current endpoint. API keys are stored separately per endpoint preset, so re-check the active slot after switching endpoints
5. Choose a model and recognition language (Auto / Chinese / English)
6. For the `mimo-v2.5` audio-understanding model, you can fill in a System Prompt; enable "Disable thinking" if you do not need reasoning output

## Soniox

Soniox supports both streaming and non-streaming; streaming is relatively stable.

### Get an API key

1. Log in: https://console.soniox.com
2. In your project, go to `API keys`
3. Create and copy the API key, then paste it into BiBi Keyboard

![Soniox API keys](/images/getting-started/asr-providers/soniox-nav.png)

### Recognition mode

In Soniox settings, choose the endpoint detection behavior under "Recognition mode":

- **Low latency**: faster endpoint detection, best for realtime input
- **Default**: balances latency and accuracy
- **High accuracy**: more sensitive endpoint detection, best for accuracy-sensitive scenarios

## StepAudio {#stepaudio}

StepAudio is StepFun's online ASR service and supports both non-streaming and streaming recognition.

1. Open the [StepFun console](https://platform.stepfun.com/), go to its API key page, and create a key
2. In `Settings → Smart → Speech Recognition Settings`, select **StepAudio**
3. Choose an endpoint preset (**Pay-as-you-go**, **Coding Plan**, or **Custom**). When using Custom, provide both the non-streaming endpoint and the `wss://` streaming endpoint
4. Paste the `StepFun API Key` for the current endpoint. API keys are stored separately per endpoint preset, so re-check it after switching endpoints
5. Choose a model (`stepaudio-2.5-asr` is the default non-streaming model, alongside `stepaudio-3-asr-max`, streaming `stepaudio-2.5-asr-stream`, or a custom model ID), then select the language and whether to enable ITN

## Zhipu GLM {#zhipu-glm}

Zhipu GLM is simple to integrate and usually used as non-streaming.

1. Get an API key: https://bigmodel.cn/usercenter/proj-mgmt/apikeys
2. Paste it into the Zhipu section in BiBi Keyboard

## Cohere {#cohere}

Cohere Transcribe is used as a non-streaming file recognizer in BiBi Keyboard.

1. Sign in to the [Cohere Dashboard](https://dashboard.cohere.com/api-keys) and create/copy a Trial API key
2. Open `Settings → Smart → Speech Recognition Settings` and select **Cohere**
3. Enter the `Cohere API Key`
4. Choose a model:
   - `cohere-transcribe-03-2026`: general multilingual model
   - `cohere-transcribe-arabic-07-2026`: Arabic/English model
5. Select the language spoken in the recording. If you enter a custom model ID, also verify that the model accepts the selected language code

::: tip Free limit
Cohere Trial API Key is limited to 5 RPM (requests per minute).
:::

::: tip Language selection
The general model offers Chinese, English, Arabic, Japanese, Korean, and several European languages. The Arabic model offers Arabic and English only.
:::

## DeepSeek ASR {#deepseek-asr}

DeepSeek ASR uses non-streaming file recognition: after recording stops, the full audio is uploaded and a transcript is returned.

1. Create an API key on the [DeepSeek platform](https://platform.deepseek.com/api_keys)
2. Open `Settings → Smart → Speech Recognition Settings` and select **DeepSeek**
3. Enter the DeepSeek ASR API key and save

::: warning Note
The DeepSeek ASR key is configured separately from the DeepSeek credential used for AI post-processing.
:::

## Local model setup {#local-model-setup}

Local models are ideal for offline usage and privacy. Each model trades off speed, quality, and streaming support.

### Model selection tips

- **SenseVoice（recommended）**: non-streaming; lightweight fast and balanced; supports language settings
- **FunASR Nano**: non-streaming; language selection, native ITN, and MLT Nano multilingual variant
- **Qwen3-ASR（recommended）**: non-streaming; local 0.6B / 1.7B models, good Chinese recognition, optional rule-based ITN
- **Parakeet**: non-streaming; V3 for several European languages, V2 for English
- **GigaAM**: non-streaming; v3 Russian, v4 Russian and English, with punctuation (and capitalization in v4)
- **FireRedASR V2**: non-streaming / pseudo-streaming; replaces the old TeleSpeech local engine
- **X-ASR（recommended）**: local streaming; Chinese/English 480ms model with thread count, unload policy, and optional ITN

### Download in-app (recommended) {#download-in-app}

1. Select a local provider (e.g. SenseVoice / X-ASR)
2. In the model manager, choose a variant and download
3. If notification permission is granted, you can track download/unzip progress in notifications

If GitHub downloads are slow, add your own mirror prefix under `Settings → Other Settings → GitHub Download Mirrors`. The app appends the full GitHub URL when downloading.

If the download is canceled or interrupted, the incomplete download task is cached locally. Downloading the same model again attempts to resume from that point. Partial downloads are kept for up to 7 days with a total cache limit of about 2 GB; older files are removed first. If the source does not support resuming, the app automatically downloads the full file again.

::: tip Reduce first-recognition latency
Local models may take a few seconds on first load. Every local provider supports an "Aggressive model loading" option: when enabled, the model is preloaded as soon as the keyboard or floating ball is first shown, reducing the wait for the first recognition.
:::

![Download local models in-app](/images/getting-started/asr-providers/local-models-download.png)

### Import from local files (optional)

If you prefer adding models from local files, download the ZIP first, then choose "Import from local" in the model manager.

::: info Direct links
The links below point to `BiBi-Keyboard` model ZIPs. If you see 404 or slow downloads, use the models page (Releases: models) or a GitHub mirror site.

- https://github.com/BryceWG/BiBi-Keyboard/releases/tag/models
  :::

#### SenseVoice (non-streaming) {#sensevoice}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- small-int8 (~153MB): [sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.zip)
- small-fp32 (~980MB): [sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.zip)

#### X-ASR (streaming) {#x-asr}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- Chinese/English 480ms (~530MB): [sherpa-onnx-streaming-x-asr-480ms-zh-en.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-streaming-x-asr-480ms-zh-en.zip)

#### FireRedASR V2 (non-streaming / pseudo-streaming) {#fireredasr}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- Zh + En CTC int8 (~740MB): [sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25.zip)

#### FunASR Nano (non-streaming) {#funasr-nano}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- int8 (~690MB): [sherpa-onnx-funasr-nano-int8-2025-12-30.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-funasr-nano-int8-2025-12-30.zip)
- MLT Nano int8 (~690MB): [sherpa-onnx-funasr-mlt-nano-int8-2026-03-21.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-funasr-mlt-nano-int8-2026-03-21.zip)

#### Qwen3-ASR (non-streaming) {#qwen3-asr}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- 0.6B int8 (~806MB): [sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25.zip)
- 1.7B int8 (~2.0GB): [sherpa-onnx-qwen3-asr-1.7B-int8-2026-08-04.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-qwen3-asr-1.7B-int8-2026-08-04.zip)

#### GigaAM (non-streaming) {#gigaam}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- GigaAM v3 Russian: [sherpa-onnx-nemo-transducer-punct-giga-am-v3-russian-2025-12-16.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-transducer-punct-giga-am-v3-russian-2025-12-16.zip)
- GigaAM v4 Russian & English (~236MB): [sherpa-onnx-nemo-transducer-punct-giga-am-v4-ru-en-2026-11-28.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-transducer-punct-giga-am-v4-ru-en-2026-11-28.zip)

#### Parakeet (non-streaming) {#parakeet}

In-app download: see [Download in-app](#download-in-app); the ZIP links below are for manual import.

- 0.6B V3 int8 (~456MB): [sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.zip)
- 0.6B V2 int8 (~451MB): [sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.zip)

#### Universal punctuation model (optional) {#punctuation}

- int8 (~59MB): [sherpa-onnx-punct-ct-transformer-zh-en-vocab272727-2024-04-12-int8.zip](https://github.com/BryceWG/BiBi-Keyboard/releases/download/models/sherpa-onnx-punct-ct-transformer-zh-en-vocab272727-2024-04-12-int8.zip)
