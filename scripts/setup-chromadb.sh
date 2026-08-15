#!/bin/bash

# ============================================================
# АгроАссистент — Скрипт для быстрой настройки ChromaDB
# ============================================================

set -e

echo "🚀 АгроАссистент — Настройка ChromaDB"
echo "======================================"

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Функция для вывода сообщений
log_info() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Шаг 1: Проверить зависимости
echo ""
echo "📋 Шаг 1: Проверка зависимостей..."

if ! command -v python3 &> /dev/null; then
    log_error "Python3 не установлен. Установите Python 3.8+"
    exit 1
fi
log_info "Python3 найден: $(python3 --version)"

if ! command -v pip &> /dev/null && ! command -v pip3 &> /dev/null; then
    log_error "pip не установлен"
    exit 1
fi
log_info "pip найден"

# Шаг 2: Установить зависимости Python
echo ""
echo "📦 Шаг 2: Установка зависимостей Python..."

pip install --upgrade pip > /dev/null 2>&1
pip install chromadb sentence-transformers > /dev/null 2>&1

log_info "Зависимости установлены"

# Шаг 3: Проверить наличие JSON файла
echo ""
echo "📂 Шаг 3: Проверка JSON файла..."

if [ ! -f "rag_dataset.json" ]; then
    log_warn "rag_dataset.json не найден в текущей папке"
    echo "Укажите путь к JSON файлу (или нажмите Enter для пропуска):"
    read -p "Путь: " json_path
    
    if [ -n "$json_path" ] && [ -f "$json_path" ]; then
        cp "$json_path" rag_dataset.json
        log_info "JSON файл скопирован"
    else
        log_error "JSON файл не найден"
        exit 1
    fi
else
    log_info "rag_dataset.json найден"
fi

# Шаг 4: Создать папку для БД
echo ""
echo "💾 Шаг 4: Подготовка папки для БД..."

mkdir -p chroma_db
log_info "Папка chroma_db готова"

# Шаг 5: Запустить chromdb.py
echo ""
echo "🔄 Шаг 5: Создание ChromaDB..."
echo "Это может занять 5-30 минут в зависимости от размера данных..."
echo ""

if [ -f "chromdb.py" ]; then
    python3 chromdb.py
    log_info "ChromaDB создана успешно!"
else
    log_error "chromdb.py не найден"
    exit 1
fi

# Шаг 6: Проверить результат
echo ""
echo "✅ Шаг 6: Проверка результата..."

if [ -d "chroma_db" ] && [ "$(ls -A chroma_db)" ]; then
    log_info "ChromaDB папка содержит данные"
else
    log_error "ChromaDB папка пуста"
    exit 1
fi

# Шаг 7: Вывести инструкции
echo ""
echo "======================================"
echo "🎉 ГОТОВО!"
echo "======================================"
echo ""
echo "📝 Следующие шаги:"
echo ""
echo "1️⃣  Запустить ChromaDB сервер:"
echo "   ${YELLOW}chroma run --path ./chroma_db --host 0.0.0.0 --port 8000${NC}"
echo ""
echo "2️⃣  В другом терминале, запустить Node.js приложение:"
echo "   ${YELLOW}pnpm dev${NC}"
echo ""
echo "3️⃣  Открыть http://localhost:3000 в браузере"
echo ""
echo "4️⃣  Авторизоваться и протестировать чат"
echo ""
echo "======================================"
