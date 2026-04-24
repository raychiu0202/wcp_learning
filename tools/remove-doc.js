#!/usr/bin/env node

/**
 * 从知识库中删除文档
 *
 * 用法: node tools/remove-doc.js <filename>
 * 示例: node tools/remove-doc.js my-doc.md
 */

const fs = require('fs');
const path = require('path');

const DOCUMENTS_DIR = path.join(__dirname, '../documents');

function removeDocument(filename) {
  if (!filename) {
    console.error('错误: 请指定要删除的文件名');
    console.log('用法: node tools/remove-doc.js <filename>');
    console.log('\n💡 提示: 使用 "node tools/list-docs.js" 查看所有文档');
    process.exit(1);
  }

  const filePath = path.join(DOCUMENTS_DIR, filename);

  // 检查文件是否存在
  if (!fs.existsSync(filePath)) {
    console.error(`❌ 文件不存在: ${filename}`);
    console.log(`\n💡 提示: 使用 "node tools/list-docs.js" 查看所有文档`);
    process.exit(1);
  }

  // 删除文件
  try {
    fs.unlinkSync(filePath);
    console.log(`✅ 文档删除成功: ${filename}`);
    console.log(`\n💡 提示: 在Claude中搜索将不再显示此文档`);
  } catch (error) {
    console.error(`❌ 删除文档失败: ${error.message}`);
    process.exit(1);
  }
}

// 命令行参数处理
const args = process.argv.slice(2);
const filename = args[0];

removeDocument(filename);
