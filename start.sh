#!/usr/bin/env bash
# ============================================================
# SmartHome — 一键启动脚本 (Ubuntu / Linux)
#
# 用法:
#   ./start.sh             开发模式（热重载）
#   ./start.sh prod        生产模式（编译后启动）
#   ./start.sh stop        停止所有服务
#   ./start.sh install     仅安装依赖
# ============================================================

set -e

# —— 配色 ——
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# —— 路径 ——
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
PID_DIR="$SCRIPT_DIR/.pids"
LOG_DIR="$SCRIPT_DIR/logs"

mkdir -p "$PID_DIR" "$LOG_DIR"

BACKEND_PID_FILE="$PID_DIR/backend.pid"
FRONTEND_PID_FILE="$PID_DIR/frontend.pid"

# ============================================================
# 工具函数
# ============================================================

log_info()  { echo -e "${GREEN}[INFO]${NC}  $1"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }
log_step()  { echo -e "${CYAN}[STEP]${NC}  $1"; }

check_command() {
  if ! command -v "$1" &>/dev/null; then
    log_error "未找到 $1。请先安装: sudo apt install $2"
    exit 1
  fi
}

# ============================================================
# 环境检查
# ============================================================

check_prerequisites() {
  log_step "检查运行环境..."

  check_command node   nodejs
  check_command npm    npm

  local node_ver; node_ver=$(node -v | sed 's/v//' | cut -d. -f1)
  if [ "$node_ver" -lt 18 ]; then
    log_error "Node.js >= 18 需要，当前版本: $(node -v)"
    exit 1
  fi

  if [ ! -f "$BACKEND_DIR/.env" ]; then
    log_warn "backend/.env 不存在，从 .env.example 复制..."
    if [ -f "$BACKEND_DIR/.env.example" ]; then
      cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
      log_warn "请编辑 backend/.env 填入你的华为云 IoTDA 密钥！"
    else
      log_error "backend/.env.example 不存在！"
      exit 1
    fi
  fi

  log_info "环境检查通过 ✓"
}

# ============================================================
# 安装依赖
# ============================================================

install_deps() {
  log_step "安装后端依赖..."
  cd "$BACKEND_DIR"
  if [ ! -d "node_modules" ]; then
    npm install
  else
    log_info "后端依赖已安装，跳过"
  fi

  log_step "安装前端依赖..."
  cd "$FRONTEND_DIR"
  if [ ! -d "node_modules" ]; then
    npm install
  else
    log_info "前端依赖已安装，跳过"
  fi

  cd "$SCRIPT_DIR"
  log_info "依赖安装完成 ✓"
}

# ============================================================
# 停止服务
# ============================================================

stop_services() {
  log_step "停止所有服务..."

  if [ -f "$BACKEND_PID_FILE" ]; then
    local bpid; bpid=$(cat "$BACKEND_PID_FILE")
    if kill -0 "$bpid" 2>/dev/null; then
      kill "$bpid" 2>/dev/null || true
      log_info "后端已停止 (PID: $bpid)"
    fi
    rm -f "$BACKEND_PID_FILE"
  fi

  if [ -f "$FRONTEND_PID_FILE" ]; then
    local fpid; fpid=$(cat "$FRONTEND_PID_FILE")
    if kill -0 "$fpid" 2>/dev/null; then
      kill "$fpid" 2>/dev/null || true
      log_info "前端已停止 (PID: $fpid)"
    fi
    rm -f "$FRONTEND_PID_FILE"
  fi

  # 杀掉可能残留的子进程
  pkill -f "tsx watch src/index.ts" 2>/dev/null || true
  pkill -f "vite" 2>/dev/null || true
  pkill -f "node dist/index.js" 2>/dev/null || true

  log_info "所有服务已停止 ✓"
}

# ============================================================
# 启动服务（开发模式）
# ============================================================

start_dev() {
  log_step "启动开发模式..."

  # 启动后端
  log_info "启动后端 (tsx watch, port 3001)..."
  cd "$BACKEND_DIR"
  npm run dev > "$LOG_DIR/backend.log" 2>&1 &
  echo $! > "$BACKEND_PID_FILE"
  log_info "后端 PID: $(cat $BACKEND_PID_FILE)"

  # 等待后端就绪
  log_info "等待后端就绪..."
  for i in $(seq 1 30); do
    if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
      log_info "后端就绪 ✓"
      break
    fi
    if [ $i -eq 30 ]; then
      log_warn "后端启动超时，请查看 $LOG_DIR/backend.log"
    fi
    sleep 1
  done

  # 启动前端
  log_info "启动前端 (Vite dev server, port 5173)..."
  cd "$FRONTEND_DIR"
  npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
  echo $! > "$FRONTEND_PID_FILE"
  log_info "前端 PID: $(cat $FRONTEND_PID_FILE)"

  cd "$SCRIPT_DIR"

  echo ""
  echo -e "${GREEN}============================================================${NC}"
  echo -e "${GREEN}  SmartHome 已启动！${NC}"
  echo -e "${GREEN}============================================================${NC}"
  echo ""
  echo -e "  前端页面:   ${CYAN}http://localhost:5173${NC}"
  echo -e "  后端 API:   ${CYAN}http://localhost:3001${NC}"
  echo -e "  健康检查:   ${CYAN}http://localhost:3001/api/health${NC}"
  echo ""
  echo -e "  后端日志:   ${YELLOW}$LOG_DIR/backend.log${NC}"
  echo -e "  前端日志:   ${YELLOW}$LOG_DIR/frontend.log${NC}"
  echo ""
  echo -e "  按 ${RED}Ctrl+C${NC} 停止所有服务"
  echo ""

  # 监听退出信号
  trap 'echo ""; log_info "正在关闭..."; stop_services; exit 0' INT TERM

  # 保持脚本运行，监控子进程
  while true; do
    if [ -f "$BACKEND_PID_FILE" ]; then
      local bpid; bpid=$(cat "$BACKEND_PID_FILE")
      if ! kill -0 "$bpid" 2>/dev/null; then
        log_error "后端意外退出！查看日志: $LOG_DIR/backend.log"
        stop_services
        exit 1
      fi
    fi
    if [ -f "$FRONTEND_PID_FILE" ]; then
      local fpid; fpid=$(cat "$FRONTEND_PID_FILE")
      if ! kill -0 "$fpid" 2>/dev/null; then
        log_error "前端意外退出！查看日志: $LOG_DIR/frontend.log"
        stop_services
        exit 1
      fi
    fi
    sleep 3
  done
}

# ============================================================
# 启动服务（生产模式）
# ============================================================

start_prod() {
  log_step "构建生产版本..."

  # 构建后端
  log_info "构建后端..."
  cd "$BACKEND_DIR"
  npm run build
  log_info "后端构建完成 ✓"

  # 构建前端
  log_info "构建前端..."
  cd "$FRONTEND_DIR"
  npm run build
  log_info "前端构建完成 ✓"

  cd "$SCRIPT_DIR"

  # 启动后端
  log_info "启动后端 (production, port 3001)..."
  cd "$BACKEND_DIR"
  npm start > "$LOG_DIR/backend.log" 2>&1 &
  echo $! > "$BACKEND_PID_FILE"
  log_info "后端 PID: $(cat $BACKEND_PID_FILE)"

  sleep 2

  # 启动前端 (使用 vite preview 或简单的静态服务)
  log_info "启动前端 (production preview, port 4173)..."
  cd "$FRONTEND_DIR"
  npx vite preview --port 4173 --host 0.0.0.0 > "$LOG_DIR/frontend.log" 2>&1 &
  echo $! > "$FRONTEND_PID_FILE"
  log_info "前端 PID: $(cat $FRONTEND_PID_FILE)"

  cd "$SCRIPT_DIR"

  echo ""
  echo -e "${GREEN}============================================================${NC}"
  echo -e "${GREEN}  SmartHome 已启动（生产模式）${NC}"
  echo -e "${GREEN}============================================================${NC}"
  echo ""
  echo -e "  前端页面:   ${CYAN}http://localhost:4173${NC}"
  echo -e "  后端 API:   ${CYAN}http://localhost:3001${NC}"
  echo ""
  echo -e "  按 ${RED}Ctrl+C${NC} 停止所有服务"
  echo ""

  trap 'echo ""; log_info "正在关闭..."; stop_services; exit 0' INT TERM

  while true; do sleep 3; done
}

# ============================================================
# 主入口
# ============================================================

case "${1:-dev}" in
  dev)
    check_prerequisites
    install_deps
    stop_services  # 先清理旧进程
    start_dev
    ;;
  prod|production)
    check_prerequisites
    install_deps
    stop_services
    start_prod
    ;;
  stop)
    stop_services
    ;;
  install)
    check_prerequisites
    install_deps
    ;;
  *)
    echo "用法: $0 {dev|prod|stop|install}"
    echo ""
    echo "  dev      开发模式（热重载，默认）"
    echo "  prod     生产模式（编译后启动）"
    echo "  stop     停止所有服务"
    echo "  install  仅安装依赖"
    exit 1
    ;;
esac
