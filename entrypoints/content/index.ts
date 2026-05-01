import { createApp } from "vue"
import { storage } from '@wxt-dev/storage'
import { ContentScriptContext, ShadowRootContentScriptUi } from "wxt/client"
import modalApp from "./App.vue"

let thisContainer:any|undefined 
let overlayUi: ShadowRootContentScriptUi
let appInstance: any = null;

type WordDefinition = {
  wordToLookup: string;
  source: string;
  url: string;
  wordDefinition: string;
};

interface MyShadowRootContentScriptUi extends ShadowRootContentScriptUi<any> {
  updateData: (newData: WordDefinition) => void;
  appInstance: any;
  container: HTMLElement;
}

async function lookupWordOnWindowAi(word: string): Promise<string> {
  // Delegate to background service worker, which has access to the built-in AI
  // via the trial_tokens manifest key (works in Chrome and Edge origin trials)
  const response = await chrome.runtime.sendMessage({ action: 'lookupBuiltinAI', word })
  if (response?.error) throw new Error(response.error)
  return response.result
}

async function handleSelection() {
  const isActive: boolean|null = await storage.getItem<boolean>("local:isActive");
  // null means never set (fresh install) — default to active
  if (isActive === false) {
    return
  }
  const selectedText = window.getSelection()?.toString();
  if (!selectedText) return

  const wordToLookup = selectedText.trim()
  if (!wordToLookup || wordCount(wordToLookup) > 2) return

  // Try Chrome Built-in AI first (runs locally, no API key needed)
  try {
    console.debug('[chrome-ai] attempting lookup for:', wordToLookup)
    const result = await lookupWordOnWindowAi(wordToLookup)
    console.debug('[chrome-ai] 👉 result from ai:', result)

    const wordObject: WordDefinition = {
      wordToLookup: wordToLookup,
      source: 'chrome-ai',
      url: '',
      wordDefinition: result,
    }
    overlayUi.mount()
    overlayUi.updateData(wordObject)
    return
  } catch (err) {
    console.warn('[chrome-ai] failed:', err)
  }

  // await searchWord(selectedText) // Naver fallback — disabled while testing Chrome AI
}

async function searchWord(word: string) {
  const wordToLookup = word?.trim()
  if (!wordToLookup) { return }

  try {
    chrome.runtime.sendMessage({ action: 'wordLookup', wordToLookup: wordToLookup });
  } catch (error) {
    // send failed
  }
}

function getRect (): DOMRect {
  let selection = window.getSelection()
  let range = selection?.getRangeAt(0)
  let rect = range?.getBoundingClientRect()
  return rect as DOMRect
}

function wordCount(text: string) {
  const words = text.trim().split(/\s+/);
  return words.length;
}

function handleWordLookup (request: any, sender: any, sendResponse: any) {
  if (request.message === 'wordLookup') {
    try {
      let wordToLookup = window.getSelection()?.toString() ?? ''
      const workCount = wordCount(wordToLookup)
      const wordObject: WordDefinition = {
        wordToLookup: workCount > 2 ? '' : wordToLookup,
        source: request.source,
        url: "",
        wordDefinition: request.data,
      }
      overlayUi.mount()
      overlayUi.updateData(wordObject)
    } catch (err) {
      // do nothing
    } finally {
      // Optionally send a response back to the background script
      sendResponse({ response: "Message received successfully! (from content script)" });
    }
  }
}

async function defineOverlay(ctx: ContentScriptContext) {
  let overlay = await createShadowRootUi(ctx, {
    name: "vue-overlay",
    position: 'inline',
    anchor: 'body',
    cssInjectionMode: 'ui',
    onMount(container, _shadow, shadowHost) {
      thisContainer = container
      appInstance = createApp(modalApp, {wordDefinition: ''});
      appInstance.mount(container);

      const rect = getRect()
      shadowHost.style.display = "block"
      shadowHost.style.position = "absolute"
      shadowHost.style.left = `${(rect?.left ?? 0)}px`
      shadowHost.style.top = `${(rect?.top ?? 0) + 18 }px`
      shadowHost.style.color = "blue"
      shadowHost.style.backgroundColor = "#ebf183"
      shadowHost.style.width = "500px"
      
      container.style.position = "fixed"

      shadowHost.style.pointerEvents = "none";
      return appInstance;
    },
    onRemove(app) {
      app?.unmount();
    },
  }) as MyShadowRootContentScriptUi;
  
  overlay.updateData = (wordDefinition: WordDefinition) => {
    if (appInstance) {
      appInstance.unmount();
      const rootProps = {
        wordToLookup: wordDefinition.wordToLookup, 
        wordDefinition: wordDefinition.wordDefinition,
        source: wordDefinition.source,
        url:wordDefinition.url
      }
      appInstance = createApp(modalApp, rootProps);
      appInstance.mount(thisContainer);
    }
  }

  return overlay
}

function closeModal () {
  if (appInstance) {
    appInstance.unmount()
  }
}

function closeModalOnEscape (evt: KeyboardEvent) {
  evt = evt || window.event;
  var isEscape = false;
  if ("key" in evt) {
      isEscape = (evt.key == "Escape" || evt.key == "Esc");
  } else {
      // isEscape = (evt.keyCode == 27);
  }

  if (isEscape) {
    closeModal()
  }
}


export default defineContentScript({
  // matches: ['<all_urls>'],
  matches: ['*://*/*'],
  async main(ctx) {
    overlayUi = await defineOverlay(ctx)
    document.addEventListener('mouseup', handleSelection)
    chrome.runtime.onMessage.addListener(handleWordLookup)
    document.addEventListener("click", () => { closeModal()})
    window.onkeydown = (evt: KeyboardEvent) => { closeModalOnEscape(evt) }
    window.addEventListener('scroll', closeModal, true)
  },
});