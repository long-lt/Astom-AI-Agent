#!/bin/bash

# --- Styling ---
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}===============================================${NC}"
echo -e "${BLUE}   🚀 TOOT AI AGENT - FULLSTACK LAUNCHER 🚀    ${NC}"
echo -e "${BLUE}===============================================${NC}"

# Trap Ctrl+C (SIGINT) and clean up background processes
trap "echo -e '\n🛑 Stopping all services...'; kill 0; exit 1" SIGINT SIGTERM EXIT

# 1. Port Cleanup
echo -e "🔍 ${YELLOW}Dọn dẹp các cổng (8000, 5173)...${NC}"
lsof -ti:8000,5173,5174 | xargs kill -9 2>/dev/null || true
sleep 1

# 2. Backend Health Check
echo -e "[1/2] 🐍 ${YELLOW}Kiểm tra Backend...${NC}"
if [ ! -d "backend/.venv" ]; then
    echo -e "❌ ${RED}Không tìm thấy .venv trong /backend. Đang tạo...${NC}"
    cd backend && python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && cd ..
else
    echo -e "✅ ${GREEN}Backend environment OK.${NC}"
fi

# 3. Frontend Health Check (Self-Healing)
echo -e "[2/2] ⚛️  ${YELLOW}Kiểm tra Frontend...${NC}"
cd frontend

# Kiểm tra node_modules
if [ ! -d "node_modules" ]; then
    echo -e "❌ ${RED}Thiếu node_modules. Đang cài đặt thư viện (có thể mất 1-2p)...${NC}"
    npm install
fi

# Kiểm tra tính toàn vẹn của Vite (Sửa lỗi native binding)
if ! ./node_modules/.bin/vite --version &>/dev/null; then
    echo -e "⚠️  ${RED}Phát hiện lỗi Vite/Native binding. Đang tiến hành dọn dẹp và cài đặt lại sạch sẽ...${NC}"
    rm -rf node_modules package-lock.json
    npm install
fi

echo -e "✅ ${GREEN}Frontend environment OK.${NC}"
cd ..

# 4. Launching Servers
echo -e "-----------------------------------------------"
echo -e "🚀 ${GREEN}Đang khởi động toàn bộ hệ thống...${NC}"

# Start Backend in background subshell
(cd backend && source .venv/bin/activate && python3 run.py) &
BACKEND_PID=$!

# Start Frontend in background subshell
(cd frontend && npm run dev) &
FRONTEND_PID=$!

echo -e "-----------------------------------------------"
echo -e "✅ ${GREEN}TẤT CẢ SERVER ĐÃ CHẠY!${NC}"
echo -e "👉 Frontend (UI):    ${BLUE}http://localhost:5173${NC}"
echo -e "👉 Backend (API):    ${BLUE}http://localhost:8000${NC}"
echo -e "-----------------------------------------------"
echo -e "Bấm ${YELLOW}Ctrl + C${NC} để thoát và tắt toàn bộ Server."

# Wait indefinitely
wait $FRONTEND_PID $BACKEND_PID
