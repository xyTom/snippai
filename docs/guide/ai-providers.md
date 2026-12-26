# Connect a Model

Snippai uses an AI model to recognize captures and text. Open **Settings → Models** and connect one in any of these ways:

- [Sign in with ChatGPT or OpenRouter](#sign-in-to-use). You don't need an API key.
- [Add an API key](#add-an-api-key) from OpenAI, Claude, Gemini or another provider.
- [Run a model on your computer](#run-a-model-on-your-computer) with Ollama or LM Studio.
- [Turn on Snippai's free model](#the-free-snippai-model), which has limited usage.

You can connect as many as you like. The one you connected last becomes the model in use.

## Sign in to use

### ChatGPT

Uses your ChatGPT plan instead of an API key.

1. Click **Continue with ChatGPT**.
2. Sign in to ChatGPT in your browser and allow Snippai to use your plan.
3. Return to Snippai. The models available to your plan are now in the model list.

To check your usage or set a limit for Snippai, choose **Manage usage** from the **…** menu next to **ChatGPT**, or open the [usage page in ChatGPT's settings](https://chatgpt.com/settings/usage). The **…** menu also refreshes the list of models and signs you out.

### OpenRouter

One account for models from many companies, paid with your OpenRouter credits. Click **Connect** and approve Snippai in your browser. OpenRouter creates a key for Snippai, so there is nothing to copy.

## Add an API key

1. Under **Add with an API key**, choose a provider: OpenAI, Claude, Gemini, DeepSeek, Qwen, Kimi, GLM, Doubao, SiliconFlow, Grok or Mistral.
2. If **China** and **International** are shown, choose the platform you created your key on. Keys for one don't work on the other.
3. Paste your key. If you don't have one yet, click **Get a key** to open the provider's website.
4. Snippai lists the models and selects one for you. Select others if you prefer. If a model is not listed, type its ID.
5. Click **Add**. Snippai tests the provider with a short request and tells you whether it responded.

Gemini has a free tier. What you send while using it may be used to improve Google's products.

### Other providers

Choose **Other** for any service, gateway or server of your own with an **OpenAI-compatible** API. Enter its **Base URL**, for example `https://api.example.com/v1`, and its API key if it needs one.

Under **Advanced**, you can change the name shown in Snippai, the base URL of a provider from the list, and the organization ID. Most providers work without changing these.

## Run a model on your computer

1. Install and start [Ollama](https://ollama.com/download) or [LM Studio](https://lmstudio.ai), and download a model that can read images. In LM Studio, also start its local server.
2. In Snippai, choose **Ollama** or **LM Studio** under **Add with an API key**. You don't need a key.
3. Select the model and click **Add**.

## The free Snippai model

**Snippai** in the list of model providers is a free model with limited usage. It needs no account or key: use its switch to turn it on.

It is off until you turn it on. In earlier versions it was called **Auto** and always on; updating from one of them turns it off.

## Choose a model

Click the name of the current model at the bottom of the sidebar in the main window to choose another one. The models of every provider that is turned on are listed, and you can search them. The model you choose is used for all apps. When something goes wrong, you can also **change the model** right on the result card.

If no model is connected, the sidebar shows **Connect a model** instead.

Screenshot recognition requires a model that supports **image input** (vision). **Automatic selection** and some apps also require **tool calling** (function calling); if the model doesn't support it, choose the app manually. [Selected or pasted text](/guide/capture#process-selected-text) is sent as text only, so text-only models work too.

## Manage providers

In **Settings → Models**, use the switch next to a provider to turn it off without removing it. Use its **…** menu to edit, test, move or delete it.

## Notes on keys and privacy

- API keys and your ChatGPT sign-in are encrypted using your operating system's secure storage and kept locally on your device. They are never uploaded to Snippai's services. If secure storage is unavailable, new ones last only until you quit Snippai.
- Older plaintext keys are migrated when secure storage is available. While that migration is pending, changes to General settings, Shortcuts, and model providers last only for the current session; the settings page says so. Restore secure storage or remove the older keys to save those settings permanently.
- The screenshot or source text you analyze is sent to the provider of the model you use, under its terms.

## Related

- [Apps](/guide/recognition-modes) — what you can do with the model you choose
- [FAQ](/guide/faq#ai-recognition) — fixes for sign-in, connection and region errors
