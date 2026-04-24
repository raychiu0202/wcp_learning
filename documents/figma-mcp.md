# Figma MCP 工作原理

## 背景

在 Figma 与 Claude Code 的双向互通实验中，我们通过 Figma MCP 服务连接两者。

## Figma MCP 工作流程

1. **Figma MCP 服务器启动，暴露工具：**
   - `figma_read_file` - 读取设计文件
   - `figma_write_file` - 写入设计文件
   - `figma_list_nodes` - 列出节点

2. **Claude 通过 MCP 发现这些工具（自动）**

3. **用户说："帮我把 Figma 里这个按钮改成蓝色"**

4. **Claude 自动推理并调用：**
   → `figma_read_file()` - 读取当前设计
   → 分析按钮位置
   → `figma_write_file()` - 修改颜色

5. **Figma MCP 调用 Figma API 完成实际操作**

## MCP 的本质

```
[MCP 服务器] = [任何 API/资源] + [MCP 协议包装]
               (Figma API)     (tools, resources)
```

**MCP 是"工具的标准化包装器"！**

## 类比理解

- **Figma API** = 原始工具（需要付费服务）
- **Figma MCP** = 标准接口包装
- **Claude** = 使用者（通过 MCP 标准使用工具）

通过这个类比，我们可以理解：只要有一个 API 或资源，就能用 MCP 把它包装成 LLM 可以直接使用的工具！

## 标签

#Figma #MCP #工具 #API #案例
