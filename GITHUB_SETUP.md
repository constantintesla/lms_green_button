# Инструкция по публикации на GitHub

## Шаг 1: Создайте репозиторий на GitHub

1. Перейдите на [GitHub.com](https://github.com)
2. Нажмите кнопку "+" в правом верхнем углу
3. Выберите "New repository"
4. Заполните:
   - **Repository name**: `lms-green-button-helper` (или другое имя)
   - **Description**: "Chrome extension for quick LMS button clicking with hotkeys"
   - Выберите **Public** или **Private**
   - **НЕ** добавляйте README, .gitignore или лицензию (они уже есть)
5. Нажмите "Create repository"

## Шаг 2: Подключите локальный репозиторий к GitHub

Выполните следующие команды в терминале (замените `YOUR_USERNAME` на ваш GitHub username):

```bash
# Добавьте remote репозиторий
git remote add origin https://github.com/YOUR_USERNAME/lms-green-button-helper.git

# Переименуйте ветку в main (если нужно)
git branch -M main

# Отправьте код на GitHub
git push -u origin main
```

## Альтернативный способ (через SSH)

Если у вас настроен SSH ключ:

```bash
git remote add origin git@github.com:YOUR_USERNAME/lms-green-button-helper.git
git branch -M main
git push -u origin main
```

## Шаг 3: Проверка

После успешного push, обновите страницу репозитория на GitHub - вы должны увидеть все файлы проекта.

## Дополнительные настройки (опционально)

### Добавьте описание репозитория
В настройках репозитория можно добавить:
- Topics (теги): `chrome-extension`, `lms`, `automation`, `hotkeys`
- Website: если есть демо или документация
- Description: более подробное описание

### Настройте GitHub Pages (если нужно)
Если хотите разместить документацию:
1. Settings → Pages
2. Source: Deploy from a branch
3. Branch: main, folder: / (root)

## Полезные команды для будущих обновлений

```bash
# Проверить статус
git status

# Добавить изменения
git add .

# Сделать коммит
git commit -m "Описание изменений"

# Отправить на GitHub
git push
```

