/**
 * 文件系统存储层
 *
 * 从文件系统读取文档，支持动态添加/删除文档
 */

import * as fs from 'fs';
import * as path from 'path';

export interface Document {
  id: string;          // 文件名（不含扩展名）
  title: string;       // 文档标题（从内容提取）
  content: string;     // 文档内容
  filename: string;    // 文件名
  extension: string;   // 文件扩展名
  createdAt: Date;     // 创建时间（文件修改时间）
  tags?: string[];     // 标签（从内容提取）
}

export interface KnowledgeStore {
  documents: Map<string, Document>;
  documentsDir: string;  // 文档目录
  version: string;
}

/**
 * 创建文件系统存储
 */
export function createKnowledgeStore(documentsDir: string = './documents'): KnowledgeStore {
  // 确保文档目录存在
  if (!fs.existsSync(documentsDir)) {
    fs.mkdirSync(documentsDir, { recursive: true });
    console.log(`创建文档目录: ${documentsDir}`);
  }

  const store: KnowledgeStore = {
    documents: new Map(),
    documentsDir: documentsDir,
    version: "1.0.0"
  };

  // 加载所有文档
  loadDocuments(store);

  return store;
}

/**
 * 从文件系统加载所有文档
 */
export function loadDocuments(store: KnowledgeStore): void {
  store.documents.clear();

  if (!fs.existsSync(store.documentsDir)) {
    return;
  }

  const files = fs.readdirSync(store.documentsDir);

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const filePath = path.join(store.documentsDir, file);

    // 只处理支持的文件类型
    if (['.md', '.txt', '.markdown'].includes(ext)) {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const id = path.basename(file, ext);
        const title = extractTitle(content, id);
        const tags = extractTags(content);

        const doc: Document = {
          id: id,
          title: title,
          content: content,
          filename: file,
          extension: ext,
          createdAt: fs.statSync(filePath).mtime,
          tags: tags
        };

        store.documents.set(id, doc);
      } catch (error) {
        console.error(`读取文件失败: ${file}`, error);
      }
    }
  }

  console.log(`已加载 ${store.documents.size} 个文档`);
}

/**
 * 重新加载文档（用于文档更新后）
 */
export function reloadDocuments(store: KnowledgeStore): void {
  loadDocuments(store);
}

/**
 * 获取所有文档
 */
export function getAllDocuments(store: KnowledgeStore): Document[] {
  return Array.from(store.documents.values());
}

/**
 * 根据ID获取文档
 */
export function getDocumentById(store: KnowledgeStore, id: string): Document | undefined {
  return store.documents.get(id);
}

/**
 * 搜索文档（基于关键词匹配）
 */
export function searchDocuments(
  store: KnowledgeStore,
  query: string,
  limit: number = 5
): Array<{ document: Document; relevance: number }> {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const results: Array<{ document: Document; relevance: number }> = [];
  const lowerQuery = query.toLowerCase();

  for (const doc of store.documents.values()) {
    // 在标题和内容中搜索关键词
    const titleMatch = doc.title.toLowerCase().includes(lowerQuery);
    const contentMatch = doc.content.toLowerCase().includes(lowerQuery);
    const tagMatch = doc.tags?.some(tag => tag.toLowerCase().includes(lowerQuery));

    if (titleMatch || contentMatch || tagMatch) {
      // 计算简单的相关性分数
      let relevance = 0;
      if (titleMatch) relevance += 0.5;
      if (contentMatch) relevance += 0.3;
      if (tagMatch) relevance += 0.2;

      results.push({ document: doc, relevance });
    }
  }

  // 按相关性排序并限制数量
  return results
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, limit);
}

/**
 * 从文档内容中提取标题
 */
function extractTitle(content: string, defaultTitle: string): string {
  // 尝试从Markdown标题中提取
  const titleMatch = content.match(/^#\s+(.+)$/m);
  if (titleMatch) {
    return titleMatch[1].trim();
  }

  // 尝试从第一行提取
  const firstLine = content.split('\n')[0].trim();
  if (firstLine && firstLine.length < 100) {
    return firstLine;
  }

  // 使用默认标题
  return defaultTitle;
}

/**
 * 从文档内容中提取标签
 */
function extractTags(content: string): string[] {
  const tags: string[] = [];

  // 提取格式为 #标签 的内容
  const tagMatches = content.matchAll(/#(\w+)/g);
  for (const match of tagMatches) {
    const tag = match[1];
    if (!tags.includes(tag)) {
      tags.push(tag);
    }
  }

  return tags;
}

/**
 * 添加文档到文件系统
 */
export function addDocument(store: KnowledgeStore, filename: string, content: string): Document {
  const ext = path.extname(filename).toLowerCase();

  // 验证文件类型
  if (!['.md', '.txt', '.markdown'].includes(ext)) {
    throw new Error(`不支持的文件类型: ${ext}`);
  }

  const filePath = path.join(store.documentsDir, filename);

  // 写入文件
  fs.writeFileSync(filePath, content, 'utf-8');

  // 重新加载文档
  reloadDocuments(store);

  // 返回新添加的文档
  const id = path.basename(filename, ext);
  return getDocumentById(store, id)!;
}

/**
 * 删除文档
 */
export function removeDocument(store: KnowledgeStore, id: string): boolean {
  const doc = getDocumentById(store, id);
  if (!doc) {
    return false;
  }

  const filePath = path.join(store.documentsDir, doc.filename);

  // 删除文件
  fs.unlinkSync(filePath);

  // 重新加载文档
  reloadDocuments(store);

  return true;
}
