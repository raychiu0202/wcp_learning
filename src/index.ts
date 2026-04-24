/**
 * MCP 知识库服务器 - 入口文件
 *
 * 这是服务器的启动入口，初始化并启动 MCP 服务器
 *
 * 使用方法：
 *   npm run dev       # 使用 tsx 直接运行（开发模式）
 *   npm run build     # 编译 TypeScript
 *   npm start         # 运行编译后的代码
 */

import { startServer } from "./server.js";

// 启动服务器
startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
