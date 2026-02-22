import React, { useState, useEffect } from 'react';
import './App.css';

const { ipcRenderer } = window.require('electron');

function App() {
  const [clipboardItems, setClipboardItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, text, image
  const [profiles, setProfiles] = useState([]);
  const [currentProfile, setCurrentProfile] = useState(null);
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editingProfileName, setEditingProfileName] = useState('');

  useEffect(() => {
    // Загружаем существующие элементы
    loadClipboardItems();
    loadProfiles();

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

  const loadProfiles = async () => {
    const savedProfiles = await ipcRenderer.invoke('get-profiles');
    setProfiles(savedProfiles || []);
  };

  const saveProfiles = async (updatedProfiles) => {
    await ipcRenderer.invoke('save-profiles', updatedProfiles);
    setProfiles(updatedProfiles);
  };

  const createProfile = () => {
    const newProfile = {
      id: Date.now(),
      name: 'Новый профиль',
      items: []
    };
    const updatedProfiles = [...profiles, newProfile];
    saveProfiles(updatedProfiles);
  };

  const deleteProfile = (profileId) => {
    if (window.confirm('Удалить этот профиль?')) {
      const updatedProfiles = profiles.filter(p => p.id !== profileId);
      saveProfiles(updatedProfiles);
      if (currentProfile?.id === profileId) {
        setCurrentProfile(null);
      }
    }
  };

  const startEditingProfile = (profile) => {
    setEditingProfileId(profile.id);
    setEditingProfileName(profile.name);
  };

  const saveProfileName = () => {
    const updatedProfiles = profiles.map(p => 
      p.id === editingProfileId ? { ...p, name: editingProfileName } : p
    );
    saveProfiles(updatedProfiles);
    setEditingProfileId(null);
    setEditingProfileName('');
  };

  const cancelEditingProfile = () => {
    setEditingProfileId(null);
    setEditingProfileName('');
  };

  const addItemToProfile = (profileId, item) => {
    const updatedProfiles = profiles.map(p => {
      if (p.id === profileId) {
        const itemExists = p.items.some(i => i.id === item.id);
        if (!itemExists) {
          return { ...p, items: [...p.items, item] };
        }
      }
      return p;
    });
    saveProfiles(updatedProfiles);
  };

  const removeItemFromProfile = (profileId, itemId) => {
    const updatedProfiles = profiles.map(p => {
      if (p.id === profileId) {
        return { ...p, items: p.items.filter(i => i.id !== itemId) };
      }
      return p;
    });
    saveProfiles(updatedProfiles);
  };

  const moveItemInProfile = (profileId, itemIndex, direction) => {
    const updatedProfiles = profiles.map(p => {
      if (p.id === profileId) {
        const newItems = [...p.items];
        const newIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
        
        if (newIndex >= 0 && newIndex < newItems.length) {
          [newItems[itemIndex], newItems[newIndex]] = [newItems[newIndex], newItems[itemIndex]];
        }
        
        return { ...p, items: newItems };
      }
      return p;
    });
    saveProfiles(updatedProfiles);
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

      <div className="profiles-section">
        <div className="profiles-header">
          <h2>Профили</h2>
          <button onClick={createProfile} className="create-profile-button">
            + Создать профиль
          </button>
        </div>
        
        <div className="profiles-list">
          {profiles.map(profile => (
            <div key={profile.id} className={`profile-card ${currentProfile?.id === profile.id ? 'active' : ''}`}>
              <div className="profile-header">
                {editingProfileId === profile.id ? (
                  <div className="profile-edit">
                    <input
                      type="text"
                      value={editingProfileName}
                      onChange={(e) => setEditingProfileName(e.target.value)}
                      className="profile-name-input"
                      autoFocus
                    />
                    <button onClick={saveProfileName} className="save-button">✓</button>
                    <button onClick={cancelEditingProfile} className="cancel-button">✕</button>
                  </div>
                ) : (
                  <>
                    <h3 onClick={() => setCurrentProfile(currentProfile?.id === profile.id ? null : profile)}>
                      {profile.name} ({profile.items.length})
                    </h3>
                    <div className="profile-actions">
                      <button onClick={() => startEditingProfile(profile)} className="edit-button" title="Редактировать">
                        ✏️
                      </button>
                      <button onClick={() => deleteProfile(profile.id)} className="delete-button" title="Удалить">
                        🗑️
                      </button>
                    </div>
                  </>
                )}
              </div>
              
              {currentProfile?.id === profile.id && (
                <div className="profile-items">
                  {profile.items.length === 0 ? (
                    <p className="empty-profile">Профиль пуст. Добавьте элементы из буфера обмена.</p>
                  ) : (
                    profile.items.map((item, index) => (
                      <div key={item.id} className="profile-item">
                        <div className="profile-item-content">
                          <span className="item-type-icon">
                            {item.type === 'text' ? '📝' : '🖼️'}
                          </span>
                          <span className="item-preview">
                            {item.type === 'text' ? truncateText(item.content, 50) : 'Изображение'}
                          </span>
                        </div>
                        <div className="profile-item-actions">
                          <button 
                            onClick={() => moveItemInProfile(profile.id, index, 'up')}
                            disabled={index === 0}
                            className="move-button"
                            title="Переместить вверх"
                          >
                            ↑
                          </button>
                          <button 
                            onClick={() => moveItemInProfile(profile.id, index, 'down')}
                            disabled={index === profile.items.length - 1}
                            className="move-button"
                            title="Переместить вниз"
                          >
                            ↓
                          </button>
                          <button 
                            onClick={() => copyToClipboard(item)}
                            className="copy-button-small"
                            title="Копировать"
                          >
                            📋
                          </button>
                          <button 
                            onClick={() => removeItemFromProfile(profile.id, item.id)}
                            className="remove-button"
                            title="Удалить из профиля"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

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
                {profiles.length > 0 && (
                  <select 
                    onChange={(e) => {
                      if (e.target.value) {
                        addItemToProfile(parseInt(e.target.value), item);
                        e.target.value = '';
                      }
                    }}
                    className="add-to-profile-select"
                  >
                    <option value="">+ В профиль</option>
                    {profiles.map(profile => (
                      <option key={profile.id} value={profile.id}>
                        {profile.name}
                      </option>
                    ))}
                  </select>
                )}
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