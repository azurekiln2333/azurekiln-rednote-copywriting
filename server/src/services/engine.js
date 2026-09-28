// Local copywriting engine — generates real-looking copy without any API key.
// Detects the language of the prompt (zh/en), adapts to tone, length, keywords
// and the selected template's structure.

import { titleFromPrompt } from '../util/text.js'

// ── tiny deterministic-ish randomness ────────────────────────────────
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rnd = mulberry32((Math.random() * 2 ** 31) | 0)
const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const isZh = (s) => /[\u4e00-\u9fff]/.test(s || '')

const LEVEL = { short: 0, medium: 1, long: 2 }
const levelOf = (length) => LEVEL[length] ?? 1

// ── tone banks ───────────────────────────────────────────────────────
const TONE_ZH = {
  professional: {
    openers: ['从实际体验出发，聊聊{topic}。', '关于{topic}，这里有一份基于真实使用的整理。', '如果正在研究{topic}，下面的内容可以帮你快速建立判断。'],
    closes: ['总结来说，{topic}值得根据自身需求理性评估。', '希望这份整理能为你的决策提供参考。', '整体来看，它的表现稳定，适合按需选择。'],
    adj: ['稳健', '高效', '务实']
  },
  casual: {
    openers: ['今天想和你们随便聊聊{topic}～', '最近把{topic}折腾明白了，来交作业！', '被问了好几次{topic}，干脆写一篇。'],
    closes: ['好啦，这篇就到这里，有问题评论区见～', '总之挺香的，感兴趣可以自己试试。', '先聊到这，下次继续分享！'],
    adj: ['轻松', '顺手', '舒服']
  },
  persuasive: {
    openers: ['如果你还在犹豫{topic}，看完这篇再做决定。', '别急着划走——关于{topic}，有个关键点大多数人不知道。', '试过{topic}之后，我只想说：早买早享受。'],
    closes: ['现在入手正是好时机，别错过。', '把这篇收藏起来，下次就不会纠结了。', '相信我，这一步不会让你失望。'],
    adj: ['值得', '划算', '关键']
  },
  enthusiastic: {
    openers: ['真的忍不住安利！{topic}也太棒了吧！', '挖到宝了！！{topic}直接封神！', '必须大声说：{topic}绝了！！'],
    closes: ['吹爆！谁用谁知道！', '真的谁试谁知道，冲就完事了！', '这波安利我先干为敬！'],
    adj: ['惊艳', '绝绝子', '无敌']
  },
  storytelling: {
    openers: ['说来也巧，第一次接触{topic}是在上个月。', '关于{topic}，故事要从一个小决定说起。', '那天之后，我对{topic}的看法完全变了。'],
    closes: ['回头看，这个选择改变了不少日常细节。', '故事还在继续，下次更新后续。', '如果你也有类似经历，欢迎聊聊。'],
    adj: ['微妙', '深刻', '有趣']
  },
  rednote: {
    openers: ['姐妹们！！{topic}这个东西我真的必须说一嘴', '谁懂啊，{topic}也太戳我了吧！', '挖到宝了家人们，今天来说说{topic}～'],
    closes: ['就说到这啦，喜欢的姐妹冲！', '先记下来，回头谢我～', '有用的话记得点赞收藏哦❤️'],
    adj: ['绝美', '好用', '香疯了']
  }
}

const TONE_EN = {
  professional: {
    openers: ['A practical look at {topic}, based on hands-on experience.', 'When evaluating {topic}, a few fundamentals matter more than the rest.', 'Here is a structured breakdown of {topic} for anyone doing research.'],
    closes: ['Overall, {topic} is worth evaluating against your own requirements.', 'Use this as a checklist before making your final call.', 'The fundamentals hold up — the rest depends on your context.'],
    adj: ['reliable', 'efficient', 'practical']
  },
  casual: {
    openers: ['So I finally got around to {topic} — here are my honest thoughts.', 'A few friends asked about {topic}, so here is the full rundown.', 'Quick one today: let\'s talk about {topic}.'],
    closes: ['That\'s it for this one — questions in the comments!', 'Long story short: it\'s worth a try.', 'More updates soon. Stay tuned!'],
    adj: ['solid', 'handy', 'comfortable']
  },
  persuasive: {
    openers: ['Still on the fence about {topic}? Read this first.', 'There\'s one thing about {topic} most people completely miss.', 'After trying {topic}, I can confidently say: don\'t wait.'],
    closes: ['The sooner you start, the sooner you see results.', 'Save this post — you\'ll thank yourself later.', 'Give it a shot. You have little to lose.'],
    adj: ['worth it', 'a steal', 'game-changing']
  },
  enthusiastic: {
    openers: ['I am obsessed!! {topic} is SO good.', 'Okay, major find alert: {topic} is incredible!', 'Not exaggerating — {topic} blew me away.'],
    closes: ['10/10, would recommend to literally everyone.', 'Run, don\'t walk!', 'Consider me your official hype person.'],
    adj: ['amazing', 'unreal', 'stunning']
  },
  storytelling: {
    openers: ['Funny enough, my first encounter with {topic} was last month.', 'The story of {topic} starts with a tiny decision.', 'One afternoon changed how I think about {topic}.'],
    closes: ['Looking back, that choice quietly reshaped my routine.', 'To be continued — I\'ll share what happens next.', 'If this resonates, I\'d love to hear your story.'],
    adj: ['subtle', 'profound', 'interesting']
  },
  rednote: {
    openers: ['Besties!! I absolutely have to talk about {topic}.', 'Who knew — {topic} is exactly my thing!', 'Found a gem, fam. Today it\'s all about {topic}～'],
    closes: ['That\'s it for today — go get it, besties!', 'Save this for later. You\'re welcome~', 'If it helped, a like means a lot ❤️'],
    adj: ['gorgeous', 'amazing', 'addictive']
  }
}

// ── topic extraction ─────────────────────────────────────────────────
function extractTopic(prompt, kind, lang) {
  let t = String(prompt || '').trim().replace(/\s+/g, ' ')
  if (lang === 'zh') {
    t = t.replace(/^(请|帮我|帮忙|给我|替我)?(写|生成|出|来)(一?(个|篇|段|份|则|条|组))?/g, '')
    t = t.replace(/^(关于|针对|围绕)/g, '')
    t = t.replace(/^(小红书)?(爆款)?(种草)?(笔记|文案|标题|内容)?(，|,)?/g, '')
    t = t.replace(/(的)?(小红书)?(种草)?(笔记|文案|标题|内容)$/g, '')
    t = t.replace(/^一(个|款|只|家|篇|次|间)(?=[\u4e00-\u9fff])/, '')
    t = t.replace(/[。.!?！？,，、]+$/g, '').trim()
    // keep only the first clause so titles/body sentences stay readable
    const clause = t.split(/[，,。；;！!？?]/)[0].trim()
    if (clause.length >= 4) t = clause
    if (t.length > 30) t = `${t.slice(0, 28).trimEnd()}…`
  } else {
    t = t.replace(/^(please\s+)?(write|create|draft|generate|help me write|make)\s+(me\s+)?(a|an|the)?\s*/i, '')
    t = t.replace(/^(about|for|on)\s+/i, '')
    t = t.replace(/^(a|an|the)\s+/i, '')
    t = t.replace(/[.!?,;:]+$/g, '').trim()
    // first clause only ("X, targeting Y" → "X")
    const clause = t.split(/,|—| - /)[0].trim()
    if (clause.length >= 8) t = clause
    if (t.length > 80) t = `${t.slice(0, 77).trimEnd()}…`
  }
  if (!t) t = FALLBACK_TOPIC[kind]?.[lang] || FALLBACK_TOPIC.generic[lang]
  return t
}

const FALLBACK_TOPIC = {
  generic: { zh: '最近的生活好物', en: 'my latest favorite find' },
  rednote_note: { zh: '这个近期爱用物', en: 'this recent favorite' },
  rednote_titles: { zh: '我的新笔记', en: 'my new post' },
  local_visit: { zh: '这家新开的小店', en: 'this new café' },
  roundup: { zh: '平价好物', en: 'budget-friendly finds' },
  email_sequence: { zh: '我们的新产品', en: 'our new product' },
  ad_copy: { zh: '这款新品', en: 'this new release' },
  landing_hero: { zh: '这个新工具', en: 'this new tool' },
  blog_outline: { zh: '这个话题', en: 'this topic' },
  youtube_script: { zh: '这期视频', en: 'this video' },
  product_description: { zh: '这款产品', en: 'this product' }
}

// ── block helpers ────────────────────────────────────────────────────
const h2 = (s) => `<h2>${esc(s)}</h2>`
const h3 = (s) => `<h3>${esc(s)}</h3>`
const p = (s) => `<p>${s}</p>`
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
const strong = (s) => `<strong>${esc(s)}</strong>`
const filler = (level, arr) => arr.slice(0, level === 0 ? 2 : level === 1 ? 3 : 4)

function kwList(keywords, lang, n = 4) {
  const kws = (keywords || []).map((k) => String(k).trim()).filter(Boolean)
  const extra = lang === 'zh'
    ? ['性价比', '新手友好', '回购款', '氛围感', '小众宝藏']
    : ['value for money', 'beginner friendly', 'daily essential', 'hidden gem']
  while (kws.length < n) kws.push(pick(extra))
  return kws.slice(0, n)
}

// ── title generators ─────────────────────────────────────────────────
// append suffix unless the topic already contains it ("X好物合集" + "好物合集" → "X好物合集")
const withSuffix = (t, suffix) => (t.includes(suffix) ? t : t + suffix)

function zhTitle(kind, topic, rnd2) {
  const t = topic
  const bank = {
    rednote_note: [`${t}｜真实体验分享，附避雷指南`, `谁懂！${t}真的绝了`, `${t}深度测评：值不值得入？一篇讲透`],
    rednote_titles: [`${t}的8个爆款标题套路`, `给${t}配的标题合集，直接抄作业`],
    local_visit: [`${t}｜环境、点单、避雷全攻略`, `${t}值得专程去一趟吗？实测告诉你`],
    roundup: [`自用不踩雷！${withSuffix(t, '好物合集')}`, `${withSuffix(t, '清单')}：每一件都在回购`],
    email_sequence: [`${t}：5封邮件的转化旅程`, `从订阅到下单的旅程：${t}`],
    ad_copy: [`${t}广告文案：3个测试版本`, `${t}投放文案合集`],
    landing_hero: [`${t}落地页首屏文案方案`, `${t}：一屏讲清楚价值`],
    blog_outline: [`${t}：一篇结构完整的博客大纲`, `如何写好${t}？先看这份大纲`],
    youtube_script: [`${t}视频脚本：钩子+结构+CTA`, `${t}：一条完整口播脚本`],
    product_description: [`${t}：功能卖点型产品描述`, `让${t}更好卖的一段文案`]
  }
  const arr = bank[kind] || [`${t}：一篇完整的文案`]
  return arr[Math.floor(rnd2() * arr.length)]
}

function enTitle(kind, topic) {
  const STOP = /^(a|an|the|for|and|of|to|in|with|on|at|by|under|about|from)$/i
  let first = true
  const T = topic.split(' ').map((w) => {
    const lower = w.toLowerCase()
    const keepLower = !first && STOP.test(lower)
    first = false
    return keepLower ? lower : w.charAt(0).toUpperCase() + w.slice(1)
  }).join(' ')
  const bank = {
    rednote_note: [`${T}: My Honest Review`, `I Tried ${T} — Here's What Happened`, `${T}: The Full Breakdown`],
    rednote_titles: [`8 Hook Templates for ${T}`, `Title Ideas for ${T}, Ready to Copy`],
    local_visit: [`${T}: A Cozy Spot Worth Visiting`, `${T} Review — Menu, Vibes & Tips`],
    roundup: [`My Tried-and-True ${T} Roundup`, `${T}: Everything I'd Buy Again`],
    email_sequence: [`${T}: A 5-Email Journey From Hello to Checkout`, `From Signup to Sale: ${T}`],
    ad_copy: [`${T}: 3 Ad Variations to Test`, `Ad Copy Pack for ${T}`],
    landing_hero: [`${T} — Hero Copy That Converts`, `Above the Fold: ${T}`],
    blog_outline: [`${T}: A Complete Blog Outline`, `How to Write About ${T} (Outline Included)`],
    youtube_script: [`${T} — Full Video Script`, `Scripting ${T}: Hook, Body & CTA`],
    product_description: [`${T}: A Benefit-First Product Description`, `Copy That Sells ${T}`]
  }
  const arr = bank[kind] || [`${T}: A Complete Draft`]
  return pick(arr)
}

// ── kind builders (all bilingual) ────────────────────────────────────
function buildRednoteNote(ctx) {
  const { topic, kws, L, opener, closer, tone, lang } = ctx
  const t = tone.adj[0]
  if (lang === 'zh') {
    return [
      p(opener),
      h2('✨ 亮点速览'),
      ul(filler(L, [
        `${strong('上手体验：')}第一印象很好，${t}感直接拉满`,
        `${strong('细节质感：')}${kws[0]}做得很到位，日常使用频率高`,
        `${strong('适用场景：')}${kws[1]}、${kws[2]}都完全hold住`
      ])),
      h2('📝 使用感受'),
      p(`用了一段时间最大的感受是${t}。${kws[0]}这一点尤其明显，${L > 0 ? '细节处理比预期更好，日常拿出来用心情都会变好。' : '比预期更顺手。'}${L === 2 ? `另外它和${kws[1]}搭配起来也很自然，基本不需要适应成本，属于可以闭眼推荐的程度。` : ''}`),
      h2('💡 适合谁'),
      ul([
        `正在考虑${topic}的人，可以直接冲`,
        `偏好${kws[1]}风格的姐妹，基本不会踩雷`,
        `预算有限但想要${t}体验的宝子`
      ]),
      h2('⚠️ 避雷提示'),
      p('优点说完了，也提醒一下：建议先明确自己的使用场景再下单，不要单纯被图片种草。'),
      p(closer),
      p(`#${kws.slice(0, 2).join(' #')} #好物分享 #种草笔记 #生活分享`)
    ]
  }
  return [
    p(opener),
    h2('✨ Highlights'),
    ul(filler(L, [
      `${strong('First impression:')} excellent — the ${t} factor is real`,
      `${strong('Build & details:')} ${kws[0]} is on point, you'll reach for it daily`,
      `${strong('Best for:')} ${kws[1]} moments and ${kws[2]} days alike`
    ])),
    h2('📝 My Experience'),
    p(`The biggest takeaway after using it for a while: ${t}. The ${kws[0]} stands out — ${L > 0 ? 'the details are better than expected, and pulling it out every day genuinely makes me happy.' : 'smoother than expected.'}${L === 2 ? ` It also pairs naturally with ${kws[1]}, zero learning curve — an easy recommendation.` : ''}`),
    h2('💡 Who It\'s For'),
    ul([
      `Anyone considering ${topic} — go for it`,
      `If you like the ${kws[1]} vibe, this won't disappoint`,
      `Budget-conscious buyers who still want a ${t} experience`
    ]),
    h2('⚠️ Heads-up'),
    p('To be fair: know your use case before buying — don\'t get seeded by pretty pictures alone.'),
    p(closer),
    p(`#${kws.slice(0, 2).map((k) => k.replace(/\s+/g, '')).join(' #')} #favorites #seedingnote #dailylife`)
  ]
}

function buildRednoteTitles(ctx) {
  const { topic, kws, L, opener, closer, lang } = ctx
  if (lang === 'zh') {
    const patterns = [
      `谁懂啊！！${topic}也太好用了吧`,
      `后悔没早点知道！${topic}的正确打开方式`,
      `${topic}｜姐妹们要的测评来了`,
      `被问了100次！${topic}到底怎么选`,
      `月薪3k也能拥有！${topic}平价方案`,
      `差生文具多？不，${topic}是真的有用`,
      `一句话讲清${topic}值不值得买`,
      `${topic}使用一个月后，我删掉了购物车里其他同类`,
      `避雷+种草：${topic}真实体验报告`,
      `从纠结到真香，${topic}只用了一天`,
      `3个细节，让${topic}的好感度翻倍`,
      `不允许还有人不知道${topic}这个用法！`
    ]
    const count = L === 0 ? 6 : L === 1 ? 9 : 12
    return [
      p(opener),
      h2('📌 标题清单'),
      ul(patterns.slice(0, count).map((t) => esc(t))),
      h2('✍️ 套路拆解'),
      ul([
        `${strong('悬念反差：')}“谁懂啊/后悔没早点知道”制造好奇缺口`,
        `${strong('数字具体：')}“被问了100次”用数字增加可信度`,
        `${strong('人群点名：')}在标题或首句带上${kws[0]}等关键词，精准吸引目标读者`
      ]),
      p(closer),
      p(`#${kws.slice(0, 2).join(' #')} #标题模板 #小红书运营`)
    ]
  }
  const patterns = [
    `Who knew!! ${topic} is THIS good`,
    `I wish I knew sooner: the right way to use ${topic}`,
    `${topic} — the honest review you asked for`,
    `Asked 100 times: how to actually choose ${topic}`,
    `On a budget? Here's my ${topic} playbook`,
    `One sentence to decide if ${topic} is worth it`,
    `After a month with ${topic}, I cleared my cart`,
    `Skip or save: my real ${topic} report`,
    `From skeptical to obsessed — ${topic} in one day`,
    `3 small details that doubled my ${topic} satisfaction`,
    `You're sleeping on this ${topic} trick!`,
    `The ${kws[0]}-friendly guide to ${topic}`
  ]
  const count = L === 0 ? 6 : L === 1 ? 9 : 12
  return [
    p(opener),
    h2('📌 Title List'),
    ul(patterns.slice(0, count).map((t) => esc(t))),
    h2('✍️ Why These Work'),
    ul([
      `${strong('Curiosity gap:')} “Who knew / I wish I knew sooner” creates an open loop`,
      `${strong('Concrete numbers:')} “Asked 100 times” adds credibility`,
      `${strong('Call out the audience:')} naming ${kws[0]} attracts exactly the right reader`
    ]),
    p(closer),
    p(`#${kws.slice(0, 2).map((k) => k.replace(/\s+/g, '')).join(' #')} #titletemplates #contenttips`)
  ]
}

function buildLocalVisit(ctx) {
  const { topic, kws, L, opener, closer, tone, lang } = ctx
  if (lang === 'zh') {
    return [
      p(opener),
      h2('📍 环境'),
      p(`${topic}整体氛围很舒服，${L > 0 ? '靠窗的位置光线最好，下午三四点来基本不用排队。' : '建议错峰来。'}适合${kws[0]}或者一个人放空。`),
      h2('☕ 点单推荐'),
      ul(filler(L, [
        `${strong('必点：')}招牌饮品没有雷，冰的比热的好喝`,
        `${strong('隐藏吃法：')}问店员有没有当季限定，经常有惊喜`,
        `${strong('搭配：')}甜品选${kws[1]}口味的不会出错`
      ])),
      h2('💰 人均 & 实用信息'),
      ul([
        `人均：40–60元（${tone.adj[0]}价位）`,
        `时间：工作日下午人最少`,
        `位置：导航搜${topic}就能找到，${kws[2]}附近`
      ]),
      h2('⚠️ 避雷提示'),
      p('周末晚高峰人会比较多，赶时间的话建议换个时段；店里座位不多，想久坐最好开门就去。'),
      p(closer),
      p(`#${kws.slice(0, 2).join(' #')} #探店 #咖啡日常 #周末去哪儿`)
    ]
  }
  return [
    p(opener),
    h2('📍 The Space'),
    p(`${topic} has a really comfortable vibe. ${L > 0 ? 'The window seats get the best light, and mid-afternoon rarely has a line.' : 'Best to come off-peak.'} Great for ${kws[0]} or some solo downtime.`),
    h2('☕ What to Order'),
    ul(filler(L, [
      `${strong('Must-order:')} the signature drink has no misses — iced beats hot`,
      `${strong('Hidden menu:')} ask the barista about seasonal specials, there's usually a surprise`,
      `${strong('Pairing:')} you can't go wrong with the ${kws[1]} dessert`
    ])),
    h2('💰 Budget & Practical Info'),
    ul([
      `Per person: $8–15 (${tone.adj[0]} range)`,
      `Timing: weekday afternoons are the quietest`,
      `Location: search ${topic} — it's near ${kws[2]}`
    ]),
    h2('⚠️ Heads-up'),
    p(`Weekend evenings get crowded; if you're in a hurry, pick another slot. Seating is limited — arrive at opening if you want to stay long.`),
    p(closer),
    p(`#${kws.slice(0, 2).map((k) => k.replace(/\s+/g, '')).join(' #')} #cafereview #coffeelife #weekend`)
  ]
}

function buildRoundup(ctx) {
  const { topic, kws, L, opener, closer, lang } = ctx
  if (lang === 'zh') {
    return [
      p(opener),
      h2('🛒 我的清单'),
      ul(filler(L, [
        `${strong('① 基础必备款：')}${kws[0]}相关的好物，闭眼入`,
        `${strong('② 幸福感小物：')}${kws[1]}，价格不贵但每天都用得上`,
        `${strong('③ 进阶提升：')}${kws[2]}，预算充足再考虑`,
        `${strong('④ 冷门宝藏：')}${kws[3]}，用过的人都说好`
      ])),
      h2('✅ 选购要点'),
      ul([
        `${strong('先定场景：')}想清楚用在哪，再对比${kws[0]}和${kws[1]}`,
        `${strong('看材质/参数：')}同类产品差异往往在这一层`,
        `${strong('别囤货：')}先买一件试用，合适再回购`
      ]),
      h2('🎁 适合谁'),
      p(`这份${topic}清单适合${kws[1]}人群，也适合想给朋友挑礼物又怕踩雷的人。`),
      p(closer),
      p(`#${kws.slice(0, 2).join(' #')} #好物合集 #购物分享 #清单`)
    ]
  }
  return [
    p(opener),
    h2('🛒 My List'),
    ul(filler(L, [
      `${strong('1. The essential:')} anything ${kws[0]}-related — a blind buy that works`,
      `${strong('2. Joy-per-dollar:')} ${kws[1]} — cheap but used every single day`,
      `${strong('3. Level-up:')} ${kws[2]} — worth it once the budget allows`,
      `${strong('4. Hidden gem:')} ${kws[3]} — everyone who tried it loved it`
    ])),
    h2('✅ How to Choose'),
    ul([
      `${strong('Scene first:')} know where you'll use it, then compare ${kws[0]} vs ${kws[1]}`,
      `${strong('Materials & specs:')} that's where similar products actually differ`,
      `${strong('Don\'t hoard:')} buy one, test it, repurchase if it earns its spot`
    ]),
    h2('🎁 Who It\'s For'),
    p(`This ${topic} list suits the ${kws[1]} crowd — and anyone gift-hunting without the guesswork.`),
    p(closer),
    p(`#${kws.slice(0, 2).map((k) => k.replace(/\s+/g, '')).join(' #')} #roundup #shoppinglist #favorites`)
  ]
}

function buildEmailSequence(ctx) {
  const { topic, kws, L, opener, closer, tone, lang } = ctx
  if (lang === 'zh') {
    const emails = [
      { name: '欢迎', subject: `欢迎加入——${topic}能为你做什么`, body: `温暖地打招呼，用一句话承诺价值，并预告接下来会收到什么。控制在120字以内，结尾只留一个明确的动作。` },
      { name: '痛点', subject: `${kws[0]}的隐性成本（比你想的高）`, body: `用读者自己的话描述他们的困扰，暗示解决方案存在——但先不推销。` },
      { name: '方案', subject: `${topic}如何一步搞定这件事`, body: `把产品作为“桥梁”引出。一个卖点 + 一个证据（数字、评价或截图）。` },
      { name: '疑虑', subject: `“${topic}适合我吗？”`, body: `诚实回答最常见的3个顾虑，并把${kws[1]}作为低风险的尝试方式。` },
      { name: '促单', subject: `你的${kws[2]}从今天开始`, body: `用限时或赠品制造紧迫感。一个CTA按钮，正文中再提一次。` }
    ]
    const count = L === 0 ? 3 : L === 1 ? 4 : 5
    const blocks = [p(opener), h2('序列概览'), p(`一个 ${count} 封邮件的序列，让新订阅者从“你是谁”走到“在哪付款”。语气：${tone.adj[0]}、${tone.adj[1]}。`)]
    emails.slice(0, count).forEach((e, i) => {
      blocks.push(h3(`邮件 ${i + 1} — ${e.name}`))
      blocks.push(p(`${strong('主题：')} ${esc(e.subject)}`))
      blocks.push(p(e.body))
    })
    blocks.push(h2('发送节奏'), ul(['邮件1在注册后立即发送', '之后每2天一封，上午10:00发送']))
    blocks.push(p(closer))
    return blocks
  }
  const emails = [
    { name: 'Welcome', subject: `Welcome — here's what ${topic} can do for you`, body: `A warm hello, a one-line promise, and what to expect next. Keep it under 120 words and end with a single clear action.` },
    { name: 'Problem', subject: `The real cost of ${kws[0]} (it adds up)`, body: `Name the reader's pain in their own words, then hint that a fix exists — but don't pitch yet.` },
    { name: 'Solution', subject: `How ${topic} solves this in one step`, body: `Introduce the product as the bridge. One benefit, one proof point (number, quote, or screenshot).` },
    { name: 'Objection', subject: `“Is ${topic} right for me?”`, body: `Answer the top 3 objections honestly. Offer ${kws[1]} as a low-risk way to try it.` },
    { name: 'Close', subject: `Your ${kws[2]} starts today`, body: `Deadline or bonus to create urgency. One CTA button, repeated once in plain text.` }
  ]
  const count = L === 0 ? 3 : L === 1 ? 4 : 5
  const blocks = [p(opener), h2('Sequence Overview'), p(`A ${count}-part sequence that moves a new subscriber from “who is this?” to “where do I pay?”. Tone: ${tone.adj[0]}, ${tone.adj[1]}.`)]
  emails.slice(0, count).forEach((e, i) => {
    blocks.push(h3(`Email ${i + 1} — ${e.name}`))
    blocks.push(p(`${strong('Subject:')} ${esc(e.subject)}`))
    blocks.push(p(e.body))
  })
  blocks.push(h2('Send Timing'), ul(['Email 1 immediately after signup', 'Then every 2 days, 10:00 local time']))
  blocks.push(p(closer))
  return blocks
}

function buildAdCopy(ctx) {
  const { topic, kws, L, opener, closer, tone, lang } = ctx
  if (lang === 'zh') {
    const variants = [
      { hook: `还在为${kws[0]}头疼？`, primary: `${topic}一步搞定——零学习成本，清爽无负担。已有上千人换了它。`, cta: '免费试用' },
      { hook: `用${tone.adj[0]}的方式搞定${kws[1]}。`, primary: `只留必需，去掉多余。${topic}为珍惜时间的人而生。`, cta: '看看怎么用' },
      { hook: `${kws[0]}不该占用一整晚。`, primary: `用${topic}，几分钟搞定。设置一次，自动运行——未来的你会感谢现在的自己。`, cta: '立即开始' }
    ]
    const count = L === 0 ? 2 : 3
    const blocks = [p(opener), h2('广告版本')]
    variants.slice(0, count).forEach((v, i) => {
      blocks.push(h3(`版本 ${'ABC'[i]} — ${i === 0 ? '痛点钩子' : i === 1 ? '向往钩子' : '省时钩子'}`))
      blocks.push(p(`${strong('主标题：')} ${esc(v.hook)}`))
      blocks.push(p(`${strong('正文：')} ${esc(v.primary)}`))
      blocks.push(p(`${strong('按钮文案：')} ${esc(v.cta)}`))
    })
    blocks.push(h2('测试建议'), ul([
      '同一受众、同一预算下同时跑3–5天',
      '先看点击率，再看单次转化成本',
      '淘汰表现差的，加大投放表现好的版本'
    ]))
    blocks.push(p(closer))
    return blocks
  }
  const variants = [
    { hook: `Still struggling with ${kws[0]}?`, primary: `${topic} handles it in one step — no learning curve, no clutter. Join thousands who already switched.`, cta: 'Try It Free' },
    { hook: `Meet the ${tone.adj[0]} way to handle ${kws[1]}.`, primary: `Everything you need, nothing you don't. ${topic} was built for people who value their time.`, cta: 'See How It Works' },
    { hook: `${kws[0]} shouldn't take all evening.`, primary: `With ${topic}, it takes minutes. Set it once and let it run — your future self will thank you.`, cta: 'Get Started Today' }
  ]
  const count = L === 0 ? 2 : 3
  const blocks = [p(opener), h2('Ad Variations')]
  variants.slice(0, count).forEach((v, i) => {
    blocks.push(h3(`Variant ${'ABC'[i]} — ${i === 0 ? 'Pain point hook' : i === 1 ? 'Aspiration hook' : 'Time-saving hook'}`))
    blocks.push(p(`${strong('Headline:')} ${esc(v.hook)}`))
    blocks.push(p(`${strong('Primary text:')} ${esc(v.primary)}`))
    blocks.push(p(`${strong('CTA button:')} ${esc(v.cta)}`))
  })
  blocks.push(h2('Testing Notes'), ul([
    'Run each variant with the same audience & budget for 3–5 days',
    'Watch CTR first, then cost per result',
    'Kill the loser, scale the winner with a fresh creative'
  ]))
  blocks.push(p(closer))
  return blocks
}

function buildLandingHero(ctx) {
  const { topic, kws, opener, closer, tone, lang } = ctx
  if (lang === 'zh') {
    return [
      p(opener),
      h2('主标题方案'),
      ul([
        strong(`${topic}，把琐事交给它`),
        `${strong('把时间花在重要的事上。')}其余交给${topic}。`,
        strong(`重新赢回你的一周，用${tone.adj[0]}的方式`)
      ]),
      h2('副标题'),
      p(`${topic}把一切收进一个清爽的工作台——${kws[0]}、${kws[1]}，零配置。为“想直接干活的人”而设计。`),
      h2('CTA 按钮'),
      ul([strong('免费开始——无需绑卡'), strong('看 2 分钟演示')]),
      h2('信任点'),
      ul(filler(1, [
        `“${kws[2] === '小众宝藏' ? '五分钟内就上手了' : '上手很快'}”——内测用户`,
        '早期评价平均 4.8/5 分'
      ])),
      p(closer)
    ]
  }
  return [
    p(opener),
    h2('Headline Options'),
    ul([
      strong(`${topic}, without the busywork`),
      `${strong('Do more of what matters.')} Let ${topic} handle the rest.`,
      strong(`The ${tone.adj[0]} way to win back your week`)
    ]),
    h2('Subheadline'),
    p(`${topic} brings everything into one calm workspace — ${kws[0]}, ${kws[1]}, and zero setup. Built for people who'd rather ship than configure.`),
    h2('CTA Buttons'),
    ul([strong('Start free — no card required'), strong('See it in action (2-min demo)')]),
    h2('Proof Points'),
    ul(filler(1, [
      `“Set up in ${kws[2] === 'hidden gem' ? 'under five minutes' : 'minutes'}” — beta user`,
      '4.8/5 average rating across early reviews'
    ])),
    p(closer)
  ]
}

function buildBlogOutline(ctx) {
  const { topic, kws, opener, closer, L, lang } = ctx
  if (lang === 'zh') {
    return [
      p(opener),
      h2('工作标题'),
      p(`${strong(topic)}${L > 0 ? '——真正有效的方法（以及该跳过的坑）' : ''}`),
      h2('目标关键词'),
      ul(kws.map((k) => esc(k))),
      h2('大纲结构'),
      ul([
        `${strong('开头：')}用一个有代入感的场景点出读者的问题`,
        `${strong('H2：为什么${topic}现在值得关注')}——两段短说明`.replace('${topic}', topic),
        `${strong('H2：3个常见误区')}——每个误区一个H3，配一个快速修正`,
        `${strong('H2：一套简单的分步框架')}——编号步骤${L === 2 ? '，每步配一个例子' : ''}`,
        `${strong('H2：工具与资源')}——自然带出${kws[0]}`,
        `${strong('结尾 + CTA：')}给读者一个今天就能行动的动作`
      ]),
      h2('写作建议'),
      p('以从业者视角来写，而不是记者视角。开头讲一个自己踩过的坑来建立信任；段落控制在3行以内，方便手机阅读。'),
      p(closer)
    ]
  }
  return [
    p(opener),
    h2('Working Title'),
    p(`${strong(topic)}${L > 0 ? ' — What Actually Works (and What to Skip)' : ''}`),
    h2('Target Keywords'),
    ul(kws.map((k) => esc(k))),
    h2('Outline'),
    ul([
      `${strong('Intro:')} the reader's problem in one relatable scene`,
      `${strong('H2: Why ' + topic + ' matters right now')} — 2 short paragraphs`,
      `${strong('H2: The 3 common mistakes')} — H3 per mistake, quick fix each`,
      `${strong('H2: A simple step-by-step framework')} — numbered steps${L === 2 ? ' with an example under each' : ''}`,
      `${strong('H2: Tools & resources')} — mention ${kws[0]} naturally`,
      `${strong('Conclusion + CTA:')} one idea to act on today`
    ]),
    h2('Suggested Angle'),
    p('Write as a practitioner, not a reporter. Include one personal failure story early to earn trust, and keep paragraphs under 3 lines for mobile readers.'),
    p(closer)
  ]
}

function buildYoutubeScript(ctx) {
  const { topic, kws, opener, closer, L, lang } = ctx
  if (lang === 'zh') {
    return [
      p(opener),
      h2('钩子（0:00–0:15）'),
      p(`“${kws[0]}——但没人告诉你这一点。”先把最终结果亮出来，再承诺观众看完视频也能做到。`),
      h2('开场（0:15–0:40）'),
      p(`一句话建立可信度 + 预告本期内容。点出${topic}新手最容易犯的错误，吊住注意力。`),
      h2('正文内容'),
      ul([
        `${strong('节拍1：')}准备工作——需要什么（控制在${kws[1] === '新手友好' ? '3样以内' : kws[1]}）`,
        `${strong('节拍2：')}核心方法，镜头前现场演示`,
        `${strong('节拍3：')}大家都会犯的错 + 正确做法`,
        ...(L === 2 ? [`${strong('节拍4：')}省时间最多的进阶技巧`] : [])
      ]),
      h2('CTA（最后20秒）'),
      p(`用一句话总结前后变化，请求点赞，并引导观看下一步相关视频。`),
      p(closer)
    ]
  }
  return [
    p(opener),
    h2('Hook (0:00–0:15)'),
    p(`“${kws[0]} — but nobody tells you this part.” Show the end result FIRST, then promise the viewer they'll be able to do it too by the end of the video.`),
    h2('Intro (0:15–0:40)'),
    p(`Quick credibility line + what the video covers. Tease the biggest mistake beginners make with ${topic}.`),
    h2('Main Content'),
    ul([
      `${strong('Beat 1:')} the setup — what you need (keep it to 3 items)`,
      `${strong('Beat 2:')} the core method, done live on camera`,
      `${strong('Beat 3:')} the mistake everyone makes + the fix`,
      ...(L === 2 ? [`${strong('Beat 4:')} pro tip that saves the most time`] : [])
    ]),
    h2('CTA (last 20s)'),
    p(`Recap the transformation in one sentence, ask for a like if it helped, and point to the related video for the next step.`),
    p(closer)
  ]
}

function buildProductDescription(ctx) {
  const { topic, kws, opener, closer, tone, L, lang } = ctx
  if (lang === 'zh') {
    return [
      p(opener),
      h2('开场句'),
      p(`认识一下${topic}——${tone.adj[0]}、${tone.adj[1]}，设计上让它自然融入你的日常。`),
      h2('卖点与利益'),
      ul([
        `${strong('经久耐用：')}扛得住日常使用的材质`,
        `${strong('${kwsTitle}:')}`.replace('${kwsTitle}', kws[0].charAt(0).toUpperCase() + kws[0].slice(1)) + '买家评价里提到最多的细节',
        `${strong('出行友好：')}收纳体积小，通勤旅行两相宜`
      ]),
      ...(L === 2 ? [h2('参数速览'), ul(['重量：轻若无物', '护理：可机洗', '配色：4款低饱和色'])] : []),
      h2('行动号召'),
      p(`30天试用。如果它没赢得自己的一席之地，退回来——${kws[2]}保证。`),
      p(closer)
    ]
  }
  return [
    p(opener),
    h2('Opening Line'),
    p(`Meet ${topic} — ${tone.adj[0]}, ${tone.adj[1]}, and designed to disappear into your routine.`),
    h2('Features & Benefits'),
    ul([
      `${strong('Built to last:')} materials that shrug off daily use`,
      `${strong('${kwTitle}:')}`.replace('${kwTitle}', kws[0].charAt(0).toUpperCase() + kws[0].slice(1)) + ' the one detail reviewers mention most',
      `${strong('Travel-ready:')} packs down small, carry-on approved`
    ]),
    ...(L === 2 ? [h2('Specs at a Glance'), ul(['Weight: feather-light', 'Care: machine washable', 'Colors: 4 muted tones'])] : []),
    h2('Call to Action'),
    p(`Try it for 30 days. If it doesn't earn its spot, send it back — ${kws[2]} guaranteed.`),
    p(closer)
  ]
}

function buildArticle(ctx) {
  const { topic, kws, opener, closer, tone, L, lang } = ctx
  if (lang === 'zh') {
    const blocks = [
      p(opener),
      h2('核心要点'),
      ul([
        `${strong('小步启动：')}一个聚焦的改变胜过全面改造`,
        `${strong('保持一致：')}${kws[0]}比强度更重要`,
        `${strong('记录反馈：')}能被追踪的，才能被改善`
      ]),
      h2(`为什么${topic}值得重视`),
      p(`大多数关于${topic}的尝试都失败了，因为它们依赖意志力而不是系统。一套${tone.adj[0]}的安排能减少决策疲劳——你只需要沿着自己铺好的路走。`),
      h2('一个简单的框架'),
      ul([
        `${strong('明确：')}选出一个你真正在意的目标`,
        `${strong('设计：')}为好选项减少阻力，为坏选项增加阻力`,
        `${strong('复盘：')}每周10分钟检查，让${kws[1]}保持诚实`
      ])
    ]
    if (L === 2) {
      blocks.push(h2('常见的坑'))
      blocks.push(p(`两个经典陷阱：第一周用力过猛，以及过早评判结果。给${topic}的任何改变至少${kws[2] === '小众宝藏' ? '两周' : kws[2]}的观察期再做结论。`))
    }
    blocks.push(p(closer))
    return blocks
  }
  const blocks = [
    p(opener),
    h2('Key Takeaways'),
    ul([
      `${strong('Start small:')} one focused change beats a total overhaul`,
      `${strong('Stay consistent:')} ${kws[0]} matters more than intensity`,
      `${strong('Measure it:')} what gets tracked gets improved`
    ]),
    h2(`Why ${topic} matters`),
    p(`Most approaches to ${topic} fail because they optimize for motivation instead of systems. A ${tone.adj[0]} setup removes the decision fatigue — you simply follow the path you built for yourself.`),
    h2('A simple framework'),
    ul([
      `${strong('Define:')} pick the single outcome you care about`,
      `${strong('Design:')} remove friction for the good option, add friction for the bad one`,
      `${strong('Review:')} a 10-minute weekly check keeps ${kws[1]} honest`
    ])
  ]
  if (L === 2) {
    blocks.push(h2('Common pitfalls'))
    blocks.push(p(`The two classic traps are doing too much in week one and judging results too early. Give any change to ${topic} at least two weeks before evaluating.`))
  }
  blocks.push(p(closer))
  return blocks
}

const BUILDERS = {
  rednote_note: buildRednoteNote,
  rednote_titles: buildRednoteTitles,
  local_visit: buildLocalVisit,
  roundup: buildRoundup,
  email_sequence: buildEmailSequence,
  ad_copy: buildAdCopy,
  landing_hero: buildLandingHero,
  blog_outline: buildBlogOutline,
  youtube_script: buildYoutubeScript,
  product_description: buildProductDescription,
  article: buildArticle
}

// ── main entry ───────────────────────────────────────────────────────
export function generateLocally({ prompt = '', tone = 'professional', length = 'medium', keywords = [], template = null } = {}) {
  const lang = isZh(prompt) || (keywords || []).some(isZh) ? 'zh' : 'en'
  const kind = template?.kind || 'article'
  const banks = lang === 'zh' ? TONE_ZH : TONE_EN
  const bank = banks[tone] && banks[tone].openers ? banks[tone] : banks.professional
  const topic = extractTopic(prompt, kind, lang)
  const kws = kwList(keywords, lang)
  const L = levelOf(length)
  const interleave = (s) => s.replace(/\{topic\}/g, topic)

  const ctx = {
    topic,
    kws,
    L,
    lang,
    tone: bank,
    opener: interleave(pick(bank.openers)),
    closer: interleave(pick(bank.closes))
  }

  const build = BUILDERS[kind] || buildArticle
  const blocks = build(ctx)
  const html = blocks.join('\n')
  const title = lang === 'zh'
    ? zhTitle(kind, topic, mulberry32((rnd() * 2 ** 31) | 0))
    : enTitle(kind, topic)

  return {
    title: title || titleFromPrompt(prompt, lang === 'zh' ? '未命名草稿' : 'Untitled Draft'),
    html,
    lang,
    engine: 'local'
  }
}
