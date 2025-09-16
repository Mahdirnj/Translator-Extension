// Variables to track state
let translationPopup = null;
let selectionPosition = null;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "showTranslation") {
    showTranslationPopup(message.originalText, message.translatedText, 
      message.detectedLanguage, message.targetLanguage);
  } else if (message.action === "showError") {
    showErrorPopup(message.message);
  }
});

// Create and show the translation popup
function showTranslationPopup(originalText, translatedText, detectedLanguage, targetLanguage) {
  // Remove any existing popup
  removeExistingPopup();
  
  // Get current selection position
  const selection = window.getSelection();
  if (!selection.rangeCount) return;
  
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  
  // Create popup container
  translationPopup = document.createElement('div');
  translationPopup.className = 'quick-translator-popup';
  translationPopup.style.left = `${rect.left + window.scrollX}px`;
  translationPopup.style.top = `${rect.bottom + window.scrollY + 10}px`;
  
  // Create header
  const header = document.createElement('div');
  header.className = 'quick-translator-header';
  
  // Add logo
  const logo = document.createElement('div');
  logo.className = 'quick-translator-logo';
  logo.innerHTML = `<svg width="20" height="20" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#3a7bd5" />
        <stop offset="100%" stop-color="#00d2ff" />
      </linearGradient>
    </defs>
    <circle cx="64" cy="64" r="60" fill="url(#gradient)" />
    <path d="M40 48 L40 80 L88 80 L88 48 Z" fill="none" stroke="white" stroke-width="4" />
    <path d="M50 60 L78 60" stroke="white" stroke-width="3" />
    <path d="M50 70 L70 70" stroke="white" stroke-width="3" />
  </svg>`;
  
  // Add title
  const title = document.createElement('div');
  title.className = 'quick-translator-title';
  title.textContent = 'Quick Translator';
  
  // Close button
  const closeButton = document.createElement('button');
  closeButton.className = 'quick-translator-close-btn';
  closeButton.innerHTML = '×';
  closeButton.title = 'Close';
  closeButton.addEventListener('click', removeExistingPopup);
  
  // Assemble header
  header.appendChild(logo);
  header.appendChild(title);
  header.appendChild(closeButton);
  
  // Add to page first so we can show loading animation
  translationPopup.appendChild(header);
  document.body.appendChild(translationPopup);
  
  // Add loading animation initially
  const loadingContent = document.createElement('div');
  loadingContent.className = 'quick-translator-loading';
  
  const loadingDots = document.createElement('div');
  loadingDots.className = 'quick-translator-loading-dots';
  
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('div');
    dot.className = 'quick-translator-loading-dot';
    loadingDots.appendChild(dot);
  }
  
  loadingContent.appendChild(loadingDots);
  translationPopup.appendChild(loadingContent);
  
  // Add animation class to make popup visible
  setTimeout(() => {
    translationPopup.classList.add('quick-translator-visible');
  }, 10);
  
  // After a short delay, replace loading with content
  setTimeout(() => {
    // Create content
    const content = document.createElement('div');
    content.className = 'quick-translator-content';
    
    // Original text
    const originalTextElem = document.createElement('div');
    originalTextElem.className = 'quick-translator-original';
    originalTextElem.textContent = originalText;
    
    // Languages display
    const languageInfo = document.createElement('div');
    languageInfo.className = 'quick-translator-language-info';
    
    // Convert language codes to readable names
    const languageNames = {
      'en': 'English', 'es': 'Spanish', 'fr': 'French', 'de': 'German', 'it': 'Italian',
      'pt': 'Portuguese', 'ru': 'Russian', 'ar': 'Arabic', 'zh': 'Chinese',
      'fa': 'Persian', 'ja': 'Japanese', 'ko': 'Korean', 'hi': 'Hindi'
    };
    
    const fromLang = languageNames[detectedLanguage] || detectedLanguage;
    const toLang = languageNames[targetLanguage] || targetLanguage;
    
    languageInfo.textContent = `${fromLang} → ${toLang}`;
    
    // Separator
    const separator = document.createElement('div');
    separator.className = 'quick-translator-separator';
    
    // Translated text
    const translatedTextElem = document.createElement('div');
    translatedTextElem.className = 'quick-translator-translated';
    translatedTextElem.textContent = translatedText;
    
    // Footer
    const footer = document.createElement('div');
    footer.className = 'quick-translator-footer';
    
    const poweredBy = document.createElement('div');
    poweredBy.innerHTML = 'Powered by <span>MyMemory</span>';
    
    const timestamp = document.createElement('div');
    timestamp.textContent = new Date().toLocaleTimeString();
    timestamp.style.opacity = '0.7';
    
    footer.appendChild(timestamp);
    footer.appendChild(poweredBy);
    
    // Assemble the popup
    content.appendChild(originalTextElem);
    content.appendChild(languageInfo);
    content.appendChild(separator);
    content.appendChild(translatedTextElem);
    
    // Replace loading with content
    translationPopup.removeChild(loadingContent);
    translationPopup.appendChild(content);
    translationPopup.appendChild(footer);
  }, 1000); // Show loading for 1 second
  
  // Add click outside to close
  document.addEventListener('click', handleClickOutside);
}

// Show error popup
function showErrorPopup(errorMessage) {
  // Similar to translation popup but simpler
  removeExistingPopup();
  
  const selection = window.getSelection();
  if (!selection.rangeCount) return;
  
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  
  translationPopup = document.createElement('div');
  translationPopup.className = 'quick-translator-popup quick-translator-error';
  translationPopup.style.left = `${rect.left + window.scrollX}px`;
  translationPopup.style.top = `${rect.bottom + window.scrollY + 10}px`;
  
  // Simple error layout
  const header = document.createElement('div');
  header.className = 'quick-translator-header';
  
  const title = document.createElement('div');
  title.className = 'quick-translator-title';
  title.textContent = 'Translation Error';
  
  const closeButton = document.createElement('button');
  closeButton.className = 'quick-translator-close-btn';
  closeButton.textContent = '×';
  closeButton.addEventListener('click', removeExistingPopup);
  
  header.appendChild(title);
  header.appendChild(closeButton);
  
  const errorContent = document.createElement('div');
  errorContent.className = 'quick-translator-content';
  errorContent.textContent = errorMessage;
  
  const footer = document.createElement('div');
  footer.className = 'quick-translator-footer';
  footer.innerHTML = 'Powered by <span>MyMemory</span>';
  
  translationPopup.appendChild(header);
  translationPopup.appendChild(errorContent);
  translationPopup.appendChild(footer);
  
  document.body.appendChild(translationPopup);
  
  setTimeout(() => {
    translationPopup.classList.add('quick-translator-visible');
  }, 10);
  
  document.addEventListener('click', handleClickOutside);
}

// Handle clicks outside the popup to close it
function handleClickOutside(event) {
  if (translationPopup && !translationPopup.contains(event.target)) {
    removeExistingPopup();
  }
}

// Remove existing popup
function removeExistingPopup() {
  if (translationPopup) {
    document.removeEventListener('click', handleClickOutside);
    
    // Fade out animation
    translationPopup.classList.remove('quick-translator-visible');
    
    // Remove after animation completes
    setTimeout(() => {
      if (translationPopup && translationPopup.parentNode) {
        translationPopup.parentNode.removeChild(translationPopup);
      }
      translationPopup = null;
    }, 300); // Match transition duration in CSS
  }
} 