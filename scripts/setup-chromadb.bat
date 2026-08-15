@echo off
REM ============================================================
REM АгроАссистент — Скрипт для быстрой настройки ChromaDB (Windows)
REM ============================================================

setlocal enabledelayedexpansion

echo.
echo ============================================================
echo 🚀 АгроАссистент — Настройка ChromaDB (Windows)
echo ============================================================
echo.

REM Шаг 1: Проверить Python
echo 📋 Шаг 1: Проверка Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python не установлен. Установите Python 3.8+ с https://python.org
    pause
    exit /b 1
)
echo ✅ Python найден
echo.

REM Шаг 2: Установить зависимости
echo 📦 Шаг 2: Установка зависимостей Python...
python -m pip install --upgrade pip >nul 2>&1
python -m pip install chromadb sentence-transformers >nul 2>&1
echo ✅ Зависимости установлены
echo.

REM Шаг 3: Проверить JSON файл
echo 📂 Шаг 3: Проверка JSON файла...
if not exist "rag_dataset.json" (
    echo ⚠️  rag_dataset.json не найден в текущей папке
    set /p json_path="Укажите путь к JSON файлу (или нажмите Enter для пропуска): "
    
    if not "!json_path!"=="" (
        if exist "!json_path!" (
            copy "!json_path!" rag_dataset.json >nul
            echo ✅ JSON файл скопирован
        ) else (
            echo ❌ JSON файл не найден
            pause
            exit /b 1
        )
    ) else (
        echo ❌ JSON файл не указан
        pause
        exit /b 1
    )
) else (
    echo ✅ rag_dataset.json найден
)
echo.

REM Шаг 4: Создать папку для БД
echo 💾 Шаг 4: Подготовка папки для БД...
if not exist "chroma_db" mkdir chroma_db
echo ✅ Папка chroma_db готова
echo.

REM Шаг 5: Запустить chromdb.py
echo 🔄 Шаг 5: Создание ChromaDB...
echo Это может занять 5-30 минут в зависимости от размера данных...
echo.

if exist "chromdb.py" (
    python chromdb.py
    echo.
    echo ✅ ChromaDB создана успешно!
) else (
    echo ❌ chromdb.py не найден
    pause
    exit /b 1
)
echo.

REM Шаг 6: Вывести инструкции
echo ============================================================
echo 🎉 ГОТОВО!
echo ============================================================
echo.
echo 📝 Следующие шаги:
echo.
echo 1️⃣  Запустить ChromaDB сервер (в новом окне Command Prompt):
echo    chroma run --path ./chroma_db --host 0.0.0.0 --port 8000
echo.
echo 2️⃣  В другом окне Command Prompt, запустить Node.js приложение:
echo    pnpm dev
echo.
echo 3️⃣  Открыть http://localhost:3000 в браузере
echo.
echo 4️⃣  Авторизоваться и протестировать чат
echo.
echo ============================================================
echo.

pause
