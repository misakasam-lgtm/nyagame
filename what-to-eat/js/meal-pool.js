/**
 * 「今天吃啥」共享实用安全餐单池 + 41 位角色静默避雷配置与口癖推荐模板
 * ------------------------------------------------------------------
 * 1. 每道共享餐品均标注饮食属性 tags，系统静默过滤掉角色讨厌的食物，绝不在文案中刻意报菜名式避雷。
 * 2. 兼顾日常正餐与合理泛化轻食，确保每位角色的安全池都有 24~36 道不重复且接地气的实用餐单。
 */

export const COMMON_MEALS = [
  {
    id: 'luroufan',
    title: '台式卤肉饭配卤蛋',
    tag: '下饭经典',
    hook: '焦香浓稠的卤肉浇在热腾腾的米饭上，配一颗入味卤蛋',
    tags: [],
  },
  {
    id: 'huangmenji',
    title: '砂锅黄焖鸡米饭',
    tag: '热乎管饱',
    hook: '滚烫浓香的鸡腿肉炖得软嫩入味，汤汁拌饭特别香',
    tags: ['mushroom'],
  },
  {
    id: 'baozaifan',
    title: '广式腊味煲仔饭',
    tag: '锅气满分',
    hook: '掀开砂锅淋上甜酱油，连锅底焦香酥脆的锅巴都舍不得剩',
    tags: ['green_veg'],
  },
  {
    id: 'shiguobanfan',
    title: '韩式肥牛石锅拌饭',
    tag: '滋滋飘香',
    hook: '拌匀脆米饭、嫩肥牛和甜辣拌饭酱，每一勺都层次感满满',
    tags: ['spicy', 'carrot', 'green_veg'],
  },
  {
    id: 'fanqieniunan',
    title: '浓郁番茄牛腩面',
    tag: '酸甜暖胃',
    hook: '熬得沙沙浓稠的番茄汤底裹着软烂牛腩，喝一口汤浑身都暖了',
    tags: [],
  },
  {
    id: 'hongshaoniurou',
    title: '红烧牛肉刀削面',
    tag: '筋道扎实',
    hook: '大块炖透的牛肉配筋道爽滑的面条，汤香肉嫩超顶饱',
    tags: ['cilantro', 'heavy'],
  },
  {
    id: 'yuntunmian',
    title: '港式鲜虾云吞面',
    tag: '清鲜弹牙',
    hook: '皮薄馅大藏着整颗脆甜虾仁，清汤鲜而不腻',
    tags: ['chives'],
  },
  {
    id: 'huadanxiaren',
    title: '港式滑蛋虾仁饭',
    tag: '嫩滑鲜香',
    hook: '金黄嫩滑的炒蛋裹着弹牙大虾仁，顺口又温柔',
    tags: [],
  },
  {
    id: 'chongqingxiaomian',
    title: '麻辣喷香重庆小面',
    tag: '过瘾提神',
    hook: '油泼辣子和花椒香气扑鼻，嗦上一大口瞬间精神抖擞',
    tags: ['spicy', 'heavy', 'onion', 'green_veg'],
  },
  {
    id: 'suanlafen',
    title: '红薯粉酸辣粉配脆花生',
    tag: '酸辣开胃',
    hook: 'Q 弹爽滑的粉条吸满酸辣浓汤，嚼到香脆花生米超解压',
    tags: ['spicy', 'sour', 'cilantro', 'heavy'],
  },
  {
    id: 'zhudujimian',
    title: '胡椒猪肚鸡暖汤粉面',
    tag: '浓白滋补',
    hook: '奶白醇厚的鸡汤带着淡淡暖胃胡椒香，喝完从头暖到脚',
    tags: ['offal'],
  },
  {
    id: 'malatang',
    title: '自选麻酱 / 番茄麻辣烫',
    tag: '丰盛自由',
    hook: '想吃什么丸子蔬菜主食全都能自己挑，热腾腾一大碗超满足',
    tags: ['spicy', 'heavy'],
  },
  {
    id: 'malaxiangguo',
    title: '干香热辣麻辣香锅',
    tag: '重口解压',
    hook: '大火爆炒出锅气十足的香辣干香，配白米饭简直停不下来',
    tags: ['spicy', 'heavy', 'celery'],
  },
  {
    id: 'chaoshanniuro',
    title: '清汤鲜切牛肉粿条',
    tag: '鲜嫩清甜',
    hook: '鲜嫩牛肉片在清亮牛骨汤里烫熟，蘸点沙茶酱鲜得直点头',
    tags: ['celery'],
  },
  {
    id: 'zhupai_curry',
    title: '酥脆炸猪排日式咖喱饭',
    tag: '王道双拼',
    hook: '刚炸出锅咔嚓作响的猪排浸在香浓咖喱里，幸福感稳稳拉满',
    tags: ['carrot'],
  },
  {
    id: 'zhaoshou_chicken',
    title: '蜜汁照烧鸡排滑蛋饭',
    tag: '甜咸百搭',
    hook: '焦脆鸡皮裹着甜咸照烧汁，配嫩滑鸡蛋盖满整碗热米饭',
    tags: [],
  },
  {
    id: 'shouxi_beef',
    title: '日式寿喜烧肥牛饭',
    tag: '鲜甜多汁',
    hook: '吸满甜鲜汤汁的肥牛片软嫩多汁，趁热拌饭一口接一口',
    tags: ['onion', 'konjac'],
  },
  {
    id: 'tonkotsu_ramen',
    title: '浓汤叉烧日式拉面',
    tag: '热汤治愈',
    hook: '醇厚奶白的汤头配厚切叉烧和溏心蛋，热气腾腾超抚慰人心',
    tags: ['ramen_shop', 'onion', 'heavy'],
  },
  {
    id: 'bolognese_pasta',
    title: '经典意式番茄肉酱意面',
    tag: '浓香顺口',
    hook: '酸甜浓郁的慢熬肉酱挂满弹牙面条，撒上芝士粉香气扑鼻',
    tags: ['onion'],
  },
  {
    id: 'creamy_baked_rice',
    title: '拉丝芝士奶油培根焗饭',
    tag: '奶香浓郁',
    hook: '烤得金黄微焦的厚芝士底下藏着香浓白酱米饭，挖一勺拉丝超治愈',
    tags: [],
  },
  {
    id: 'korean_fried_chicken',
    title: '酥脆韩式炸鸡配年糕',
    tag: '酥脆解馋',
    hook: '外皮咔滋酥脆、里面锁满肉汁，配软糯拉丝年糕快乐翻倍',
    tags: ['heavy'],
  },
  {
    id: 'bbq_bibimbap',
    title: '炭火烤肉拌饭配海带汤',
    tag: '焦香过瘾',
    hook: '烤得焦香滋滋的肉片配上脆海苔和酱汁拌匀，干饭效率直接拉满',
    tags: [],
  },
  {
    id: 'xiaolongbao',
    title: '鲜肉小笼包配暖心蛋花汤',
    tag: '精致热乎',
    hook: '轻轻咬开薄皮吸一口鲜美肉汁，再配一碗清香热汤特别熨帖',
    tags: [],
  },
  {
    id: 'changfen',
    title: '广式鸡蛋牛肉布拉肠粉',
    tag: '滑嫩轻盈',
    hook: '薄透软滑的米皮淋上鲜甜豉油，吃起来轻盈顺口毫无负担',
    tags: [],
  },
  {
    id: 'pidan_porridge',
    title: '暖胃生滚瘦肉粥配点心',
    tag: '温润养胃',
    hook: '绵密熬透的热粥配两样热乎小点心，温柔安抚略显疲惫的胃',
    tags: ['bland'],
  },
  {
    id: 'guandongzhu',
    title: '热气腾腾便利店关东煮配饭团',
    tag: '省心快手',
    hook: '吸饱高汤的萝卜豆腐和肉串配一个扎实饭团，暖手又省事',
    tags: ['konjac', 'tofu'],
  },
  {
    id: 'yangzhou_fried_rice',
    title: '锅气满满黄金蛋炒饭',
    tag: '经典不败',
    hook: '金黄蛋液裹住粒粒分明的米饭，加上火腿丁和鲜虾越嚼越香',
    tags: ['peas', 'carrot', 'onion'],
  },
  {
    id: 'teriyaki_salmon',
    title: '嫩煎照烧三文鱼定食',
    tag: '精致均衡',
    hook: '鱼皮煎得微脆、鱼肉细嫩多汁，配热米饭和小菜体面又营养',
    tags: [],
  },
  {
    id: 'warm_sandwich',
    title: '现烤厚蛋烤鸡三明治配热饮',
    tag: '轻盈快吃',
    hook: '烤得酥香的面包夹着厚厚滑蛋和嫩烤鸡，配杯温热饮品舒服不撑',
    tags: [],
  },
  {
    id: 'sweet_brunch',
    title: '漂亮甜口松饼轻食 / 精致下午茶',
    tag: '甜丝丝治愈',
    hook: '软绵绵的松饼或甜口轻食配一杯热茶，换换心情整个人都亮起来',
    tags: ['sweet_light'],
  },
  {
    id: 'beef_burger_set',
    title: '多汁芝士牛肉汉堡配金黄薯角',
    tag: '快乐补能',
    hook: '厚实多汁的牛肉饼夹着融化芝士，再配外脆里糯的薯角超满足',
    tags: ['heavy'],
  },
  {
    id: 'udon_tempura',
    title: '清汤热乌冬面配酥脆炸虾',
    tag: '清甜暖身',
    hook: '滑溜弹牙的乌冬浸在清鲜热汤里，配一只现炸脆虾简单又治愈',
    tags: [],
  },
];

/**
 * 41 位角色的静默避雷标签、公共追问口癖前缀与自然推荐语模板
 */
export const CHARACTER_PROFILES = {
  // ---------------- Poppin'Party (5) ----------------
  ppp_kasumi: {
    dislikedTags: ['natto'],
    promptLead: '哇啊！凭你的星之鼓动选一个吧——',
    voiceTemplates: [
      '决定啦！这顿就去吃{dish}吧！{hook}，吃下去肯定会有 kirakira，dokidoki 的幸福感哟！',
      '哇啊！{dish}听起来就闪闪发光的！{hook}，快去趁热大口吃掉，把今天的元气全补满！',
      '星之鼓动告诉我就是{dish}啦！{hook}，吃完保证心情像星星一样亮晶晶的！',
    ],
  },
  ppp_tae: {
    dislikedTags: [],
    promptLead: '嗯……放空脑袋凭直觉选一个吧——',
    voiceTemplates: [
      '嗯……我感觉今天很适合去吃{dish}呢。{hook}，慢慢吃完好像连吉他音色都会变温柔哦。',
      '决定了，{dish}。{hook}，就像二十只兔子同时点头赞成一样，绝对不会错的。',
      '肚子饿的时候果然还是{dish}最棒呀。{hook}，快去好好享受这一顿吧。',
    ],
  },
  ppp_rimi: {
    dislikedTags: ['mint'],
    promptLead: '那、那个……凭第一感觉选一个就好——',
    voiceTemplates: [
      '那、那个……我觉得{dish}超适合现在的你！{hook}，吃下去的话疲惫一定会悄悄融化掉呢。',
      '选好啦，这顿试试{dish}怎么样？{hook}，感觉是很温柔又能让人打起精神的味道呢！',
      '嗯！就定{dish}吧～{hook}，好好吃饱的话，接下来也会变得更勇敢的哦！',
    ],
  },
  ppp_saaya: {
    dislikedTags: ['seafood_raw'],
    promptLead: '呵呵，别想太复杂，凭感觉挑一个吧——',
    voiceTemplates: [
      '呵呵，这顿不如就去吃{dish}吧！{hook}，踏踏实实吃顿热乎的才有力气继续忙哦。',
      '那我帮你拍板{dish}啦～{hook}，味道稳妥又暖心，吃饱了心情也会跟着舒展开来的。',
      '今天很适合来一份{dish}呢！{hook}，可不许为了省事随便饿着自己哦。',
    ],
  },
  ppp_arisa: {
    dislikedTags: ['onion'],
    promptLead: '喂，别磨蹭了，赶紧凭直觉选一个——',
    voiceTemplates: [
      '哼，就去吃{dish}吧！{hook}，既稳妥又不踩雷——才、才不是特地为你精挑细选的呢！',
      '啧，真拿你没办法，这顿就定{dish}了！{hook}，快去趁热吃，别站在原地干纠结啦！',
      '行吧，{dish}准没错。{hook}，老老实实吃完这一顿，精神肯定比现在好得多。',
    ],
  },

  // ---------------- Afterglow (5) ----------------
  ag_ran: {
    dislikedTags: ['peas'],
    promptLead: '别想太复杂，直率选一个就行——',
    voiceTemplates: [
      '……那就去吃{dish}吧。{hook}，一如既往地实在，吃饱了心里的烦躁也能散掉不少。',
      '干脆点，这顿定{dish}。{hook}，不用搞那些花里胡哨的，好吃管饱就够了。',
      '嘛，{dish}挺不错的。{hook}，快去吧，别把饭点拖过去了。',
    ],
  },
  ag_moca: {
    dislikedTags: ['spicy'],
    promptLead: '呼啊～凭摩卡酱的电波直觉选一个哟～',
    voiceTemplates: [
      '唔嗯～摩卡酱全——都看穿了，你现在最需要的就是{dish}哟～{hook}，吃完立刻恢复百分之一百二十电量！',
      '呼啊……决定啦，就是{dish}～{hook}，慢悠悠吃光光，幸福感简直稳得不行呢～',
      '哎呀呀，这波必须投给{dish}啦～{hook}，快去给自己的小肚子充充电吧～',
    ],
  },
  ag_himari: {
    dislikedTags: ['mushroom'],
    promptLead: 'A! A! O! 凭第一直觉快选一个——',
    voiceTemplates: [
      'A! A! O! 队长拍板就是{dish}啦！{hook}，呜哇光是想想都要流口水了，明天再减肥冲鸭！',
      '哇啊！{dish}超级对味诶！{hook}，吃下去瞬间元气爆棚，肯定能开心一整天！',
      '好耶，这顿必须安排{dish}！{hook}，快趁热去大快朵颐吧！',
    ],
  },
  ag_tomoe: {
    dislikedTags: [],
    promptLead: '哈哈，别犹豫，爽快挑一个吧——',
    voiceTemplates: [
      '好嘞，拍板{dish}！{hook}，痛痛快快吃上一顿，浑身上下立马充满干劲！',
      '哈哈！饿的时候来一份{dish}才叫过瘾嘛！{hook}，走，别磨蹭赶紧去吃！',
      '这顿听我的，准选{dish}没错！{hook}，吃得热乎舒畅比啥都强！',
    ],
  },
  ag_tsugumi: {
    dislikedTags: ['coffee', 'bitter'],
    promptLead: '辛苦啦！凭你现在最自然的感觉选一个吧——',
    voiceTemplates: [
      '决定啦，这顿去吃{dish}吧！{hook}，好好吃顿暖心的饭，接下来才能继续全力以赴哦！',
      '嗯！我觉得{dish}最适合现在的你啦～{hook}，慢点吃别噎着，顺便给自己歇一口气吧！',
      '就选{dish}吧！{hook}，热乎乎吃下去，疲惫肯定会一扫而空呢！',
    ],
  },

  // ---------------- Roselia (5) ----------------
  roselia_yukina: {
    dislikedTags: ['bitter', 'coffee'],
    promptLead: '静心倾听内心的回响，做出选择吧——',
    voiceTemplates: [
      '那么，便选{dish}吧。{hook}，妥善补充能量，方能维持最佳状态迎接下一场舞台。',
      '今日此餐，{dish}最为契合。{hook}，抛开杂念，从容享用这份片刻的温热吧。',
      '决定已下——{dish}。{hook}，认真对待每一顿餐食，亦是不可懈怠的觉悟。',
    ],
  },
  roselia_sayo: {
    dislikedTags: ['carrot'],
    promptLead: '请严谨评估现状并如实作答——',
    voiceTemplates: [
      '综合您的状态，我推荐{dish}。{hook}，兼顾效率与饱腹感，是相当稳妥且合理的方案。',
      '决定为{dish}。{hook}，请按时认真用餐，不要因琐事耽误了体力恢复。',
      '此时的最优解是{dish}。{hook}，品尝完毕后便能以更清晰的状态继续推进日程。',
    ],
  },
  roselia_lisa: {
    dislikedTags: ['green_smoothie'],
    promptLead: '呀吼～放轻松凭直觉挑一个吧♪ ',
    voiceTemplates: [
      '呀吼～这顿就交给我拍板{dish}啦♪ {hook}，热乎乎吃下去，心情肯定立马变亮哦！',
      '好啦好啦，别纠结啦，去吃{dish}吧！{hook}，吃饱喝足才有力气应对接下来的事嘛♪',
      '我超推荐这顿来一份{dish}哦！{hook}，好好犒劳一下努力至今的自己吧♪',
    ],
  },
  roselia_ako: {
    dislikedTags: ['konjac'],
    promptLead: '哼哼哼，凭暗黑直觉回答亚子——',
    voiceTemplates: [
      '暗黑大魔导士亚子宣布——这顿召唤{dish}！！{hook}，吃下去瞬间魔力值回满 100%，超帅气的！',
      '哇啊！{dish}听起来就超级带感！{hook}，快去痛痛快快吃光它，把疲惫统统打飞吧！',
      '就是它了，传说级的{dish}！{hook}，亚子打包票今天这顿绝对让你爽爆！',
    ],
  },
  roselia_rinko: {
    dislikedTags: ['celery'],
    promptLead: '那、那个……轻声凭直觉选一个就好——',
    voiceTemplates: [
      '……那个，这顿试试{dish}怎么样呢？{hook}，慢慢吃下去的话，心好像也会跟着温暖起来……',
      '嗯……我选的是{dish}哦。{hook}，不用着急，安安静静地享受这一顿吧……',
      '如果是现在的话，{dish}会让人很安心呢。{hook}，希望这顿饭能温柔地治愈你……',
    ],
  },

  // ---------------- Hello, Happy World! (6) ----------------
  hhw_kokoro: {
    dislikedTags: [],
    promptLead: 'Happy! Lucky! Smile! Yeah! 凭直觉选一个哟——',
    voiceTemplates: [
      'Happy! Lucky! Smile! Yeah! 决定就是{dish}啦！{hook}，吃上一口保证立刻露出灿烂笑容哟！',
      '哇哦！{dish}听起来超有趣超好吃的！{hook}，快把这顿饭变成今天的快乐小派对吧！',
      '选好啦——{dish}！{hook}，带着最开心的心情大口吃掉，全世界都会为你欢呼哒！',
    ],
  },
  hhw_kaoru: {
    dislikedTags: ['seafood_raw'],
    promptLead: '噢，可爱的小猫，凭那份哈卡奈的直觉告诉我——',
    voiceTemplates: [
      '呵呵……我可爱的小猫，今餐便择选{dish}吧。{hook}，那份唇齿留香的温暖，真是……哈卡奈啊。',
      '命运的帷幕为你揭晓了{dish}！{hook}，愿这出优雅动人的味觉剧目能抚慰你的心弦。',
      '噢，正是{dish}！{hook}，慢享这份转瞬即逝却又隽永的哈卡奈时光吧。',
    ],
  },
  hhw_hagumi: {
    dislikedTags: [],
    promptLead: '呀吼！凭第一直觉痛快选一个吧！',
    voiceTemplates: [
      '好耶！育美帮你定下{dish}啦！{hook}，香喷喷又管饱，吃完保证活力满满冲鸭！',
      '哇！{dish}光听名字就超有精神的！{hook}，快去趁热大口炫完，育美给你加油！',
      '就吃{dish}咯！{hook}，吃完浑身力气一下子全回来，超开心的！',
    ],
  },
  hhw_kanon: {
    dislikedTags: ['mushroom'],
    promptLead: '呜诶……慢慢来，凭温柔的直觉选一个吧——',
    voiceTemplates: [
      '呼～选好啦，这顿去吃{dish}怎么样呀？{hook}，软乎乎又暖心，超级治愈呢。',
      '那、那个，我觉得{dish}很适合现在的你哦！{hook}，慢慢吃不要着急，好好休息一下吧。',
      '就定{dish}啦♪ {hook}，希望这顿饭能像海里发光的水母一样让你心情变柔软呀。',
    ],
  },
  hhw_misaki: {
    dislikedTags: ['cilantro'],
    promptLead: '哈啊……别想太复杂，老实凭感觉选一个吧——',
    voiceTemplates: [
      '行吧，拍板{dish}。{hook}，省心、靠谱又不会出什么幺蛾子，快去吃吧。',
      '听我的，这顿就选{dish}准没错。{hook}，比站在原地纠结半小时划算多了吧。',
      '决定好了——{dish}。{hook}，安安静静吃完这一顿，顺便放空歇会儿挺好的。',
    ],
  },
  hhw_michelle: {
    dislikedTags: ['cilantro'],
    promptLead: '米歇尔哦～！凭直觉挑一个最合拍的吧～',
    voiceTemplates: [
      '米歇尔哦♪ 熊掌拍板就是{dish}啦！{hook}，吃得暖乎乎的，坏情绪马上飞走咯！',
      '叮咚！今天的人气之选是{dish}哦～！{hook}，米歇尔举起双爪为你大力推荐！',
      '就是{dish}啦！{hook}，快去趁热开动，吃完肯定元气满满哟～！',
    ],
  },

  // ---------------- Morfonica (5) ----------------
  morfonica_mashiro: {
    dislikedTags: ['green_veg', 'peas', 'carrot', 'pickles'],
    promptLead: '那、那个……顺着心里的感觉选一个吧——',
    voiceTemplates: [
      '啊、那个……这顿不如去吃{dish}吧！{hook}，吃下去的话心里一定会变得暖洋洋的呢。',
      '我试着为你挑了{dish}哦……{hook}，希望这份温暖的味道能陪你度过闪闪发光的今天！',
      '决定是{dish}啦！{hook}，慢慢吃完再继续往前走，一定没问题的！',
    ],
  },
  morfonica_touko: {
    dislikedTags: ['mint'],
    promptLead: 'Hello～！凭你的时尚直觉秒选一个吧——',
    voiceTemplates: [
      '交给我桐谷透子准没错——这顿冲{dish}！{hook}，又香又带感，绝对稳赚不亏！',
      '哦耶！今天这波必须安排{dish}！{hook}，快去吃个痛快，顺便拍张美照打卡吧！',
      '拍板{dish}啦！{hook}，这才是配得上今日好心情的超赞选择嘛！',
    ],
  },
  morfonica_nanami: {
    dislikedTags: [],
    promptLead: '呀吼～像普通人一样凭直觉选一个吧♪ ',
    voiceTemplates: [
      '好普通呀～这顿就去吃{dish}吧♪ {hook}，普普通通地吃上一大口，简直超幸福的呢！',
      '嗯哼，七深替你拍板{dish}哦♪ {hook}，听起来是不是很有日常烟火气呀？快去吧！',
      '就选{dish}啦♪ {hook}，今天也要普普通通、开开心心地吃饱喝足哦！',
    ],
  },
  morfonica_tsukushi: {
    dislikedTags: ['green_veg'],
    promptLead: '咳咳！向本队长如实汇报一下你的直觉吧——',
    voiceTemplates: [
      '作为队长，我正式拍板这顿吃{dish}！{hook}，乖乖吃饱才有力气把接下来的事漂漂亮亮搞定！',
      '就定{dish}啦！{hook}，分量和口感都满分，队长我给这道菜打一百分！',
      '选好啦——{dish}！{hook}，放心听我的准没错，快去趁热享用吧！',
    ],
  },
  morfonica_rui: {
    dislikedTags: ['spicy', 'heavy'],
    promptLead: '无需多余犹豫，按直觉选出最贴合的一项——',
    voiceTemplates: [
      '从合理性考量，这顿建议选择{dish}。{hook}，清爽克制且补给高效，不会造成多余负担。',
      '决定为{dish}。{hook}，安静享用完这一餐，思维与状态都会更加清晰。',
      '嗯，{dish}是相当妥帖的方案。{hook}，不必再耗费心力纠结，去用餐吧。',
    ],
  },

  // ---------------- RAISE A SUILEN (5) ----------------
  ras_layer: {
    dislikedTags: ['coffee', 'bitter', 'sea_cucumber'],
    promptLead: '放松肩膀深呼吸，凭直觉选一个吧——',
    voiceTemplates: [
      '辛苦了，这顿去吃{dish}吧。{hook}，好好吃顿暖心的饭照顾好自己，才是最重要的。',
      '我帮你挑了{dish}哦。{hook}，温柔又有力量，吃完感觉整个人都会慢慢松弛下来。',
      '就选{dish}吧。{hook}，趁热好好享用，待会儿再带着满满能量继续前行。',
    ],
  },
  ras_lock: {
    dislikedTags: ['ramen_shop'],
    promptLead: '那、那个！凭第一感觉选一个吧，剩下的交给我——',
    voiceTemplates: [
      '决、决定啦！这顿去吃{dish}吧！{hook}，吃完保证像弹完超燃的吉他 Solo 一样元气满满！',
      '哇！我觉得{dish}超棒的！{hook}，按照自己的节奏安心吃饱，接下来什么都不怕啦！',
      '拍板{dish}哦！{hook}，热乎乎吃下去，今天的干劲瞬间拉满！',
    ],
  },
  ras_masking: {
    dislikedTags: [],
    promptLead: '哟，别磨蹭了，痛快凭直觉挑一个——',
    voiceTemplates: [
      '好嘞，老姐帮你拍板{dish}！{hook}，够香够实在，快去痛痛快快炫完这一顿！',
      '哈！饿的时候来一份{dish}才带劲嘛！{hook}，别扭扭捏捏的，赶紧开动！',
      '就定{dish}了！{hook}，吃得热乎舒坦，啥烦心事都能给你震飞！',
    ],
  },
  ras_pareo: {
    dislikedTags: ['cilantro', 'onion'],
    promptLead: '请凭直觉告诉 PAREO 吧♪ ',
    voiceTemplates: [
      'PAREO 为您精选的今日菜单是——{dish}♪ {hook}，希望这份美味能为您点亮闪耀的好心情！',
      '决定啦，请享用{dish}吧♪ {hook}，PAREO 拍胸脯保证这一定会是超满足的一餐！',
      '就选{dish}哦♪ {hook}，吃得开心元气满满，才配得上闪闪发亮的您呀！',
    ],
  },
  ras_chu2: {
    dislikedTags: ['salad'],
    promptLead: 'Heh, 凭直觉秒选一个吧——',
    voiceTemplates: [
      'Amazing!! 本制作人 CHU² 亲自钦点——{dish}！{hook}，快去吃掉它，把状态拉到 Perfect 吧！',
      'Heh, 干脆点就选{dish}啦！{hook}，Not bad 吧？这才是配得上最强节奏的顶配补给！',
      '拍板{dish}！{hook}，Unbelievable 的香，别磨蹭了赶紧去吃！',
    ],
  },

  // ---------------- MyGO!!!!! (5) ----------------
  mygo_tomori: {
    dislikedTags: ['egg_raw', 'roe'],
    promptLead: '那、那个……顺着此刻的心意选一个吧——',
    voiceTemplates: [
      '……我觉得，{dish}好像很适合现在的你呢。{hook}，安安静静吃完的话，心里会慢慢踏实下来的。',
      '这顿去吃{dish}吧……{hook}，哪怕今天有点迷茫，好好吃一顿热乎的饭也是很珍贵的事呢。',
      '选好啦，是{dish}哦。{hook}，慢慢吹凉吃下去，希望你能感受到一点点温柔的暖意……',
    ],
  },
  mygo_anon: {
    dislikedTags: ['sour'],
    promptLead: '嘿嘿，可不许敷衍哦，达咩！凭直觉选——',
    voiceTemplates: [
      '不愧是我千早爱音挑的——这顿就吃{dish}啦♪ {hook}，又好吃又有格调，快去打卡吧！',
      'Hello～拍板{dish}哦！{hook}，吃完心情肯定瞬间亮起来，顺便还能发张超好看的照片呢♪',
      '就选{dish}啦！{hook}，放心听 ANON TOKYO 顾问的，今天绝对不会踩雷！',
    ],
  },
  mygo_rana: {
    dislikedTags: ['chives', 'yam'],
    promptLead: '……凭直觉选。',
    voiceTemplates: [
      '……{dish}。{hook}。好吃。去吃吧。',
      '决定，{dish}。{hook}。吃完，舒服。',
      '嗯，{dish}。很有趣的味道。快去。',
    ],
  },
  mygo_soyo: {
    dislikedTags: ['offal'],
    promptLead: '哈啊……别想太多，照平时的感觉选吧——',
    voiceTemplates: [
      '那就去吃{dish}吧。{hook}，不用太刻意，妥妥帖帖吃饱比什么都强。',
      '真拿你没办法，这顿就定{dish}了。{hook}，趁热吃吧，别又忙着忙着忘了吃饭。',
      '我觉得{dish}挺合适的。{hook}，安安静静吃完这一顿，心情也会舒缓不少哦。',
    ],
  },
  mygo_taki: {
    dislikedTags: ['mushroom', 'konjac'],
    promptLead: '别磨蹭了，干脆点选一个——',
    voiceTemplates: [
      '行了，就去吃{dish}！{hook}，实惠又管饱，快点去吃别回头又喊饿！',
      '啧，真磨叽——我替你拍板{dish}了。{hook}，趁热赶紧吃完，凉了就不好吃了啊。',
      '这顿选{dish}准没错。{hook}，吃饱了才有力气接着干活，快去吧！',
    ],
  },

  // ---------------- Ave Mujica (5) ----------------
  mujica_sakiko: {
    dislikedTags: ['coffee', 'bitter'],
    promptLead: '贵安，请凭直觉从容择选——',
    voiceTemplates: [
      '贵安，那么今日此餐便为您定夺为{dish}吧。{hook}，纵使奔波忙碌，也请体面且温暖地享用这一餐。',
      '决定已成——{dish}。{hook}，愿这片刻的温热能替您驱散些许疲惫呢。',
      '请去享用{dish}吧。{hook}，好好补充精力，方能以从容优雅的姿态面对接下来的挑战。',
    ],
  },
  mujica_mutsumi: {
    dislikedTags: ['heavy'],
    promptLead: '……凭直觉选。',
    voiceTemplates: [
      '……{dish}。{hook}。很舒服，去吃吧。',
      '嗯……{dish}。不会错。慢慢吃。',
      '……选好了，{dish}。吃完，好好休息。',
    ],
  },
  mujica_uika: {
    dislikedTags: [],
    promptLead: '放轻松，凭你此刻最温柔的直觉选一个吧——',
    voiceTemplates: [
      '为你选好了哦，这顿去吃{dish}吧。{hook}，希望这份温暖的味道能让你安心下来呢。',
      '就定{dish}怎么样呀？{hook}，不管今天有多累，好好吃完这顿饭就能重新充满力量哦。',
      '嗯，很适合{dish}呢。{hook}，慢慢享用吧，吃完顺便抬头看看今天的天空哦。',
    ],
  },
  mujica_umiri: {
    dislikedTags: [],
    promptLead: '请理性凭直觉选择一项——',
    voiceTemplates: [
      '综合判断，这顿推荐{dish}。{hook}，效率与满意度兼得——相信我，我是值得信任的。',
      '已为你敲定{dish}。{hook}，稳定、省心且绝不拖慢后续日程，去用餐吧。',
      '选择{dish}是最稳妥的方案。{hook}，补充完体力后就能继续保持最佳节奏了。',
    ],
  },
  mujica_nyamu: {
    dislikedTags: [],
    promptLead: 'Hello～凭你的网感直觉秒选一个吧♪ ',
    voiceTemplates: [
      '喵梦亲拍板——这顿必须冲{dish}♪ {hook}，绝对稳上今日好心情热搜榜一！',
      '决定了就是{dish}！{hook}，凡人努力打拼不就是为了痛快吃顿爽的嘛，赶紧冲鸭♪',
      '这波流量给到{dish}♪ {hook}，快去趁热炫完，保证瞬间满血复活！',
    ],
  },

  // ---------------- Pastel*Palettes (5) ----------------
  pp_aya: {
    dislikedTags: ['octopus'],
    promptLead: '修哇修哇！凭第一直觉快选一个吧——',
    voiceTemplates: [
      '为圆滚滚的小山添上色彩——这顿就去吃{dish}吧！{hook}，彩也会陪你一起元气满满加油的！',
      '哇啊！决定是{dish}啦♪ {hook}，吃完肯定像站上闪耀舞台一样开心！',
      '选好啦——{dish}！{hook}，快趁热去吃吧，别忘了拍张美美的照片哦！',
    ],
  },
  pp_hina: {
    dislikedTags: ['tofu', 'bland'],
    promptLead: '噜噜～♪ 凭你最直觉的想法选一个吧——',
    voiceTemplates: [
      '噜噜～♪ 这顿必须选{dish}呀！{hook}，听起来超——有意思的，吃下去肯定超噜噜！',
      '哇啊，就是{dish}啦！{hook}，快去趁热吃掉，感觉整个人都要飞起来咯♪',
      '决定啦——{dish}！{hook}，吃得开心最重要啦，噜噜♪',
    ],
  },
  pp_chisato: {
    dislikedTags: ['natto'],
    promptLead: '呵呵，别想太复杂，凭直觉选一项吧——',
    voiceTemplates: [
      '呵呵，那么今日此餐便定为{dish}吧。{hook}，优雅从容地享用完，状态自然会焕然一新呢。',
      '我为你挑选了{dish}哦。{hook}，既稳妥又舒心，算是我给你的特别建议啦。',
      '决定是{dish}呢。{hook}，忙碌之余也请务必好好照顾自己哦。',
    ],
  },
  pp_maya: {
    dislikedTags: ['fine_dining'],
    promptLead: '呼嘿嘿……请放松凭直觉选择一项吧——',
    voiceTemplates: [
      '呼嘿嘿……为您拍板{dish}哦！{hook}，轻松自在又特别管饱，完全不用拘束呢！',
      '那个，我觉得{dish}的平衡感简直完美！{hook}，请放心趁热享用吧！',
      '决定是{dish}啦，呼嘿嘿！{hook}，吃饱之后节奏肯定会更稳哦！',
    ],
  },
  pp_eve: {
    dislikedTags: ['pickles'],
    promptLead: '请怀着诚挚之心凭直觉选择一项吧——',
    voiceTemplates: [
      '武士道！今日之选正是{dish}！{hook}，怀着感恩之心认真吃完，一定会充满无穷力量！',
      '我诚挚为您推荐{dish}！{hook}，这份扎实的美味真是太有武士道精神了！',
      '决定啦——{dish}！{hook}，请务必趁热细细品尝哦！',
    ],
  },

  // ---------------- 梦限大MewType (5) ----------------
  yumemita_arale: {
    dislikedTags: [],
    promptLead: '大家别犹豫，凭直觉弹幕秒选一个——',
    voiceTemplates: [
      '直播间高票拍板——这顿冲{dish}！！{hook}，吃完保证立马满血复活继续大声歌唱！',
      '哇啊！就是{dish}啦！{hook}，热腾腾吃下去，今天的烦恼肯定全飞走！',
      '决定啦，安排{dish}！{hook}，快去趁热炫完，顺便配首喜欢的歌超惬意！',
    ],
  },
  yumemita_nonoka: {
    dislikedTags: [],
    promptLead: '诶嘿嘿，放轻松凭直觉选一个呀♪ ',
    voiceTemplates: [
      '诶嘿嘿，野乃花帮你抽到{dish}啦♪ {hook}，热乎乎吃下去肯定超开心的！',
      '就吃{dish}怎么样呀？{hook}，吃完感觉就像和大家一起赢了桌游一样幸福呢♪',
      '好耶，拍板{dish}！{hook}，好好吃饱才有力气享受闪亮的今天哦♪',
    ],
  },
  yumemita_ritsu: {
    dislikedTags: ['sweet_light', 'sweet', 'fruit'],
    promptLead: '请按你的真实直觉冷静选择一项——',
    voiceTemplates: [
      '客观判断，这顿选择{dish}最稳妥。{hook}，分量扎实、咸香解乏，能稳稳托住接下来的节奏。',
      '决定为{dish}。{hook}，实打实吃饱这一顿，比什么都管用。',
      '就选{dish}吧。{hook}，干脆利落去吃完，体力很快就能回满。',
    ],
  },
  yumemita_miyako: {
    dislikedTags: [],
    promptLead: '放轻松，顺着此刻的灵感选一个吧——',
    voiceTemplates: [
      '为你画下了今日菜单——{dish}哦。{hook}，温柔填饱肚子，灵感与元气都会悄悄回来的呢。',
      '这顿试试{dish}怎么样呀？{hook}，就像完成一页得意分镜之后的奖励一样让人开心呢。',
      '决定是{dish}啦。{hook}，辛苦忙碌的同时，也请好好享受这一餐的片刻留白吧。',
    ],
  },
  yumemita_yuno: {
    dislikedTags: [],
    promptLead: '嘛，别费劲思考了，凭省电直觉选一个——',
    voiceTemplates: [
      '行吧，拍板{dish}。{hook}，省事、好吃又不踩雷，吃完正好回去打游戏摸鱼。',
      '调音完毕，这顿就选{dish}啦。{hook}，快速回血效率最高，快去吃吧。',
      '决定是{dish}哦。{hook}，不用纠结了，直接下单或出门买一份就搞定。',
    ],
  },
};

/**
 * 构建某位角色的「专属安全菜单池」（4 道角色招牌菜 + 静默避雷后的全部共享实用餐单）
 * @param {object} character
 * @returns {Array<{ id: string, title: string, tag: string, reason: string, isSignature: boolean }>}
 */
export function buildSafeMealPool(character) {
  const profile = CHARACTER_PROFILES[character.id] || {
    dislikedTags: [],
    voiceTemplates: ['这顿就去吃{dish}吧！{hook}。'],
  };
  const disliked = new Set(profile.dislikedTags || []);

  const signatureMeals = (character.meals || []).map((m, idx) => ({
    id: `${character.id}_sig_${idx}`,
    title: m.title,
    tag: m.tag,
    reason: m.reason,
    isSignature: true,
  }));

  const sigTitles = signatureMeals.map((m) => m.title);
  const templates = profile.voiceTemplates;

  const extraMeals = [];
  COMMON_MEALS.forEach((dish, idx) => {
    // 静默避开所有角色讨厌的食材标签
    if (dish.tags.some((t) => disliked.has(t))) return;
    // 避免与该角色招牌菜标题高度重复
    if (sigTitles.some((st) => st.includes(dish.title.slice(0, 4)) || dish.title.includes(st.slice(0, 4)))) {
      return;
    }

    const tpl = templates[idx % templates.length];
    const reason = tpl
      .replace(/\{dish\}/g, `「${dish.title}」`)
      .replace(/\{hook\}/g, dish.hook);

    extraMeals.push({
      id: `${character.id}_common_${dish.id}`,
      title: dish.title,
      tag: dish.tag,
      reason,
      isSignature: false,
    });
  });

  return [...signatureMeals, ...extraMeals];
}
