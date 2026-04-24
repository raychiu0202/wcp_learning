"use strict";
/**
 * 内存存储层 - 阶段2最小化实现
 *
 * 用于快速验证 MCP 机制，使用简单的内存存储
 * 阶段3将升级为向量数据库 + 文件系统
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createKnowledgeStore = createKnowledgeStore;
exports.getAllDocuments = getAllDocuments;
exports.getDocumentById = getDocumentById;
exports.searchDocuments = searchDocuments;
exports.exportDocumentsList = exportDocumentsList;
exports.exportDocument = exportDocument;
/**
 * 创建示例文档数据
 */
function createExampleDocuments() {
    return [
        {
            id: "doc_001",
            title: "MCP 协议简介",
            content: `# MCP 协议简介

MCP (Model Context Protocol) 是 AI 工具生态的标准化协议。

## 什么是 MCP？

MCP 是一种开放协议，定义了 AI 助手如何与外部工具和服务进行交互的标准方式。

## MCP 的核心价值

1. **标准化**：所有 MCP 服务器遵循相同的接口规范
2. **自动化**：AI 助手可以自动发现和使用工具
3. **通用性**：同一个 MCP 服务可以被不同的 LLM 使用
4. **可扩展**：易于组合和集成多个工具

## MCP 组件

- **Tools**：服务器暴露的可被 LLM 调用的功能
- **Resources**：服务器提供的数据资源
- **Prompts**：预定义的提示模板
- **Transport**：通信方式（stdio、SSE、HTTP）
`,
            tags: ["mcp", "protocol", "ai", "tools"],
            createdAt: new Date("2026-04-23T10:00:00Z")
        },
        {
            id: "doc_002",
            title: "RAG 服务 vs MCP 服务",
            content: `# RAG 服务 vs MCP 服务

## 传统 RAG 服务

传统 RAG (Retrieval-Augmented Generation) 服务通常使用自定义 HTTP API：

\`\`\`
[应用层] → [HTTP API] → [RAG 服务] → [向量数据库]
           ↓
       自己定义的接口
       (GET /search, POST /upload)
\`\`\`

**特点：**
- 应用层需要自己封装 API 调用
- 每个服务有不同的接口规范
- 难以跨工具/平台通用
- 需要自己处理认证、错误、数据格式

## MCP 服务

MCP 服务使用标准化的 MCP 协议：

\`\`\`
[Claude/其他 LLM] → [MCP 协议] → [MCP 服务器] → [各种资源]
                           ↓
                       统一的标准接口
                       (tools, resources)
\`\`\`

**特点：**
- **标准化协议**：所有 MCP 服务器遵循相同规范
- **工具即接口**：LLM 直接"看到"可用工具，无需手动调用
- **双向交互**：LLM 可以主动调用工具，工具可以提供资源
- **跨平台通用**：同一个 MCP 服务可以被不同的 LLM 使用

## 对比总结

| 维度 | 纯 RAG API 服务 | MCP 知识库服务 |
|------|----------------|----------------|
| 接口定义 | 自定义 HTTP API | MCP 标准 tools |
| Claude 如何使用 | 需要手动编写代码调用 API | 自动发现，直接调用工具 |
| 跨工具兼容 | 不兼容，需重新封装 | 兼容所有支持 MCP 的工具 |
| 开发复杂度 | 需要设计 API 规范 | 遵循 MCP 标准，无需设计 |
| 扩展性 | 每个工具独立 | 统一生态，易于组合 |
| LLM 通用性 | 每个 LLM 需要适配 | 一次开发，多 LLM 共享 |
`,
            tags: ["rag", "mcp", "comparison", "api"],
            createdAt: new Date("2026-04-23T10:05:00Z")
        },
        {
            id: "doc_003",
            title: "Figma MCP 工作原理",
            content: `# Figma MCP 工作原理

## 背景

在 Figma 与 Claude Code 的双向互通实验中，我们通过 Figma MCP 服务连接两者。

## Figma MCP 工作流程

1. **Figma MCP 服务器启动，暴露工具：**
   - \`figma_read_file\` - 读取设计文件
   - \`figma_write_file\` - 写入设计文件
   - \`figma_list_nodes\` - 列出节点

2. **Claude 通过 MCP 发现这些工具（自动）**

3. **用户说："帮我把 Figma 里这个按钮改成蓝色"**

4. **Claude 自动推理并调用：**
   → \`figma_read_file()\` - 读取当前设计
   → 分析按钮位置
   → \`figma_write_file()\` - 修改颜色

5. **Figma MCP 调用 Figma API 完成实际操作**

## MCP 的本质

\`\`\`
[MCP 服务器] = [任何 API/资源] + [MCP 协议包装]
               (Figma API)     (tools, resources)
\`\`\`

**MCP 是"工具的标准化包装器"！**

## 类比理解

- **Figma API** = 原始工具（需要付费服务）
- **Figma MCP** = 标准接口包装
- **Claude** = 使用者（通过 MCP 标准使用工具）

通过这个类比，我们可以理解：只要有一个 API 或资源，就能用 MCP 把它包装成 LLM 可以直接使用的工具！
`,
            tags: ["figma", "mcp", "tools", "api"],
            createdAt: new Date("2026-04-23T10:10:00Z")
        },
        {
            id: "doc_004",
            title: "MCP 最佳实践",
            content: `# MCP 最佳实践

## 工具设计原则

1. **清晰的描述**：工具的 description 应该详细说明功能和用途
2. **明确的参数**：inputSchema 应该清晰定义参数类型和约束
3. **友好的错误**：返回清晰的错误信息，帮助 LLM 理解问题
4. **幂等性**：工具调用应该是幂等的，重复调用结果一致

## 资源设计原则

1. **稳定的 URI**：资源 URI 应该稳定，便于引用
2. **合适的 MIME 类型**：使用正确的 MIME 类型
3. **结构化数据**：返回结构化的数据，便于 LLM 解析

## 开发建议

1. **从简单开始**：先实现最基本的功能，再逐步扩展
2. **充分测试**：使用 Claude Desktop 或其他 MCP 客户端测试
3. **文档先行**：保持 README 和设计文档的更新
4. **版本管理**：使用语义化版本号

## 本实验的最佳实践

- **阶段 2**：最小化实现，聚焦 MCP 机制理解
- **阶段 3**：完整实现，体验 MCP 在复杂场景的应用
- **阶段 4**：对比实验，量化 MCP 的优势
`,
            tags: ["mcp", "best-practices", "design", "development"],
            createdAt: new Date("2026-04-23T10:15:00Z")
        },
        {
            id: "doc_005",
            title: "渐进式学习方法",
            content: `# 渐进式学习方法

## 为什么选择渐进式学习？

MCP 是一个新协议，理解它的机制需要逐步深入：

1. **从理论到实践**：先理解概念，再动手实现
2. **从简单到复杂**：先最小化实现，再扩展功能
3. **从验证到优化**：先验证可行性，再优化性能

## 本项目的学习路径

### 阶段 1：理论理解 ✅

**目标**：搞清楚 MCP 是什么，为什么要用它

**关键问题：**
1. MCP 解决了什么问题？
2. MCP 的标准接口有哪些？
3. Claude 如何通过 MCP 使用外部工具？

### 阶段 2：最小化实现 ⏳

**目标**：写一个最简单的 MCP 服务器

**功能：**
- 1 个工具：\`knowledge_search\`（搜索文档）
- 1 个资源：\`documents_list\`（文档列表）
- 简单的内存存储（不需要向量数据库）

### 阶段 3：完整实现

**目标**：实现完整的知识库功能

**新增功能：**
- 文档上传（\`knowledge_upload\`）
- 文档删除（\`knowledge_delete\`）
- 智能问答（\`knowledge_ask\` + RAG）
- 文件存储（本地文件系统）

### 阶段 4：对比实验

**目标**：量化 MCP 的优势

**对比项：**
- 开发时间（MCP vs 自定义 API）
- Claude 集成难度（MCP vs 手动 API 调用）
- 代码复用性（不同 LLM 适配）
- 用户体验（Claude 自动发现 vs 手动配置）
`,
            tags: ["learning", "progressive", "experiment", "methodology"],
            createdAt: new Date("2026-04-23T10:20:00Z")
        }
    ];
}
/**
 * 初始化知识库存储
 */
function createKnowledgeStore() {
    const store = {
        documents: new Map(),
        version: "1.0.0"
    };
    // 添加示例文档
    const exampleDocs = createExampleDocuments();
    for (const doc of exampleDocs) {
        store.documents.set(doc.id, doc);
    }
    return store;
}
/**
 * 获取所有文档
 */
function getAllDocuments(store) {
    return Array.from(store.documents.values());
}
/**
 * 根据ID获取文档
 */
function getDocumentById(store, id) {
    return store.documents.get(id);
}
/**
 * 搜索文档（简单的关键词匹配）
 * 阶段3将升级为向量相似度检索
 */
function searchDocuments(store, query, limit = 5) {
    const results = [];
    const lowerQuery = query.toLowerCase();
    for (const doc of store.documents.values()) {
        // 在标题和内容中搜索关键词
        const titleMatch = doc.title.toLowerCase().includes(lowerQuery);
        const contentMatch = doc.content.toLowerCase().includes(lowerQuery);
        const tagMatch = doc.tags?.some(tag => tag.toLowerCase().includes(lowerQuery));
        if (titleMatch || contentMatch || tagMatch) {
            // 计算简单的相关性分数
            let relevance = 0;
            if (titleMatch)
                relevance += 0.5;
            if (contentMatch)
                relevance += 0.3;
            if (tagMatch)
                relevance += 0.2;
            results.push({ document: doc, relevance });
        }
    }
    // 按相关性排序并限制数量
    return results
        .sort((a, b) => b.relevance - a.relevance)
        .slice(0, limit);
}
/**
 * 导出文档列表为JSON
 */
function exportDocumentsList(store) {
    const docs = getAllDocuments(store);
    return {
        documents: docs.map(doc => ({
            id: doc.id,
            title: doc.title,
            createdAt: doc.createdAt.toISOString(),
            tags: doc.tags
        })),
        total: docs.length
    };
}
/**
 * 导出单个文档为JSON
 */
function exportDocument(store, id) {
    const doc = getDocumentById(store, id);
    if (!doc)
        return null;
    return {
        id: doc.id,
        title: doc.title,
        content: doc.content,
        tags: doc.tags,
        createdAt: doc.createdAt.toISOString()
    };
}
