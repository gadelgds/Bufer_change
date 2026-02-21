import React, { useState, useEffect } from 'react';
import './App.css';

const { ipcRenderer } = window.require('electron');

function App() {
  const [clipboardItems, setClipboardItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, text, image

  useEffect(() => {
    // Загружаем существующие элементы
    loadClipboardItems();

    // Слушаем обновления буфера обмена
    ipcRenderer.on('clipboard-updated', (event, newItem) => {
      setClipboardItems(prev => [newItem, ...prev]);
    });

    return () => {
      ipcRenderer.removeAllListeners('clipboard-updated');
    };
  }, []);

  const loadClipboardItems = async () => {
    const items = await ipcRenderer.invoke('get-clipboard-items');
    setClipboardItems(items);
  };

  const copyToClipboard = async (item) => {
    await ipcRenderer.invoke('copy-to-clipboard', item);
  };

  const deleteItem = async (itemId) => {
    const updatedItems = await ipcRenderer.invoke('delete-clipboard-item', itemId);
    setClipboardItems(updatedItems);
  };

  const clearAll = async () => {
    if (window.confirm('Вы уверены, что хотите очистить весь буфер обмена?')) {
      await ipcRenderer.invoke('clear-all-items');
      setClipboardItems([]);
    }
  };

  const filteredItems = clipboardItems.filter(item => {
    const matchesSearch = item.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || item.type === filter;
    return matchesSearch && matchesFilter;
  });

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString('ru-RU');
  };

  const truncateText = (text, maxLength = 100) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Менеджер буфера обмена</h1>
        <div className="controls">
          <input
            type="text"
            placeholder="Поиск..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">Все</option>
            <option value="text">Текст</option>
            <option value="image">Изображения</option>
          </select>
          <button onClick={clearAll} className="clear-button">
            Очистить все
          </button>
        </div>
      </header>

      <main className="clipboard-items">
        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <p>Буфер обмена пуст</p>
            <p>Скопируйте что-нибудь, чтобы начать!</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className={`clipboard-item ${item.type}`}>
              <div className="item-header">
                <span className="item-type">
                  {item.type === 'text' ? '📝' : '🖼️'} {item.type === 'text' ? 'Текст' : 'Изображение'}
                </span>
                <span className="item-timestamp">
                  {formatTimestamp(item.timestamp)}
                </span>
              </div>
              
              <div className="item-content">
                {item.type === 'text' ? (
                  <pre className="text-content">{truncateText(item.content)}</pre>
                ) : (
                  <img 
                    src={item.content} 
                    alt="Clipboard" 
                    className="image-content"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
              </div>
              
              <div className="item-actions">
                <button 
                  onClick={() => copyToClipboard(item)}
                  className="copy-button"
                >
                  Копировать
                </button>
                <button 
                  onClick={() => deleteItem(item.id)}
                  className="delete-button"
                >
                  Удалить
                </button>
              </div>
            </div>
          ))
        )}
      </main>

      <footer className="app-footer">
        <p>Всего элементов: {clipboardItems.length}</p>
        <p>Горячие клавиши: Ctrl+Shift+V - показать/скрыть</p>
      </footer>
    </div>
  );
}

export default App;