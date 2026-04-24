"use strict";
/**
 * knowledge_search 工具
 *
 * 在知识库中搜索相关文档（基于关键词匹配）
 * 阶段3将升级为向量相似度检索
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowledgeSearchTool = void 0;
exports.handleKnowledgeSearch = handleKnowledgeSearch;
const file_system_store_js_1 = require("../storage/file-system-store.js");
/**
 * 工具定义
 */
exports.knowledgeSearchTool = {
    name: "knowledge_search",
    description: "在示例文档中搜索关键词（演示MCP工具调用机制）",
    inputSchema: {
        type: "object",
        properties: {
            query: {
                type: "string",
                description: "要搜索的关键词"
            }
        },
        required: ["query"]
    }
};
/**
 * 工具实现
 */
async function handleKnowledgeSearch(store, args) {
    const { query } = args;
    if (!query || query.trim().length === 0) {
        return {
            content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: "查询不能为空",
                        query: query
                    }, null, 2)
                }],
            isError: true
        };
    }
    // 执行搜索（使用简单的关键词匹配）
    const results = (0, file_system_store_js_1.searchDocuments)(store, query);
    if (results.length === 0) {
        return {
            content: [{
                    type: "text",
                    text: JSON.stringify({
                        message: "未找到相关文档",
                        query: query,
                        suggestion: "尝试使用不同的关键词或缩小搜索范围"
                    }, null, 2)
                }]
        };
    }
    // 格式化搜索结果
    const formattedResults = results.map((result, index) => ({
        rank: index + 1,
        id: result.document.id,
        title: result.document.title,
        snippet: extractSnippet(result.document.content, query),
        relevance: result.relevance ? Math.round(result.relevance * 100) / 100 : 0,
        tags: result.document.tags || []
    }));
    return {
        content: [{
                type: "text",
                text: JSON.stringify({
                    query: query,
                    total: results.length,
                    results: formattedResults
                }, null, 2)
            }]
    };
}
/**
 * 从文档内容中提取包含关键词的片段
 */
function extractSnippet(content, query, maxLength = 200) {
    const lowerContent = content.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerContent.indexOf(lowerQuery);
    if (index === -1) {
        return content.substring(0, maxLength) + "...";
    }
    const start = Math.max(0, index - 50);
    const end = Math.min(content.length, index + query.length + 100);
    let snippet = content.substring(start, end);
    if (start > 0) {
        snippet = "..." + snippet;
    }
    if (end < content.length) {
        snippet = snippet + "...";
    }
    return snippet;
}
