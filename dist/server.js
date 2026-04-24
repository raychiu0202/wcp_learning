"use strict";
/**
 * MCP 服务器配置
 *
 * MCP 知识库服务器 - 提供文档搜索和管理功能
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = startServer;
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const file_system_store_js_1 = require("./storage/file-system-store.js");
const knowledge_search_js_1 = require("./tools/knowledge-search.js");
const documents_list_js_1 = require("./resources/documents-list.js");
// 获取知识库实例（文件系统存储）
const knowledgeStore = (0, file_system_store_js_1.createKnowledgeStore)('./documents');
// 创建 MCP 服务器
const server = new index_js_1.Server({
    name: "mcp-protocol-learner",
    version: "1.0.0"
}, {
    capabilities: {
        tools: {},
        resources: {}
    }
});
// 注册工具列表处理器
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [
            knowledge_search_js_1.knowledgeSearchTool // 只保留一个工具，用于演示协议机制
        ]
    };
});
// 注册工具调用处理器
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    switch (name) {
        case "knowledge_search":
            return await (0, knowledge_search_js_1.handleKnowledgeSearch)(knowledgeStore, args);
        default:
            return {
                content: [{
                        type: "text",
                        text: `未知工具: ${name}`
                    }],
                isError: true
            };
    }
});
// 注册资源列表处理器
server.setRequestHandler(types_js_1.ListResourcesRequestSchema, async () => {
    return {
        resources: await (0, documents_list_js_1.listResources)(knowledgeStore)
    };
});
// 注册资源读取处理器
server.setRequestHandler(types_js_1.ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;
    return await (0, documents_list_js_1.handleReadResource)(knowledgeStore, uri);
});
/**
 * 启动服务器
 */
async function startServer() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    // 服务器错误处理
    server.onerror = (error) => {
        console.error("[MCP Server Error]:", error);
    };
    console.error("MCP Protocol Learner v1.0.0 started");
}
