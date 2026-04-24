#!/usr/bin/env node

/**
 * 列出知识库中的所有文档
 *
 * 用法: node tools/list-docs.js
 */

const fs = require('fs');
const path = require('path');

const DOCUMENTS_DIR = path.join(__dirname, '../documents');

function listDocuments() {
  if (!fs.existsSync(DOCUMENTS_DIR)) {
    console.log('📂 文档目录不存在');
    console.log(`📁 路径: ${DOCUMENTS_DIR}`);
    console.log('\n💡 提示: 使用 "node tools/add-doc.js <filename>" 添加第一个文档');
    return;
  }

  const files = fs.readdirSync(DOCUMENTS_DIR);
  const supportedExts = ['.md', '.txt', '.markdown'];
  const documents = files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return supportedExts.includes(ext);
  });

  if (documents.length === 0) {
    console.log('📂 知识库中没有文档');
    console.log(`📁 路径: ${DOCUMENTS_DIR}`);
    console.log('\n💡 提示: 使用 "node tools/add-doc.js <filename>" 添加文档');
    return;
  }

  console.log(`📚 知识库中的文档 (${documents.length}个):\n`);

  documents.forEach((file, index) => {
    const filePath = path.join(DOCUMENTS_DIR, file);
    const stats = fs.statSync(filePath);
    const id = path.basename(file, path.extname(file));

    console.log(`${index + 1}. ${file}`);
    console.log(`   ID: ${id}`);
    console.log(`   大小: ${(stats.size / 1024).toFixed(2)} KB`);
    console.log(`   修改时间: ${stats.mtime.toLocaleString('zh-CN')}`);
    console.log('');
  });

  console.log(`📁 文档目录: ${DOCUMENTS_DIR}`);
  console.log('\n💡 提示: 在Claude中搜索文档标题或内容即可找到文档');
}

listDocuments();
