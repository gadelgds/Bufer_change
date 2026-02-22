const { app, BrowserWindow, globalShortcut, clipboard, nativeImage, ipcMain } = require('electron');
const Store = require('electron-store');

const store = new Store();
let mainWindow;
let clipboardHistory = [];
let profiles = [];
let lastClipboardContent = '';
let currentHotkey = 'CommandOrControl+Shift+V'; // По умолчанию

// Настройка автозапуска
function setupAutoLaunch() {
  const autoLaunch = store.get('autoLaunch', true);
  
  if (autoLaunch) {
    const appPath = process.execPath;
    const args = [__dirname + '\\electron-simple.js'];
    
    app.setLoginItemSettings({
      openAtLogin: true,
      openAsHidden: true,
      name: 'Clipboard Manager',
      path: appPath,
      args: args
    });
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    show: false, // Запускается скрыто
    alwaysOnTop: false,
    skipTaskbar: false
  });

  // Загружаем простую HTML страницу
  mainWindow.loadFile('simple-fixed.html');

  // Загружаем сохраненные настройки
  currentHotkey = store.get('hotkey', 'CommandOrControl+Shift+V');
  clipboardHistory = store.get('clipboardHistory', []);
  profiles = store.get('profiles', []);

  // Регистрируем горячие клавиши
  registerHotkey(currentHotkey);

  // Настраиваем автозапуск
  setupAutoLaunch();

  // Простой мониторинг буфера обмена
  setInterval(() => {
    const currentText = clipboard.readText();
    const currentImage = clipboard.readImage();
    const maxItems = store.get('maxItems', 100); // Получаем настройку
    
    // Проверяем текст
    if (currentText && currentText !== lastClipboardContent && currentText.trim() !== '') {
      console.log('Новый текст в буфере:', currentText.substring(0, 50) + '...');
      
      clipboardHistory.unshift({
        id: Date.now(),
        type: 'text',
        content: currentText,
        timestamp: new Date().toLocaleString('ru-RU')
      });
      
      lastClipboardContent = currentText;
      
      // Ограничиваем историю по настройке (но сохраняем избранные)
      if (clipboardHistory.length > maxItems) {
        // Разделяем на избранные и обычные
        const favorites = clipboardHistory.filter(item => item.favorite);
        const regular = clipboardHistory.filter(item => !item.favorite);
        
        // Обрезаем только обычные элементы
        const maxRegular = maxItems - favorites.length;
        const trimmedRegular = regular.slice(0, Math.max(0, maxRegular));
        
        // Объединяем обратно
        clipboardHistory = [...trimmedRegular, ...favorites];
      }
      
      // Сохраняем в постоянное хранилище с обработкой ошибок
      try {
        store.set('clipboardHistory', clipboardHistory);
      } catch (error) {
        console.error('Ошибка сохранения текста:', error.message);
      }
      
      // Обновляем интерфейс
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard-updated', clipboardHistory);
      }
    }
    
    // Проверяем изображения
    if (!currentImage.isEmpty()) {
      const imageDataURL = currentImage.toDataURL();
      
      // Проверяем размер изображения (ограничиваем 5 МБ в Base64)
      const imageSizeKB = Math.round(imageDataURL.length / 1024);
      
      if (imageSizeKB > 5120) { // 5 МБ
        console.log('Изображение слишком большое:', imageSizeKB, 'KB. Пропускаем.');
        return;
      }
      
      if (imageDataURL && imageDataURL !== lastClipboardContent) {
        console.log('Новое изображение в буфере:', imageSizeKB, 'KB');
        
        clipboardHistory.unshift({
          id: Date.now(),
          type: 'image',
          content: imageDataURL,
          timestamp: new Date().toLocaleString('ru-RU')
        });
        
        lastClipboardContent = imageDataURL;
        
        // Ограничиваем историю по настройке (но сохраняем избранные)
        if (clipboardHistory.length > maxItems) {
          // Разделяем на избранные и обычные
          const favorites = clipboardHistory.filter(item => item.favorite);
          const regular = clipboardHistory.filter(item => !item.favorite);
          
          // Обрезаем только обычные элементы
          const maxRegular = maxItems - favorites.length;
          const trimmedRegular = regular.slice(0, Math.max(0, maxRegular));
          
          // Объединяем обратно
          clipboardHistory = [...trimmedRegular, ...favorites];
        }
        
        // Сохраняем в постоянное хранилище с обработкой ошибок
        try {
          store.set('clipboardHistory', clipboardHistory);
        } catch (error) {
          console.error('Ошибка сохранения изображения:', error.message);
          // Если не удалось сохранить, удаляем последнее изображение
          clipboardHistory.shift();
          console.log('Изображение удалено из истории из-за ошибки сохранения');
        }
        
        // Обновляем интерфейс
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('clipboard-updated', clipboardHistory);
        }
      }
    }
  }, 500);
}

// Функция для регистрации горячих клавиш
function registerHotkey(hotkey) {
  // Сначала отменяем все существующие
  globalShortcut.unregisterAll();
  
  try {
    globalShortcut.register(hotkey, () => {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        // Показываем окно без забирания фокуса
        mainWindow.showInactive();
        // Устанавливаем окно поверх других, но не забираем фокус
        mainWindow.setAlwaysOnTop(true);
        // Через небольшую задержку убираем always on top, чтобы окно вело себя нормально
        setTimeout(() => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.setAlwaysOnTop(false);
          }
        }, 100);
      }
    });
    console.log('Горячие клавиши зарегистрированы:', hotkey);
  } catch (error) {
    console.error('Ошибка регистрации горячих клавиш:', error);
  }
}

// IPC обработчики
ipcMain.handle('get-clipboard-items', () => {
  return clipboardHistory;
});

ipcMain.handle('copy-to-clipboard', (event, item) => {
  if (item.type === 'text') {
    clipboard.writeText(item.content);
  } else if (item.type === 'image') {
    const image = nativeImage.createFromDataURL(item.content);
    clipboard.writeImage(image);
  }
  console.log('Скопировано в буфер:', item.type);
});

ipcMain.handle('paste-and-hide', (event, item) => {
  // Копируем в буфер обмена
  if (item.type === 'text') {
    clipboard.writeText(item.content);
  } else if (item.type === 'image') {
    const image = nativeImage.createFromDataURL(item.content);
    clipboard.writeImage(image);
  }
  
  // Скрываем окно сразу
  if (mainWindow) {
    mainWindow.hide();
  }
  
  console.log('Скопировано в буфер и окно скрыто:', item.type);
  console.log('Теперь нажмите Ctrl+V в нужном месте для вставки');
});

ipcMain.handle('set-hotkey', (event, newHotkey) => {
  try {
    registerHotkey(newHotkey);
    currentHotkey = newHotkey;
    store.set('hotkey', newHotkey);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-hotkey', () => {
  return currentHotkey;
});

ipcMain.handle('get-autolaunch', () => {
  return store.get('autoLaunch', true);
});

ipcMain.handle('set-autolaunch', (event, enabled) => {
  try {
    store.set('autoLaunch', enabled);
    
    app.setLoginItemSettings({
      openAtLogin: enabled,
      openAsHidden: enabled,
      name: 'Менеджер буфера обмена'
    });
    
    return { success: true };
  } catch (error) {
    console.error('Ошибка сохранения автозапуска:', error.message);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-max-items', () => {
  return store.get('maxItems', 100);
});

ipcMain.handle('set-max-items', (event, maxItems) => {
  const numItems = parseInt(maxItems);
  
  if (numItems < 10 || numItems > 10000) {
    return { success: false, error: 'Количество должно быть от 10 до 10000' };
  }
  
  try {
    store.set('maxItems', numItems);
    
    // Обрезаем текущую историю если нужно
    if (clipboardHistory.length > numItems) {
      clipboardHistory.splice(numItems);
      store.set('clipboardHistory', clipboardHistory);
      
      // Обновляем интерфейс
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard-updated', clipboardHistory);
      }
    }
    
    return { success: true };
  } catch (error) {
    console.error('Ошибка сохранения лимита:', error.message);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-clipboard-item', (event, itemId) => {
  try {
    clipboardHistory = clipboardHistory.filter(item => item.id !== itemId);
    store.set('clipboardHistory', clipboardHistory);
    return clipboardHistory;
  } catch (error) {
    console.error('Ошибка удаления элемента:', error.message);
    return clipboardHistory;
  }
});

ipcMain.handle('toggle-favorite', (event, itemId) => {
  try {
    const item = clipboardHistory.find(item => item.id === itemId);
    if (item) {
      item.favorite = !item.favorite;
      store.set('clipboardHistory', clipboardHistory);
    }
    return clipboardHistory;
  } catch (error) {
    console.error('Ошибка переключения избранного:', error.message);
    return clipboardHistory;
  }
});

ipcMain.handle('clear-all-items', () => {
  try {
    // Сохраняем только избранные элементы
    clipboardHistory = clipboardHistory.filter(item => item.favorite);
    store.set('clipboardHistory', clipboardHistory);
    return clipboardHistory;
  } catch (error) {
    console.error('Ошибка очистки:', error.message);
    return [];
  }
});

// Обработчики профилей
ipcMain.handle('get-profiles', () => {
  return profiles;
});

ipcMain.handle('create-profile', (event, name) => {
  try {
    const newProfile = {
      id: Date.now().toString(),
      name: name,
      items: [],
      createdAt: new Date().toISOString()
    };
    profiles.push(newProfile);
    store.set('profiles', profiles);
    return profiles;
  } catch (error) {
    console.error('Ошибка создания профиля:', error.message);
    return profiles;
  }
});

ipcMain.handle('delete-profile', (event, profileId) => {
  try {
    profiles = profiles.filter(p => p.id !== profileId);
    store.set('profiles', profiles);
    return profiles;
  } catch (error) {
    console.error('Ошибка удаления профиля:', error.message);
    return profiles;
  }
});

ipcMain.handle('add-item-to-profile', (event, profileId, itemId) => {
  try {
    const profile = profiles.find(p => p.id === profileId);
    const item = clipboardHistory.find(i => i.id === itemId);
    
    if (!profile) {
      return { success: false, error: 'Профиль не найден' };
    }
    
    if (!item) {
      return { success: false, error: 'Элемент не найден' };
    }
    
    // Инициализируем массив items если его нет
    if (!profile.items) {
      profile.items = [];
    }
    
    // Проверяем, не добавлен ли уже элемент
    if (profile.items.some(i => i.id === itemId)) {
      return { success: false, error: 'Элемент уже в профиле' };
    }
    
    // Добавляем элемент в профиль
    profile.items.push({
      id: item.id,
      type: item.type,
      content: item.content,
      timestamp: item.timestamp,
      addedAt: new Date().toISOString()
    });
    
    store.set('profiles', profiles);
    console.log(`Элемент ${itemId} добавлен в профиль ${profile.name}`);
    
    return { success: true, profiles: profiles };
  } catch (error) {
    console.error('Ошибка добавления элемента в профиль:', error.message);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('remove-item-from-profile', (event, profileId, itemId) => {
  try {
    const profile = profiles.find(p => p.id === profileId);
    
    if (!profile) {
      return { success: false, error: 'Профиль не найден' };
    }
    
    if (!profile.items) {
      return { success: false, error: 'В профиле нет элементов' };
    }
    
    // Удаляем элемент из профиля
    profile.items = profile.items.filter(i => i.id !== itemId);
    
    store.set('profiles', profiles);
    console.log(`Элемент ${itemId} удалён из профиля ${profile.name}`);
    
    return { success: true, profiles: profiles };
  } catch (error) {
    console.error('Ошибка удаления элемента из профиля:', error.message);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('rename-profile', (event, profileId, newName) => {
  try {
    const profile = profiles.find(p => p.id === profileId);
    
    if (!profile) {
      return profiles;
    }
    
    profile.name = newName;
    store.set('profiles', profiles);
    console.log(`Профиль ${profileId} переименован в "${newName}"`);
    
    return profiles;
  } catch (error) {
    console.error('Ошибка переименования профиля:', error.message);
    return profiles;
  }
});

ipcMain.handle('move-item-in-profile', (event, profileId, itemIndex, direction) => {
  try {
    const profile = profiles.find(p => p.id === profileId);
    
    if (!profile) {
      return { success: false, error: 'Профиль не найден' };
    }
    
    if (!profile.items || profile.items.length === 0) {
      return { success: false, error: 'В профиле нет элементов' };
    }
    
    const newIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
    
    // Проверяем границы
    if (newIndex < 0 || newIndex >= profile.items.length) {
      return { success: false, error: 'Невозможно переместить элемент' };
    }
    
    // Меняем элементы местами
    [profile.items[itemIndex], profile.items[newIndex]] = [profile.items[newIndex], profile.items[itemIndex]];
    
    store.set('profiles', profiles);
    console.log(`Элемент ${itemIndex} перемещён ${direction} в профиле ${profile.name}`);
    
    return { success: true, profiles: profiles };
  } catch (error) {
    console.error('Ошибка перемещения элемента:', error.message);
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});