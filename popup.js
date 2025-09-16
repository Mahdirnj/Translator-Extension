document.addEventListener('DOMContentLoaded', function() {
  const languageSelect = document.getElementById('language-select');
  const statusMessage = document.getElementById('status-message');
  
  // Load saved language preference
  chrome.storage.local.get(['targetLang'], function(result) {
    if (result.targetLang) {
      languageSelect.value = result.targetLang;
    }
  });
  
  // Save language selection when changed
  languageSelect.addEventListener('change', function() {
    const selectedLanguage = languageSelect.value;
    
    // Send message to background script
    chrome.runtime.sendMessage(
      {
        action: "changeLanguage",
        language: selectedLanguage
      },
      function(response) {
        // Show status message
        if (response && response.status) {
          statusMessage.textContent = "Settings saved!";
          statusMessage.classList.add('status-active');
          
          // Hide status message after 2 seconds
          setTimeout(() => {
            statusMessage.classList.remove('status-active');
            statusMessage.textContent = '';
          }, 2000);
        }
      }
    );
  });

  // Add hover animations for better UX
  const container = document.querySelector('.container');
  container.addEventListener('mouseenter', () => {
    container.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.15)';
  });
  
  container.addEventListener('mouseleave', () => {
    container.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
  });
}); 