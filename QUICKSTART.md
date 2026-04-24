# 🚀 MCP 知识库 - 快速启动指南

## 一键启动

```bash
# 1. 安装依赖
npm install

# 2. 编译服务器
npm run build

# 3. 配置Claude Desktop
npm run setup

# 4. 重启Claude Desktop，然后测试：
#    在Claude中输入："你能看到可用的工具吗？"
```

---

## 📚 文档管理

```bash
# 查看所有文档
node tools/list-docs.js

# 添加文档
node tools/add-doc.js my-doc.md

# 删除文档
node tools/remove-doc.js my-doc.md
```

---

## 🎮 在Claude中使用

**搜索文档**：
```
搜索关于"MCP协议"的文档
```

**提问**：
```
MCP协议和传统API有什么区别？
```

**查看所有文档**：
```
显示知识库中的所有文档
```

---

## 📁 项目结构

```
mcp-protocol-learner/
├── documents/              # 你的文档放在这里
│   ├── mcp-protocol-intro.md
│   ├── rag-vs-mcp.md
│   └── figma-mcp.md
├── src/                   # MCP服务器源代码
├── tools/                 # 文档管理工具
├── dist/                  # 编译后的服务器
└── setup.sh              # 配置脚本
```

---

## ❓ 常见问题

**Q: 添加文档后为什么搜不到？**
A: 重启Claude Desktop

**Q: 需要Web系统吗？**
A: 不需要！所有操作在Claude中完成

**Q: 支持什么格式？**
A: .md, .txt, .markdown

**详细文档**: 查看 [README.md](./README.md) 和 [USAGE.md](./USAGE.md)

---

**开始使用**: `npm run build && npm run setup` 🎉
