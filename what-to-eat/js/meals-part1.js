/**
 * 「今天吃啥」角色选餐库（上篇：21 位）
 * 包含：Poppin'Party (5) · Afterglow (5) · Roselia (5) · Hello, Happy World! (6)
 * 复用「元祖」41 位角色立绘，具体正餐保留具体、非正餐合理泛化，静默避雷
 */

export const MEAL_CHARACTERS_PART_1 = [
  // ======================== Poppin'Party (5) ========================
  {
    id: 'ppp_kasumi',
    name: '户山香澄',
    band: "Poppin'Party",
    role: 'Gt. & Vo.',
    image: '../fortune/assets/chars/ppp_kasumi.webp',
    accent: '#ff5c8a',
    greeting: '哇啊！肚子咕噜噜叫了吗？这顿交给我来帮你挑一个 kirakira，dokidoki 的大餐吧！',
    question: {
      type: 'choice',
      prompt: '现在你肚子里的星之鼓动是什么节奏？选一个最贴合的感觉！',
      options: ['超饿！想大口干饭', '想吃金黄酥脆的', '想吃暖呼呼滑溜溜的', '随便来点让人开心的'],
    },
    meals: [
      {
        title: '热腾腾白米饭配招牌热菜定食',
        tag: '元气干饭',
        reason: '没有什么是一碗冒着热气的白米饭配下饭菜解决不了的！大口扒饭的感觉简直 kirakira，dokidoki，吃完立马满血复活！',
      },
      {
        title: '现炸金黄薯条配芝士汉堡套餐',
        tag: '酥脆快乐',
        reason: '刚出锅嘎嘣脆的炸薯条配多汁汉堡，咬下去那一瞬间心跳都要砰砰直跳啦！趁热吃最棒哟！',
      },
      {
        title: '番茄酱画星星的松软蛋包饭',
        tag: '暖心治愈',
        reason: '软乎乎的金黄蛋皮盖在香喷喷的炒饭上，光是端上桌就让人两眼放光呢！今天也要元气满满哦！',
      },
      {
        title: '照烧鸡腿盖饭配热汤',
        tag: '香气满分',
        reason: '甜咸酱汁裹着嫩嫩的鸡腿肉浇在热米饭上，每一口都超级满足，排练完我能一口气炫完一大碗！',
      },
    ],
  },
  {
    id: 'ppp_tae',
    name: '花园多惠',
    band: "Poppin'Party",
    role: 'Gt.',
    image: '../fortune/assets/chars/ppp_tae.webp',
    accent: '#2c8ae6',
    greeting: '嗯……好像到饭点了呢。肚子饿了，一起去吃点实在的肉吧。',
    question: {
      type: 'text',
      prompt: '闭上眼睛想一秒——现在飘进你脑子里的第一个「香味」是什么？',
      placeholder: '比如：烤肉香、黄油香、汤香…',
      maxLength: 12,
    },
    meals: [
      {
        title: '滋滋冒油的铁板汉堡肉定食',
        tag: '肉食本命',
        reason: '切开会流肉汁的汉堡肉，配上一大碗白米饭，感觉二十只兔子都在胃里开心得蹦起来了呢。',
      },
      {
        title: '黑椒厚切牛肉铁板饭',
        tag: '大口吃肉',
        reason: '今天很适合痛痛快快吃顿肉哦。热乎乎拌开的时候香味超迷人，吃完手指弹吉他都更有劲了。',
      },
      {
        title: '暖乎乎的日式饭团配红豆甜汤',
        tag: '朴实暖胃',
        reason: '如果不想吃太油腻，扎实的三角饭团配一碗温热甜汤其实意外地绝配哦，慢慢嚼着很安心。',
      },
      {
        title: '日式炸鸡块咖喱盖饭',
        tag: '饱腹首选',
        reason: '嗯，把喜欢的炸鸡和咖喱放在同一个盘子里，就像把喜欢的和弦接在一起一样，绝对不会出错。',
      },
    ],
  },
  {
    id: 'ppp_rimi',
    name: '牛込里美',
    band: "Poppin'Party",
    role: 'Ba.',
    image: '../fortune/assets/chars/ppp_rimi.webp',
    accent: '#f06aa8',
    greeting: '那、那个……到吃饭时间了呢！要不要让我帮你挑一顿吃下去就能消除疲惫的美味？',
    question: {
      type: 'choice',
      prompt: '这顿饭，你更想偏重哪一种治愈感呢……？',
      options: ['松软暖暖的面包轻食', '香喷喷的大口吃肉', '来点甜丝丝的犒劳自己', '浓稠顺滑的暖胃主食'],
    },
    meals: [
      {
        title: '现烤面包配热浓汤简餐',
        tag: '烘焙治愈',
        reason: '刚烤好的松软面包配一碗暖呼呼的玉米浓汤，咬下去那一刻，今天的紧张和疲惫好像全都会融化掉呢！',
      },
      {
        title: '香烤五花肉 / 肥牛盖饭',
        tag: '元气补给',
        reason: '其实肚子真饿的时候，热乎乎的烤肉盖饭最管用啦！好好吃一顿肉，接下来才有力气继续加油哦。',
      },
      {
        title: '甜口烘焙轻食配热可可',
        tag: '甜蜜充电',
        reason: '要是现在刚好想吃点甜的，去买个夹心面包或巧克力味小点心配热饮当简餐，幸福感直接拉满呢！',
      },
      {
        title: '奶香培根奶油意面',
        tag: '浓郁顺滑',
        reason: '卷一口裹满温热奶油酱的意面，温柔又饱腹，吃完心情都会变得软绵绵的呢。',
      },
    ],
  },
  {
    id: 'ppp_saaya',
    name: '山吹沙绫',
    band: "Poppin'Party",
    role: 'Dr.',
    image: '../fortune/assets/chars/ppp_saaya.webp',
    accent: '#f2a43b',
    greeting: '欢迎光临～忙了半天肚子肯定饿了吧，这顿先别随便糊弄，挑顿热乎的吃吧。',
    question: {
      type: 'choice',
      prompt: '看你现在的胃口，下面哪种节奏最合你心意呀？',
      options: ['爽快带点蒜香的面食', '拉丝满满的芝士热菜', '刚出炉的面包简餐', '省心又暖胃的家常定食'],
    },
    meals: [
      {
        title: '经典蒜香辣椒意大利面',
        tag: '招牌最爱',
        reason: '橄榄油炒出淡淡蒜香再带一丁点微辣，清爽又开胃！这可是我自己最常点的一道，包你越吃越香哦。',
      },
      {
        title: '拉丝芝士番茄鸡肉焗饭',
        tag: '奶香满足',
        reason: '刚从烤箱端出来、表面微焦还会拉丝的芝士焗饭，趁热挖一大勺吹凉再吃，整个人都会暖起来呢。',
      },
      {
        title: '现烤芝士盐面包配南瓜浓汤',
        tag: '面包房风味',
        reason: '如果今天不想吃太撑，挑两款刚出炉的咸口面包配一碗热浓汤，简单却特别治愈呀。',
      },
      {
        title: '热乎乎的日式炸猪排定食',
        tag: '踏实饱腹',
        reason: '酥脆猪排配热米饭和味噌汤，踏踏实实吃饱才有力气应对接下来的事嘛，可不许为了省事饿肚子哦。',
      },
    ],
  },
  {
    id: 'ppp_arisa',
    name: '市谷有咲',
    band: "Poppin'Party",
    role: 'Key.',
    image: '../fortune/assets/chars/ppp_arisa.webp',
    accent: '#9966e8',
    greeting: '哈？连这顿吃什么都要我替你拿主意啊……啧，行吧，看在顺路的份上帮你挑一个。',
    question: {
      type: 'choice',
      prompt: '快选！你现在是想老老实实吃饱，还是想偷个懒吃点轻快的？',
      options: ['想吃清爽低负担的', '快给我来碗管饱盖饭', '正餐顺便来份小甜品', '热乎乎的家常味道'],
    },
    meals: [
      {
        title: '温泉蛋照烧鸡肉杂粮碗',
        tag: '清爽均衡',
        reason: '别老是胡吃海塞的，偶尔吃碗杂粮饭配嫩鸡肉和水煮蛋，既管饱又没负担——这、这只是常识建议而已！',
      },
      {
        title: '日式寿喜烧肥牛盖饭',
        tag: '稳妥管饱',
        reason: '甜咸口牛肉配一颗流心温泉蛋拌进热米饭里，方便省事还绝对不会踩雷，快去吃吧。',
      },
      {
        title: '简约定食配饭后冰凉甜品',
        tag: '口嫌体正直',
        reason: '先老老实实把正餐吃完，然后顺手买份蜜豆或者冰甜品当奖励……偶尔犒劳自己一下又没什么大不了的。',
      },
      {
        title: '暖胃鸡肉乌冬面套餐',
        tag: '热汤舒坦',
        reason: '热腾腾的清汤乌冬配个小配菜，吃起来舒坦不腻人，比你站在街上干纠结半小时强多了吧。',
      },
    ],
  },

  // ======================== Afterglow (5) ========================
  {
    id: 'ag_ran',
    name: '美竹兰',
    band: 'Afterglow',
    role: 'Gt. & Vo.',
    image: '../fortune/assets/chars/ag_ran.webp',
    accent: '#e03e52',
    greeting: '……到饭点了啊。与其在这儿犹豫不决，不如干脆定下来直接去吃。',
    question: {
      type: 'text',
      prompt: '别想太复杂，随口说一个此刻最戳你的口感（比如酥、暖、甜、香）？',
      placeholder: '写下一个口感词…',
      maxLength: 10,
    },
    meals: [
      {
        title: '炭火烤肉定食配热汤',
        tag: '干脆痛快',
        reason: '一如既往，饿的时候吃顿热乎的烤肉最实在。没什么花里胡哨的，吃饱了心情自然就稳了。',
      },
      {
        title: '咖啡馆意面简餐配微苦甜点',
        tag: '沉稳惬意',
        reason: '找家安静点的店吃份热简餐，饭后再配一块不腻人的黑巧甜点……嘛，偶尔这样慢慢吃也挺不错的。',
      },
      {
        title: '浓郁酱油拉面加溏心蛋',
        tag: '热乎直率',
        reason: '趁热嗦完一碗热汤面，额头微微出点汗，一天的烦躁差不多也能跟着散掉一半。',
      },
      {
        title: '铁板黑椒牛肉盖饭',
        tag: '利落管饱',
        reason: '分量扎实、上菜也快，懒得挑花眼的时候点这个准没错。快去吧，别饿过头了。',
      },
    ],
  },
  {
    id: 'ag_moca',
    name: '青叶摩卡',
    band: 'Afterglow',
    role: 'Gt.',
    image: '../fortune/assets/chars/ag_moca.webp',
    accent: '#18a88d',
    greeting: '呼啊……到补充能量的神圣时间了哟～摩卡酱来帮你挑一顿香喷喷的好吃的吧～',
    question: {
      type: 'choice',
      prompt: '唔嗯～现在想用哪一种姿态迎接这顿饭呢～？',
      options: ['香喷喷的烘焙面包简餐', '暖呼呼不用费劲嚼的', '想大口吃香浓主食', '慢悠悠配饮料吃一顿'],
    },
    meals: [
      {
        title: '现烤香浓咖喱面包配热汤简餐',
        tag: '面包之魂',
        reason: '外皮酥脆、咬开暖呼呼的招牌面包配一碗热汤，摩卡酱宣布吃完立刻恢复百分之一百二十的电量哟～',
      },
      {
        title: '奶油白酱培根焗饭',
        tag: '软绵满足',
        reason: '用勺子一挖一大口，奶香十足还完全不用费力气，简直是为懒洋洋的今天量身定做的美食呢～',
      },
      {
        title: '烘焙坊厚切三明治套餐',
        tag: '轻松惬意',
        reason: '松软吐司夹着满满嫩蛋和火腿，配一杯热牛奶或奶茶，一边发呆一边吃最舒服啦～',
      },
      {
        title: '香甜照烧肥牛滑蛋饭',
        tag: '丝滑管饱',
        reason: '滑溜溜的鸡蛋裹着嫩牛肉浇在热饭上，呼噜呼噜几口就能吃完，幸福感超稳的哦～',
      },
    ],
  },
  {
    id: 'ag_himari',
    name: '上原绯玛丽',
    band: 'Afterglow',
    role: 'Ba. & Leader',
    image: '../fortune/assets/chars/ag_himari.webp',
    accent: '#ff7898',
    greeting: 'Hello～！干饭也要有气势！减肥什么的从明天再开始，今天就由队长帮你挑好吃的吧！',
    question: {
      type: 'tap',
      prompt: '先跟我一起喊「A! A! O!」把食欲点燃！3 秒内疯狂连点，看看你现在有多饿！',
      duration: 3,
      tapLabel: 'A! A! O! 开饭！',
      tapSubLabel: '连点释放干饭元气！',
    },
    meals: [
      {
        title: '热乎盖饭配便利店新品小甜品',
        tag: '快乐加倍',
        reason: 'A! A! O! 先吃顿扎实的盖饭垫饱肚子，顺路再拎一个便利店限定的布丁或巧克力甜品，明天再开始减肥绝对不迟！',
      },
      {
        title: '人气番茄肉酱芝士意面',
        tag: '高颜值满足',
        reason: '酸酸甜甜的番茄肉酱撒满芝士粉，看起来超有食欲，吃下去瞬间元气爆棚啦！',
      },
      {
        title: '甜口芝士轻食配热可可',
        tag: '少女心充电',
        reason: '如果现在嘴馋想吃点甜丝丝的，不如直接挑家可爱的小店来份甜口轻食配热饮，开心最重要嘛！',
      },
      {
        title: '脆皮炸鸡配香喷喷炒饭',
        tag: '人气王道',
        reason: '外酥里嫩的炸鸡配粒粒分明的炒饭，呜哇光是想想口水都要流下来了，冲就完事啦！',
      },
    ],
  },
  {
    id: 'ag_tomoe',
    name: '宇田川巴',
    band: 'Afterglow',
    role: 'Dr.',
    image: '../fortune/assets/chars/ag_tomoe.webp',
    accent: '#c82848',
    greeting: '哟！肚子饿了吧？别磨蹭了，痛痛快快定一顿吃得浑身舒畅的大餐！',
    question: {
      type: 'tap',
      prompt: '哈哈！像敲商店街和太鼓一样，在 3 秒内痛快连击，敲出你这顿饭的豪迈气势！',
      duration: 3,
      tapLabel: '咚！咚！敲响饭点！',
      tapSubLabel: '痛快连点，决定大餐！',
    },
    meals: [
      {
        title: '商店街招牌豚骨酱油拉面',
        tag: '灵魂本命',
        reason: '哈哈！不管什么时候，一碗浓香热腾腾的豚骨酱油拉面下肚才叫痛快！记得加颗溏心蛋和叉烧！',
      },
      {
        title: '大份炭火烤鸡排盖饭',
        tag: '豪爽管饱',
        reason: '大块焦香多汁的鸡排铺满米饭，一口肉一口饭吃得满头微汗，干完活吃这个最过瘾了！',
      },
      {
        title: '铁板日式炒面配炸鸡',
        tag: '祭典风味',
        reason: '铁板炒出来的酱香炒面再配几块热炸鸡，像逛完祭典一样开心满足，走，立刻去吃！',
      },
      {
        title: '热腾腾的牛肉寿喜锅定食',
        tag: '暖身过瘾',
        reason: '咕嘟咕嘟冒着热气的牛肉锅配白米饭，吃完整个人都暖烘烘的，特别适合好好犒劳自己！',
      },
    ],
  },
  {
    id: 'ag_tsugumi',
    name: '羽泽鸫',
    band: 'Afterglow',
    role: 'Key.',
    image: '../fortune/assets/chars/ag_tsugumi.webp',
    accent: '#ee9248',
    greeting: '辛苦啦！欢迎来到羽泽咖啡店～忙完正事一定要好好吃顿暖心的饭哦！',
    question: {
      type: 'choice',
      prompt: '这顿饭想在什么样的氛围里慢慢享用呢？',
      options: ['咖啡店暖心简餐', '松软滑嫩的蛋包饭', '家常暖胃热乎饭菜', '轻食顺便来块小蛋糕'],
    },
    meals: [
      {
        title: '咖啡店招牌奶油蘑菇意面配奶茶',
        tag: '咖啡馆风味',
        reason: '暖呼呼的意面配一杯加满牛奶和糖的香甜热饮，慢慢吃完正好给努力了一整天的自己充充电！',
      },
      {
        title: '半熟滑蛋咖喱蛋包饭',
        tag: '元气满满',
        reason: '金灿灿的滑蛋淋上温柔的微甜咖喱，吃完感觉又可以元气满满地继续努力啦！',
      },
      {
        title: '暖心家常照烧鸡腿定食',
        tag: '营养均衡',
        reason: '有主食有热菜还有一碗热汤，踏踏实实吃完这一顿，下午或晚上都会更有精神哦。',
      },
      {
        title: '烘焙轻食简餐配一块戚风蛋糕',
        tag: '甜蜜犒劳',
        reason: '如果今天稍微有点累，吃份温和的简餐再配一块松软的小蛋糕，甜丝丝的味道最能打起精神啦！',
      },
    ],
  },

  // ======================== Roselia (5) ========================
  {
    id: 'roselia_yukina',
    name: '凑友希那',
    band: 'Roselia',
    role: 'Vo. & Leader',
    image: '../fortune/assets/chars/roselia_yukina.webp',
    accent: '#8c3ad8',
    greeting: '饮食亦是维持最佳状态的重要一环。既然拿不定主意，便听从我的建议吧。',
    question: {
      type: 'choice',
      prompt: '此刻的你，需要哪一种补给来维持巅峰状态？',
      options: ['温润雅致的清淡定食', '柔和暖胃的西式炖菜', '安静优雅的轻食茶点', '不刺激的清爽热汤面'],
    },
    meals: [
      {
        title: '清淡雅致的日式烤鱼定食',
        tag: '从容优雅',
        reason: '味道纯净、没有多余的杂念，配上一碗热味噌汤，能让你在用餐后迅速恢复沉稳的节奏。',
      },
      {
        title: '白酱奶油鸡肉炖菜配软面包',
        tag: '温润暖胃',
        reason: '温热柔和的口感对嗓子和肠胃都很友好。……顺带一提，吃完配一杯温热的蜂蜜茶会非常舒适。',
      },
      {
        title: '精致西式轻食配温热蜂蜜茶',
        tag: '舒缓身心',
        reason: '不必刻意勉强自己吃得过饱，一份恰到好处的轻食配甘甜热茶，便足以抚平疲惫。',
      },
      {
        title: '清汤鸡丝乌冬面',
        tag: '纯净暖身',
        reason: '清澄温热的汤底最能让人静下心来。好好吃完，然后继续朝你的目标前进吧。',
      },
    ],
  },
  {
    id: 'roselia_sayo',
    name: '冰川纱夜',
    band: 'Roselia',
    role: 'Gt.',
    image: '../fortune/assets/chars/roselia_sayo.webp',
    accent: '#0d9eb8',
    greeting: '您好。按时用餐是高效自律的基础，请尽快做出决定，不要耽误接下来的日程。',
    question: {
      type: 'choice',
      prompt: '综合考虑时间效率与体力消耗，您更倾向以下哪一项方案？',
      options: ['均衡稳妥的日式定食', '偶尔放纵一下的汉堡薯条', '利落省时的面食套餐', '高蛋白肉类盖饭'],
    },
    meals: [
      {
        title: '营养均衡的日式生姜烧肉定食',
        tag: '高效稳妥',
        reason: '主食、蛋白质与热汤搭配得一丝不苟，既能迅速补充体力，又不会造成午后犯困，是最稳妥的选择。',
      },
      {
        title: '现炸金黄薯条配鸡肉汉堡',
        tag: '秘密补糖',
        reason: '……咳，偶尔选择一次快餐，是为了迅速补充热量与糖分，绝非懈怠。趁热吃吧，薯条凉了会影响口感。',
      },
      {
        title: '干净利落的天妇罗荞麦面',
        tag: '精准省时',
        reason: '出餐迅速、味道清爽不油腻，能帮您完美把控接下来的时间安排。',
      },
      {
        title: '炭烤照烧鸡排饭',
        tag: '体力补给',
        reason: '扎实的肉类搭配热米饭，能为您接下来数小时的专注提供充足能量，请认真享用。',
      },
    ],
  },
  {
    id: 'roselia_lisa',
    name: '今井莉莎',
    band: 'Roselia',
    role: 'Ba.',
    image: '../fortune/assets/chars/roselia_lisa.webp',
    accent: '#e04258',
    greeting: '呀吼～纠结吃什么对吧？交给我吧，保证挑一顿暖胃又贴心的好饭给你♪',
    question: {
      type: 'choice',
      prompt: '跟我说说，现在更想吃哪一种氛围的料理呀？',
      options: ['暖心家常和食', '热乎乎的炖煮锅物', '人气西式简餐', '正餐顺便配点小点心'],
    },
    meals: [
      {
        title: '暖胃家常和食定食（筑前煮/卤肉风）',
        tag: '家的味道',
        reason: '其实越是累的时候，越想吃一口炖得入味又暖心的家常菜配热米饭呀，吃完整个人都松下来了呢♪',
      },
      {
        title: '热腾腾的关东煮配饭团或乌冬',
        tag: '温柔暖身',
        reason: '吸满高汤的萝卜、豆腐和鸡蛋，暖手又暖胃，不管中午还是晚上吃都超治愈的哦！',
      },
      {
        title: '照烧鸡腿滑蛋盖饭',
        tag: '百搭不踩雷',
        reason: '嫩滑的鸡蛋配甜咸鸡腿肉，看着就让人胃口大开！快去趁热吃，不许为了忙活饿着自己哦。',
      },
      {
        title: '番茄意面简餐配曲奇小甜点',
        tag: '温柔犒劳',
        reason: '吃份热乎乎的意面，最后配两块香酥小饼干和热红茶，这就是最棒的充电仪式感啦♪',
      },
    ],
  },
  {
    id: 'roselia_ako',
    name: '宇田川亚子',
    band: 'Roselia',
    role: 'Dr.',
    image: '../fortune/assets/chars/roselia_ako.webp',
    accent: '#d8288a',
    greeting: '哼哼哼……空腹的黑暗魔力正在觉醒！快让暗黑大魔导士亚子为你召唤最帅气的肉食盛宴吧！',
    question: {
      type: 'tap',
      prompt: '快在 3 秒内疯狂连击蓄力，把今天的「吃肉魔力值」拉到最高吧！！',
      duration: 3,
      tapLabel: '觉醒！吃肉魔力！',
      tapSubLabel: '连点召唤超帅气大餐！',
    },
    meals: [
      {
        title: '炽焰炭烤牛肉盖饭',
        tag: '超帅肉食',
        reason: '烤肉！满满的烤肉！咬下去瞬间魔力值直接回满 100%，这简直是暗黑骑士级别的顶级补给呀！',
      },
      {
        title: '金黄脆皮炸鸡定食',
        tag: '酥脆暴击',
        reason: '咔嚓咔嚓超带感的炸鸡配热米饭，亚子每次打完副本最想吃的就是这个，超——级香！',
      },
      {
        title: '厚切芝士炸猪排饭',
        tag: '双重暴击',
        reason: '酥脆猪排里面还藏着流心芝士，切开的一瞬间帅爆了！大口吃掉把坏情绪统统打飞吧！',
      },
      {
        title: '豪华双拼肉食铁板烧',
        tag: '狂欢大餐',
        reason: '牛肉和鸡排双剑合璧，在铁板上滋滋作响的样子超酷的！今天必须狠狠犒劳自己一顿！',
      },
    ],
  },
  {
    id: 'roselia_rinko',
    name: '白金燐子',
    band: 'Roselia',
    role: 'Key.',
    image: '../fortune/assets/chars/roselia_rinko.webp',
    accent: '#6f6ea8',
    greeting: '那、那个……到吃饭的时间了呢……请让我轻声为你推荐一顿温柔暖胃的饭菜吧……',
    question: {
      type: 'text',
      prompt: '如果现在能安安静静坐下来吃一顿，你心里最想要的是「暖呼呼」还是「清清爽爽」的感觉呢？',
      placeholder: '写下一个此刻想吃的关键词…',
      maxLength: 12,
    },
    meals: [
      {
        title: '奶油玉米浓汤配松软黄油面包',
        tag: '温柔暖胃',
        reason: '……温热香甜的浓汤配软软的面包，慢慢吃下去的话，心好像也会跟着安静温暖起来呢……',
      },
      {
        title: '滑嫩鸡肉亲子丼',
        tag: '柔和治愈',
        reason: '软软滑滑的鸡蛋裹着嫩鸡肉，味道很温和不刺鼻，吃起来让人觉得特别安心……',
      },
      {
        title: '清淡日式热乌冬面',
        tag: '安静暖身',
        reason: '热腾腾的汤面不需要想太多，一小口一小口慢慢吃，就能把刚才消耗的精力好好补回来哦。',
      },
      {
        title: '西式蛋饼轻食配一杯热牛奶',
        tag: '轻柔补给',
        reason: '如果不太想吃太重口的东西，来份松软的轻食再捧一杯热牛奶……这样度过饭点也很幸福呢。',
      },
    ],
  },

  // ======================== Hello, Happy World! (6) ========================
  {
    id: 'hhw_kokoro',
    name: '弦卷心',
    band: 'Hello, Happy World!',
    role: 'Vo. & Leader',
    image: '../fortune/assets/chars/hhw_kokoro.webp',
    accent: '#f5a61a',
    greeting: 'Happy! Lucky! Smile! Yeah! 吃饭可是让全世界露出笑容的魔法时刻哟！',
    question: {
      type: 'tap',
      prompt: '太有趣啦！在 3 秒内一起开心拍手，把最让人笑出来的美味召唤到桌子上吧！',
      duration: 3,
      tapLabel: '拍手召唤大餐！',
      tapSubLabel: '连点开启今日美食游行！',
    },
    meals: [
      {
        title: '色彩缤纷的豪华蛋包饭拼盘',
        tag: '笑容满分',
        reason: 'Happy! Lucky! Smile! Yeah! 金黄蛋包饭配小香肠和炸虾，端上来就像游乐园巡游一样热闹，看一眼就能笑出来！',
      },
      {
        title: '芝士拉丝披萨配小吃拼盘',
        tag: '派对气氛',
        reason: '能拉出超长芝士丝的披萨超有趣的呀！不管是一个人开心炫还是拉朋友一起分享，都会变成盛大派对哦！',
      },
      {
        title: '热气腾腾的日式咖喱炸鸡饭',
        tag: '活力满满',
        reason: '香喷喷的咖喱配酥脆炸鸡，每一口都充满干劲！吃完保证整个人闪闪发光哟！',
      },
      {
        title: '丰盛自选多拼定食',
        tag: '什么都想要',
        reason: '既然每一样都看起来那么好吃，那就选个什么都能尝一点的丰盛拼盘吧！幸福就是不用做选择题呀！',
      },
    ],
  },
  {
    id: 'hhw_kaoru',
    name: '濑田薰',
    band: 'Hello, Happy World!',
    role: 'Gt.',
    image: '../fortune/assets/chars/hhw_kaoru.webp',
    accent: '#9c4ad8',
    greeting: '呵呵……我可爱的小猫，饥饿正是品尝佳肴最美的序章。今餐便由我为你择选吧。',
    question: {
      type: 'text',
      prompt: '噢，可爱的小猫啊，此刻哪种味道能令你心头微颤、觉得无比「哈卡奈」呢？',
      placeholder: '写下一个令你心动的味道…',
      maxLength: 12,
    },
    meals: [
      {
        title: '热腾腾的招牌味噌汤配日式定食',
        tag: '反差真爱',
        reason: '咳、虽说葡萄汁与西餐颇具风情，但一碗热气氤氲的味噌汤配朴实热饭……那份直抵灵魂的温暖，真是哈卡奈啊。',
      },
      {
        title: '红酒番茄慢炖牛肉意面',
        tag: '剧场浪漫',
        reason: '浓郁深沉的酱汁宛如舞台上的华美幕布，配上一杯冰爽葡萄汁，岂非一出优雅绝伦的味觉剧目？',
      },
      {
        title: '香煎鸡排配奶油土豆泥简餐',
        tag: '王子之选',
        reason: '外焦里嫩的鸡排佐以绵密细腻的土豆泥，优雅而饱腹，正配得上闪耀的你呀，可爱的小猫。',
      },
      {
        title: '暖胃盐烤鱼配热茶泡饭',
        tag: '隽永余韵',
        reason: '简单却余韵悠长，恰如莎士比亚笔下最温柔的十四行诗——慢享这份哈卡奈的片刻宁静吧。',
      },
    ],
  },
  {
    id: 'hhw_hagumi',
    name: '北泽育美',
    band: 'Hello, Happy World!',
    role: 'Ba.',
    image: '../fortune/assets/chars/hhw_hagumi.webp',
    accent: '#ff7b3b',
    greeting: '呀吼！肚子饿得咕咕叫了吧？育美这就给你挑一顿喷香管饱的好吃的！',
    question: {
      type: 'tap',
      prompt: '冲呀！3 秒内疯狂连点，像冲刺跑向北泽肉店一样冲向今天的美味吧！',
      duration: 3,
      tapLabel: '冲向干饭终点！',
      tapSubLabel: '快速连点，育美给你加油！',
    },
    meals: [
      {
        title: '现炸金黄可乐饼配香浓咖喱饭',
        tag: '商店街招牌',
        reason: '刚出锅外酥里糯的可乐饼浸在热乎乎的咖喱里，育美光闻到香味就能一口气吃两大盘！',
      },
      {
        title: '大份厚切炸猪排咖喱',
        tag: '能量爆棚',
        reason: '跑完步打完球吃这个最爽啦！大口咬下脆脆的猪排，感觉浑身力气一下子全回来咯！',
      },
      {
        title: '热腾腾的肥牛洋葱盖饭',
        tag: '直球好吃',
        reason: '香甜多汁的牛肉铺得满满当当，拌着热米饭呼噜呼噜吃完，保准开心得想跳起来！',
      },
      {
        title: '烤鸡肉串配热乎炒饭',
        tag: '热闹解馋',
        reason: '有肉又有饭，吃起来热热闹闹超级过瘾！快趁热开动吧！',
      },
    ],
  },
  {
    id: 'hhw_kanon',
    name: '松原花音',
    band: 'Hello, Happy World!',
    role: 'Dr.',
    image: '../fortune/assets/chars/hhw_kanon.webp',
    accent: '#34b8b0',
    greeting: '呜诶……幸好找到了超好吃的小店没有迷路！让我帮你挑一顿软乎乎又治愈的美味吧。',
    question: {
      type: 'choice',
      prompt: '这顿饭，你更想躲进哪一种温柔的小角落里慢慢吃呢？',
      options: ['有蛋糕香气的咖啡厅轻食', '暖呼呼的奶香焗饭', '松软甜甜的早午餐松饼', '温和顺口的热汤简餐'],
    },
    meals: [
      {
        title: '甜品咖啡厅的暖心轻食配红茶',
        tag: '温柔下午',
        reason: '点一份精致的三明治或咸派轻食，配一壶香香的热红茶，饭后再吃口小甜品，超级治愈呀。',
      },
      {
        title: '海鲜白酱奶油焗饭',
        tag: '软糯暖胃',
        reason: '热乎乎、奶香浓郁的焗饭，像水母在暖流里慢慢飘着一样舒服，吃完整个人都放松下来啦。',
      },
      {
        title: '松软舒芙蕾松饼早午餐',
        tag: '云朵甜口',
        reason: '如果今天想吃点甜丝丝的轻食，摇摇晃晃的松软松饼配水果和淡奶油，简直是小天使级别的幸福呢！',
      },
      {
        title: '番茄鸡蛋热汤面配小蛋糕',
        tag: '暖心双拼',
        reason: '先喝一口酸甜暖胃的热汤，最后再吃块甜甜的小点心收尾，平淡又特别让人安心哦。',
      },
    ],
  },
  {
    id: 'hhw_misaki',
    name: '奥泽美咲',
    band: 'Hello, Happy World!',
    role: 'DJ (代理人)',
    image: '../fortune/assets/chars/hhw_misaki.webp',
    accent: '#3086d6',
    greeting: '哈啊……纠结吃什么确实挺费神的。行吧，我按性价比和省心程度帮你拍个板。',
    question: {
      type: 'choice',
      prompt: '别想太花哨了，老实选一个你现在最看重的条件吧：',
      options: ['性价比高、不排队', '热乎管饱、绝不踩雷', '能安安静静坐着放空', '随便快点解决'],
    },
    meals: [
      {
        title: '家庭餐厅经典汉堡排套餐',
        tag: '靠谱本命',
        reason: '性价比高、味道稳定、还能安安静静坐着喝饮料放空，不用应付任何莫名其妙的突发状况，最省心了。',
      },
      {
        title: '经典日式猪排滑蛋盖饭',
        tag: '稳妥扎实',
        reason: '出餐快又管饱，热乎乎吃下去什么烦恼都能先放一边，普通人的日常幸福也就这样了吧。',
      },
      {
        title: '招牌番茄蛋包饭配玉米汤',
        tag: '不踩雷之选',
        reason: '基本每家店都做得挺稳，热腾腾的也不用动脑子挑配菜，点这个肯定不会后悔。',
      },
      {
        title: '热乎鸡排意面套餐',
        tag: '省心满足',
        reason: '有肉有主食，点一份直接搞定，吃完还能早点回去歇着，多划算。',
      },
    ],
  },
  {
    id: 'hhw_michelle',
    name: '米歇尔',
    band: 'Hello, Happy World!',
    role: 'DJ & 吉祥物',
    image: '../fortune/assets/chars/hhw_michelle.webp',
    accent: '#ff70b8',
    greeting: '米歇尔哦～！毛茸茸的粉色大熊来帮你决定今天的美味大餐啦！',
    question: {
      type: 'tap',
      prompt: '米歇尔哦～！3 秒内跟米歇尔击掌拍拍，看看熊掌能拍出哪道人气美食！',
      duration: 3,
      tapLabel: '拍拍熊掌选大餐！',
      tapSubLabel: '连点跟米歇尔击掌！',
    },
    meals: [
      {
        title: '游乐园风芝士热狗汉堡套餐',
        tag: '欢乐氛围',
        reason: '米歇尔哦♪ 咬一口热乎乎的汉堡和薯角，就像在游乐园广场看花车巡游一样开心，烦恼全飞走啦！',
      },
      {
        title: '大人也能点的豪华儿童风拼盘',
        tag: '童心满分',
        reason: '炸虾、汉堡肉、蛋包饭全都在一个大盘子里插着小旗子，谁说长大了就不能吃这么快乐的套餐呀！',
      },
      {
        title: '香喷喷的日式炸鸡咖喱饭',
        tag: '元气补给',
        reason: '热气腾腾的咖喱配脆脆炸鸡，吃完保证比穿着玩偶服跳完整场 Live 还有精神哟！',
      },
      {
        title: '拉丝芝士焗通心粉',
        tag: '软乎乎治愈',
        reason: '软糯糯的通心粉裹着厚厚奶酪，吃起来暖乎乎又幸福，米歇尔举起双爪大力推荐！',
      },
    ],
  },
];
