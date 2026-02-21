# 🚀 Инструкция по подключению к GitHub

Этот документ содержит пошаговую инструкцию по публикации проекта на GitHub.

## 📋 Предварительные требования

1. Аккаунт на [GitHub](https://github.com)
2. Установленный [Git](https://git-scm.com/downloads)
3. Настроенный Git с вашими данными:

```bash
git config --global user.name "Ваше Имя"
git config --global user.email "your.email@example.com"
```

## 🎯 Шаг 1: Создание репозитория на GitHub

1. Войдите в свой аккаунт GitHub
2. Нажмите на "+" в правом верхнем углу
3. Выберите "New repository"
4. Заполните форму:
   - **Repository name**: `clipboard-manager`
   - **Description**: `Мощный менеджер буфера обмена с поддержкой текста, изображений, избранного и профилей`
   - **Visibility**: Public (или Private, если хотите)
   - **НЕ** инициализируйте с README, .gitignore или license (они уже есть в проекте)
5. Нажмите "Create repository"

## 🔧 Шаг 2: Инициализация локального репозитория

Откройте терминал в папке проекта и выполните:

```bash
# Инициализация Git репозитория
git init

# Добавление всех файлов
git add .

# Первый коммит
git commit -m "feat: initial commit with full clipboard manager functionality"
```

## 🔗 Шаг 3: Подключение к удаленному репозиторию

Замените `yourusername` на ваше имя пользователя GitHub:

```bash
# Добавление удаленного репозитория
git remote add origin https://github.com/yourusername/clipboard-manager.git

# Проверка подключения
git remote -v
```

## 📤 Шаг 4: Отправка кода на GitHub

```bash
# Переименование ветки в main (если нужно)
git branch -M main

# Отправка кода
git push -u origin main
```

## ✅ Шаг 5: Настройка репозитория на GitHub

После успешной отправки кода:

1. Перейдите на страницу вашего репозитория
2. Нажмите "Settings" (Настройки)
3. В разделе "General":
   - Убедитесь, что описание заполнено
   - Добавьте темы (topics): `clipboard`, `electron`, `windows`, `productivity`
4. В разделе "Features":
   - Включите "Issues" для отслеживания багов
   - Включите "Discussions" для обсуждений (опционально)
5. В разделе "Pages" (опционально):
   - Можно настроить GitHub Pages для документации

## 🏷️ Шаг 6: Создание первого релиза

1. Перейдите на вкладку "Releases"
2. Нажмите "Create a new release"
3. Заполните форму:
   - **Tag version**: `v1.0.0`
   - **Release title**: `v1.0.0 - Initial Release`
   - **Description**: Скопируйте содержимое из CHANGELOG.md
4. Прикрепите собранное приложение (если есть)
5. Нажмите "Publish release"

## 📝 Шаг 7: Обновление ссылок

Не забудьте обновить ссылки в файлах:

### package.json
```json
"repository": {
  "type": "git",
  "url": "https://github.com/ВАШЕ_ИМЯ/clipboard-manager.git"
},
"bugs": {
  "url": "https://github.com/ВАШЕ_ИМЯ/clipboard-manager/issues"
},
"homepage": "https://github.com/ВАШЕ_ИМЯ/clipboard-manager#readme"
```

### README.md
Обновите ссылки в конце файла:
- Issues: `https://github.com/ВАШЕ_ИМЯ/clipboard-manager/issues`
- Discussions: `https://github.com/ВАШЕ_ИМЯ/clipboard-manager/discussions`

После обновления:
```bash
git add .
git commit -m "docs: update repository links"
git push
```

## 🎨 Шаг 8: Добавление бейджей (опционально)

Добавьте красивые бейджи в README.md:

```markdown
![GitHub release](https://img.shields.io/github/v/release/yourusername/clipboard-manager)
![GitHub issues](https://img.shields.io/github/issues/yourusername/clipboard-manager)
![GitHub stars](https://img.shields.io/github/stars/yourusername/clipboard-manager)
![GitHub license](https://img.shields.io/github/license/yourusername/clipboard-manager)
```

## 🔐 Шаг 9: Настройка защиты ветки (рекомендуется)

1. Settings → Branches
2. Add rule для `main` ветки:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass before merging
   - ✅ Include administrators

## 📊 Шаг 10: Добавление GitHub Actions (опционально)

Создайте `.github/workflows/build.yml` для автоматической сборки:

```yaml
name: Build

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: windows-latest
    
    steps:
    - uses: actions/checkout@v3
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    - name: Install dependencies
      run: npm install
    - name: Build
      run: npm run dist
```

## 🎉 Готово!

Ваш проект теперь на GitHub! Что дальше:

- ⭐ Попросите друзей поставить звезду
- 📢 Поделитесь проектом в социальных сетях
- 📝 Продолжайте улучшать проект
- 🤝 Принимайте вклад от сообщества

## 🆘 Решение проблем

### Ошибка аутентификации

Если Git запрашивает пароль, но не принимает его:
1. Создайте Personal Access Token на GitHub
2. Settings → Developer settings → Personal access tokens → Generate new token
3. Используйте токен вместо пароля

### Конфликты при push

```bash
# Получить изменения с GitHub
git pull origin main --rebase

# Решить конфликты (если есть)
# Затем продолжить
git rebase --continue

# Отправить изменения
git push origin main
```

### Большие файлы

Если Git отклоняет большие файлы:
1. Убедитесь, что они в .gitignore
2. Используйте Git LFS для больших файлов:
```bash
git lfs install
git lfs track "*.exe"
git add .gitattributes
```

## 📚 Полезные команды Git

```bash
# Проверка статуса
git status

# Просмотр истории
git log --oneline

# Создание новой ветки
git checkout -b feature/new-feature

# Переключение между ветками
git checkout main

# Обновление с GitHub
git pull

# Отмена изменений
git checkout -- filename

# Просмотр изменений
git diff
```

## 🔗 Полезные ссылки

- [GitHub Docs](https://docs.github.com)
- [Git Documentation](https://git-scm.com/doc)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)

---

**Удачи с вашим проектом! 🚀**
