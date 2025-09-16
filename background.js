// Default target language
let targetLanguage = 'es'; // Spanish as default
let sourceLanguage = 'en'; // Default source language when auto-detection fails

// Get saved language preference
chrome.storage.local.get(['targetLang'], function(result) {
  if (result.targetLang) {
    targetLanguage = result.targetLang;
  }
});

// Create context menu item
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translateText",
    title: "Translate selection",
    contexts: ["selection"]
  });
});

// Simple language detection based on character sets
function detectLanguage(text) {
  // Persian detection - checks for Persian characters
  const persianRegex = /[\u0600-\u06FF\uFB8A\u067E\u0686\u06AF\u200C\u200F]/;
  if (persianRegex.test(text)) return 'fa';
  
  // Arabic detection 
  const arabicRegex = /[\u0600-\u06FF]/;
  if (arabicRegex.test(text) && !persianRegex.test(text)) return 'ar';
  
  // Chinese detection
  const chineseRegex = /[\u3400-\u9FBF]/;
  if (chineseRegex.test(text)) return 'zh';
  
  // Japanese detection
  const japaneseRegex = /[\u3040-\u309F\u30A0-\u30FF]/;
  if (japaneseRegex.test(text)) return 'ja';
  
  // Korean detection
  const koreanRegex = /[\uAC00-\uD7AF]/;
  if (koreanRegex.test(text)) return 'ko';
  
  // Russian detection
  const russianRegex = /[\u0400-\u04FF]/;
  if (russianRegex.test(text)) return 'ru';
  
  // Default to English if no specific scripts detected
  return 'en';
}

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "translateText" && info.selectionText) {
    const textToTranslate = info.selectionText;
    
    // Detect source language from text
    const detectedSource = detectLanguage(textToTranslate);
    
    // Using MyMemory Translation API - with explicit source language
    const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTranslate)}&langpair=${detectedSource}|${targetLanguage}`;
    
    // Make the API call
    fetch(apiUrl)
      .then(response => response.json())
      .then(data => {
        if (data.responseData) {
          // Send translation to content script to display overlay
          chrome.tabs.sendMessage(tab.id, {
            action: "showTranslation",
            originalText: textToTranslate,
            translatedText: data.responseData.translatedText,
            detectedLanguage: detectedSource,
            targetLanguage: targetLanguage
          });
          
          // Log to console for debugging
          console.log('Translation:', data.responseData.translatedText);
        } else {
          // Handle error
          console.error('Translation failed:', data);
          chrome.tabs.sendMessage(tab.id, {
            action: "showError",
            message: "Failed to translate text. Please try again."
          });
        }
      })
      .catch(error => {
        console.error('API error:', error);
        chrome.tabs.sendMessage(tab.id, {
          action: "showError",
          message: "An error occurred during translation."
        });
      });
  }
});

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "changeLanguage") {
    targetLanguage = message.language;
    chrome.storage.local.set({ 'targetLang': targetLanguage });
    sendResponse({status: "Language updated to " + targetLanguage});
  }
  return true;
}); 