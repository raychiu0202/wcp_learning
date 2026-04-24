#!/usr/bin/env node

/**
 * 添加文档到知识库
 *
 * 用法: node tools/add-doc.js <filename> [content]
 * 示例: node tools/add-doc.js my-doc.md "# 我的文档\n这是内容"
 */

const fs = require('fs');
const path = require('path');

const DOCUMENTS_DIR = path.join(__dirname, '../documents');

// 确保文档目录存在
if (!fs.existsSync(DOCUMENTS_DIR)) {
  fs.mkdirSync(DOCUMENTS_DIR, { recursive: true });
}

function addDocument(filename, content) {
  if (!filename) {
    console.error('错误: 请指定文件名');
    console.log('用法: node tools/add-doc.js <filename> [content]');
    process.exit(1);
  }

  // 验证文件扩展名
  const ext = path.extname(filename).toLowerCase();
  if (!['.md', '.txt', '.markdown'].includes(ext)) {
    console.error(`错误: 不支持的文件类型: ${ext}`);
    console.log('支持的类型: .md, .txt, .markdown');
    process.exit(1);
  }

  // 如果没有提供内容，使用默认内容
  if (!content) {
    content = `# ${path.basename(filename, ext)}

这是你的文档内容。

## 添加你的内容

在这里添加你的文档内容...

## 标签

#标签1 #标签2
`;
  }

  const filePath = path.join(DOCUMENTS_DIR, filename);

  // 写入文件
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ 文档添加成功: ${filename}`);
    console.log(`📁 位置: ${filePath}`);
    console.log(`\n💡 提示: 在Claude中搜索 "${path.basename(filename, ext)}" 即可找到此文档`);
  } catch (error) {
    console.error(`❌ 添加文档失败: ${error.message}`);
    process.exit(1);
  }
}

// 命令行参数处理
const args = process.argv.slice(2);
const filename = args[0];
const content = args[1] || null;

addDocument(filename, content);
