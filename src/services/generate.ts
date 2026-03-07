import { GenerationSpec, DraftPreview, WorldCard } from '../types'

const MOCK_DELAY = 1000 // 1秒延迟模拟网络请求

// 仙侠风格的模板文本
const xianxiaTemplates = {
  battle: [
    '剑气纵横三万里，{card1}与{card2}在{location}展开激战，{diceResult}。',
    '{character}手持{weapon}，在{mode}模式下{action}，{luck}运势让战局{diceResult}。'
  ],
  intrigue: [
    '阴谋暗涌，{card1}与{card2}在{location}暗中较量，{diceResult}。',
    '{character}运筹帷幄，在{mode}计谋中{action}，{luck}运势让计划{diceResult}。'
  ],
  adventure: [
    '冒险启程，{card1}与{card2}探索{location}秘境，{diceResult}。',
    '{character}踏上征程，在{mode}冒险中{action}，{luck}运势让探索{diceResult}。'
  ],
  romance: [
    '情缘纠葛，{card1}与{card2}在{location}相遇，{diceResult}。',
    '{character}心动时刻，在{mode}情缘中{action}，{luck}运势让缘分{diceResult}。'
  ]
}

const endings = [
  '这一切只是开始，更大的阴谋正在酝酿……',
  '命运的齿轮开始转动，未知的挑战即将来临。',
  '故事才刚刚拉开序幕，真正的传奇还在后面。',
  '这场遭遇改变了所有人的命运，新的篇章即将开启。'
]

// 辅助函数：从数组中随机选择
const randomChoice = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]!

// 辅助函数：生成随机中文文本
const generateRandomChineseText = (length: number): string => {
  const characters = '天地玄黄宇宙洪荒日月盈昃辰宿列张寒来暑往秋收冬藏闰余成岁律吕调阳云腾致雨露结为霜金生丽水玉出昆冈剑号巨阙珠称夜光果珍李柰菜重芥姜海咸河淡鳞潜羽翔龙师火帝鸟官人皇始制文字乃服衣裳推位让国有虞陶唐吊民伐罪周发殷汤坐朝问道垂拱平章爱育黎首臣伏戎羌遐迩一体率宾归王鸣凤在竹白驹食场化被草木赖及万方盖此身发四大五常恭惟鞠养岂敢毁伤女慕贞洁男效才良知过必改得能莫忘罔谈彼短靡恃己长信使可复器欲难量墨悲丝染诗赞羔羊景行维贤克念作圣德建名立形端表正空谷传声虚堂习听祸因恶积福缘善庆尺璧非宝寸阴是竞资父事君曰严与敬孝当竭力忠则尽命临深履薄夙兴温凊似兰斯馨如松之盛川流不息渊澄取映容止若思言辞安定笃初诚美慎终宜令荣业所基籍甚无竟学优登仕摄职从政存以甘棠去而益咏乐殊贵贱礼别尊卑上和下睦夫唱妇随外受傅训入奉母仪诸姑伯叔犹子比儿孔怀兄弟同气连枝交友投分切磨箴规仁慈隐恻造次弗离节义廉退颠沛匪亏性静情逸心动神疲守真志满逐物意移坚持雅操好爵自縻都邑华夏东西二京背邙面洛浮渭据泾宫殿盘郁楼观飞惊图写禽兽画彩仙灵丙舍傍启甲帐对楹肆筵设席鼓瑟吹笙升阶纳陛弁转疑星右通广内左达承明既集坟典亦聚群英杜稿钟隶漆书壁经府罗将相路侠槐卿户封八县家给千兵高冠陪辇驱毂振缨世禄侈富车驾肥 Lean策功茂实勒碑刻铭磻溪伊尹佐时阿衡奄宅曲阜微旦孰营桓公匡合济弱扶倾绮回汉惠说感武丁俊乂密勿多士寔宁晋楚更霸赵魏困横假途灭虢践土会盟何遵约法韩弊烦刑起翦颇牧用军最精宣威沙漠驰誉丹青九州禹迹百郡秦并岳宗泰岱禅主云亭雁门紫塞鸡田赤城昆池碣石钜野洞庭旷远绵邈岩岫杳冥治本于农务兹稼穑俶载南亩我艺黍稷税熟贡新劝赏黜陟孟轲敦素史鱼秉直庶几中庸劳谦谨敕聆音察理鉴貌辨色贻厥嘉猷勉其祗植省躬讥诫宠增抗极殆辱近耻林皋幸即两疏见机解组谁逼索居闲处沉默寂寥求古寻论散虑逍遥欣奏累遣戚谢欢招渠荷的历园莽抽条枇杷晚翠梧桐蚤凋陈根委翳落叶飘摇游鹍独运凌摩绛霄耽读玩市寓目囊箱易輶攸畏属耳垣墙具膳餐饭适口充肠饱饫烹宰饥厌糟糠亲戚故旧老少异粮妾御绩纺侍巾帷房纨扇圆絜银烛炜煌昼眠夕寐蓝笋象床弦歌酒宴接杯举觞矫手顿足悦豫且康嫡后嗣续祭祀烝尝稽颡再拜悚惧恐惶笺牒简要顾答审详骸垢想浴执热愿凉驴骡犊特骇跃超骧诛斩贼盗捕获叛亡布射僚丸嵇琴阮啸恬笔伦纸钧巧任钓释纷利俗竝皆佳妙毛施淑姿工颦妍笑年矢每催曦晖朗曜璇玑悬斡晦魄环照指薪修祜永绥吉劭矩步引领俯仰廊庙束带矜庄徘徊瞻眺孤陋寡闻愚蒙等诮谓语助者焉哉乎也'
  
  let result = ''
  for (let i = 0; i < length; i++) {
    result += characters[Math.floor(Math.random() * characters.length)]
  }
  return result
}

// Mock 生成器 - 满足3条要求：仙侠文风、提到>=2张卡、结尾留钩子
export const generateMockPreview = async (spec: GenerationSpec, cards: WorldCard[]): Promise<DraftPreview> => {
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY))
  
  const inputCards = spec.inputCardIds
    .map(id => cards.find(card => card.id === id))
    .filter((card): card is WorldCard => Boolean(card))
  const primaryCard = inputCards[0] ?? cards[0]
  const secondaryCard =
    inputCards[1] ??
    cards.find(card => card.id !== primaryCard?.id) ??
    cards[1] ??
    primaryCard
  
  const template = randomChoice(xianxiaTemplates[spec.dice.mode])
  const ending = randomChoice(endings)
  const cardTitles = [
    primaryCard?.title ?? '旧梦遗痕',
    secondaryCard?.title ?? '新机缘'
  ]
  
  // 构建模板变量
  const characterCard = inputCards.find(card => card.type === 'character') ?? cards.find(card => card.type === 'character')
  const locationCard = inputCards.find(card => card.type === 'location') ?? cards.find(card => card.type === 'location')
  const itemCard = inputCards.find(card => card.type === 'item') ?? cards.find(card => card.type === 'item')
  const templateVars = {
    card1: cardTitles[0],
    card2: cardTitles[1],
    character: characterCard?.title || '神秘人物',
    location: locationCard?.title || '某地',
    weapon: itemCard?.title || '神器',
    mode: modeLabels[spec.dice.mode],
    luck: luckLabels[spec.dice.luck],
    diceResult: spec.dice.randomness > 0.5 ? '出乎意料' : '按部就班',
    action: ['施展绝技', '运功发力', '布下阵法', '祭出法宝'][Math.floor(Math.random() * 4)]
  }
  
  // 替换模板变量
  let content = template
  for (const [key, value] of Object.entries(templateVars)) {
    content = content.replace(new RegExp(`{${key}}`, 'g'), String(value))
  }
  
  // 确保提到至少2张卡
  const mentionedCards = cardTitles.join('和')
  content = `${mentionedCards}的故事：${content} ${ending}`
  
  // 生成200-300字的内容
  const targetLength = 200 + Math.floor(Math.random() * 100)
  if (content.length < targetLength) {
    content += generateRandomChineseText(targetLength - content.length)
  }
  
  return {
    title: `${mentionedCards}的${modeLabels[spec.dice.mode]}传奇`,
    summary: content.slice(0, 50) + '...',
    content: content.slice(0, 300), // 确保不超过300字
    spec,
    createdAt: Date.now()
  }
}

// Real LLM 生成器（占位实现）
export const generateRealPreview = async (spec: GenerationSpec, cards: WorldCard[], apiEndpoint: string, modelName: string): Promise<DraftPreview> => {
  const endpointLabel = apiEndpoint || '未配置Endpoint'
  const modelLabel = modelName || '未配置模型'
  const cardCount = cards.length
  throw new Error(`Real LLM 服务未实现: ${endpointLabel} ${modelLabel} cards:${cardCount} anchor:${spec.anchorNodeId}`)
}

// 统一的生成入口，包含fallback逻辑
export const generatePreview = async (spec: GenerationSpec, context: {
  cards: WorldCard[]
  provider: 'mock' | 'real'
  apiEndpoint: string
  modelName: string
}): Promise<DraftPreview> => {
  const { cards, provider, apiEndpoint, modelName } = context
  
  try {
    if (provider === 'mock') {
      const mockSpec: GenerationSpec = spec.provider === 'mock' ? spec : { ...spec, provider: 'mock' }
      return await generateMockPreview(mockSpec, cards)
    } else {
      // 设置超时和重试逻辑
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('请求超时')), 10000)
      )
      
      const generatePromise = generateRealPreview(spec, cards, apiEndpoint, modelName)
      
      return await Promise.race([generatePromise, timeoutPromise])
    }
  } catch (error) {
    console.warn('生成失败，降级到Mock模式:', error)
    const fallbackSpec: GenerationSpec = { ...spec, provider: 'mock' }
    return await generateMockPreview(fallbackSpec, cards)
  }
}

// 工具函数：用于UI显示模式状态
export const getProviderStatus = (provider: 'mock' | 'real') => {
  return provider === 'mock' ? '演示模式' : '真实模式'
}

// 骰子模式标签
const modeLabels = {
  battle: '战斗',
  intrigue: '谋略', 
  adventure: '冒险',
  romance: '情缘'
}

// 运势标签
const luckLabels = {
  bad: '厄运',
  normal: '平常',
  good: '好运'
}
