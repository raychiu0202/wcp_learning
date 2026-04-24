/**
 * MCP 服务器配置
 *
 * MCP 知识库服务器 - 提供文档搜索和管理功能
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema
} from "@modelcontextprotocol/sdk/types.js";

import { createKnowledgeStore, KnowledgeStore } from "./storage/file-system-store.js";
import { knowledgeSearchTool, handleKnowledgeSearch } from "./tools/knowledge-search.js";
import { listResources, handleReadResource } from "./resources/documents-list.js";

// 获取知识库实例（文件系统存储）
const knowledgeStore: KnowledgeStore = createKnowledgeStore('./documents');

// 创建 MCP 服务器
const server = new Server(
  {
    name: "mcp-protocol-learner",
    version: "1.0.0"
  },
  {
    capabilities: {
      tools: {},
      resources: {}
    }
  }
);

// 注册工具列表处理器
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      knowledgeSearchTool  // 只保留一个工具，用于演示协议机制
    ]
  };
});

// 注册工具调用处理器
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "knowledge_search":
      return await handleKnowledgeSearch(knowledgeStore, args as { query: string });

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
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: await listResources(knowledgeStore)
  };
});

// 注册资源读取处理器
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  return await handleReadResource(knowledgeStore, uri);
});

/**
 * 启动服务器
 */
export async function startServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // 服务器错误处理
  server.onerror = (error) => {
    console.error("[MCP Server Error]:", error);
  };

  console.error("MCP Protocol Learner v1.0.0 started");
}
