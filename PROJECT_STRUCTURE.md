# 📁 Структура проекта

Этот документ описывает структуру файлов и папок проекта Clipboard Manager.

## 📂 Корневая директория

```
clipboard-manager/
├── .github/                    # GitHub конфигурация
├── .vscode/                    # VS Code настройки
├── build/                      # Скомпилированные файлы
├── docs/                       # Документация
├── node_modules/               # Зависимости npm
├── public/                     # Публичные файлы (React)
├── src/                        # Исходники (React, не используется)
├── .env                        # Переменные окружения
├── .gitignore                  # Игнорируемые Git файлы
├── CHANGELOG.md                # История изменений
├── CONTRIBUTING.md             # Руководство для контрибьюторов
├── electron-simple.js          # 🔥 Главный процесс Electron
├── GITHUB_SETUP.md             # Инструкция по публикации на GitHub
├── LICENSE                     # Лицензия MIT
├── package.json                # Конфигурация npm
├── package-lock.json           # Зафиксированные версии зависимостей
├── PROJECT_STRUCTURE.md        # Этот файл
├── QUICK_START.md              # Быстрый старт (English)
├── README.md                   # Основная документация
├── simple-fixed.html           # 🔥 UI приложения (HTML+CSS+JS)
├── simple.html                 # Старая версия UI
├── clipboard-manager-startup.bat   # Скрипт автозапуска (CMD)
├── clipboard-manager-startup.ps1   # Скрипт автозапуска (PowerShell)
├── install-service.bat         # Установка как службы
├── start-clipboard-manager.bat # Запуск приложения
├── БЫСТРАЯ_УСТАНОВКА.txt       # Краткая инструкция (русский)
└── БЫСТРЫЙ_СТАРТ.md            # Быстрый старт (русский)
```

## 🔥 Основные файлы

### electron-simple.js
**Главный процесс Electron** - содержит всю бэкенд логику:
- Создание окна приложения
- Мониторинг буфера обмена
- IPC handlers для связи с UI
- Управление хранилищем данных (electron-store)
- Регистрация глобальных горячих клавиш
- Автозапуск с Windows

### simple-fixed.html
**Пользовательский интерфейс** - монолитный файл с:
- HTML структурой
- CSS стилями (светлая/темная тема)
- JavaScript логикой рендеринга
- Обработчиками событий
- Модальными окнами (предпросмотр, профили, настройки)

## 📚 Документация

### Корневые документы

| Файл | Описание |
|------|----------|
| `README.md` | Основная документация проекта |
| `CHANGELOG.md` | История всех изменений |
| `CONTRIBUTING.md` | Руководство для контрибьюторов |
| `LICENSE` | Лицензия MIT |
| `QUICK_START.md` | Быстрый старт (English) |
| `БЫСТРЫЙ_СТАРТ.md` | Быстрый старт (русский) |
| `GITHUB_SETUP.md` | Публикация на GitHub |
| `PROJECT_STRUCTURE.md` | Структура проекта (этот файл) |

### docs/ - Техническая документация

| Файл | Описание |
|------|----------|
| `FAVORITES_FEATURE.md` | Документация функции избранного |
| `IMAGE_PREVIEW_FEATURE.md` | Документация предпросмотра изображений |
| `BUGFIX_EPERM_ERROR.md` | Решение проблемы EPERM |
| `CLICK_ZONES_VISUAL.md` | Визуализация зон клика |
| `USER_INTERACTION_GUIDE.md` | Руководство взаимодействия |
| `AUTOSTART_SETUP.md` | Настройка автозапуска (English) |
| `УСТАНОВКА_АВТОЗАПУСКА.md` | Настройка автозапуска (русский) |

## 🔧 Конфигурация

### .github/ - GitHub конфигурация

```
.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md           # Шаблон для багов
│   ├── feature_request.md      # Шаблон для предложений
│   └── question.md             # Шаблон для вопросов
└── PULL_REQUEST_TEMPLATE.md    # Шаблон для PR
```

### package.json - Конфигурация проекта

Содержит:
- Метаданные проекта (название, версия, описание)
- Зависимости (electron, electron-store, robotjs)
- Скрипты запуска и сборки
- Конфигурация electron-builder
- Ссылки на репозиторий

### .gitignore - Игнорируемые файлы

Исключает из Git:
- `node_modules/` - зависимости
- `build/`, `dist/` - сборки
- `.env` - переменные окружения
- Логи и временные файлы
- IDE конфигурации

## 🚀 Скрипты запуска

### Для разработки

```bash
npm run simple              # Запуск приложения
npm run dev                 # Запуск с React (не используется)
```

### Для продакшена

```bash
npm run dist                # Сборка установщика
npm run build-electron      # Сборка без публикации
```

### Автозапуск

- `clipboard-manager-startup.bat` - CMD скрипт
- `clipboard-manager-startup.ps1` - PowerShell скрипт
- `start-clipboard-manager.bat` - Простой запуск

## 📦 Зависимости

### Основные (dependencies)

| Пакет | Версия | Назначение |
|-------|--------|------------|
| `electron` | ^22.0.0 | Фреймворк для десктопных приложений |
| `electron-store` | ^8.2.0 | Персистентное хранилище данных |
| `robotjs` | ^0.6.0 | Автоматизация клавиатуры для вставки |
| `clipboard` | ^2.0.11 | Работа с буфером обмена |

### Для разработки (devDependencies)

| Пакет | Версия | Назначение |
|-------|--------|------------|
| `electron-builder` | ^23.6.0 | Сборка установщиков |
| `concurrently` | ^7.6.0 | Параллельный запуск команд |
| `wait-on` | ^7.0.1 | Ожидание запуска сервера |

### React (не используется в текущей версии)

- `react` ^18.2.0
- `react-dom` ^18.2.0
- `react-scripts` 5.0.1

## 🗂️ Хранилище данных

### Расположение

Windows: `%APPDATA%/clipboard-manager/config.json`

### Структура данных

```json
{
  "history": [
    {
      "id": "timestamp",
      "type": "text|image",
      "content": "текст или base64",
      "timestamp": 1234567890,
      "favorite": false
    }
  ],
  "profiles": {
    "profile-name": [
      { "id": "...", "content": "..." }
    ]
  },
  "settings": {
    "hotkey": "Alt+Space",
    "limit": 100,
    "autoLaunch": false,
    "theme": "light"
  }
}
```

## 🎨 Архитектура

### Процессы Electron

```
┌─────────────────────────────────────────┐
│         Main Process                    │
│      (electron-simple.js)               │
│                                         │
│  • Создание окна                        │
│  • Мониторинг буфера обмена             │
│  • Управление данными                   │
│  • Глобальные горячие клавиши           │
│  • IPC handlers                         │
└─────────────┬───────────────────────────┘
              │ IPC Communication
              │
┌─────────────▼───────────────────────────┐
│       Renderer Process                  │
│      (simple-fixed.html)                │
│                                         │
│  • UI рендеринг                         │
│  • Обработка событий                    │
│  • Модальные окна                       │
│  • Поиск и фильтрация                   │
└─────────────────────────────────────────┘
```

### IPC Каналы

| Канал | Направление | Назначение |
|-------|-------------|------------|
| `get-history` | Renderer → Main | Получить историю |
| `paste-and-hide` | Renderer → Main | Вставить и скрыть |
| `delete-item` | Renderer → Main | Удалить элемент |
| `clear-history` | Renderer → Main | Очистить историю |
| `toggle-favorite` | Renderer → Main | Переключить избранное |
| `create-profile` | Renderer → Main | Создать профиль |
| `get-profiles` | Renderer → Main | Получить профили |
| `add-to-profile` | Renderer → Main | Добавить в профиль |
| `get-profile-items` | Renderer → Main | Получить элементы профиля |
| `remove-from-profile` | Renderer → Main | Удалить из профиля |
| `delete-profile` | Renderer → Main | Удалить профиль |
| `save-settings` | Renderer → Main | Сохранить настройки |
| `get-settings` | Renderer → Main | Получить настройки |
| `history-updated` | Main → Renderer | История обновлена |

## 🔍 Поиск в коде

### Основные функции в electron-simple.js

- `createWindow()` - Создание главного окна
- `monitorClipboard()` - Мониторинг буфера обмена
- `addToHistory()` - Добавление в историю
- `pasteText()` - Вставка текста через robotjs
- IPC handlers - Обработчики команд от UI

### Основные функции в simple-fixed.html

- `loadHistory()` - Загрузка и рендеринг истории
- `renderHistory()` - Рендеринг элементов
- `pasteAndHide()` - Копирование и закрытие окна
- `toggleFavorite()` - Переключение избранного
- `openImagePreview()` - Открытие предпросмотра
- `openProfilesModal()` - Открытие модального окна профилей
- `openSettingsModal()` - Открытие настроек

## 📊 Статистика проекта

- **Основных файлов**: 2 (electron-simple.js, simple-fixed.html)
- **Документов**: 15+
- **Функций**: 50+
- **IPC каналов**: 15
- **Строк кода**: ~2000+
- **Зависимостей**: 8

## 🚀 Следующие шаги

1. Прочитайте [README.md](README.md) для общего понимания
2. Изучите [QUICK_START.md](QUICK_START.md) для быстрого старта
3. Посмотрите [docs/](docs/) для технических деталей
4. Читайте [CONTRIBUTING.md](CONTRIBUTING.md) для участия в разработке

## 📝 Примечания

- Проект использует Vanilla JavaScript без фреймворков для максимальной производительности
- React файлы в `src/` не используются в текущей версии
- Все данные хранятся локально, ничего не отправляется в интернет
- Поддерживается только Windows (планируется macOS и Linux)

---

**Обновлено**: 21 февраля 2026
