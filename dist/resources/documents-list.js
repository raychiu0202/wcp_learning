"use strict";
/**
 * documents 资源
 *
 * 提供知识库中所有文档的列表和单个文档的内容
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.documentsListResource = void 0;
exports.listResources = listResources;
exports.handleReadResource = handleReadResource;
const file_system_store_js_1 = require("../storage/file-system-store.js");
/**
 * 文档列表资源
 */
exports.documentsListResource = {
    uri: "knowledge://documents/list",
    name: "文档列表",
    description: "知识库中所有可用文档的列表，包含文档ID、标题、创建时间和标签",
    mimeType: "application/json"
};
/**
 * 列出所有可用资源（包括文档列表和每个文档）
 */
async function listResources(store) {
    const resources = [exports.documentsListResource];
    // 获取所有文档
    const documents = (0, file_system_store_js_1.getAllDocuments)(store);
    // 为每个文档创建一个资源
    for (const doc of documents) {
        resources.push({
            uri: `knowledge://documents/${doc.id}`,
            name: doc.title,
            description: `文档：${doc.title}`,
            mimeType: "text/markdown"
        });
    }
    return resources;
}
/**
 * 资源读取实现
 */
async function handleReadResource(store, uri) {
    // 处理文档列表
    if (uri === "knowledge://documents/list") {
        const documents = (0, file_system_store_js_1.getAllDocuments)(store);
        const data = {
            documents: documents.map(doc => ({
                id: doc.id,
                title: doc.title,
                createdAt: doc.createdAt.toISOString(),
                tags: doc.tags
            })),
            total: documents.length
        };
        return {
            contents: [{
                    uri: exports.documentsListResource.uri,
                    mimeType: exports.documentsListResource.mimeType,
                    text: JSON.stringify(data, null, 2)
                }]
        };
    }
    // 处理单个文档
    const match = uri.match(/^knowledge:\/\/documents\/(.+)$/);
    if (match) {
        const docId = match[1];
        const doc = (0, file_system_store_js_1.getDocumentById)(store, docId);
        if (doc) {
            return {
                contents: [{
                        uri: uri,
                        mimeType: "text/markdown",
                        text: doc.content
                    }]
            };
        }
        else {
            throw new Error(`文档不存在: ${docId}`);
        }
    }
    throw new Error(`未知的资源 URI: ${uri}`);
}
