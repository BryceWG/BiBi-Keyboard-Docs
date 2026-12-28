---
description: "How voice input works in BiBi Keyboard: cloud and local engines, streaming, speaker extraction, segmented recording, backup engines and recognition enhancements"
---

# Voice Input Basics

The core of BiBi Keyboard is high-quality speech recognition. It supports multiple ASR engines and recognition modes, so you can use voice input in any app.

## How It Works

Voice input has three stages:

1. **Recording**: the app records your voice. Depending on settings, it can auto-stop on silence or stop manually.
2. **Recognition**: audio is sent to an ASR engine (cloud or local) and transcribed into text.
3. **Output**: the transcript can optionally be refined by AI post-processing, then inserted into the current editor.

```mermaid
mindmap
  root((Voice input))
    Entry
      BiBi Keyboard
      Floating ball
      External IME
      RecognizerIntent
    Stop
      Manual
      Auto-stop on silence
      Timeout
    Recognition
      Cloud or local
      Streaming or file
      Optional backup engine
    Before insert
      Speech presets
      AI polish
    Insert
```

## Supported ASR Providers

BiBi Keyboard supports the ASR providers below, grouped into cloud and local; you can also install extension plugins from **Provider Management** and **Plugin Market**; see [Plugins & Plugin Market](./plugins.md).

### Cloud ASR

| Provider                          | Streaming | Duration limit (non-streaming) | Notes                                                                                                 |
| --------------------------------- | --------- | ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| **Volcengine**                    | ✅        | 1 hour                         | New users often get free quota; supports bidirectional streaming                                      |
| **SiliconFlow**                   | ❌        | 20 min                         | Built-in free SenseVoiceSmall; own key supports Qwen3-Omni, Qwen3-ASR, and XingChen models |
| **ElevenLabs**                    | ✅        | 20 min                         | High-accuracy English; supports both file and streaming                                               |
| **OpenAI**                        | ✅        | 20 min                         | Default `gpt-4o-mini-transcribe`; supports multiple channels and Realtime streaming                    |
| **Alibaba Qianwen** (formerly DashScope) | ✅ | 5 min | Qwen-Audio-3.0 / Qwen-Audio-3.1 / Fun-ASR / Qwen3-ASR / Qwen3.5-Omni; streaming and non-streaming |
| **Tencent Cloud ASR**             | ✅        | —                              | Hunyuan Hy ASR (streaming), large-model/standard streaming, and file ASR (Flash) |
| **Gemini (Google)**               | ✅/❌     | 4 hours                        | Native multimodal or Transcribe API; file and Live API streaming                                      |
| **Soniox**                        | ✅        | 1 hour                         | Supports multi-language prompts; both streaming and file modes                                         |
| **StepAudio**                     | ✅/❌     | 20 min                         | Non-streaming and streaming models, Chinese/English, and ITN                                           |
| **Zhipu (GLM)**                   | ❌        | 20 min                         | GLM-ASR; supports context prompt parameters                                                            |
| **OpenRouter**                    | ❌        | 20 min                         | Calls compatible ASR / multimodal transcription models through OpenRouter                              |
| **MiMo (Xiaomi)**                 | ❌        | 20 min                         | MiMo v2.5 ASR / audio-understanding models with language selection and System Prompt                    |
| **Cohere**                        | ❌        | 12 min                         | Cohere Transcribe file recognition with general and Arabic-focused models                              |
| **DeepSeek**                      | ❌        | —                              | Non-streaming file recognition with automatic language detection; needs its own DeepSeek ASR API key |

### Local ASR (Offline)

| Provider         | Streaming | Duration limit (non-streaming) | Notes                                   |
| ---------------- | --------- | ------------------------------ | --------------------------------------- |
| **SenseVoice**   | Pseudo ¹  | Unlimited ²                    | Based on sherpa-onnx; multilingual      |
| **FunASR Nano**  | ❌        | Unlimited ²                    | Offline recognition with language selection, native ITN, and MLT Nano multilingual variant |
| **Qwen3-ASR**    | ❌        | Unlimited ²                    | Local 0.6B / 1.7B models, strong Chinese recognition and numeric formatting |
| **Parakeet**     | ❌        | Unlimited ²                    | Local English / European-language recognition |
| **GigaAM**       | ❌        | Unlimited ²                    | Local Russian model; v4 supports Russian and English |
| **FireRedASR V2** | Pseudo ¹ | Unlimited ²                    | Replaces the old TeleSpeech local engine |
| **X-ASR**        | ✅        | Unlimited ²                    | Local streaming recognition with a Chinese/English 480ms model and optional ITN |

::: info Notes
¹ **Pseudo-streaming**: shows partial results based on VAD segmentation, but it is not true real-time streaming.

² Neither streaming nor local non-streaming recognition has a fixed duration limit.
:::

The "Duration limit (non-streaming)" column is the audio length a single request can handle. It does not represent provider billing limits or total free quota. For example: Volcengine often provides ~20 hours of free quota for new users; SiliconFlow provides a built-in free ASR service with no total duration quota. For other providers, check their consoles for quota/billing.

For provider sign-up, configuration steps and local model downloads, see [First Setup](/en/getting-started/first-setup) and [ASR Providers](/en/getting-started/asr-providers).

## Cloud vs Local

### Advantages of cloud ASR

- **Higher accuracy**: large cloud models often perform better
- **Multilingual**: better for code-switching, dialects, and more languages
- **No maintenance**: no model download; updates are handled by the provider

### Advantages of local ASR

- **Fully offline**: no network required; privacy-friendly
- **Lower latency**: no network transfer
- **No data usage**: good for limited networks
- **No API quota**: no need to worry about API costs and limits

## Streaming vs Non-streaming

### Streaming recognition

**How it works**: upload audio while recording, and get partial results in real time.

**Pros**:

- ✅ real-time feedback
- ✅ no duration limit
- ✅ lower latency

**Supported engines**:

- Cloud: Volcengine, Tencent Cloud ASR, Soniox, Alibaba Qianwen (formerly DashScope), ElevenLabs, OpenAI Realtime, Gemini Transcribe Live, StepAudio (streaming model)
- Local: X-ASR

### Non-streaming recognition (file upload)

**How it works**: upload the whole audio file after recording stops.

**Pros**:

- ✅ potentially higher quality (global analysis on full audio)
- ✅ simpler and stable
- ✅ supports more providers

**Cons**:

- ⚠️ each request has an audio limit; long recordings are segmented automatically (see below)
- ⚠️ recognition starts only after recording stops

To reduce waiting time on long recordings, **both online and local non-streaming recognition support progressive segmented recognition**: the system detects natural pauses during recording, divides the audio into separate segments, and progressively sends them for recognition in the background. When recording stops, only the trailing segment needs final processing, delivering text much faster.

::: tip Suggestions

- For providers that support both modes, switch under `Settings → Smart → Speech Recognition Settings → Speech Recognition Provider → [provider]`.
- Streaming is great for long recordings and low-latency feedback.
- File mode is great for short audio when accuracy matters more.
  :::

## Speaker Extraction (Isolate the Target Speaker)

BiBi Keyboard offers an **Audio quality optimization** option that uses a voiceprint during recording to isolate the target speaker and reduce interference from other voices. Processing runs locally before recognition.

1. Open `Settings → Input → Input Settings → Audio & External Link`
2. Under **Audio quality optimization**, choose **Speaker extraction**; **Speaker extraction settings** then appears
3. Download or import a model:
   - **Official INT8**: about 66.4 MiB, recommended for faster CPUs
   - **Distilled INT8**: about 27.3 MiB, lightweight model
4. In a quiet place, read aloud for 5–10 seconds to record your personal voice sample. The recording stays on this device; adjust the model unload policy as needed
5. Return to the keyboard or floating ball and record as usual

::: warning Note
Speaker extraction reduces interference from other voices, but may slightly reduce recognition quality in quiet environments. If results are worse, switch **Audio quality optimization** back to **Off**.
:::

## Segmented Recording

For non-streaming engines, if a recording exceeds the app's single-segment limit for that provider, BiBi Keyboard automatically performs **segmented recording**.

### How it works

```mermaid
flowchart TD
  rec[Non-streaming recording] --> check{Segment can be cut?}
  check -->|yes| split[Cut segment and recognize in background]
  split --> rec
  check -->|no| wait{Recording stopped?}
  wait -->|no| rec
  wait -->|yes| last[Recognize the last segment]
  split --> merge[Concatenate segments in order]
  last --> merge
  merge --> out[Insert the full text]
```

1. **Auto split**: when a sentence pause is detected (or the current segment reaches its cap), the segment is cut
2. **Background recognition**: cut segments are recognized in background while recording continues
3. **Seamless UX**: UI stays in recording state without noticeable interruption
4. **Merge results**: transcripts are concatenated in order


## Backup ASR Engine (Parallel Primary/Backup)

If your primary ASR occasionally times out or fails, you can enable a **backup ASR engine**. BiBi Keyboard records only once, then decides whether to run the backup in parallel or use lazy local fallback based on the selected engines and settings. If primary returns a usable result in time, it uses primary; otherwise it falls back to the backup result.

```mermaid
flowchart TD
  start[Start recognition] --> backupOn{Backup enabled and different?}
  backupOn -->|no| primaryOnly[Primary engine only]
  backupOn -->|yes| kind{Backup is a local model?}
  kind -->|no| parallel[Primary and backup run together]
  kind -->|yes| resid{Local backup mode}
  resid -->|Keep resident| parallel
  resid -->|On demand| lazy[Wait for primary, then start local backup]
  parallel --> pick[Use primary if it returns in time, otherwise backup]
  lazy --> pick
  primaryOnly --> result[Recognized text]
  pick --> result
```

### How to enable

1. Open `Settings → Smart → Speech Recognition Settings`
2. Find "Backup speech recognition engine" and enable "Enable backup engine"
3. Tap "Backup provider" and choose a provider different from your primary one
4. Make sure the backup provider is also configured (API key / local model files, etc.)
5. If your primary provider is a local or slower model, tune "backup timeout sensitivity" to switch to backup results earlier or later
6. If the backup provider is a local model, choose "On demand" or "Keep resident" under "Local backup mode"

### Local backup mode

| Mode | Description | Best for |
| ---- | ----------- | -------- |
| **On demand** | Default. Loads the local backup model only when needed, then releases it after idle time | Occasional backup use, large local models, lower memory usage |
| **Keep resident** | Keeps the local backup model ready so fallback can start faster | Frequent local backup use, enough device memory, less first-use waiting |

::: warning Notes
Online backup engines may still trigger extra API requests/cost. Local backup engines may use more memory; choose "Keep resident" only when your device has enough RAM.
:::

## Switching IME After Input

Voice input is often used in chat apps, where you usually want to switch back to your favorite keyboard for quick edits. The related toggles live in `Settings → Input → Input Settings → Input Behavior`:

- **Switch to specified IME after input**: once recognition (and optional AI post-processing) finishes and the preview text is settled, BiBi Keyboard switches to the IME chosen under `Target IME`; if none is set, it switches to the previously used IME. Empty results do not trigger a switch.
- **Switch to specified IME when hidden**: when the BiBi Keyboard panel is hidden, it switches to the specified IME (or the previous IME if unset), handy for occasional voice input.

## Local Punctuation (Optional)

FireRedASR V2 can add punctuation with an extra **shared punctuation model**. If the model is missing, recognition still works, but results may look more "spoken" (less punctuated).

1. Open `Settings → Smart → Speech Recognition Settings`
2. Go to the `FireRedASR V2` section
3. Under the punctuation model section, tap "Download model" (or import the ZIP)

::: tip Download source
When downloading local models, you can choose a download source and see latency. Picking a lower-latency source is usually more stable.
:::

## Recognition Enhancements (Optional)

- **Continuous recording while visible**: `Settings → Input Settings → Continuous recording while visible`. BiBi Keyboard records locally while the keyboard or floating ball is visible so recognition can start faster after you press the mic, reducing recording latency; audio before the trigger is not uploaded.
- **Compress audio before upload**: `Settings → Input → Input Settings → Audio & External Link → Compress audio before upload`. For supported online non-streaming providers, audio is encoded as M4A/AAC, OGG Opus, or WAV before upload to reduce request size and waiting time; custom compatible OpenAI transcription endpoints use WAV for better compatibility.
- **Remove trailing punctuation and emoji**: `Settings → Input Settings → Remove trailing punctuation and emoji`. Set a word/character threshold so short results drop trailing punctuation/emoji while longer text keeps its ending.

## Recognition History & Metrics

You can view history records in `Settings → Smart → Recognition History`. History sources include:

- **Keyboard input**
- **Floating ball input**
- **External input** (for example, via external IME linking, IME Bridge, or Android system speech recognition)

Each record shows basic info (provider, source, AI processing status, word count, audio duration). When available, it also shows these elapsed-time metrics:

- **Total elapsed time**: end-to-end time from recording start to final text commit.
- **Recognition elapsed time**: ASR-stage processing time.
- **AI post-processing elapsed time**: shown when AI post-processing is enabled and attempted.

Newer records also provide a **elapsed time timeline** in the history details, breaking down elapsed time by stage (audio input, speech recognition, post-processing, AI polish, text delivery). Records created by earlier versions do not store stage timings.

### Failed records and retries

Records that failed, timed out, or were canceled are also kept in history, with the failure reason shown (such as invalid credentials, microphone in use, network unavailable, or recognition timeout). Records that still have their recording audio can be re-recognized or re-polished.

### In-keyboard recognition history

If you add the "Recognition history" extension button in the custom keyboard layout, you can open a history panel directly inside the keyboard:

- Tap an entry to insert its text into the current input field
- **Swipe right** on an entry: polish again (requires a configured LLM and usable text)
- **Swipe left** on an entry: recognize again (requires the recording audio to be kept for that entry)

Recognition History also links to [API Log and Recording Test](/en/advanced/diagnostics), where you can inspect ASR / LLM call summaries, local model loading records, and current recording-test results.

## Calls from Other Apps

In addition to using BiBi Keyboard or the floating ball directly, other apps can invoke BiBi Keyboard through Android's standard speech recognition interfaces (`SpeechRecognizer` and `RecognizerIntent`) or through external IME linking. All of these entry points follow your active ASR provider and AI post-processing settings. See [External Integrations → System Speech Recognition](/en/advanced/aidl-integration#system-speech-recognition).

You can also enable the [Remote Speech Service & API](/en/advanced/remote-asr-server) to use BiBi Keyboard as a standard speech recognition service channel that external tools, clients, or scripts supporting the OpenAI-compatible API or BiBi streaming protocol can connect to directly.

## Related

- [Floating Ball](./floating-ball.md) - voice input anywhere
- [AI Post-processing](./ai-postprocess.md) - refine transcripts with LLM
- [Recording Modes](./recording-modes.md) - press-and-hold vs tap-to-toggle
- [Auto-stop on Silence](./vad.md) - stop recording automatically
