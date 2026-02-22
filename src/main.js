const { app, BrowserWindow, globalShortcut, clipboard, nativeImage, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store();

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    show: false
  });

  const isDev = process.env.NODE_ENV === 'development';
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:3002');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Глобальные горячие клавиши
  globalShortcut.register('CommandOrControl+Shift+V', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // Мониторинг буфера обмена
  let lastClipboardContent = '';
  setInterval(() => {
    const currentText = clipboard.readText();
    const currentImage = clipboard.readImage();
    
    if (currentText && currentText !== lastClipboardContent) {
      saveClipboardItem('text', currentText);
      lastClipboardContent = currentText;
    }
    
    if (!currentImage.isEmpty()) {
      const imageData = currentImage.toDataURL();
      if (imageData !== lastClipboardContent) {
        saveClipboardItem('image', imageData);
        lastClipboardContent = imageData;
      }
    }
  }, 1000);
}

function saveClipboardItem(type, content) {
  const items = store.get('clipboardItems', []);
  const newItem = {
    id: Date.now(),
    type: type,
    content: content,
    timestamp: new Date().toISOString()
  };
  
  items.unshift(newItem);
  
  // Ограничиваем количество элементов (опционально)
  if (items.length > 1000) {
    items.splice(1000);
  }
  
  store.set('clipboardItems', items);
  
  // Отправляем обновление в рендер процесс
  if (mainWindow) {
    mainWindow.webContents.send('clipboard-updated', newItem);
  }
}

// IPC обработчики
ipcMain.handle('get-clipboard-items', () => {
  return store.get('clipboardItems', []);
});

ipcMain.handle('copy-to-clipboard', (event, item) => {
  if (item.type === 'text') {
    clipboard.writeText(item.content);
  } else if (item.type === 'image') {
    const image = nativeImage.createFromDataURL(item.content);
    clipboard.writeImage(image);
  }
});

ipcMain.handle('delete-clipboard-item', (event, itemId) => {
  const items = store.get('clipboardItems', []);
  const filteredItems = items.filter(item => item.id !== itemId);
  store.set('clipboardItems', filteredItems);
  return filteredItems;
});

ipcMain.handle('clear-all-items', () => {
  store.set('clipboardItems', []);
  return [];
});

ipcMain.handle('get-profiles', () => {
  return store.get('profiles', []);
});

ipcMain.handle('save-profiles', (event, profiles) => {
  store.set('profiles', profiles);
  return profiles;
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