import { ExportPayload, WorldCard, StoryNode, NodeUIState } from '../types'

export const getXianxiaSeed = (): ExportPayload => {
  const cards: WorldCard[] = [
    {
      id: 'card-1',
      type: 'character',
      title: '李风',
      description: '倔强孤儿，体内隐有剑意，性格坚韧不拔',
      tags: ['主角', '孤儿', '剑修'],
      attributes: { strength: 3, agility: 4, intelligence: 2 },
      createdAt: Date.now()
    },
    {
      id: 'card-2',
      type: 'character',
      title: '玄霜真人',
      description: '青崖观掌教，行事冷峻，剑术高超但为人严厉',
      tags: ['师尊', '掌教', '严厉'],
      attributes: { strength: 5, agility: 3, intelligence: 5 },
      createdAt: Date.now()
    },
    {
      id: 'card-3',
      type: 'location',
      title: '青崖观',
      description: '悬崖道观，藏有剑冢，云雾缭绕的修仙圣地',
      tags: ['道观', '剑冢', '修仙'],
      attributes: { altitude: 1500, size: 'medium', mystery: 4 },
      createdAt: Date.now()
    },
    {
      id: 'card-4',
      type: 'location',
      title: '云梦坊市',
      description: '修士集市，消息与交易汇聚，鱼龙混杂之地',
      tags: ['集市', '交易', '情报'],
      attributes: { population: 'high', wealth: 4, danger: 3 },
      createdAt: Date.now()
    },
    {
      id: 'card-5',
      type: 'event',
      title: '剑冢异动',
      description: '夜半剑鸣，封印松动，古老剑意开始苏醒',
      tags: ['异象', '封印', '剑意'],
      attributes: { urgency: 4, impact: 5, mystery: 4 },
      createdAt: Date.now()
    },
    {
      id: 'card-6',
      type: 'event',
      title: '门规试炼',
      description: '入门试炼，胜者得传承，考验心性与实力',
      tags: ['试炼', '传承', '考验'],
      attributes: { difficulty: 4, reward: 5, duration: 3 },
      createdAt: Date.now()
    },
    {
      id: 'card-7',
      type: 'event',
      title: '追杀令',
      description: '有人悬赏李风的行踪，背后隐藏着阴谋',
      tags: ['追杀', '悬赏', '阴谋'],
      attributes: { danger: 5, urgency: 4, mystery: 5 },
      createdAt: Date.now()
    },
    {
      id: 'card-8',
      type: 'item',
      title: '无名残剑',
      description: '剑身残缺，却能引动灵气，似乎隐藏着秘密',
      tags: ['武器', '残剑', '灵气'],
      attributes: { power: 4, durability: 2, mystery: 5 },
      createdAt: Date.now()
    },
    {
      id: 'card-9',
      type: 'item',
      title: '玉简残页',
      description: '只剩半段心法，来历不明，似乎记载着上古秘术',
      tags: ['秘籍', '残页', '上古'],
      attributes: { knowledge: 5, completeness: 2, age: 5 },
      createdAt: Date.now()
    },
    {
      id: 'card-10',
      type: 'item',
      title: '黑纹令牌',
      description: '刻着陌生宗门的印记，散发着诡异的气息',
      tags: ['令牌', '宗门', '诡异'],
      attributes: { authority: 3, mystery: 4, danger: 3 },
      createdAt: Date.now()
    }
  ]

  const rootNode: StoryNode = {
    id: 'root',
    parentId: null,
    title: '问剑初醒',
    summary: '少年在青崖观醒来，身边只有一柄无名残剑',
    content: '李风缓缓睁开双眼，发现自己躺在一间古朴的道观厢房中。头痛欲裂，记忆如同破碎的镜片。他环顾四周，只见墙上挂着太极图，香炉中青烟袅袅。床边放着一柄锈迹斑斑的残剑，剑身虽缺，却隐隐散发着灵气波动。窗外云雾缭绕，隐约可见险峻的山崖——这里便是青崖观。道观外传来悠远的钟声，似在提醒他某种久远的誓约。掌教玄霜真人的身影在门外一闪而过，目光冷峻，似乎早已知晓他的来历。他不知道自己为何会在此处，也不知道这残剑从何而来，但内心深处有个声音告诉他：这一切只是开始。',
    createdAt: Date.now(),
    isPruned: false,
    generation: {
      anchorNodeId: '',
      inputCardIds: [],
      dice: { mode: 'adventure', luck: 'normal', randomness: 0.35 },
      constraints: { length: '200-300', format: 'json' },
      provider: 'mock',
      modelName: '',
      apiEndpoint: ''
    }
  }

  const nodeUI: NodeUIState[] = [
    {
      nodeId: 'root',
      x: 400,
      y: 300,
      collapsed: false
    }
  ]

  return {
    version: 'worldtree-demo-v4@1',
    template: 'xianxia',
    exportedAt: Date.now(),
    rootId: 'root',
    cards,
    nodes: [rootNode],
    ui: nodeUI,
    provider: 'mock',
    apiKey: '',
    apiEndpoint: '',
    modelName: ''
  }
}
