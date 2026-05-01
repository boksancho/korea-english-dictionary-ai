import { storage } from '@wxt-dev/storage'

export default defineBackground(() => {
  async function updateBadgeFromStorage() {
    const isActive = await storage.getItem<boolean>("local:isActive")
    const caption = isActive === true ? 'On' : 'Off'
    chrome.action.setBadgeText({"text": caption });
  }

  updateBadgeFromStorage();

  chrome.runtime.onStartup.addListener(async () => {
    await updateBadgeFromStorage();
  });

  chrome.runtime.onInstalled.addListener(async () => {
    await updateBadgeFromStorage();
  });

  /// Built-in AI lookup (Chrome Gemini Nano / Edge Phi Silica via Prompt API)
  async function lookupWordOnWindowAi(word: string): Promise<string> {
    const languageModel = (globalThis as any).LanguageModel ?? (globalThis as any).ai?.languageModel
    if (!languageModel) throw new Error('Built-in AI language model not available')
    const availabilityResult = typeof languageModel.availability === 'function'
      ? await languageModel.availability()
      : (await languageModel.capabilities())?.available
    if (availabilityResult === 'no' || availabilityResult === 'unavailable') {
      throw new Error('Built-in AI model not available on this device')
    }
    const session = await languageModel.create({
      systemPrompt: 'Translate English words to Korean. Reply with ONLY the Korean translation(s), nothing else. No sentences, no explanations, no punctuation except commas.'
    })
    const result = await session.prompt(`Translate to Korean. Reply with the Korean translation only, one or a few words maximum: "${word.toLowerCase()}"`)
    session.destroy()
    return result
  }

  chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
    if (request.action === 'lookupBuiltinAI') {
      lookupWordOnWindowAi(request.word)
        .then(result => sendResponse({ result }))
        .catch(err => sendResponse({ error: err.message }))
      return true // keep channel open for async response
    }
  })

  storage.watch<boolean>('local:isActive', (newValue) => {
    const caption = newValue === true ? 'On' : 'Off'
    chrome.action.setBadgeText({"text": caption });
  })
})
