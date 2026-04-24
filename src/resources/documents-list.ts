/**
 * documents 资源
 *
 * 提供知识库中所有文档的列表和单个文档的内容
 */

import { KnowledgeStore, getAllDocuments, getDocumentById } from "../storage/file-system-store.js";
import type { Resource } from "@modelcontextprotocol/sdk/types.js";

/**
 * 文档列表资源
 */
export const documentsListResource: Resource = {
  uri: "knowledge://documents/list",
  name: "文档列表",
  description: "知识库中所有可用文档的列表，包含文档ID、标题、创建时间和标签",
  mimeType: "application/json"
};

/**
 * 列出所有可用资源（包括文档列表和每个文档）
 */
export async function listResources(store: KnowledgeStore): Promise<Resource[]> {
  const resources: Resource[] = [documentsListResource];

  // 获取所有文档
  const documents = getAllDocuments(store);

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
export async function handleReadResource(store: KnowledgeStore, uri: string) {
  // 处理文档列表
  if (uri === "knowledge://documents/list") {
    const documents = getAllDocuments(store);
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
        uri: documentsListResource.uri,
        mimeType: documentsListResource.mimeType,
        text: JSON.stringify(data, null, 2)
      }]
    };
  }

  // 处理单个文档
  const match = uri.match(/^knowledge:\/\/documents\/(.+)$/);
  if (match) {
    const docId = match[1];
    const doc = getDocumentById(store, docId);

    if (doc) {
      return {
        contents: [{
          uri: uri,
          mimeType: "text/markdown",
          text: doc.content
        }]
      };
    } else {
      throw new Error(`文档不存在: ${docId}`);
    }
  }

  throw new Error(`未知的资源 URI: ${uri}`);
}
