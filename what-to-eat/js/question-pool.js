/**
 * 「今天吃啥」多套非食物直觉 / 状态 / 场景追问池
 * ------------------------------------------------------------------
 * 1. 每位角色除了自带的 1 套专属招牌追问外，还可搭配本池的 16 套公共直觉题（结合各角色口癖前缀提问），
 *    避免反复遇到同一角色时题目单一。
 * 2. 所有题目与选项严格保持「非食物、零剧透」，只负责采集此刻心境与直觉盐值。
 */

import { CHARACTER_PROFILES } from './meal-pool.js?v=1';

export const SHARED_QUESTIONS = [
  {
    id: 'q_color_aura',
    type: 'choice',
    body: '如果此刻的心情有一种颜色，第一眼闪过脑海的是哪一个？',
    options: ['亮堂堂的向日葵黄', '温柔治愈的晚霞粉', '清爽透亮的薄荷天蓝', '安静沉稳的暮光紫'],
  },
  {
    id: 'q_bgm_tempo',
    type: 'choice',
    body: '现在最想往耳机里放一首什么节奏的歌？',
    options: ['鼓点炸裂的元气摇滚', '轻快跳跃的流行小甜歌', '舒缓治愈的抒情钢琴曲', '什么都不听，享受安静'],
  },
  {
    id: 'q_battery_mood',
    type: 'choice',
    body: '此刻你的精神状态最接近哪一种？',
    options: ['精力满格，随时能开冲', '刚忙完一阵，终于能喘口气', '有点发懵，急需回血重启', '佛系摸鱼，主打一个省心'],
  },
  {
    id: 'q_window_sky',
    type: 'choice',
    body: '想象此刻推开窗，最想撞见哪一种风景？',
    options: ['万里无云、阳光晒得暖暖的', '吹着清爽微风的橘色黄昏', '细雨敲窗、安静又舒服的阴天', '漫天繁星的清澈夜空'],
  },
  {
    id: 'q_random_object',
    type: 'choice',
    body: '桌面角落突然出现四样小东西，凭直觉你会先拿起哪一个？',
    options: ['闪着微光的星星书签', '毛茸茸的小猫挂件', '叮当响的透明风铃', '写着未知日期的旧车票'],
  },
  {
    id: 'q_walk_pace',
    type: 'choice',
    body: '如果现在出门走走，你会选哪种脚步节奏？',
    options: ['大步流星，直奔目的地', '慢悠悠闲逛，顺便看风景', '踩着轻快节拍哼着歌走', '一步也不想多走，能近就近'],
  },
  {
    id: 'q_social_energy',
    type: 'choice',
    body: '这一刻你的「社交电量」更偏爱哪种氛围？',
    options: ['热热闹闹、有人气才开心', '安安静静独处，谁也别打扰', '和两三个熟人轻松聊聊天', '戴上耳机躲进自己的小世界'],
  },
  {
    id: 'q_season_vibe',
    type: 'choice',
    body: '闭眼一秒，现在最让你觉得舒服的温度感是？',
    options: ['像春日微风一样不冷不热', '像冬日暖气房里裹紧毛毯', '像夏夜吹过街角的清凉晚风', '像秋日午后懒洋洋的太阳'],
  },
  {
    id: 'q_lucky_direction',
    type: 'choice',
    body: '站在十字路口不看导航，直觉让你往哪边拐？',
    options: ['直往前冲，绝不回头', '往左边那条安静小巷走', '往右边阳光更亮的大路走', '先在原地深呼吸再说'],
  },
  {
    id: 'q_stage_role',
    type: 'choice',
    body: '如果今天是一场 Live 演出，你现在最想站在哪个位置？',
    options: ['正中央聚光灯下的主唱位', '稳住全场心跳的鼓手位', '台下挥着荧光棒喊加油的观众', '后台吹着空调歇息的幕后'],
  },
  {
    id: 'q_pet_encounter',
    type: 'choice',
    body: '转角偶遇一只小动物，直觉里它是哪一种？',
    options: ['眯着眼晒太阳的圆滚滚橘猫', '摇着尾巴扑过来的元气小狗', '蹦蹦跳跳竖耳朵的小白兔', '高冷瞄你一眼就溜走的黑猫'],
  },
  {
    id: 'q_task_mode',
    type: 'choice',
    body: '接下来半天，你给自己定下的主题词是？',
    options: ['火力全开，拿下目标', '温柔摆烂，善待自己', '按部就班，稳稳收尾', '随心所欲，看心情行事'],
  },
  {
    id: 'q_magic_door',
    type: 'choice',
    body: '面前有四扇通往不同空间的任意门，你会推开哪一扇？',
    options: ['挂满彩旗的热闹游乐园', '飘着木头香的安静小书屋', '能听见海浪声的白色露台', '灯光暖暖的秘密排练室'],
  },
  {
    id: 'q_intuition_num',
    type: 'choice',
    body: '不用思考，从下面四个符号里瞬间点中吸引你的那一个：',
    options: ['✦ 闪耀星芒', '♪ 跃动音符', '☾ 宁静弯月', '❀ 轻盈花瓣'],
  },
  {
    id: 'q_tap_heartbeat',
    type: 'tap',
    body: '来测测你此刻的心跳频率吧！3 秒内随心意连点屏幕，点几下全凭直觉！',
    duration: 3,
    tapLabel: '随心连点！测直觉！',
    tapSubLabel: '3 秒内自由拍出你的节拍！',
  },
  {
    id: 'q_tap_spark',
    type: 'tap',
    body: '把此刻攒着的小情绪全转化成手速！3 秒内疯狂点击，看看能点亮多少次星光！',
    duration: 3,
    tapLabel: '点亮星光！连点！',
    tapSubLabel: '手速越随性越有惊喜哦！',
  },
];

/**
 * 获取某位角色可用的完整非食物追问列表（1 套专属招牌题 + 16 套角色口癖包装公共题）
 * @param {object} character
 */
export function getQuestionsForCharacter(character) {
  const profile = CHARACTER_PROFILES[character.id] || { promptLead: '' };
  const lead = profile.promptLead || '';

  const signatureQ = {
    ...character.question,
    id: `${character.id}_sig`,
    isSignature: true,
  };

  const sharedQs = SHARED_QUESTIONS.map((q) => ({
    ...q,
    id: `${character.id}_${q.id}`,
    prompt: `${lead}${q.body}`,
    isSignature: false,
  }));

  return [signatureQ, ...sharedQs];
}
