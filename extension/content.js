// Переменные для хранения режима проверки и автоматического режима
let previewMode = false;
let isAutoMode = false;
let autoDelay = 2000; // Задержка в миллисекундах (по умолчанию 2 секунды)
let autoInterval = null;
let isAutoCycleRunning = false; // Флаг для предотвращения параллельных циклов

// Загружаем настройки при загрузке скрипта
chrome.storage.sync.get(['previewMode', 'autoDelay'], (result) => {
  previewMode = result.previewMode || false;
  autoDelay = (result.autoDelay || 2) * 1000; // Конвертируем секунды в миллисекунды
});

// Функция для подсветки кнопки
function highlightButton(button, buttonName) {
  // Удаляем предыдущие подсветки
  document.querySelectorAll('.lms-helper-highlight').forEach(el => {
    el.classList.remove('lms-helper-highlight');
    el.style.outline = '';
    el.style.outlineOffset = '';
    el.style.boxShadow = '';
  });
  
  // Добавляем стили подсветки
  const style = document.createElement('style');
  style.id = 'lms-helper-highlight-style';
  if (!document.getElementById('lms-helper-highlight-style')) {
    style.textContent = `
      .lms-helper-highlight {
        outline: 4px solid #ff5722 !important;
        outline-offset: 2px !important;
        box-shadow: 0 0 0 2px rgba(255, 87, 34, 0.3) !important;
        position: relative !important;
        z-index: 99999 !important;
      }
      .lms-helper-highlight::after {
        content: '🎯 ${buttonName}';
        position: absolute;
        top: -30px;
        left: 0;
        background: #ff5722;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: bold;
        white-space: nowrap;
        z-index: 100000;
        pointer-events: none;
      }
      tr.lms-helper-highlight {
        background-color: rgba(255, 87, 34, 0.1) !important;
      }
      tr.lms-helper-highlight td {
        background-color: rgba(255, 87, 34, 0.05) !important;
      }
    `;
    document.head.appendChild(style);
  }
  
  button.classList.add('lms-helper-highlight');
  button.style.outline = '4px solid #ff5722';
  button.style.outlineOffset = '2px';
  button.style.boxShadow = '0 0 0 2px rgba(255, 87, 34, 0.3)';
  
  // Прокручиваем к кнопке
  button.scrollIntoView({ behavior: 'smooth', block: 'center' });
  
  // Убираем подсветку через 3 секунды
  setTimeout(() => {
    button.classList.remove('lms-helper-highlight');
    button.style.outline = '';
    button.style.outlineOffset = '';
    button.style.boxShadow = '';
  }, 3000);
  
  console.log(`[Режим проверки] Найдена ${buttonName}:`, button);
}

// Функция для поиска и нажатия первой кнопки
function clickFirstButton() {
  console.log('[LMS Helper] Поиск первой кнопки...');
  
  // Более гибкий поиск: ищем кнопки с основными классами
  // Сначала пробуем точный селектор
  let buttons = document.querySelectorAll('button._button_1jd5z_1._hug_1jd5z_11._s_1jd5z_28._filled_1jd5z_112._success-primary_1jd5z_130.tb-labels-small._with-icon_1jd5z_18');
  console.log('[LMS Helper] Найдено кнопок с точным селектором:', buttons.length);
  
  for (const button of buttons) {
    // Проверяем, что это НЕ вторая кнопка (без класса _button_c64fv_67)
    if (!button.classList.contains('_button_c64fv_67')) {
      const text = button.textContent.trim();
      console.log('[LMS Helper] Проверяю кнопку с текстом:', text);
      if (text.includes('Принять и оценить ответ')) {
        console.log('[LMS Helper] Первая кнопка найдена!');
        if (previewMode) {
          highlightButton(button, 'Первая кнопка');
        } else {
          // Прокручиваем к кнопке перед нажатием
          button.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Пробуем несколько способов нажатия для надежности
          try {
            button.focus();
            button.click();
            // Также пробуем программный клик
            const clickEvent = new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window
            });
            button.dispatchEvent(clickEvent);
          } catch (e) {
            console.error('[LMS Helper] Ошибка при нажатии первой кнопки:', e);
          }
          console.log('[LMS Helper] Первая кнопка нажата');
        }
        return true;
      }
    }
  }
  
  // Более гибкий поиск: ищем по основным классам
  buttons = document.querySelectorAll('button._button_1jd5z_1._success-primary_1jd5z_130');
  console.log('[LMS Helper] Найдено кнопок с основными классами:', buttons.length);
  
  for (const button of buttons) {
    if (!button.classList.contains('_button_c64fv_67')) {
      const text = button.textContent.trim();
      if (text.includes('Принять и оценить ответ')) {
        console.log('[LMS Helper] Первая кнопка найдена (гибкий поиск)!');
        if (previewMode) {
          highlightButton(button, 'Первая кнопка');
        } else {
          button.scrollIntoView({ behavior: 'smooth', block: 'center' });
          try {
            button.focus();
            button.click();
            const clickEvent = new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window
            });
            button.dispatchEvent(clickEvent);
          } catch (e) {
            console.error('[LMS Helper] Ошибка при нажатии первой кнопки:', e);
          }
          console.log('[LMS Helper] Первая кнопка нажата (гибкий поиск)');
        }
        return true;
      }
    }
  }
  
  // Самый простой поиск: по тексту и основному классу
  const allButtons = document.querySelectorAll('button');
  console.log('[LMS Helper] Всего кнопок на странице:', allButtons.length);
  
  for (const button of allButtons) {
    const text = button.textContent.trim();
    if (text.includes('Принять и оценить ответ')) {
      // Проверяем, что это первая кнопка (не вторая)
      // Первая кнопка имеет type="button", вторая имеет type="submit" и класс _button_c64fv_67
      const isFirstButton = !button.classList.contains('_button_c64fv_67') && 
                           (button.type === 'button' || button.classList.contains('_button_1jd5z_1'));
      
      if (isFirstButton) {
        console.log('[LMS Helper] Первая кнопка найдена (поиск по тексту)!', button);
        if (previewMode) {
          highlightButton(button, 'Первая кнопка');
        } else {
          button.scrollIntoView({ behavior: 'smooth', block: 'center' });
          try {
            button.focus();
            button.click();
            const clickEvent = new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window
            });
            button.dispatchEvent(clickEvent);
          } catch (e) {
            console.error('[LMS Helper] Ошибка при нажатии первой кнопки:', e);
          }
          console.log('[LMS Helper] Первая кнопка нажата (поиск по тексту)');
        }
        return true;
      }
    }
  }
  
  // Последняя попытка: ищем любую кнопку с текстом, но без класса второй кнопки
  console.log('[LMS Helper] Последняя попытка поиска...');
  for (const button of allButtons) {
    const text = button.textContent.trim();
    if (text.includes('Принять и оценить ответ') && !button.classList.contains('_button_c64fv_67')) {
      console.log('[LMS Helper] Первая кнопка найдена (последняя попытка)!', button);
      if (previewMode) {
        highlightButton(button, 'Первая кнопка');
      } else {
        button.scrollIntoView({ behavior: 'smooth', block: 'center' });
        try {
          button.focus();
          button.click();
          const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window
          });
          button.dispatchEvent(clickEvent);
        } catch (e) {
          console.error('[LMS Helper] Ошибка при нажатии первой кнопки:', e);
        }
        console.log('[LMS Helper] Первая кнопка нажата (последняя попытка)');
      }
      return true;
    }
  }
  
  console.warn('[LMS Helper] Первая кнопка не найдена');
  return false;
}

// Функция для поиска и нажатия второй кнопки
function clickSecondButton() {
  // Ищем кнопку с классом _button_c64fv_67
  const buttons = document.querySelectorAll('button._button_c64fv_67');
  
  for (const button of buttons) {
    const text = button.textContent.trim();
    if (text.includes('Принять и оценить ответ')) {
      if (previewMode) {
        highlightButton(button, 'Вторая кнопка');
      } else {
        button.scrollIntoView({ behavior: 'smooth', block: 'center' });
        try {
          button.focus();
          button.click();
          const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window
          });
          button.dispatchEvent(clickEvent);
        } catch (e) {
          console.error('[LMS Helper] Ошибка при нажатии второй кнопки:', e);
        }
        console.log('Вторая кнопка нажата');
      }
      return true;
    }
  }
  
  // Альтернативный поиск
  const allButtons = document.querySelectorAll('button._button_c64fv_67');
  if (allButtons.length > 0) {
    if (previewMode) {
      highlightButton(allButtons[0], 'Вторая кнопка');
    } else {
      allButtons[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      try {
        allButtons[0].focus();
        allButtons[0].click();
        const clickEvent = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window
        });
        allButtons[0].dispatchEvent(clickEvent);
      } catch (e) {
        console.error('[LMS Helper] Ошибка при нажатии второй кнопки:', e);
      }
      console.log('Вторая кнопка нажата (альтернативный поиск)');
    }
    return true;
  }
  
  console.log('Вторая кнопка не найдена');
  return false;
}

// Вспомогательная функция для определения следующего ученика (без переключения)
function getNextStudentInfo() {
  const tbody = document.querySelector('tbody.ant-table-tbody');
  if (!tbody) {
    return null;
  }
  
  const rows = Array.from(tbody.querySelectorAll('tr._table-row_54ggh_16'));
  if (rows.length === 0) {
    return null;
  }
  
  // Находим текущую активную строку
  let currentIndex = -1;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].classList.contains('_table-row-active_54ggh_19')) {
      currentIndex = i;
      break;
    }
  }
  
  // Если активной строки нет, начинаем с первой
  if (currentIndex === -1) {
    currentIndex = -1; // Будем использовать 0 как следующую
  }
  
  const nextIndex = currentIndex + 1;
  let nextRow;
  let nextRowKey;
  
  if (nextIndex >= rows.length) {
    // Если это последний, переключаемся на первого
    nextRow = rows[0];
    nextRowKey = rows[0].getAttribute('data-row-key');
  } else {
    nextRow = rows[nextIndex];
    nextRowKey = nextRow.getAttribute('data-row-key');
  }
  
  return {
    nextRow,
    nextRowKey,
    nextIndex: nextIndex >= rows.length ? 0 : nextIndex,
    totalRows: rows.length
  };
}

// Функция для переключения на следующего ученика
function nextStudent() {
  console.log('[LMS Helper] Поиск следующего ученика...');
  
  // Используем вспомогательную функцию для определения следующего ученика
  const nextInfo = getNextStudentInfo();
  if (!nextInfo) {
    console.warn('[LMS Helper] Не удалось определить следующего ученика');
    return false;
  }
  
  const { nextRow, nextRowKey, nextIndex, totalRows } = nextInfo;
  
  console.log('[LMS Helper] Переключаемся на ученика:', nextIndex + 1, 'из', totalRows, '(key:', nextRowKey, ')');
  
  if (previewMode) {
    highlightButton(nextRow, nextIndex === 0 && nextIndex < totalRows - 1 ? 'Следующий ученик (первый)' : 'Следующий ученик');
  } else {
    // Кликаем на первую ячейку строки (ФИО)
    const firstCell = nextRow.querySelector('td');
    if (firstCell) {
      firstCell.click();
      console.log('[LMS Helper] Клик по ячейке выполнен, ожидаем переключения...');
    } else {
      nextRow.click();
      console.log('[LMS Helper] Клик по строке выполнен, ожидаем переключения...');
    }
    
    // Прокручиваем к строке
    nextRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  
  return true;
}

// Функция для проверки, что переключение на ученика произошло
function waitForStudentSwitch(expectedRowKey, timeout = 2000) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const checkSwitch = () => {
      const activeRow = document.querySelector('tr._table-row-active_54ggh_19');
      if (activeRow) {
        const activeRowKey = activeRow.getAttribute('data-row-key');
        if (activeRowKey === expectedRowKey) {
          console.log('[LMS Helper] Переключение подтверждено, активный ученик:', activeRowKey);
          resolve(true);
          return;
        }
      }
      
      if (Date.now() - startTime >= timeout) {
        console.warn('[LMS Helper] Переключение не подтверждено за', timeout, 'ms, продолжаем...');
        resolve(false);
        return;
      }
      
      setTimeout(checkSwitch, 100);
    };
    
    checkSwitch();
  });
}

// Функция для ожидания появления элемента
function waitForElement(selector, timeout = 5000, checkInterval = 100) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const checkElement = () => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }
      
      if (Date.now() - startTime >= timeout) {
        reject(new Error(`Элемент ${selector} не найден за ${timeout}ms`));
        return;
      }
      
      setTimeout(checkElement, checkInterval);
    };
    
    checkElement();
  });
}

// Функция для ожидания и нажатия кнопки в модальном окне
function waitForModalButton(timeout = 2000) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const checkModal = () => {
      // Ищем модальное окно (может быть в разных местах)
      const modal = document.querySelector('[role="dialog"], .ant-modal, [class*="modal"], [class*="Modal"]');
      
      if (modal) {
        console.log('[LMS Helper] Модальное окно найдено');
        
        // Ищем кнопку "Принять и оценить ответ" в модальном окне
        const modalButtons = modal.querySelectorAll('button');
        for (const btn of modalButtons) {
          const text = btn.textContent.trim();
          if (text.includes('Принять и оценить ответ')) {
            console.log('[LMS Helper] Кнопка в модальном окне найдена');
            if (previewMode) {
              highlightButton(btn, 'Кнопка в модальном окне');
              resolve(true);
              return;
            } else {
              // Прокручиваем к кнопке и нажимаем
              btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
              try {
                btn.focus();
                btn.click();
                const clickEvent = new MouseEvent('click', {
                  bubbles: true,
                  cancelable: true,
                  view: window
                });
                btn.dispatchEvent(clickEvent);
              } catch (e) {
                console.error('[LMS Helper] Ошибка при нажатии кнопки в модальном окне:', e);
              }
              console.log('[LMS Helper] Кнопка в модальном окне нажата');
              resolve(true);
              return;
            }
          }
        }
        
        // Если кнопка не найдена, ищем любую кнопку с классом _button_c64fv_67 в модальном окне
        const secondButtonInModal = modal.querySelector('button._button_c64fv_67');
        if (secondButtonInModal) {
          console.log('[LMS Helper] Вторая кнопка в модальном окне найдена');
          if (previewMode) {
            highlightButton(secondButtonInModal, 'Вторая кнопка в модальном окне');
            resolve(true);
            return;
          } else {
            secondButtonInModal.scrollIntoView({ behavior: 'smooth', block: 'center' });
            try {
              secondButtonInModal.focus();
              secondButtonInModal.click();
              const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
              });
              secondButtonInModal.dispatchEvent(clickEvent);
            } catch (e) {
              console.error('[LMS Helper] Ошибка при нажатии кнопки в модальном окне:', e);
            }
            console.log('[LMS Helper] Вторая кнопка в модальном окне нажата');
            resolve(true);
            return;
          }
        }
      }
      
      if (Date.now() - startTime >= timeout) {
        console.log('[LMS Helper] Модальное окно не найдено за', timeout, 'ms');
        resolve(false);
        return;
      }
      
      setTimeout(checkModal, 200);
    };
    
    checkModal();
  });
}

// Функция для ожидания появления кнопок
function waitForButtons(timeout = 3000) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const checkButtons = () => {
      // Проверяем наличие первой кнопки (более гибкий поиск)
      let foundFirst = false;
      
      // Сначала пробуем точный селектор
      const firstButton = document.querySelectorAll('button._button_1jd5z_1._success-primary_1jd5z_130');
      for (const btn of firstButton) {
        if (!btn.classList.contains('_button_c64fv_67') && 
            btn.textContent.includes('Принять и оценить ответ')) {
          foundFirst = true;
          break;
        }
      }
      
      // Если не найдена, пробуем более широкий поиск
      if (!foundFirst) {
        const allButtons = document.querySelectorAll('button');
        for (const btn of allButtons) {
          const text = btn.textContent.trim();
          if (text.includes('Принять и оценить ответ') && 
              !btn.classList.contains('_button_c64fv_67') &&
              (btn.type === 'button' || btn.classList.contains('_button_1jd5z_1'))) {
            foundFirst = true;
            break;
          }
        }
      }
      
      // Проверяем наличие второй кнопки
      let foundSecond = false;
      const secondButton = document.querySelector('button._button_c64fv_67');
      if (secondButton && secondButton.textContent.includes('Принять и оценить ответ')) {
        foundSecond = true;
      }
      
      // Если не найдена, пробуем более широкий поиск
      if (!foundSecond) {
        const allButtons = document.querySelectorAll('button._button_c64fv_67');
        if (allButtons.length > 0) {
          for (const btn of allButtons) {
            if (btn.textContent.includes('Принять и оценить ответ')) {
              foundSecond = true;
              break;
            }
          }
        }
      }
      
      if (foundFirst && foundSecond) {
        console.log('[LMS Helper] Обе кнопки найдены');
        resolve(true);
        return;
      }
      
      if (Date.now() - startTime >= timeout) {
        console.warn('[LMS Helper] Кнопки не найдены за', timeout, 'ms');
        console.log('[LMS Helper] Первая кнопка найдена:', foundFirst, 'Вторая кнопка найдена:', foundSecond);
        // Разрешаем продолжение, даже если кнопки не найдены - попробуем найти их позже
        resolve(foundFirst || foundSecond);
        return;
      }
      
      setTimeout(checkButtons, 100);
    };
    
    checkButtons();
  });
}

// Функция для выполнения одного цикла автоматического режима
function autoModeCycle() {
  // Предотвращаем параллельные циклы
  if (isAutoCycleRunning) {
    console.log('[LMS Helper] Цикл уже выполняется, пропускаем этот вызов');
    return;
  }
  
  isAutoCycleRunning = true;
  console.log('[LMS Helper] Автоматический режим: начало цикла');
  
  // Функция для завершения цикла и запуска следующего
  const finishCycle = () => {
    isAutoCycleRunning = false;
    console.log('[LMS Helper] Автоматический режим: цикл завершен');
    
    // Если автоматический режим все еще активен, запускаем следующий цикл
    if (isAutoMode) {
      setTimeout(() => {
        if (isAutoMode && !isAutoCycleRunning) {
          autoModeCycle();
        }
      }, autoDelay);
    }
  };
  
  // Сначала проверяем, есть ли кнопки у текущего ученика
  const checkCurrentStudent = () => {
    return new Promise((resolve) => {
      // Проверяем наличие кнопок у текущего активного ученика
      waitForButtons(2000).then((buttonsFound) => {
        if (buttonsFound) {
          console.log('[LMS Helper] Кнопки найдены у текущего ученика, обрабатываем...');
          resolve(true);
        } else {
          console.log('[LMS Helper] Кнопок у текущего ученика нет, переключаемся на следующего');
          resolve(false);
        }
      });
    });
  };
  
  // Функция для обработки текущего ученика
  function processCurrentStudent() {
    return new Promise((resolve) => {
      // Ждем появления кнопок (уменьшено время ожидания)
      waitForButtons(3000).then((buttonsFound) => {
        if (!buttonsFound) {
          console.warn('[LMS Helper] Кнопки не найдены после ожидания');
          resolve();
          return;
        }
        
        // Минимальная задержка для полной загрузки
        setTimeout(() => {
          // Нажимаем первую кнопку
          console.log('[LMS Helper] Нажимаем первую кнопку...');
          const firstButtonClicked = clickFirstButton();
          
          if (!firstButtonClicked) {
            console.warn('[LMS Helper] Первая кнопка не найдена');
            resolve();
            return;
          }
          
          // Ждем появления модального окна или второй кнопки
          setTimeout(() => {
            // Сначала проверяем модальное окно
            waitForModalButton(2000).then((modalButtonClicked) => {
              if (modalButtonClicked) {
                console.log('[LMS Helper] Кнопка в модальном окне нажата');
                setTimeout(() => {
                  resolve();
                }, 1000);
              } else {
                // Если модального окна нет, ищем вторую кнопку
                console.log('[LMS Helper] Ищем вторую кнопку на странице...');
                setTimeout(() => {
                  const secondButtonClicked = clickSecondButton();
                  if (!secondButtonClicked) {
                    console.warn('[LMS Helper] Вторая кнопка не найдена');
                  }
                  setTimeout(() => {
                    resolve();
                  }, 1000);
                }, 500);
              }
            });
          }, 500);
        }, 300);
      }).catch((error) => {
        console.error('[LMS Helper] Ошибка при обработке ученика:', error);
        resolve();
      });
    });
  }
  
  // Функция для переключения на следующего ученика
  function switchToNextStudent() {
    return new Promise((resolve, reject) => {
      // Получаем текущего активного ученика
      const currentActiveRow = document.querySelector('tr._table-row-active_54ggh_19');
      const currentRowKey = currentActiveRow ? currentActiveRow.getAttribute('data-row-key') : null;
      
      // Определяем следующего ученика
      const nextInfo = getNextStudentInfo();
      if (!nextInfo) {
        console.warn('[LMS Helper] Таблица не найдена для определения следующего ученика');
        reject(new Error('Таблица не найдена'));
        return;
      }
  
      const expectedRowKey = nextInfo.nextRowKey;
      console.log('[LMS Helper] Переключаемся на ученика с ключом:', expectedRowKey);
      
      // Переключаемся на следующего ученика
      const studentSwitched = nextStudent();
      if (!studentSwitched) {
        console.warn('[LMS Helper] Не удалось переключиться на следующего ученика');
        reject(new Error('Не удалось переключиться'));
        return;
      }
      
      // Ждем подтверждения переключения (уменьшено время ожидания)
      waitForStudentSwitch(expectedRowKey, 3000).then((switchConfirmed) => {
        if (!switchConfirmed && currentRowKey === expectedRowKey) {
          console.log('[LMS Helper] Уже на нужном ученике');
        } else if (!switchConfirmed) {
          console.warn('[LMS Helper] Переключение не подтверждено, но продолжаем...');
        }
        
        // Задержка после переключения для загрузки контента (уменьшена)
        setTimeout(() => {
          // Проверяем, есть ли кнопки у нового ученика
          waitForButtons(2000).then((buttonsFound) => {
            if (buttonsFound) {
              console.log('[LMS Helper] Кнопки найдены у нового ученика, обрабатываем...');
              // Обрабатываем нового ученика
              processCurrentStudent().then(() => {
                resolve();
              }).catch((error) => {
                console.error('[LMS Helper] Ошибка при обработке нового ученика:', error);
                resolve(); // Продолжаем даже при ошибке
              });
            } else {
              console.log('[LMS Helper] Кнопок у нового ученика нет, пропускаем и переходим к следующему');
              resolve(); // Завершаем цикл, следующий цикл переключится на следующего ученика
            }
          }).catch((error) => {
            console.error('[LMS Helper] Ошибка при проверке кнопок у нового ученика:', error);
            resolve(); // Продолжаем даже при ошибке
          });
        }, 500);
      }).catch((error) => {
        console.error('[LMS Helper] Ошибка при ожидании переключения:', error);
        reject(error);
      });
    });
  }
  
  // Проверяем текущего ученика
  checkCurrentStudent().then((hasButtons) => {
    if (hasButtons) {
      // Обрабатываем текущего ученика
      processCurrentStudent().then(() => {
        finishCycle();
      }).catch((error) => {
        console.error('[LMS Helper] Ошибка при обработке текущего ученика:', error);
        finishCycle();
      });
    } else {
      // Переключаемся на следующего ученика
      switchToNextStudent().then(() => {
        finishCycle();
      }).catch((error) => {
        console.error('[LMS Helper] Ошибка при переключении на следующего ученика:', error);
        finishCycle();
      });
    }
  });
}

// Функция для переключения автоматического режима
function toggleAutoMode() {
  if (isAutoMode) {
    // Останавливаем автоматический режим
    if (autoInterval) {
      clearInterval(autoInterval);
      autoInterval = null;
    }
    isAutoMode = false;
    isAutoCycleRunning = false; // Сбрасываем флаг выполнения цикла
    console.log('[LMS Helper] Автоматический режим остановлен');
    
    // Показываем уведомление
    showNotification('Автоматический режим остановлен', 'info');
  } else {
    // Запускаем автоматический режим
    isAutoMode = true;
    isAutoCycleRunning = false; // Сбрасываем флаг перед запуском
    console.log('[LMS Helper] Автоматический режим запущен, задержка:', autoDelay / 1000, 'секунд');
    
    // Выполняем первый цикл сразу (следующие циклы будут запускаться автоматически после завершения предыдущего)
    autoModeCycle();
    
    // Показываем уведомление
    showNotification(`Автоматический режим запущен (задержка: ${autoDelay / 1000}с)`, 'success');
  }
  
  return isAutoMode;
}

// Функция для показа уведомления
function showNotification(message, type = 'info') {
  // Создаем элемент уведомления
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 1000000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    animation: slideIn 0.3s ease-out;
  `;
  notification.textContent = message;
  
  // Добавляем стили анимации
  if (!document.getElementById('lms-notification-style')) {
    const style = document.createElement('style');
    style.id = 'lms-notification-style';
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(notification);
  
  // Удаляем уведомление через 3 секунды
  setTimeout(() => {
    notification.style.animation = 'slideIn 0.3s ease-out';
    notification.style.animationDirection = 'reverse';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Слушаем сообщения от background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'clickFirstButton') {
    const result = clickFirstButton();
    sendResponse({ success: result });
  } else if (request.action === 'clickSecondButton') {
    const result = clickSecondButton();
    sendResponse({ success: result });
  } else if (request.action === 'updatePreviewMode') {
    previewMode = request.previewMode || false;
    console.log('Режим проверки обновлен:', previewMode ? 'включен' : 'выключен');
    sendResponse({ success: true });
  } else if (request.action === 'nextStudent') {
    const result = nextStudent();
    sendResponse({ success: result });
  } else if (request.action === 'toggleAutoMode') {
    const result = toggleAutoMode();
    sendResponse({ success: true, isAutoMode: result });
  } else if (request.action === 'updateAutoDelay') {
    autoDelay = (request.autoDelay || 2) * 1000;
    console.log('[LMS Helper] Задержка автоматического режима обновлена:', autoDelay / 1000, 'секунд');
    // Задержка будет использоваться при следующем запуске цикла
    sendResponse({ success: true });
  }
  return true; // Для асинхронного ответа
});

// Также слушаем горячие клавиши напрямую на странице (резервный вариант)
document.addEventListener('keydown', (event) => {
  // Ctrl+Shift+1 для первой кнопки
  if (event.ctrlKey && event.shiftKey && (event.key === '1' || event.code === 'Digit1')) {
    event.preventDefault();
    event.stopPropagation();
    console.log('[LMS Helper] Горячая клавиша Ctrl+Shift+1 нажата');
    clickFirstButton();
  }
  
  // Ctrl+Shift+2 для второй кнопки
  if (event.ctrlKey && event.shiftKey && (event.key === '2' || event.code === 'Digit2')) {
    event.preventDefault();
    event.stopPropagation();
    console.log('[LMS Helper] Горячая клавиша Ctrl+Shift+2 нажата');
    clickSecondButton();
  }
  
  // Ctrl+Shift+3 для следующего ученика
  if (event.ctrlKey && event.shiftKey && (event.key === '3' || event.code === 'Digit3')) {
    event.preventDefault();
    event.stopPropagation();
    console.log('[LMS Helper] Горячая клавиша Ctrl+Shift+3 нажата');
    nextStudent();
  }
  
  // Ctrl+Shift+4 для автоматического режима
  if (event.ctrlKey && event.shiftKey && (event.key === '4' || event.code === 'Digit4')) {
    event.preventDefault();
    event.stopPropagation();
    console.log('[LMS Helper] Горячая клавиша Ctrl+Shift+4 нажата');
    toggleAutoMode();
  }
}, true); // Используем capture phase для более раннего перехвата

console.log('LMS Green Button Helper загружен');

