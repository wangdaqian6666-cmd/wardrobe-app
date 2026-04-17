#!/bin/bash

# 智能衣橱 - 启动脚本

echo "🏠 智能衣橱 v2.0"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "选择启动方式:"
echo ""
echo "1. 直接打开(默认浏览器)"
echo "2. Python服务器(推荐)"
echo "3. Node.js服务器"
echo "4. 退出"
echo ""
read -p "请选择 [1-4]: " choice

case $choice in
    1)
        echo ""
        echo "📂 正在打开..."
        open index.html || xdg-open index.html || start index.html
        echo "✅ 已在浏览器中打开!"
        ;;
    2)
        echo ""
        echo "🚀 启动 Python 服务器..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "📍 访问地址: http://localhost:8000"
        echo "💡 按 Ctrl+C 停止服务器"
        echo ""
        python3 -m http.server 8000
        ;;
    3)
        echo ""
        echo "🚀 启动 Node.js 服务器..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━"
        
        # 检查是否安装http-server
        if ! command -v http-server &> /dev/null; then
            echo "⚠️  未安装 http-server"
            echo "正在安装..."
            npm install -g http-server
        fi
        
        echo "📍 访问地址: http://localhost:8000"
        echo "💡 按 Ctrl+C 停止服务器"
        echo ""
        http-server -p 8000
        ;;
    4)
        echo ""
        echo "👋 再见!"
        exit 0
        ;;
    *)
        echo ""
        echo "❌ 无效选择,默认使用方式1..."
        open index.html || xdg-open index.html || start index.html
        echo "✅ 已在浏览器中打开!"
        ;;
esac
