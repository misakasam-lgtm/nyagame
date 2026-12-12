/**
 * 「今天吃啥」角色选餐库（下篇：20 位）
 * 包含：Morfonica (5) · RAISE A SUILEN (5) · MyGO!!!!! (5) · Ave Mujica (5)
 * 与上篇合计严格 41 位角色
 */

export const MEAL_CHARACTERS_PART_2 = [
  // ======================== Morfonica (5) ========================
  {
    id: 'morfonica_mashiro',
    name: '仓田真白',
    band: 'Morfonica',
    role: 'Vo.',
    image: '../fortune/assets/chars/morfonica_mashiro.webp',
    accent: '#5a8ee8',
    greeting: '啊、那个……到吃饭的时间了呢。让我试着为你挑一顿暖呼呼、吃起来很安心的美味吧！',
    question: {
      type: 'choice',
      prompt: '那、那个……下面哪一种香气最能让你觉得「今天也值得好好吃一顿」呢？',
      options: ['慢炖得软烂的肉汤香', '奶香浓稠的烩饭和汤', '松软甜甜的蛋包饭', '香脆又省心的烤肉饭'],
    },
    meals: [
      {
        title: '热乎乎的日式炖牛肉配白米饭',
        tag: '温暖本命',
        reason: '炖得软烂浓香的牛肉浇在热米饭上，每一口都暖呼呼的……只要吃上这一口，刚才胡思乱想的不安好像都会消失呢！',
      },
      {
        title: '番茄牛肉烩饭配玉米浓汤',
        tag: '酸甜开胃',
        reason: '酸酸甜甜的酱汁特别下饭，再配一碗暖胃浓汤，哪怕原本没什么胃口也能轻松吃光哦。',
      },
      {
        title: '半熟滑蛋日式蛋包饭',
        tag: '软绵治愈',
        reason: '像云朵一样软乎乎的蛋包饭，光看着就觉得心情变亮啦，慢慢吃完再继续加油吧！',
      },
      {
        title: '奶油芝士鸡肉焗通心粉',
        tag: '香浓暖心',
        reason: '温热浓郁的奶香味特别有童话里冬日小屋的感觉，一口下去整个人都变得暖洋洋的呢。',
      },
    ],
  },
  {
    id: 'morfonica_touko',
    name: '桐谷透子',
    band: 'Morfonica',
    role: 'Gt.',
    image: '../fortune/assets/chars/morfonica_touko.webp',
    accent: '#ee4c70',
    greeting: 'Hello～！干饭怎么能将就？让我桐谷透子帮你挑一顿又香又超潮的美味吧！',
    question: {
      type: 'choice',
      prompt: '凭第一直觉选！这顿饭你想走哪种路线？',
      options: ['香气扑鼻的铁板炒面', '拍照超上镜的网红简餐', '芝士拉丝的热辣锅物', '解馋的街头人气小吃'],
    },
    meals: [
      {
        title: '酱香铁板日式炒面加半熟蛋',
        tag: '反差真爱',
        reason: '别看我平时总研究高定穿搭，其实饿极了最让人欲罢不能的就是热腾腾的酱香炒面啦！拌开蛋黄绝了！',
      },
      {
        title: '高颜值网红芝士部队锅',
        tag: '拉丝暴击',
        reason: '热气腾腾一锅端上来，泡面裹着拉丝芝士和午餐肉，拍照发动态点赞蹭蹭涨，吃起来也超爽！',
      },
      {
        title: '人气拌面配香酥脆炸鸡',
        tag: '潮流快吃',
        reason: '拌匀了每一根面条都挂满酱汁，再配几块热腾腾炸鸡，既省事又过瘾，这才是超赞的流行吃法嘛！',
      },
      {
        title: '潮流咖啡厅招牌早午餐拼盘',
        tag: '出片满分',
        reason: '光线好、摆盘超有格调的早午餐拼盘，吃得开心还能顺便拍张美照打卡，简直一举两得！',
      },
    ],
  },
  {
    id: 'morfonica_nanami',
    name: '广町七深',
    band: 'Morfonica',
    role: 'Ba.',
    image: '../fortune/assets/chars/morfonica_nanami.webp',
    accent: '#ee7288',
    greeting: '呀吼～我只是个普普通通的美食向导广町七深哦♪ 来看看今天吃什么最「普通」最开心吧～',
    question: {
      type: 'choice',
      prompt: '选一个听起来最像「普通人」今天会想吃的口味吧♪',
      options: ['火辣辣过瘾的重口味', '街头人气小吃配甜品', '想尝尝没吃过的新品', '经典热乎乎的家常拌饭'],
    },
    meals: [
      {
        title: '火辣过瘾的麻辣香锅 / 激辣咖喱',
        tag: '重口解压',
        reason: '哇，红彤彤香辣过瘾的一大份端上来，是不是超「普通」超解压呀♪ 吃得额头冒汗才最痛快呢！',
      },
      {
        title: '川味水煮牛肉配白米饭',
        tag: '下饭神器',
        reason: '又麻又辣又嫩的牛肉配上热乎米饭，普通地吃上两大碗绝对不是问题哦♪',
      },
      {
        title: '街边人气甜咸可丽饼配热小吃',
        tag: '普通逛吃',
        reason: '放学或下班后顺手买份咸口可丽饼配点街边热小吃，这就是普通女高中生最幸福的日常呢♪',
      },
      {
        title: '菜单上没点过的「当季限定新品」',
        tag: '猎奇彩蛋',
        reason: '既然纠结吃什么，干脆走进最近的一家店直接点海报上最新奇的那款限定款吧，说不定会挖到宝哦♪',
      },
    ],
  },
  {
    id: 'morfonica_tsukushi',
    name: '二叶筑紫',
    band: 'Morfonica',
    role: 'Dr. & Leader',
    image: '../fortune/assets/chars/morfonica_tsukushi.webp',
    accent: '#ee77a0',
    greeting: '咳咳！作为队长，照顾好大家的每一顿饭也是职责所在！这顿就交给我来拍板吧！',
    question: {
      type: 'choice',
      prompt: '请从本队长精挑细选的路线里选一个最合胃口的吧！',
      options: ['香浓暖胃的家常咖喱', '酥脆喷香的肉排定食', '滑溜溜的芝士蛋包饭', '正餐顺便配个甜甜圈'],
    },
    meals: [
      {
        title: '家常浓香牛肉咖喱饭',
        tag: '队长力荐',
        reason: '土豆炖得沙沙绵绵、酱汁浓香的家常咖喱饭，吃下去瞬间充满干劲！这可是我心里的绝对王道！',
      },
      {
        title: '金黄脆皮鸡排咖喱蛋包饭',
        tag: '双倍满足',
        reason: '酥脆鸡排配上滑蛋和咖喱，分量和口感都满分！队长我给这道菜打一百分！',
      },
      {
        title: '热乎乎的照烧汉堡排定食',
        tag: '靠谱正餐',
        reason: '肉汁满满又非常下饭，乖乖把这顿吃饱，接下来不管什么安排都能漂漂亮亮搞定！',
      },
      {
        title: '暖胃意面简餐配糖霜甜甜圈',
        tag: '甜蜜收尾',
        reason: '吃完正餐再顺手买一个粉粉的甜甜圈当饭后甜点，努力生活的人本来就该好好奖励自己嘛！',
      },
    ],
  },
  {
    id: 'morfonica_rui',
    name: '八潮瑠唯',
    band: 'Morfonica',
    role: 'Vn.',
    image: '../fortune/assets/chars/morfonica_rui.webp',
    accent: '#3e9c8c',
    greeting: '浪费时间在选餐上效率太低。既然交给我了，便选一顿清爽、克制且合理的餐食吧。',
    question: {
      type: 'choice',
      prompt: '从效率与体感出发，选择最符合你此刻状态的一项：',
      options: ['微饿，想要清爽无负担', '想喝一碗干净暖胃的热汤', '需要均衡扎实的清淡定食', '清淡简餐配一点温和甜汤'],
    },
    meals: [
      {
        title: '清淡暖胃的日式茶泡饭定食',
        tag: '清爽克制',
        reason: '不会给肠胃造成多余负担，温润清淡的茶汤能让人保持头脑清晰，是非常理性的选择。',
      },
      {
        title: '清汤菌菇鸡丝乌冬面',
        tag: '干净舒坦',
        reason: '调味恰到好处、丝毫不油腻。安静吃完这一碗，效率反而会比吃得太撑更高。',
      },
      {
        title: '简约日式照烧鱼定食',
        tag: '均衡精准',
        reason: '蛋白质与主食比例恰当，既能满足体力需求，又保留了食材原本的清雅风味。',
      },
      {
        title: '清爽轻食简餐配一碗温热红豆甜汤',
        tag: '含蓄治愈',
        reason: '清淡简餐之后，喝一小碗温热甘甜的红豆年糕汤或红豆汤……嗯，偶尔补充一点温和的糖分并无不妥。',
      },
    ],
  },

  // ======================== RAISE A SUILEN (5) ========================
  {
    id: 'ras_layer',
    name: 'LAYER',
    band: 'RAISE A SUILEN',
    role: 'Ba. & Vo.',
    image: '../fortune/assets/chars/ras_layer.webp',
    accent: '#cc283c',
    greeting: '辛苦了，先放松一下肩膀吧。饿着肚子可唱不出好声音，这顿让我陪你挑个暖心的。',
    question: {
      type: 'choice',
      prompt: '先凭直觉挑一个此刻最让你安心的搭配方向吧。（苦咖啡什么的，我先替你划掉咯。）',
      options: ['暖呼呼的西式浓汤简餐', '慢炖入味的牛肉盖饭', '温热治愈的汤面', '轻食配一杯温热甜饮'],
    },
    meals: [
      {
        title: '西式奶油浓汤配烤鸡肉简餐',
        tag: '温柔治愈',
        reason: '喝一口热腾腾的浓汤再吃点嫩烤鸡肉，整个人都会慢慢松弛下来。好好照顾自己才是最重要的。',
      },
      {
        title: '慢炖红酒牛肉盖饭',
        tag: '沉稳饱腹',
        reason: '炖得醇厚入味的牛肉浇在热米饭上，温柔又有力量，吃完感觉浑身都充满了安全感。',
      },
      {
        title: '暖胃豚骨清汤拉面',
        tag: '热汤抚慰',
        reason: '忙完一阵子来碗热乎乎的汤面，汤头温润不呛人，趁热吃下去特别舒坦。',
      },
      {
        title: '烘焙轻食配加满蜂蜜的热牛奶',
        tag: '暖心充电',
        reason: '如果今天不太想吃太沉重的正餐，一份暖暖的三明治或简餐配杯蜂蜜热牛奶，甜蜜又贴心哦。',
      },
    ],
  },
  {
    id: 'ras_lock',
    name: 'LOCK',
    band: 'RAISE A SUILEN',
    role: 'Gt.',
    image: '../fortune/assets/chars/ras_lock.webp',
    accent: '#78b824',
    greeting: '诶、诶诶？！让我来决定这顿吃什么吗？！交、交给我吧，我一定会拼命挑出最棒的！',
    question: {
      type: 'tap',
      prompt: '只要拿起吉他我就什么都不怕了！3 秒内疯狂扫弦连点，扫出今天的元气大餐吧！',
      duration: 3,
      tapLabel: '吉他扫弦开饭！',
      tapSubLabel: '连点释放 LOCK 的干饭能量！',
    },
    meals: [
      {
        title: '热腾腾的日式乌冬面配炸天妇罗',
        tag: '安心暖胃',
        reason: '滑溜溜的热乌冬配脆脆天妇罗，可以按自己的节奏慢慢吃完全不紧张，吃完超有干劲的！',
      },
      {
        title: '香喷喷的肥牛滑蛋盖饭',
        tag: '打工人补给',
        reason: '在 LiveHouse 打完最忙的一波工之后吃一大碗热盖饭，幸福得眼泪都要掉下来啦！',
      },
      {
        title: '暖呼呼的烤红薯配热汤轻食',
        tag: '甜糯治愈',
        reason: '如果现在不太饿或者想吃点暖手的小食，买个焦香流蜜的烤红薯配热汤饭团，超级香甜满足哦！',
      },
      {
        title: '招牌猪排定食配红豆甜点',
        tag: '满分奖励',
        reason: '先大口吃饱酥脆猪排饭，饭后再吃个红豆鲷鱼烧或者红豆点心收尾，太幸福了！',
      },
    ],
  },
  {
    id: 'ras_masking',
    name: 'MASKING',
    band: 'RAISE A SUILEN',
    role: 'Dr.',
    image: '../fortune/assets/chars/ras_masking.webp',
    accent: '#d69e18',
    greeting: '哟！饭点到了还愣着干嘛？别磨磨蹭蹭的，让老姐给你敲定一顿够劲的！',
    question: {
      type: 'tap',
      prompt: '哈！3 秒内狠狠敲击鼓面，敲出你这顿最想炫的硬核美味！',
      duration: 3,
      tapLabel: '狠狠敲响开饭鼓！',
      tapSubLabel: '狂野连点，决定大餐！',
    },
    meals: [
      {
        title: '超浓叉烧拉面加双倍溏心蛋',
        tag: '硬核灵魂',
        reason: '拉面才是摇滚人的灵魂美食啊！热汤配厚切叉烧狠狠炫完一碗，啥烦恼都给你震飞！',
      },
      {
        title: '浓香蔬菜咖喱配炸猪排',
        tag: '痛快管饱',
        reason: '大块炖煮蔬菜配香浓咖喱再来份脆猪排，分量够足味道够正，吃完浑身带劲！',
      },
      {
        title: '豪爽铁板炙烤牛肉饭',
        tag: '大口吃肉',
        reason: '滋滋冒香的大片牛肉配热米饭，干脆利落绝不扭捏，趁热赶紧开动吧！',
      },
      {
        title: '热乎定食配一块草莓奶油蛋糕',
        tag: '反差甜心',
        reason: '吃饱正餐顺手买块草莓瑞士卷或者小蛋糕……喂、不准笑啊！吃点甜的补充体力怎么了！',
      },
    ],
  },
  {
    id: 'ras_pareo',
    name: 'PAREO',
    band: 'RAISE A SUILEN',
    role: 'Key.',
    image: '../fortune/assets/chars/ras_pareo.webp',
    accent: '#f06ea8',
    greeting: 'PAREO 随时待命♪ 能够为您挑选今日菜单真是莫大的荣幸，请交给 PAREO 吧！',
    question: {
      type: 'choice',
      prompt: '请凭直觉挑选一种此刻最让您心动的用餐风格吧♪',
      options: ['酥脆清爽的炸猪排定食', '配色超漂亮的精致便当', '香喷喷的铁板炒饭', '仪式感满满的西式简餐'],
    },
    meals: [
      {
        title: '爽口卷心菜丝配酥脆炸猪排定食',
        tag: '黄金绝配',
        reason: '现炸酥脆的猪排配上脆甜爽口的卷心菜丝解腻，每一口都恰到好处，PAREO 拍胸脯大力推荐哦♪',
      },
      {
        title: '颜值满分的日式精致便当定食',
        tag: '赏心悦目',
        reason: '主菜、配菜和米饭都摆得像舞台灯光一样缤纷漂亮，光看一眼就能让心情闪闪发光呢♪',
      },
      {
        title: '鲜虾滑蛋黄金炒饭',
        tag: '香喷喷暖胃',
        reason: '炒得金黄松散、香气扑鼻的炒饭配一碗热汤，简单却充满用心料理的幸福感哦！',
      },
      {
        title: '主厨风鸡排意面配热红茶',
        tag: '优雅补给',
        reason: '就像为重要演出补充能量一样，丰盛又美味，请安心享受这份闪耀的用餐时光吧♪',
      },
    ],
  },
  {
    id: 'ras_chu2',
    name: 'CHU²',
    band: 'RAISE A SUILEN',
    role: 'DJ & Producer',
    image: '../fortune/assets/chars/ras_chu2.webp',
    accent: '#089ee0',
    greeting: 'Heh! 连吃什么都要本天才制作人 CHU² 亲自监制？行吧，给你安排个 Amazing 的顶配大餐！',
    question: {
      type: 'tap',
      prompt: 'Unbelievable! 选个饭磨磨蹭蹭干嘛！3 秒内跟着节拍疯狂打碟，DROP 出你的最强菜单！',
      duration: 3,
      tapLabel: 'DJ 打碟！DROP 菜单！',
      tapSubLabel: '狂点锁定 CHU² 认证大餐！',
    },
    meals: [
      {
        title: '霸气厚切炙烤牛排饭',
        tag: '肉食巅峰',
        reason: 'Amazing!! 肉香四溢的厚切炙烤牛肉铺满整碗，这才是配得上世界最强级别的顶配能量补给！',
      },
      {
        title: '美式双层芝士牛肉汉堡套餐',
        tag: '满血暴击',
        reason: '厚实多汁的牛肉饼加双层融化芝士，咬下去直接飙升多巴胺！Unbelievable 的过瘾，快去吃！',
      },
      {
        title: '黑椒嫩牛柳意面',
        tag: '节奏拉满',
        reason: '浓香黑椒裹着弹牙意面和嫩牛柳，干脆利落又够味，吃完马上恢复 Perfect 状态！',
      },
      {
        title: '铁板烤肉双拼盖饭',
        tag: '肉量爆表',
        reason: '哼，吃草怎么可能有力气改变世界？今天给我老老实实大口吃肉就对了，Not bad 吧！',
      },
    ],
  },

  // ======================== MyGO!!!!! (5) ========================
  {
    id: 'mygo_tomori',
    name: '高松灯',
    band: 'MyGO!!!!!',
    role: 'Vo.',
    image: '../fortune/assets/chars/mygo_tomori.webp',
    accent: '#5a8ec8',
    greeting: '那、那个……肚子饿了吗？如果不知道吃什么的话，可以让我陪你一起慢慢选吗……？',
    question: {
      type: 'choice',
      prompt: '现在看着窗外或桌角，你心里更想要哪一种温暖呢……？',
      options: ['朴素安心的手握饭团配热汤', '撒满海苔的家常拌饭', '像雨伞一样轻柔的热茶泡饭', '冒着白气的软乎乎热汤面'],
    },
    meals: [
      {
        title: '手握海苔饭团配暖呼呼味噌汤',
        tag: '朴素安心',
        reason: '脆脆的调味海苔包着温热的米饭，再配一碗热味噌汤……虽然很普通，但吃下去心里会慢慢踏实下来呢。',
      },
      {
        title: '海苔拌饭配家常暖心小菜',
        tag: '温柔日常',
        reason: '撒上香香的拌饭料和海苔，配两样热乎小菜，不需要多豪华，这样安安静静吃饱就已经很幸福了。',
      },
      {
        title: '清爽热茶泡饭套餐',
        tag: '轻柔暖胃',
        reason: '如果今天觉得有点累、不想费劲嚼东西，温热的茶泡饭就像下雨天撑起的一把伞，轻轻把胃暖起来。',
      },
      {
        title: '软乎乎的清汤乌冬面',
        tag: '温暖治愈',
        reason: '冒着白气的汤面慢慢吹凉吃下去，迷茫和疲惫好像也能跟着热气一起散掉一点点呢……',
      },
    ],
  },
  {
    id: 'mygo_anon',
    name: '千早爱音',
    band: 'MyGO!!!!!',
    role: 'Gt.',
    image: '../fortune/assets/chars/mygo_anon.webp',
    accent: '#ff7b96',
    greeting: 'Hello～！干饭当然要选又好吃又出片的啦！交给 ANON TOKYO 时尚顾问准没错♪',
    question: {
      type: 'choice',
      prompt: '嘿嘿，今天这顿饭你更想走哪一种高颜值路线？（随便糊弄可不行哦，达咩！）',
      options: ['漂亮出片的甜口轻食', '烟熏三文鱼人气西餐', '网红咖啡厅早午餐', '热乎芝士人气意面'],
    },
    meals: [
      {
        title: '高颜值甜口轻食 / 漂亮下午茶简餐',
        tag: '出片首选',
        reason: '偶尔就是要去吃点漂漂亮亮的甜口轻食或者奶油松饼嘛！拍张照发圈点赞绝对破百，心情瞬间亮起来♪',
      },
      {
        title: '烟熏三文鱼奶油意面 / 轻食碗',
        tag: '时髦本命',
        reason: '咸香软嫩的烟熏三文鱼配意面或温热轻食碗，听起来就超级时尚超有品味吧！不愧是我推荐的♪',
      },
      {
        title: '网红咖啡厅招牌早午餐套餐',
        tag: '精致氛围',
        reason: '滑蛋、烤吐司、烤肠和热拿铁摆满一盘，坐在落地窗边慢悠悠吃完，感觉整个人都在发光呢！',
      },
      {
        title: '芝士瀑布番茄鸡肉焗饭',
        tag: '人气必点',
        reason: '颜值高又热乎管饱，一勺下去拉出超长芝士丝，又好吃又好玩，今天绝对不会踩雷啦！',
      },
    ],
  },
  {
    id: 'mygo_rana',
    name: '要乐奈',
    band: 'MyGO!!!!!',
    role: 'Gt.',
    image: '../fortune/assets/chars/mygo_rana.webp',
    accent: '#4fb872',
    greeting: '……肚子饿了。吃饭。',
    question: {
      type: 'choice',
      prompt: '……想吃热的，还是甜的？',
      options: ['嗦一碗荞麦面', '想吃点甜的配轻食', '热乎乎的汤面', '简单吃饱就行'],
    },
    meals: [
      {
        title: '清爽热乎（或冰凉）日式荞麦面',
        tag: '猫猫最爱',
        reason: '荞麦面。……嗯，好吃。呼噜呼噜吃完，正好去晒太阳。',
      },
      {
        title: '抹茶风甜品配一份暖心轻食',
        tag: '抹茶能量',
        reason: '先随便吃点热的垫垫肚子。然后，吃抹茶甜品。满分。',
      },
      {
        title: '简单热汤面加炸天妇罗',
        tag: '直接暖胃',
        reason: '热乎的，香。不用想太多，吃就对了。',
      },
      {
        title: '烤饭团配热味噌汤',
        tag: '省事饱腹',
        reason: '外皮脆脆的，暖手。吃完继续干活，或者打盹。',
      },
    ],
  },
  {
    id: 'mygo_soyo',
    name: '长崎爽世',
    band: 'MyGO!!!!!',
    role: 'Ba.',
    image: '../fortune/assets/chars/mygo_soyo.webp',
    accent: '#e0a22e',
    greeting: '哈啊……怎么连吃什么都要问我啊。算了，别饿着肚子发呆了，照我说的去吃吧。',
    question: {
      type: 'choice',
      prompt: '这顿饭，你是想清清淡淡地吃，还是想吃顿暖和实在的？',
      options: ['暖胃的番茄蔬菜汤简餐', '清爽优雅的西式轻食', '热乎乎的和风定食', '温和意面配一杯红茶'],
    },
    meals: [
      {
        title: '意式番茄蔬菜浓汤配烤法棍简餐',
        tag: '暖胃首选',
        reason: '温热酸甜的蔬菜汤配外脆里软的面包，喝下去特别舒缓暖胃。……我自己平时也常吃这个，挺不错的。',
      },
      {
        title: '和风菌菇鸡肉茶泡饭定食',
        tag: '清淡妥帖',
        reason: '没什么油腻负担，安安静静吃完就能继续忙正事。不用勉强自己吃太重口，这样刚刚好。',
      },
      {
        title: '清炒海鲜意面配热红茶',
        tag: '从容舒心',
        reason: '味道清爽有层次，吃完再喝一口热红茶解腻，整个人都会跟着平静下来哦。',
      },
      {
        title: '烤鸡胸牛油果温沙拉轻食碗',
        tag: '轻盈自在',
        reason: '如果今天没怎么活动、不想吃得太撑，点一份温热的轻食碗配点主食，既体面又舒服。',
      },
    ],
  },
  {
    id: 'mygo_taki',
    name: '椎名立希',
    band: 'MyGO!!!!!',
    role: 'Dr.',
    image: '../fortune/assets/chars/mygo_taki.webp',
    accent: '#7862b0',
    greeting: '哈？到点还不吃饭磨蹭什么呢？快点挑一个吃饱，别回头又喊没力气。',
    question: {
      type: 'tap',
      prompt: '别想那么多了！3 秒内按节奏连点，让我直接给你拍板一顿实在的！',
      duration: 3,
      tapLabel: '干脆点！定菜单！',
      tapSubLabel: '连点结束纠结！',
    },
    meals: [
      {
        title: '大碗招牌牛肉盖饭加温泉蛋',
        tag: '干脆管饱',
        reason: '出餐快、分量实诚、热乎乎拌开几分钟就能搞定。别挑三拣四的，吃饱了才有力气干活！',
      },
      {
        title: '浓香豚骨叉烧拉面',
        tag: '热乎解乏',
        reason: '忙得头疼的时候来一碗热汤拉面最管用。趁热快吃，面坨了就不好吃了啊。',
      },
      {
        title: '铁板酱油炒饭配太阳蛋',
        tag: '实惠喷香',
        reason: '锅气十足、粒粒分明，再戳破上面的半熟煎蛋拌着吃——啧，绝对不会让你失望的。',
      },
      {
        title: '家常热菜定食顺带一份冰凉杏仁豆腐',
        tag: '隐藏甜品',
        reason: '先老老实实把正餐吃完，然后顺手买份冰冰凉凉的杏仁豆腐或布丁当饭后甜点……别盯着我看，快去买！',
      },
    ],
  },

  // ======================== Ave Mujica (5) ========================
  {
    id: 'mujica_sakiko',
    name: '丰川祥子',
    band: 'Ave Mujica',
    role: 'Key. & Leader',
    image: '../fortune/assets/chars/mujica_sakiko.webp',
    accent: '#5c80cc',
    greeting: '贵安。纵使日常奔波忙碌，也请务必认真对待每一顿餐食。今日便由我为您定夺吧。',
    question: {
      type: 'choice',
      prompt: '贵安。请凭直觉告诉我，此刻您更向往哪一种片刻的休憩？',
      options: ['优雅暖胃的西式炖菜', '精致简餐配醇香红茶', '安静体面的意面套餐', '轻盈早午餐配饭后甜点'],
    },
    meals: [
      {
        title: '红酒慢炖牛肉配软面包与热红茶',
        tag: '优雅暖心',
        reason: '醇厚温润的慢炖牛肉配一壶热红茶，既能驱散一整天的疲惫，也不失应有的体面与从容。',
      },
      {
        title: '黑松露奶油意面配热红茶',
        tag: '精致片刻',
        reason: '香气克制而高级，慢慢享用完这一盘，便能重新整理好心情迎接接下来的挑战了呢。',
      },
      {
        title: '英式茶室精致早午餐轻食拼盘',
        tag: '从容格调',
        reason: '烤吐司、滑蛋与暖胃热汤搭配得井井有条。纵然时间紧迫，也请允许自己拥有这片刻的松弛吧。',
      },
      {
        title: '暖心西式简餐配一块丝滑黑巧甜点',
        tag: '温柔慰藉',
        reason: '认真吃完正餐后，用一小块微甜丝滑的巧克力甜点收尾，偶尔犒劳辛苦的自己也是理所应当的呢。',
      },
    ],
  },
  {
    id: 'mujica_mutsumi',
    name: '若叶睦',
    band: 'Ave Mujica',
    role: 'Gt.',
    image: '../fortune/assets/chars/mujica_mutsumi.webp',
    accent: '#5ca474',
    greeting: '……吃饭。嗯，我可以帮你选。',
    question: {
      type: 'tap',
      prompt: '……3 秒内，轻点几下就好。剩下的，我来选。',
      duration: 3,
      tapLabel: '……轻点选餐',
      tapSubLabel: '随心意点几下就好',
    },
    meals: [
      {
        title: '清爽黄瓜鸡丝凉拌面',
        tag: '清新爽口',
        reason: '……脆脆的黄瓜，配凉面。很清爽，不腻。好吃。',
      },
      {
        title: '简单清淡的白粥 / 茶泡饭配小菜',
        tag: '温和清淡',
        reason: '……胃累的时候，吃这个。很安静，很舒服。',
      },
      {
        title: '清爽蔬菜嫩鸡轻食碗',
        tag: '自然轻盈',
        reason: '……新鲜的菜，配嫩鸡肉。不会太重口，刚刚好。',
      },
      {
        title: '清汤日式素面 / 乌冬',
        tag: '安静暖胃',
        reason: '……热乎乎的。慢慢吃完，好好休息。',
      },
    ],
  },
  {
    id: 'mujica_uika',
    name: '三角初华',
    band: 'Ave Mujica',
    role: 'Vo. & Gt.',
    image: '../fortune/assets/chars/mujica_uika.webp',
    accent: '#d89e38',
    greeting: '你好呀，辛苦了。就算再忙也别忘记好好吃饭哦，让我为你挑一顿让人安心的味道吧。',
    question: {
      type: 'choice',
      prompt: '选一种此刻最让你觉得温柔安心的画面，我来帮你配一顿最合拍的饭吧：',
      options: ['像吹着海风一样清爽的素面', '温柔踏实的照烧烤鱼定食', '安神暖胃的清淡茶泡饭', '带着清香的简约海鲜意面'],
    },
    meals: [
      {
        title: '清爽素面配酥脆天妇罗',
        tag: '海岛风味',
        reason: '细滑爽口的素面配一点热乎天妇罗，这种简单朴素的味道，总能让人浮躁的心慢慢安静下来呢。',
      },
      {
        title: '家乡风味照烧烤鱼定食',
        tag: '温柔暖胃',
        reason: '外皮微焦、鱼肉细嫩的烤鱼配热米饭和清汤，像吹着温柔的海风一样让人踏实又治愈。',
      },
      {
        title: '清淡海鲜茶泡饭',
        tag: '安神轻食',
        reason: '温润的汤汁轻轻泡开米饭，哪怕今天有点疲惫没胃口，也能温柔地吃得干干净净哦。',
      },
      {
        title: '橄榄油香蒜海鲜意面',
        tag: '清香治愈',
        reason: '带着淡淡橄榄油香气的清炒意面，清爽不厚重，吃完刚好可以抬头看看今晚的星星呢。',
      },
    ],
  },
  {
    id: 'mujica_umiri',
    name: '八幡海铃',
    band: 'Ave Mujica',
    role: 'Ba.',
    image: '../fortune/assets/chars/mujica_umiri.webp',
    accent: '#3c788a',
    greeting: '你好。选餐效率直接关系到接下来的日程安排，把决定交给我吧——我是值得信任的。',
    question: {
      type: 'choice',
      prompt: '基于你当前的时间与体力预算，选择最合理的一项：',
      options: ['高效经典的炒面配煎蛋', '五分钟上桌的牛肉盖饭', '营养均衡的快捷定食', '热乎顺口的亲子丼'],
    },
    meals: [
      {
        title: '盖着半熟荷包蛋的日式炒面',
        tag: '高效本命',
        reason: '戳破半熟煎蛋拌进炒面里，碳水和蛋白质一步到位，补充体力的效率最高。相信我，我是值得信任的。',
      },
      {
        title: '极速招牌牛肉盖饭配冰饮',
        tag: '精准省时',
        reason: '从点单到吃完只需十五分钟，味道稳定零失误，完全不会打乱你后面的任何计划。',
      },
      {
        title: '鸡肉滑蛋亲子丼套餐',
        tag: '稳妥靠谱',
        reason: '热乎、均衡、价格合理，既能迅速回血又不会太油腻，是很理性的日常选择。',
      },
      {
        title: '烤鲭鱼 / 照烧鸡腿快捷定食',
        tag: '均衡补给',
        reason: '有菜有肉有热汤，保证你在接下来的几小时里始终维持稳定输出。顺便配瓶喜欢的饮料吧。',
      },
    ],
  },
  {
    id: 'mujica_nyamu',
    name: '祐天寺若麦',
    band: 'Ave Mujica',
    role: 'Dr.',
    image: '../fortune/assets/chars/mujica_nyamu.webp',
    accent: '#b8427c',
    greeting: 'Hello 大家～元气满满的喵梦亲来拯救你的饭点选择困难症啦♪ 今天吃点够爽的！',
    question: {
      type: 'tap',
      prompt: '镜头打开！3 秒内疯狂双击屏幕，让喵梦亲看看今天的热搜爆款菜单花落谁家！',
      duration: 3,
      tapLabel: '双击点赞选爆款！♥',
      tapSubLabel: '狂点锁定今日热搜美食！',
    },
    meals: [
      {
        title: '热辣过瘾的川味麻辣烫 / 冒菜',
        tag: '爆辣解压',
        reason: '累了一整天就该吃顿又麻又辣的狠狠发泄一下！吃完顺手买块冰西瓜或者甜梨解解辣，简直爽翻天♪',
      },
      {
        title: '重口蒜香红油拌面配炸物',
        tag: '流量爆款',
        reason: '香辣浓郁、一口上头，别光顾着克制啦，凡人努力打拼不就是为了痛快吃顿爽的嘛！',
      },
      {
        title: '韩式甜辣脆皮炸鸡配冰甜水果',
        tag: '追剧绝配',
        reason: '外脆里嫩裹满甜辣酱，再配点清爽冰水果解腻，这波搭配绝对稳上今天的好心情热搜榜一♪',
      },
      {
        title: '沸腾藤椒鱼 / 酸菜鱼热锅',
        tag: '热辣过瘾',
        reason: '滚烫鲜辣的鱼片滑嫩下饭，吃得热火朝天浑身舒畅，吃完保证满血复活继续冲鸭！',
      },
    ],
  },
];
