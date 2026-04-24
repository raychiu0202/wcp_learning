#!/bin/bash

# MCP 知识库 - Claude Desktop 配置助手

echo "🚀 MCP 知识库 - Claude Desktop 配置助手"
echo "=========================================="
echo ""

# 获取项目根目录的绝对路径
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER_PATH="$PROJECT_DIR/dist/index.js"

echo "📂 项目路径: $PROJECT_DIR"
echo "📄 服务器路径: $SERVER_PATH"
echo ""

# 检查服务器文件是否存在
if [ ! -f "$SERVER_PATH" ]; then
    echo "❌ 错误: MCP服务器文件不存在"
    echo "请先运行: npm run build"
    exit 1
fi

echo "✅ MCP服务器文件已找到"
echo ""

# Claude Desktop配置文件路径
CONFIG_DIR="$HOME/Library/Application Support/Claude"
CONFIG_FILE="$CONFIG_DIR/claude_desktop_config.json"

# 创建配置目录（如果不存在）
mkdir -p "$CONFIG_DIR"

# 备份现有配置
if [ -f "$CONFIG_FILE" ]; then
    echo "📦 备份现有配置文件..."
    cp "$CONFIG_FILE" "$CONFIG_FILE.backup.$(date +%Y%m%d_%H%M%S)"
    echo "✅ 配置文件已备份"
fi

# 创建或更新配置
echo ""
echo "🔧 配置Claude Desktop..."

# 使用jq处理JSON（如果没有jq，使用简单的sed）
if command -v jq &> /dev/null; then
    # 读取现有配置（如果存在）
    if [ -f "$CONFIG_FILE" ]; then
        EXISTING_CONFIG=$(cat "$CONFIG_FILE")
    else
        EXISTING_CONFIG='{}'
    fi

    # 添加MCP服务器配置
    NEW_CONFIG=$(echo "$EXISTING_CONFIG" | jq --arg server_path "$SERVER_PATH" '
        if .mcpServers == null then
            .mcpServers = {}
        else
            .
        end |
        .mcpServers["knowledgebase"] = {
            "command": "node",
            "args": [$server_path]
        }
    ')

    # 写入新配置
    echo "$NEW_CONFIG" > "$CONFIG_FILE"
else
    # 如果没有jq，使用简单的处理方式
    cat > "$CONFIG_FILE" << EOF
{
  "mcpServers": {
    "knowledgebase": {
      "command": "node",
      "args": ["$SERVER_PATH"]
    }
  }
}
EOF
fi

echo "✅ Claude Desktop配置完成"
echo ""

# 显示配置内容
echo "📋 配置内容:"
echo "----------------------------------------"
cat "$CONFIG_FILE"
echo "----------------------------------------"
echo ""

echo "🎯 下一步操作:"
echo "1. 完全退出Claude Desktop（包括菜单栏图标）"
echo "2. 重新启动Claude Desktop"
echo "3. 在Claude中输入: \"你能看到可用的工具吗？\""
echo ""
echo "📚 可用命令:"
echo "  node tools/list-docs.js      - 查看所有文档"
echo "  node tools/add-doc.js <file> - 添加文档"
echo "  node tools/remove-doc.js <file> - 删除文档"
echo ""
echo "✨ 配置完成！准备开始使用知识库"
