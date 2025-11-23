// Загружаем текущее состояние режима проверки и задержки
chrome.storage.sync.get(['previewMode', 'autoDelay'], (result) => {
  const previewMode = result.previewMode || false;
  const autoDelay = result.autoDelay || 2;
  document.getElementById('previewMode').checked = previewMode;
  document.getElementById('delayInput').value = autoDelay;
  updateStatus(previewMode);
});

// Обработчик изменения переключателя
document.getElementById('previewMode').addEventListener('change', (event) => {
  const previewMode = event.target.checked;
  chrome.storage.sync.set({ previewMode: previewMode }, () => {
    updateStatus(previewMode);
    // Уведомляем все вкладки об изменении режима
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, { 
          action: 'updatePreviewMode', 
          previewMode: previewMode 
        }).catch(() => {
          // Игнорируем ошибки для вкладок без content script
        });
      });
    });
  });
});

// Обработчик изменения задержки
document.getElementById('delayInput').addEventListener('change', (event) => {
  const delay = parseFloat(event.target.value) || 2;
  chrome.storage.sync.set({ autoDelay: delay }, () => {
    console.log('Задержка обновлена:', delay);
    // Уведомляем все вкладки об изменении задержки
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, { 
          action: 'updateAutoDelay', 
          autoDelay: delay 
        }).catch(() => {
          // Игнорируем ошибки для вкладок без content script
        });
      });
    });
  });
});

function updateStatus(previewMode) {
  const statusEl = document.getElementById('status');
  if (previewMode) {
    statusEl.textContent = 'Режим проверки: кнопки только подсвечиваются';
    statusEl.classList.add('preview-mode');
  } else {
    statusEl.textContent = 'Обычный режим: кнопки нажимаются';
    statusEl.classList.remove('preview-mode');
  }
}

