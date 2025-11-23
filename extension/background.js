// Обработчик команд (горячих клавиш)
chrome.commands.onCommand.addListener((command) => {
  try {
    console.log('[LMS Helper Background] Команда получена:', command);
    
    // Получаем активную вкладку
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      try {
        if (tabs.length === 0) {
          console.error('[LMS Helper Background] Нет активных вкладок');
          return;
        }
        
        const tab = tabs[0];
        const tabId = tab.id;
        
        // Проверяем, что вкладка доступна для инжекции скриптов
        if (!tabId) {
          console.warn('[LMS Helper Background] ID вкладки недоступен');
          return;
        }
        
        if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('edge://'))) {
          console.warn('[LMS Helper Background] Вкладка недоступна для инжекции:', tab.url);
          return;
        }
        
        console.log('[LMS Helper Background] Отправка сообщения на вкладку:', tabId, tab.url || 'unknown');
    
    if (command === 'click-first-button') {
      // Отправляем сообщение в content script
      chrome.tabs.sendMessage(tabId, { action: 'clickFirstButton' }, (response) => {
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message;
          console.error('[LMS Helper Background] Ошибка отправки сообщения:', errorMsg);
          
          // Пробуем инжектировать скрипт только если ошибка связана с отсутствием скрипта
          if (errorMsg.includes('Could not establish connection') || errorMsg.includes('Receiving end does not exist')) {
            try {
              chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
              }).then(() => {
                console.log('[LMS Helper Background] Content script инжектирован, повторная попытка...');
                // Небольшая задержка перед повторной отправкой
                setTimeout(() => {
                  chrome.tabs.sendMessage(tabId, { action: 'clickFirstButton' }, (response) => {
                    if (chrome.runtime.lastError) {
                      console.error('[LMS Helper Background] Ошибка после инжекции:', chrome.runtime.lastError.message);
                    } else {
                      console.log('[LMS Helper Background] Успешно после инжекции:', response);
                    }
                  });
                }, 100);
              }).catch(err => {
                console.error('[LMS Helper Background] Ошибка инжекции:', err);
              });
            } catch (err) {
              console.error('[LMS Helper Background] Не удалось выполнить инжекцию:', err);
            }
          }
        } else {
          console.log('[LMS Helper Background] Ответ получен:', response);
          if (response && response.success) {
            console.log('[LMS Helper Background] Первая кнопка успешно нажата');
          } else {
            console.warn('[LMS Helper Background] Кнопка не найдена или не нажата');
          }
        }
      });
    } else if (command === 'next-student') {
      // Отправляем сообщение в content script
      chrome.tabs.sendMessage(tabId, { action: 'nextStudent' }, (response) => {
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message;
          console.error('[LMS Helper Background] Ошибка отправки сообщения:', errorMsg);
          
          // Пробуем инжектировать скрипт только если ошибка связана с отсутствием скрипта
          if (errorMsg.includes('Could not establish connection') || errorMsg.includes('Receiving end does not exist')) {
            try {
              chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
              }).then(() => {
                console.log('[LMS Helper Background] Content script инжектирован, повторная попытка...');
                // Небольшая задержка перед повторной отправкой
                setTimeout(() => {
                  chrome.tabs.sendMessage(tabId, { action: 'nextStudent' }, (response) => {
                    if (chrome.runtime.lastError) {
                      console.error('[LMS Helper Background] Ошибка после инжекции:', chrome.runtime.lastError.message);
                    } else {
                      console.log('[LMS Helper Background] Успешно после инжекции:', response);
                    }
                  });
                }, 100);
              }).catch(err => {
                console.error('[LMS Helper Background] Ошибка инжекции:', err);
              });
            } catch (err) {
              console.error('[LMS Helper Background] Не удалось выполнить инжекцию:', err);
            }
          }
        } else {
          console.log('[LMS Helper Background] Ответ получен:', response);
          if (response && response.success) {
            console.log('[LMS Helper Background] Переключено на следующего ученика');
          } else {
            console.warn('[LMS Helper Background] Следующий ученик не найден');
          }
        }
      });
    } else if (command === 'auto-mode') {
      // Отправляем сообщение в content script
      chrome.tabs.sendMessage(tabId, { action: 'toggleAutoMode' }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('[LMS Helper Background] Ошибка:', chrome.runtime.lastError.message);
          // Пробуем инжектировать скрипт, если его нет
          if (chrome.runtime.lastError.message.includes('Could not establish connection') || 
              chrome.runtime.lastError.message.includes('Receiving end does not exist')) {
            try {
              chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
              }).then(() => {
                console.log('[LMS Helper Background] Content script инжектирован, повторная попытка...');
                setTimeout(() => {
                  chrome.tabs.sendMessage(tabId, { action: 'toggleAutoMode' }, (response) => {
                    if (chrome.runtime.lastError) {
                      console.error('[LMS Helper Background] Ошибка после инжекции:', chrome.runtime.lastError.message);
                    } else {
                      console.log('[LMS Helper Background] Успешно после инжекции:', response);
                    }
                  });
                }, 100);
              }).catch(err => {
                console.error('[LMS Helper Background] Ошибка инжекции:', err);
              });
            } catch (err) {
              console.error('[LMS Helper Background] Не удалось выполнить инжекцию:', err);
            }
          }
        } else {
          console.log('[LMS Helper Background] Ответ получен:', response);
          if (response && response.success) {
            console.log('[LMS Helper Background] Автоматический режим:', response.isAutoMode ? 'включен' : 'выключен');
          }
        }
      });
    } else if (command === 'click-second-button') {
      // Отправляем сообщение в content script
      chrome.tabs.sendMessage(tabId, { action: 'clickSecondButton' }, (response) => {
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message;
          console.error('[LMS Helper Background] Ошибка отправки сообщения:', errorMsg);
          
          // Пробуем инжектировать скрипт только если ошибка связана с отсутствием скрипта
          if (errorMsg.includes('Could not establish connection') || errorMsg.includes('Receiving end does not exist')) {
            try {
              chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
              }).then(() => {
                console.log('[LMS Helper Background] Content script инжектирован, повторная попытка...');
                // Небольшая задержка перед повторной отправкой
                setTimeout(() => {
                  chrome.tabs.sendMessage(tabId, { action: 'clickSecondButton' }, (response) => {
                    if (chrome.runtime.lastError) {
                      console.error('[LMS Helper Background] Ошибка после инжекции:', chrome.runtime.lastError.message);
                    } else {
                      console.log('[LMS Helper Background] Успешно после инжекции:', response);
                    }
                  });
                }, 100);
              }).catch(err => {
                console.error('[LMS Helper Background] Ошибка инжекции:', err);
              });
            } catch (err) {
              console.error('[LMS Helper Background] Не удалось выполнить инжекцию:', err);
            }
          }
        } else {
          console.log('[LMS Helper Background] Ответ получен:', response);
          if (response && response.success) {
            console.log('[LMS Helper Background] Вторая кнопка успешно нажата');
          } else {
            console.warn('[LMS Helper Background] Кнопка не найдена или не нажата');
          }
        }
      } catch (error) {
        console.error('[LMS Helper Background] Ошибка в обработчике вкладки:', error);
      }
    });
  } catch (error) {
    console.error('[LMS Helper Background] Критическая ошибка в обработчике команд:', error);
  }
});

console.log('LMS Green Button Helper background script загружен');

