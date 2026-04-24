# MCP 协议学习 - 实用知识库

通过真实的 MCP 知识库服务，深入理解 MCP（Model Context Protocol）协议机制。

## 🎯 项目概述

这是一个完整的 MCP 协议学习项目，包含两个部分：

1. **概念演示** (`demo.html`) - 理解MCP协议的基本概念
2. **真实MCP服务器** - 体验实际的MCP协议通信

---

## 🌟 核心特点

- ✅ **真实的MCP服务器** - Claude可以直接调用
- ✅ **文件系统存储** - 文档存储在`documents/`目录
- ✅ **动态文档管理** - 添加/删除文档无需改代码
- ✅ **简单易用** - 命令行工具管理文档
- ✅ **无需Web系统** - 所有操作在Claude中完成
- ✅ **概念演示** - 可视化理解协议机制

---

## 🚀 快速开始

### 📖 方式一：理解概念（推荐新手）

先看演示页面理解MCP协议概念：

```bash
# 直接在浏览器中打开
open demo.html
```

**演示内容**：
- 📋 协议流程演示
- 💬 交互式JSON-RPC通信
- 📖 协议核心概念说明

**⚠️ 注意**：这是概念演示，数据是模拟的，不是真实的MCP通信。

### 🤖 方式二：真实体验（推荐实践）

体验真实的MCP服务器：

```bash
# 1. 安装依赖
npm install

# 2. 编译服务器
npm run build

# 3. 配置Claude Desktop
npm run setup

# 4. 重启Claude Desktop
```

**测试连接**：在Claude中输入 "你能看到可用的工具吗？"

---

## 📚 文档管理

### 查看所有文档

```bash
node tools/list-docs.js
```

### 添加文档

```bash
# 创建空白文档
node tools/add-doc.js my-doc.md

# 指定内容
node tools/add-doc.js my-doc.md "# 我的标题\n这是内容"
```

### 删除文档

```bash
node tools/remove-doc.js my-doc.md
```

### 手动管理

直接在`documents/`目录下创建或编辑文件：

```bash
# 创建文档
echo "# 我的文档" > documents/my-doc.md

# 编辑文档
code documents/my-doc.md
```

**支持的格式**：`.md`, `.txt`, `.markdown`

---

## 🎮 在Claude中使用

### 搜索文档

```
搜索关于"MCP协议"的文档
```

### 提问

```
MCP协议和传统API有什么区别？
```

### 查看文档

```
显示知识库中的所有文档
```

### 理解协议

```
你能详细说明你是如何搜索文档的吗？
```

---

## 📁 项目结构

```
mcp-protocol-learner/
├── documents/              # 文档存储目录
│   ├── mcp-protocol-intro.md
│   ├── rag-vs-mcp.md
│   └── figma-mcp.md
├── src/
│   ├── index.ts           # 服务器入口
│   ├── server.ts          # MCP服务器配置
│   ├── tools/
│   │   └── knowledge-search.ts   # 搜索工具
│   ├── resources/
│   │   └── documents-list.ts     # 文档资源
│   └── storage/
│       └── file-system-store.ts # 文件系统存储
├── tools/                 # 文档管理工具
│   ├── add-doc.js         # 添加文档
│   ├── list-docs.js       # 列出文档
│   └── remove-doc.js      # 删除文档
├── dist/                  # 编译输出
├── demo.html              # 协议概念演示
├── setup.sh              # 配置脚本
├── README.md             # 本文件
├── USAGE.md              # 详细使用指南
└── QUICKSTART.md         # 快速启动
```

---

## 💡 工作原理

1. **文档存储**：所有文档存储在`documents/`目录
2. **自动加载**：MCP服务器启动时自动加载所有文档
3. **实时搜索**：Claude调用搜索工具时实时搜索
4. **动态更新**：添加/删除文档后，重启Claude即可生效

---

## 🎓 学习路径

### 对于初学者

1. **先看demo.html**
   ```bash
   open demo.html
   ```
   - 理解协议的基本概念
   - 观察通信流程
   - 不需要配置

2. **再体验真实服务器**
   ```bash
   npm run build && npm run setup
   ```
   - 配置Claude Desktop
   - 真实调用工具
   - 理解实际应用

### 对于开发者

- **直接使用真实MCP服务器**
- 参考demo.html理解协议概念
- 基于真实代码开发扩展

---

## 🎯 学习目标

通过这个项目，你将能够：

1. ✅ 理解MCP协议的基本概念
2. ✅ 体验真实的MCP协议通信
3. ✅ 理解AI助手如何使用工具
4. ✅ 掌握MCP服务器的配置方法
5. ✅ 建立自己的知识库系统

---

## 📞 常见问题

**Q: 添加文档后为什么搜不到？**
A: 重启Claude Desktop

**Q: 需要Web系统吗？**
A: 不需要！所有操作在Claude中完成

**Q: 支持什么格式？**
A: `.md`, `.txt`, `.markdown`

**Q: 如何查看MCP通信日志？**
A: 菜单栏 → 帮助 → 打开开发者工具 → Console

**Q: demo.html和真实MCP服务器有什么区别？**
A: demo.html是概念演示（模拟数据），真实MCP服务器是实际服务（真实通信）

---

## 📖 详细文档

- [使用指南](./USAGE.md) - 详细的使用说明
- [快速启动](./QUICKSTART.md) - 快速上手

---

## 🔗 学习资源

- [MCP 官方文档](https://modelcontextprotocol.io/)
- [MCP SDK GitHub](https://github.com/modelcontextprotocol/typescript-sdk)
- [Claude MCP 集成指南](https://docs.anthropic.com/claude/docs/mcp)

---

## 🚀 开始使用

**理解概念**：`open demo.html`

**真实体验**：`npm run build && npm run setup`

---

## 📝 许可证

MIT License

---

**开始学习MCP协议吧！** 🎉
