"use strict";
/**
 * 文件系统存储层
 *
 * 从文件系统读取文档，支持动态添加/删除文档
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createKnowledgeStore = createKnowledgeStore;
exports.loadDocuments = loadDocuments;
exports.reloadDocuments = reloadDocuments;
exports.getAllDocuments = getAllDocuments;
exports.getDocumentById = getDocumentById;
exports.searchDocuments = searchDocuments;
exports.addDocument = addDocument;
exports.removeDocument = removeDocument;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * 创建文件系统存储
 */
function createKnowledgeStore(documentsDir = './documents') {
    // 确保文档目录存在
    if (!fs.existsSync(documentsDir)) {
        fs.mkdirSync(documentsDir, { recursive: true });
        console.log(`创建文档目录: ${documentsDir}`);
    }
    const store = {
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
function loadDocuments(store) {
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
                const doc = {
                    id: id,
                    title: title,
                    content: content,
                    filename: file,
                    extension: ext,
                    createdAt: fs.statSync(filePath).mtime,
                    tags: tags
                };
                store.documents.set(id, doc);
            }
            catch (error) {
                console.error(`读取文件失败: ${file}`, error);
            }
        }
    }
    console.log(`已加载 ${store.documents.size} 个文档`);
}
/**
 * 重新加载文档（用于文档更新后）
 */
function reloadDocuments(store) {
    loadDocuments(store);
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
 * 搜索文档（基于关键词匹配）
 */
function searchDocuments(store, query, limit = 5) {
    if (!query || query.trim().length === 0) {
        return [];
    }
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
 * 从文档内容中提取标题
 */
function extractTitle(content, defaultTitle) {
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
function extractTags(content) {
    const tags = [];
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
function addDocument(store, filename, content) {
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
    return getDocumentById(store, id);
}
/**
 * 删除文档
 */
function removeDocument(store, id) {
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
