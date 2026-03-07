# WorldTree Demo V4 设计文档（Demo-First / 仙侠模板）

**版本**: 1.1  
**日期**: 2026-03-07  
**作者**: 首席架构师 (AI Assistant)  
**状态**: 可交付开发

---

## 0. 设计原则（演示优先）

1. 默认开箱即用：打开页面即可跑通闭环，不依赖网络与 Key
2. 演示稳定第一：生成能力默认走 Mock，可选切换真实 LLM
3. 只做“能看见”的价值：锚点、投料、预览、采纳、分支、剪枝、导出
4. 少依赖、少配置：存储优先用 LocalStorage，布局优先用固定偏移
5. 强约束输出：固定 JSON 输出形态与 200–300 字长度，减少返工

---

## 1. MVP 演示目标与验收

### 1.1 三分钟闭环（必须可演示）

选锚点（过去） -> 投入要素（变量） -> 生成预览（未来） -> 采纳落地 -> 形成分支 -> 剪枝/恢复 -> 导出

### 1.2 验收标准（演示版）

- 打开页面 10 秒内能理解锚点 + 投料 + 生成 + 分叉
- 无网、无 Key 也能完成完整闭环（Mock 模式）
- 预览-采纳两段式：不采纳不入树
- 剪枝/恢复不会破坏树结构，导出默认忽略剪枝分支
- 导出 JSON 可重新导入复现树结构；导出 Markdown 可阅读

---

## 2. 非目标（演示版明确不做）

- 不做多用户协作、评论、社区
- 不做复杂规则引擎（只做最小可控约束）
- 不做长篇编辑器（只导出 Markdown）
- 不做自动布局算法（先用固定偏移，保证稳定）

---

## 3. 运行模式（保证可演示）

### 3.1 模式定义

- Mock 模式（默认）：本地模板/简单随机生成，保证稳定与可控
- Real LLM 模式（可选）：用户在设置中输入 Key 后启用真实生成

### 3.2 Real LLM 的最低要求

- 允许配置 `apiEndpoint`（兼容 OpenAI 协议）
- 允许配置 `modelName`
- 允许配置 `apiKey`（仅本地保存）

### 3.3 演示预案（强制兜底）

当出现以下任一情况时自动降级回 Mock 模式，并在 UI 提示当前为“演示模式”：

- 网络不可用
- 接口报错或超时
- 返回内容无法解析为 JSON

---

## 4. 技术选型（以“快、稳、少坑”为准）

| 模块 | 技术栈 | 取舍理由 |
| :--- | :--- | :--- |
| 框架 | React 18 + TypeScript | 快速开发、类型约束保证稳定 |
| 构建 | Vite | 起步最快 |
| 画布 | React Flow | 节点/连线/缩放拖拽开箱即用 |
| 状态 | Zustand | 简单、少样板代码 |
| 样式 | Tailwind CSS | 不引入组件库也能快速成型 |
| 存储 | LocalStorage | 演示数据规模小，最省时间 |
| LLM 调用 | fetch | 避免 SDK 在浏览器侧的额外不确定性 |

---

## 5. 页面信息架构（演示版）

单页三栏布局：

- 顶部工具条：模板（仙侠）、重置、导入、导出、模式切换、状态提示
- 左侧资源库（Inventory）：世界卡列表、搜索、新建卡
- 中央画布（Canvas）：剧情树节点与连线
- 右侧命运控制台（Loom）：锚点摘要、投料槽、骰子参数、生成/预览/采纳

---

## 6. 状态机（演示稳定的关键）

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> generating: 点击“编织命运”
  generating --> preview: 返回预览 JSON
  generating --> error: 网络/解析失败
  error --> preview: 自动 fallback(Mock)
  preview --> generating: 重新生成
  preview --> idle: 采纳落地
  preview --> idle: 放弃预览
```

---

## 7. 数据模型（最小闭环）

### 7.1 世界卡（WorldCard）

```typescript
type WorldCardType = 'character' | 'location' | 'event' | 'item';

type CardAttributes = Record<string, string | number | boolean | string[]>;

interface WorldCard {
  id: string;
  type: WorldCardType;
  title: string;
  description: string;
  tags: string[];
  attributes: CardAttributes;
  createdAt: number;
}
```

### 7.2 剧情节点（StoryNode）

```typescript
interface DiceState {
  mode: 'battle' | 'intrigue' | 'adventure' | 'romance';
  luck: 'bad' | 'normal' | 'good';
  randomness: number;
}

interface GenerationConstraints {
  length: '200-300';
  format: 'json';
}

interface GenerationSpec {
  anchorNodeId: string;
  inputCardIds: string[];
  dice: DiceState;
  constraints: GenerationConstraints;
  provider: 'mock' | 'real';
  modelName?: string;
  apiEndpoint?: string;
}

interface StoryNode {
  id: string;
  parentId: string | null;
  title: string;
  summary: string;
  content: string;
  createdAt: number;
  isPruned: boolean;
  generation: GenerationSpec;
}
```

### 7.3 预览对象（DraftPreview）

```typescript
interface DraftPreview {
  title: string;
  summary: string;
  content: string;
  spec: GenerationSpec;
  createdAt: number;
}
```

### 7.4 画布 UI（持久化布局）

```typescript
interface NodeUIState {
  nodeId: string;
  x: number;
  y: number;
  collapsed: boolean;
}
```

### 7.5 导出载荷（可复现、可导入）

```typescript
interface ExportPayload {
  version: 'worldtree-demo-v4@1';
  template: 'xianxia';
  exportedAt: number;
  rootId: string;
  cards: WorldCard[];
  nodes: StoryNode[];
  ui: NodeUIState[];
}
```

---

## 8. 核心交互规格（演示版必须实现）

### 8.1 锚点

- 点击画布节点即设为锚点
- 右侧展示锚点摘要与“最近前情”（取祖先节点最近 3 条 summary 串联）

### 8.2 投料槽（强约束）

- 最多投入 5 张卡
- 重复投入同一张卡时忽略

### 8.3 预览-采纳（两段式）

生成结果永远先进入 `DraftPreview`，提供三个操作：

- 重新生成：同一 spec，再生成一次
- 微调再生成：仅允许调整 dice 或增删投料，再生成
- 采纳并落地：将 preview 写入 `nodes`，成为锚点的子节点

### 8.4 剪枝语义（演示版）

- 剪枝是软隐藏：节点保留，标记 `isPruned = true`
- 剪枝节点及其后代默认在画布上去色/透明
- 导出默认排除剪枝分支（可在导出面板勾选包含）
- 从剪枝节点继续生成时需先点击“恢复”或在菜单中选择“仍从此生成”

---

## 9. 生成逻辑（Mock 优先 + 可选真实 LLM）

### 9.1 统一输入输出契约

输入由 `GenerationSpec` 决定，输出固定为：

```json
{
  "title": "节点标题",
  "summary": "一句话摘要",
  "content": "200-300 字正文"
}
```

### 9.2 Mock 生成（默认）

Mock 生成只要满足：

- 文风为仙侠
- 使用投料卡的关键信息（至少提到 2 张卡）
- 结尾留下一个可继续分叉的“钩子”

### 9.3 Real LLM 生成（可选）

Real LLM 的 prompt 仅需三段：

- 世界观与输出格式约束（必须返回 JSON 且字段齐全）
- 锚点前情（最多 3 条 summary）
- 本次投料卡片摘要 + dice 参数

失败即 fallback 至 Mock，并提示用户当前已进入演示模式。

---

## 10. 仙侠模板（Seed 世界，开箱即用）

### 10.1 初始 Root 节点

- 标题：问剑初醒
- 摘要：少年在青崖观醒来，身边只有一柄无名残剑
- 正文：简短 200–300 字，交代“门派、疑案、机缘”三要素之一即可

### 10.2 初始卡包（建议 10 张）

角色（2）
- 李风：倔强孤儿，体内隐有剑意
- 玄霜真人：青崖观掌教，行事冷峻

地点（2）
- 青崖观：悬崖道观，藏有剑冢
- 云梦坊市：修士集市，消息与交易汇聚

事件（3）
- 剑冢异动：夜半剑鸣，封印松动
- 门规试炼：入门试炼，胜者得传承
- 追杀令：有人悬赏李风的行踪

物品（3）
- 无名残剑：剑身残缺，却能引动灵气
- 玉简残页：只剩半段心法，来历不明
- 黑纹令牌：刻着陌生宗门的印记

---

## 11. 持久化与重置（演示可控）

### 11.1 存储策略（LocalStorage）

- 单一 key 保存全量 `ExportPayload`
- 每次状态变更节流写入

### 11.2 重置按钮

- 一键恢复到“仙侠 Seed 世界”（Root + 初始卡包 + 初始布局）
- 用于现场演示重复跑闭环

---

## 12. 目录结构规划（演示版）

```
worldtree-demo-v4/
├── src/
│   ├── app/
│   ├── components/
│   ├── store/
│   ├── services/
│   ├── templates/
│   └── types/
```

---

## 13. 演示脚本（建议照此走）

1. 点击 Root 设为锚点
2. 从左侧投入“李风”“青崖观”“无名残剑”
3. 选择 dice：adventure + normal + randomness 0.35
4. 点击编织命运，得到预览
5. 点击采纳落地，画布生成 Node#1
6. 回到 Root 改投料为“玄霜真人”“剑冢异动”，生成 Node#2，形成 Y 型分叉
7. 对 Node#1 剪枝，展示灰化效果
8. 导出 Markdown（选一条分支）与导出 JSON（全树）

---

## 14. 风险与演示预案（只保留必要项）

- 网络与 Key 不可用：默认 Mock，用户可选 Real；失败自动 fallback
- JSON 解析失败：直接 fallback Mock，保证按钮不“死”
- 生成质量波动：预览-采纳两段式 + 重新生成按钮

