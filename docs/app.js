'use strict';

// ---------- 練習資料 ----------
// base: [種類, 預設秒數, 設定頁標籤, 練習中提示(省略時同設定頁標籤)]
const IN = 'in', HOLD = 'hold', OUT = 'out';
const EX = [
  { id: 'box', name: '方塊呼吸', desc: '吸氣、閉氣、吐氣、閉氣，各段等長。',
    base: [[IN, 4, '吸氣'], [HOLD, 4, '吸氣後閉氣', '閉氣'], [OUT, 4, '吐氣'], [HOLD, 4, '吐氣後閉氣', '閉氣']] },
  // 吸／吐後閉氣（原本的 4-7-8，id 不變，以前的紀錄和印章都還在）：4-7-8-0 是吸氣後閉氣，4-0-8-6 是吐氣後閉氣（fMode 選）。
  // 秒數可以調，兩種方式各自記住：custom['478-4780']、custom['478-4086']，都是 [吸氣, 吸氣後閉氣, 吐氣, 吐氣後閉氣]
  { id: '478', name: '吸／吐後閉氣', desc: '4-7-8-0 是吸氣後閉氣：吸氣 4 秒、閉氣 7 秒、吐氣 8 秒。4-0-8-6 是吐氣後閉氣：吸氣 4 秒、吐氣 8 秒、閉氣 6 秒。',
    base: [[IN, 4, '吸氣'], [HOLD, 7, '吸氣後閉氣', '閉氣'], [OUT, 8, '吐氣'], [HOLD, 6, '吐氣後閉氣', '閉氣']] },
  { id: 'belly', name: '諧振式呼吸', bpm: 6, desc: '吸氣與吐氣等長，依每分鐘次數調整節奏。',
    base: [[IN, 4, '吸氣', '腹部吸氣'], [OUT, 6, '吐氣', '慢慢吐氣']] },
  { id: 'nostril', name: '鼻孔交替呼吸', desc: '左右鼻孔輪流吸氣與吐氣。',
    base: [[IN, 4, '吸氣'], [HOLD, 4, '閉氣'], [OUT, 4, '吐氣'], [HOLD, 4, '閉氣']],
    seq: [[0, '左鼻吸氣'], [1, '閉氣'], [2, '右鼻吐氣'], [3, '閉氣'], [0, '右鼻吸氣'], [1, '閉氣'], [2, '左鼻吐氣'], [3, '閉氣']] },
  // 冰人呼吸有自己的設定、練習與完成畫面（見下方「冰人呼吸」）
  { id: 'wimhof', name: '冰人呼吸', own: true },
  { id: 'res', name: '鯨豚式呼吸', desc: '鼻子吸氣；閉上嘴巴，用鼻子慢慢吐氣。吐氣時將喉部肌肉略縮起來，提高呼吸的阻力。',
    base: [[IN, 2, '吸氣', '鼻子吸氣'], [OUT, 8, '吐氣', '閉嘴，喉部略縮慢慢吐']] },
  // 重生呼吸有自己的設定、練習與完成畫面（見下方「重生呼吸」）：幾次小呼吸＋一次大呼吸，吸吐之間沒有空檔
  { id: 'rebirth', name: '重生呼吸', own: true },
  // 白骨觀：靜坐觀想左腳的大拇趾（見下方「白骨觀」），算練習次數
  { id: 'bone', name: '白骨觀', own: true },
  // 朗誦：唸「唵阿吽」或「唵阿」，跟著錄音唸（見下方「朗誦」），算練習次數
  { id: 'recite', name: '朗誦', own: true },
  // 聆聽：不做呼吸練習，單純聽聲音（見下方「聆聽」），不算練習次數
  { id: 'listen', name: '聆聽', own: true },
];

// 首頁小圖示：線條 path（32×32）或圖檔
const ICONS = {
  box: 'M16 4L27 10V22L16 28L5 22V10ZM5 10L16 16L27 10M16 16V28',
  478: 'M3 23H6.5C9 23 10 9 12.5 9H19.5C22 9 23 23 25.5 23H29',   // 上下都有一段平的：吸氣後閉氣、吐氣後閉氣
  belly: 'M3 16C7 6 11 6 16 16S25 26 29 16',
  nostril: 'M14.5 4C14.5 9.5 13.5 13.5 10.5 17C7.5 20.5 8 24.5 11.5 25C13.2 25.2 14 23.8 16 23.8S18.8 25.2 20.5 25C24 24.5 24.5 20.5 21.5 17.5M12.3 20.8C13.4 21.3 14.3 22.3 14.7 23.4M19.7 20.8C18.6 21.3 17.7 22.3 17.3 23.4',
  rebirth: 'M16 25.5V13M16 18.5C16 14 12.5 10.5 7 10.5C7 15 10.5 18.5 16 18.5ZM16 15C16 10.5 19.5 7 25 7C25 11.5 21.5 15 16 15Z',   // 新芽
  listen: 'M6.5 19v-3.5a9.5 9.5 0 0 1 19 0V19M6.5 19h3.5v7H8a1.5 1.5 0 0 1-1.5-1.5V19ZM25.5 19H22v7h2a1.5 1.5 0 0 0 1.5-1.5V19Z',   // 耳機
  bone: 'M11.33 17.07L18.6 11.98A2.9 2.9 0 1 1 22.77 11.26A2.9 2.9 0 1 1 20.67 14.93L13.4 20.02A2.9 2.9 0 1 1 9.23 20.74A2.9 2.9 0 1 1 11.33 17.07Z',   // 斜放的卡通狗骨頭
  wimhof: 'M16 4V28M5.6 10L26.4 22M5.6 22L26.4 10M13 6.5L16 9L19 6.5M13 25.5L16 23L19 25.5M7.5 7.7L8.2 11.5L4.5 12.9M24.5 24.3L23.8 20.5L27.5 19.1M27.5 12.9L23.8 11.5L24.5 7.7M4.5 19.1L8.2 20.5L7.5 24.3',
};
// 鯨豚式呼吸：波浪球＋兩圈漣漪，和練習畫面的聲波紋同一個語彙
// 朗誦：梵文的「嗡」（ॐ），用 GNU FreeFont 的 FreeSans Bold 字形，實心（其他練習的圖示是細線）
const ICON_SVGS = { recite: '<path d="M20.9 4.04 23.07 6.21 20.9 8.38 18.74 6.21ZM20.81 9.08Q22.07 9.08 23.1 8.42Q24.12 7.76 24.15 6.18H26.29Q26.29 8.46 24.66 9.82Q23.04 11.19 20.84 11.19Q18.62 11.19 17 9.8Q15.37 8.41 15.34 6.18H17.42Q17.42 7.03 17.84 7.66Q18.27 8.29 18.88 8.57Q19.5 8.84 19.98 8.96Q20.46 9.08 20.81 9.08ZM10.72 10.31Q12.44 10.31 13.61 11.62Q14.79 12.94 14.79 14.84Q14.79 16.89 13.23 18Q13.88 18.21 14.38 18.44Q14.87 18.68 15.09 18.79Q15.31 18.91 15.59 19Q15.87 19.09 16.22 19.09Q16.98 19.09 17.96 18.36Q18.94 17.62 19.75 16.76Q20.55 15.9 21.56 15.17Q22.57 14.43 23.39 14.43Q25.35 14.43 26.55 16.06Q27.75 17.68 27.75 20.37Q27.75 22.98 26.58 24.66Q25.41 26.34 23.48 26.34Q21.78 26.34 20.55 24.91L21.46 22.83Q22.39 24.24 23.48 24.24Q24.44 24.24 25.07 23.3Q25.7 22.36 25.7 20.99Q25.7 16.6 23.33 16.54Q22.89 16.54 22.37 17.01Q21.84 17.48 21.25 18.15Q20.67 18.82 19.97 19.48Q19.26 20.14 18.22 20.61Q17.19 21.08 16.01 21.08Q16.34 21.9 16.34 22.57Q16.34 23.89 15.93 24.82Q15.52 25.76 14.83 26.24Q14.14 26.73 13.4 26.93Q12.65 27.14 11.8 27.14Q10.63 27.14 9.42 26.39Q8.2 25.64 7.32 24.59Q6.44 23.54 5.71 22.44Q4.98 21.34 4.62 20.61Q4.25 19.88 4.25 19.82L5.92 18.85Q9.58 25.06 11.89 25.06Q13.09 25.06 13.67 24.37Q14.26 23.68 14.26 22.69Q14.26 21.19 13.38 20.37Q12.42 19.56 10.34 19.56L9.61 19.79L8.55 17.71Q9.96 17.71 11.33 16.95Q12.71 16.19 12.71 14.81Q12.71 13.64 12.14 13.04Q11.57 12.44 10.66 12.44Q10.16 12.44 9.69 12.58Q9.23 12.71 8.8 13Q8.38 13.29 8.14 13.48Q7.91 13.67 7.5 14.02L7.12 14.4L5.48 13.23Q5.48 13.12 6.09 12.44Q6.71 11.77 8.01 11.04Q9.31 10.31 10.72 10.31Z" style="stroke:none;fill:currentColor"></path>', res: '<path d="M20.8 16.0L21.0 16.4L21.2 16.8L21.1 17.2L20.8 17.6L20.4 17.8L20.0 18.1L19.7 18.3L19.5 18.6L19.4 18.9L19.4 19.4L19.3 19.9L19.1 20.2L18.7 20.5L18.3 20.5L17.8 20.4L17.4 20.3L17.0 20.3L16.7 20.3L16.4 20.5L16.0 20.8L15.6 21.0L15.2 21.2L14.8 21.1L14.4 20.8L14.2 20.4L13.9 20.0L13.7 19.7L13.4 19.5L13.1 19.4L12.6 19.4L12.1 19.3L11.8 19.1L11.5 18.7L11.5 18.3L11.6 17.8L11.7 17.4L11.7 17.0L11.7 16.7L11.5 16.4L11.2 16.0L11.0 15.6L10.8 15.2L10.9 14.8L11.2 14.4L11.6 14.2L12.0 13.9L12.3 13.7L12.5 13.4L12.6 13.1L12.6 12.6L12.7 12.1L12.9 11.8L13.3 11.5L13.7 11.5L14.2 11.6L14.6 11.7L15.0 11.7L15.3 11.7L15.6 11.5L16.0 11.2L16.4 11.0L16.8 10.8L17.2 10.9L17.6 11.2L17.8 11.6L18.1 12.0L18.3 12.3L18.6 12.5L18.9 12.6L19.4 12.6L19.9 12.7L20.2 12.9L20.5 13.3L20.5 13.7L20.4 14.2L20.3 14.6L20.3 15.0L20.3 15.3L20.5 15.6L20.8 16.0Z" stroke="none" fill="currentColor"></path><path d="M25.9 16.0L26.0 16.8L26.0 17.6L25.8 18.3L25.4 19.1L24.9 19.7L24.5 20.3L24.1 21.0L23.7 21.6L23.4 22.3L23.0 23.0L22.5 23.7L22.0 24.2L21.2 24.6L20.5 24.8L19.7 24.9L18.9 25.1L18.2 25.2L17.5 25.4L16.8 25.7L16.0 25.9L15.2 26.0L14.4 26.0L13.7 25.8L12.9 25.4L12.3 24.9L11.7 24.5L11.0 24.1L10.4 23.7L9.7 23.4L9.0 23.0L8.3 22.5L7.8 22.0L7.4 21.2L7.2 20.5L7.1 19.7L6.9 18.9L6.8 18.2L6.6 17.5L6.3 16.8L6.1 16.0L6.0 15.2L6.0 14.4L6.2 13.7L6.6 12.9L7.1 12.3L7.5 11.7L7.9 11.0L8.3 10.4L8.6 9.7L9.0 9.0L9.5 8.3L10.0 7.8L10.8 7.4L11.5 7.2L12.3 7.1L13.1 6.9L13.8 6.8L14.5 6.6L15.2 6.3L16.0 6.1L16.8 6.0L17.6 6.0L18.3 6.2L19.1 6.6L19.7 7.1L20.3 7.5L21.0 7.9L21.6 8.3L22.3 8.6L23.0 9.0L23.7 9.5L24.2 10.0L24.6 10.8L24.8 11.5L24.9 12.3L25.1 13.1L25.2 13.8L25.4 14.5L25.7 15.2L25.9 16.0Z" fill="none" stroke-width="1.9" stroke-linejoin="round" opacity=".55"></path><path d="M30.4 16.0L30.4 17.1L30.3 18.3L29.9 19.3L29.5 20.4L28.9 21.4L28.4 22.3L27.9 23.3L27.4 24.3L26.8 25.2L26.2 26.2L25.4 27.0L24.5 27.7L23.5 28.2L22.4 28.6L21.4 28.9L20.3 29.3L19.3 29.6L18.2 29.9L17.1 30.2L16.0 30.4L14.9 30.4L13.7 30.3L12.7 29.9L11.6 29.5L10.6 28.9L9.7 28.4L8.7 27.9L7.7 27.4L6.8 26.8L5.8 26.2L5.0 25.4L4.3 24.5L3.8 23.5L3.4 22.4L3.1 21.4L2.7 20.3L2.4 19.3L2.1 18.2L1.8 17.1L1.6 16.0L1.6 14.9L1.7 13.7L2.1 12.7L2.5 11.6L3.1 10.6L3.6 9.7L4.1 8.7L4.6 7.7L5.2 6.8L5.8 5.8L6.6 5.0L7.5 4.3L8.5 3.8L9.6 3.4L10.6 3.1L11.7 2.7L12.7 2.4L13.8 2.1L14.9 1.8L16.0 1.6L17.1 1.6L18.3 1.7L19.3 2.1L20.4 2.5L21.4 3.1L22.3 3.6L23.3 4.1L24.3 4.6L25.2 5.2L26.2 5.8L27.0 6.6L27.7 7.5L28.2 8.5L28.6 9.6L28.9 10.6L29.3 11.7L29.6 12.7L29.9 13.8L30.2 14.9L30.4 16.0Z" fill="none" stroke-width="1.5" stroke-linejoin="round" stroke-dasharray="2.4 2" opacity=".42"></path>' };

const MUSIC = [['none', '無'], ['handpan', '手碟'], ['drums', '非洲鼓'], ['rain', '雨聲'], ['evening', '傍晚'], ['chant', '藥師真言'], ['campfire', '營火'], ['rainforest', '雷雨'], ['cat', '貓咪呼嚕'], ['shurangama', '楞嚴咒心'], ['dabei', '大悲咒'], ['singing', '歌聲'], ['bowl', '水晶缽'], ['andrew', '百字明咒'], ['piano', '鋼琴'], ['singbowl', '頌缽'], ['windchime', '風鈴'], ['suikin', '水琴窟'], ['waterdrop', '水滴'], ['cavedrip', '山洞滴水'], ['welldrip', '深井滴水'], ['hydrodrip', '水下滴水']];
// 每首可以列多個檔案，例如 ['audio/rain.m4a', 'audio/rain.mp3']：先播第一個，載入失敗就換下一個
// 依序輪播的背景音樂：播完接下一個，最後一個播完回到第一個
const MUSIC_LISTS = {
  cat: ['audio/cat1.mp3', 'audio/cat2.mp3', 'audio/cat3.mp3'],
  // 楞嚴咒心：唐密唸法（shurangama2）連續 5 遍，再接一般唸法（shurangama1）5 遍
  shurangama: [...Array(5).fill('audio/shurangama2.mp3'), ...Array(5).fill('audio/shurangama1.mp3')],
};
const MUSIC_FILES = { handpan: 'audio/handpan.mp3', drums: 'audio/drums.mp3', rain: 'audio/rain.mp3', evening: 'audio/evening.mp3', chant: 'audio/chant.mp3?v=2', campfire: 'audio/campfire.mp3', rainforest: 'audio/rainforest.mp3', dabei: 'audio/dabei.mp3', singing: 'audio/singing.mp3?v=2', bowl: 'audio/crystalbowl.mp3?v=2', andrew: 'audio/andrew.mp3', piano: 'audio/piano.m4a', singbowl: 'audio/singbowl.mp3', windchime: 'audio/windchime.mp3', suikin: 'audio/suikin.mp3', waterdrop: 'audio/waterdrop.mp3', cavedrip: 'audio/cavedrip.mp3', welldrip: 'audio/welldrip.mp3', hydrodrip: 'audio/hydrodrip.mp3' };   // andrew：朋友 Andrew嚕拉拉唱頌的百字明咒，原檔照用，沒有任何調整；piano：朋友隨性彈奏的鋼琴（手機錄音的 m4a），原檔照用，沒有轉檔、沒有任何調整
// 音檔頭尾本身有淡入淡出的背景音樂：循環時跳過開頭與結尾（秒），兩個播放器無縫接替
// 鋼琴：開頭 2 秒是安靜的（接回 1.7 秒，0.3 秒後第一個音）；最後一個音大約 5:43 收完，5:51 以後是錄音時碰到手機的聲音，所以結尾 10 秒不播
// 頌缽：Freesound 上 smilecat77 的「sing bowl wave bird relaxtion meditation music」（CC0），頌缽、海浪、鳥叫，約 15 分鐘；原檔很小聲（-38.7 LUFS），所以去掉開頭 3.2 秒的安靜、整首調大 15 dB（-23.9 LUFS，最大 -5.4 dB），其他沒動；結尾 0.5 秒不播，接回開頭第一聲缽
// 風鈴：Freesound 上 3bagbrew 的「Muchty Chimes x3」（#158732，CC0，不用標示出處），蘇格蘭鄉間後院的大中小三組風鈴和鳥叫，約 8 分鐘；調大 4 dB（-24.6 LUFS，最大聲的幾下壓在 -1.7 dB），原檔頭尾的淡入淡出去掉、交疊 5 秒接成一圈，從風鈴開始響的地方起播；檔案最後 0.5 秒和開頭 0.5 秒一樣，用來無縫接回
// 五種水滴：都去掉太重的低頻、調到約 -26 LUFS、頭尾交疊接成一圈，檔案最後 0.5 秒和開頭 0.5 秒一樣，用來無縫接回
// 水琴窟：archive.org aporee_25711_29770，OR poiesis 在京都退藏院錄的，CC BY-SA 3.0（要註明出處，寫在感謝頁；改過的音檔也用同一種授權）
// 水滴、山洞滴水：BigSoundBank #1384、#2136，Joseph SARDIN，CC0；深井滴水：aporee_51884_59251，Marius Paulikas；水下滴水：aporee_57002_65199，Justin Bennett，都是公眾領域，不用標示出處
const LOOPCUT = { campfire: [1.2, 1.8], piano: [1.7, 10], singbowl: [0, 0.5], windchime: [0, 0.5], suikin: [0, 0.5], waterdrop: [0, 0.5], cavedrip: [0, 0.5], welldrip: [0, 0.5], hydrodrip: [0, 0.5] };
// 結尾不播的秒數：「聆聽」照次數播的時候，播到這裡就算播完一遍（一遍多長也扣掉這幾秒）
const MEND = { piano: 10 };
const KEY = 'haohao-breath-settings';

const fmt = s => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
const fmtS = v => (Number.isInteger(v) ? v : v.toFixed(1)) + ' 秒';
const $ = id => document.getElementById(id);

// ---------- 狀態（設定會存在 localStorage） ----------
const DEFAULTS = () => ({ theme: 'light', custom: {}, minutes: 3, music: 'none', vol: 0.5, wh: {}, whAck: false, whHist: [], log: null, nMode: '3', rMode: '4', bdg: null, cueSet: 'bell', bellyCue: 'beat', bellyNoEnd: false, bellySlow: false, bellyFrom: 12, bellyRamp: 3, sy: null, fMode: '4780', rbAck: false, rbSnd: 'breath', lsSel: ['rain'], lsVol: {}, lsMin: 30, lsFade: 1, lsDim: true, lsMode: 'mix', lsSeq: [], lqS: [], lqSId: '', lsXf: 'x', bnOpen: false, bnMin: 10, bnAck: false, bnSkin: '', rcWhat: '3', rcDbN: 7, fsz: 0, remind: [], remindMode: 'all', remindOff: false, remindPick: {}, decks: [], draw: {}, remindHide: null, videos: [], reads: [], rdS: {}, recipes: [], relisten: {}, relistenS: {}, relistenN: {}, vzM: 'none' });
const state = Object.assign(
  DEFAULTS(),
  (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })()
);
// 三個白骨主題不再是網站的主題，改成白骨觀練習裡的三種動畫。原本選白骨主題的裝置：主題改成深色／淺色，白骨觀沿用原本那一種動畫
function bnMigrate() { const m = /^bone([123])$/.exec(state.theme); if (m) { if (!state.bnSkin) state.bnSkin = m[1]; state.theme = m[1] === '2' ? 'light' : 'dark'; } }
bnMigrate();
let cur = null;        // 目前練習
let timers = [];       // 整段練習的計時器
let phaseTimers = [];  // 單一階段的計時器
let raf = 0, waveStart = null, totalLeft = 0, left = null;
let g = null, gPause0 = null, gPh = null;   // 一般練習的時間表、暫停的時間點、目前這一段（暫停用）

function save() {
  syncMark();   // 雲端同步：記下改了什麼（見下方「雲端同步」）
  const { custom, minutes, music, vol, theme, wh, whAck, whHist, log, nMode, rMode, bdg, cueSet, bellyCue, bellyNoEnd, bellySlow, bellyFrom, bellyRamp, sy, fMode, rbAck, rbSnd, lsSel, lsVol, lsMin, lsFade, lsDim, lsMode, lsSeq, lqS, lqSId, lsXf, bnOpen, bnMin, bnAck, bnSkin, rcWhat, rcDbN, litHide, todayHide, litCer, fsz, remind, remindMode, remindOff, remindPick, draw, remindHide, decks, videos, reads, rdS, recipes, relisten, relistenS, relistenN, vzM } = state;
  try { localStorage.setItem(KEY, JSON.stringify({ custom, minutes, music, vol, theme, wh, whAck, whHist, log, nMode, rMode, bdg, cueSet, bellyCue, bellyNoEnd, bellySlow, bellyFrom, bellyRamp, sy, fMode, rbAck, rbSnd, lsSel, lsVol, lsMin, lsFade, lsDim, lsMode, lsSeq, lqS, lqSId, lsXf, bnOpen, bnMin, bnAck, bnSkin, rcWhat, rcDbN, litHide, todayHide, litCer, fsz, remind, remindMode, remindOff, remindPick, draw, remindHide, decks, videos, reads, rdS, recipes, relisten, relistenS, relistenN, vzM })); } catch (e) {}
}

// ---------- 今日紀錄（存在這台裝置，登入雲端同步時會和其他裝置合併；日期換了就重新計算） ----------
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const todayLog = () => (state.log && state.log.date === today() ? state.log.items : {});
function logDone(id, sec, o) {
  const items = { ...todayLog() }, c = items[id] || { n: 0, sec: 0 };
  items[id] = { n: c.n + 1, sec: c.sec + sec };
  // 勳章：記下練習的日子、次數、時間，看有沒有拿到新的勳章
  const b = bdg(), dt = today(), h = new Date().getHours(), prev = earned(b);
  b.days[dt] = 1; b.n = { ...b.n, [id]: (b.n[id] || 0) + 1 }; b.total++; b.sec += sec;
  if (id === 'wimhof') b.hold = Math.max(b.hold, 0, ...wh.holds.map(x => x || 0));
  if (h >= 4 && h < 7) b.early = true;
  if (h >= 22 || h < 4) b.late = true;
  b.best = Math.max(b.best, streak(b.days));
  if (o && o.lc) { const k = o.lc; b[k] = { ...b[k], [dt]: 1 }; b[k + 'Best'] = Math.max(b[k + 'Best'] || 0, streak(b[k])); }   // 今天唸滿百字明咒 21 遍（bz）或大悲咒 7 遍（db）
  const neu = earned(b).filter(k => !prev.includes(k));
  b.got = { ...b.got }; neu.forEach(k => { b.got[k] = dt; });
  state.log = { date: dt, items };
  state.bdg = b;
  awards.push(...neu);
  save();
}

// ---------- 勳章：銀河（練習天數）+ 印章 ----------
const cnt = (id, k) => b => (b.n[id] || 0) >= k;
const BZ_N = 21, BZ_DAYS = 30;   // 百字明咒：一次 21 遍；連續 30 天有一顆印章
const DB_N = 7, DB_DAYS = 30;    // 大悲咒：一次 7 遍；連續 30 天有一顆印章
const STAMPS = [
  ['first', '初息', '第一次完成練習', b => b.total >= 1], ['box', '方塊', '方塊呼吸 10 次', cnt('box', 10)],
  ['478', '四七八', '吸／吐後閉氣 10 次', cnt('478', 10)], ['belly', '諧振', '諧振式呼吸 10 次', cnt('belly', 10)],
  ['nostril', '交替', '鼻孔交替呼吸 10 次', cnt('nostril', 10)], ['res', '鯨豚', '鯨豚式呼吸 10 次', cnt('res', 10)],
  ['wimhof', '冰人', '冰人呼吸 10 次', cnt('wimhof', 10)],
  // 不設閉氣長度的勳章：閉氣不該為了拿勳章硬撐
  ['early', '晨光', '早上 7 點前練習', b => b.early], ['late', '夜深', '晚上 10 點後練習', b => b.late],
  ['m100', '百分', '累積 100 分鐘', b => b.sec >= 6000], ['m300', '三百分', '累積 300 分鐘', b => b.sec >= 18000],
  ['m500', '五百分', '累積 500 分鐘', b => b.sec >= 30000], ['m700', '七百分', '累積 700 分鐘', b => b.sec >= 42000],
  ['m1000', '千分', '累積 1000 分鐘', b => b.sec >= 60000],
  // 百字明：bzBest＝百字明咒最長連續幾天，達到過 30 天就一直留著。字裡是不斷行的空白，換行只會換在逗號後面
  ['bz30', '百字明', '百字明咒\u00a021\u00a0遍，連續\u00a030\u00a0天', b => (b.bzBest || 0) >= BZ_DAYS],
  ['db30', '大悲', '大悲咒每天唸，連續\u00a030\u00a0天', b => (b.dbBest || 0) >= DB_DAYS],
];
const ST_ROT = [-6, 4, -3, 7, -5, 3, -4, 6, -5, -7, 2, -2, 5, -5, 6, -3];
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const wkey = d => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return dkey(m); };
const awards = []; // 這次練完新拿到、還沒「收下」的勳章
// 勳章紀錄：days 練習過的日期、n 各練習完成次數、sec 累積秒數、hold 最長閉氣、got 取得日期
function bdg() {
  const b = state.bdg || {}, days = { ...(b.days || {}) }, l = state.log;
  if (l && l.items && Object.keys(l.items).length) days[l.date] = 1; // 舊的「今日紀錄」也算
  return { days, n: b.n || {}, total: b.total || 0, sec: b.sec || 0, hold: b.hold || 0, early: !!b.early, late: !!b.late, best: b.best || 0, got: b.got || {}, bz: b.bz || {}, bzBest: b.bzBest || 0, db: b.db || {}, dbBest: b.dbBest || 0 };
}
const earned = b => STAMPS.filter(x => x[3](b)).map(x => x[0]);
// 連續天數：只算有練的日子；每週（一到日）可休息 1 天不中斷；今天還沒練不算中斷
function streak(days) {
  const ks = Object.keys(days).sort();
  if (!ks.length) return 0;
  const first = ks[0], d = new Date(); d.setHours(12, 0, 0, 0);
  if (!days[dkey(d)]) d.setDate(d.getDate() - 1);
  let n = 0; const rest = {};
  for (;;) {
    const k = dkey(d);
    if (k < first) break;
    if (days[k]) n++;
    else { const w = wkey(d); if (rest[w]) break; rest[w] = 1; }
    d.setDate(d.getDate() - 1);
  }
  return n;
}
// ───────── 點亮銀河（星塵版）：一千多顆星塵沿著兩條旋臂慢慢流向中心；30 顆星的位置和一天亮一顆的規則和以前一樣 ─────────
// 三種畫法：stage 勳章頁深色主題（透明底，疊在主題背景上）、box 勳章頁淺色主題（銀河黑的框）、mini 首頁卡片的小框（銀河黑）
const gxRand=seed=>{let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};};
const gxBlob=(g,x,y,r,c0,c1)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();};
const gxCv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
const gxEase=u=>u*u*(3-2*u),gxClamp=v=>v<0?0:v>1?1:v,gxA=v=>(v<0?0:v>1?1:v).toFixed(3);
const GX_C=Math.cos(-.42),GX_S=Math.sin(-.42),GX_T0=.6,GX_T1=11.2;
const gxArm=(j,th)=>{const r=27*Math.exp(.195*th),a=th+j*Math.PI;return [r*Math.cos(a),r*Math.sin(a),r];};
const gxThOf=k=>3+(14-Math.floor(k/2))*(7.8/14);   // 第 k 顆星（0 最外圈）在旋臂上的位置
const gxG=R=>(R()+R()+R()+R()-2)/1.15;
// 顏色：0 藍白、1 淡金（靠近中心）、2 白、3 粉；dim 是還沒點亮的那一段
const GX_P={c:['186,208,255','255,226,186','255,255,255','255,172,206'],dim:'150,166,215',lvA:[1,.5,.16],aw:[.62,.92],star:'255,255,255',halo:'210,225,255',glint:'235,242,255',ring:'220,230,255',fut:'220,228,255',burst:'236,232,255',warm:'255,214,170'};
const gxProj=(st,px,py)=>{const qy=py*.4,X=px*GX_C-qy*GX_S,Y=px*GX_S+qy*GX_C;return [st.cx+X*st.k,st.cy+Y*st.k];};
const gxVis=(st,th)=>st.cut<0?1:gxClamp((th-st.cut)/.7);
// 一張畫布的狀態；cer＝要播「今天那一顆亮起來」
function gxMake(c,n,mode,cer){
  const W=c.clientWidth||300,H=c.clientHeight||300,d=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(W*d);c.height=Math.round(H*d);
  const mini=mode==='mini',st={c,g:c.getContext('2d'),W,H,d,n,mode,mini,cer0:cer?-1:null};
  // 銀河放在哪裡：勳章頁深色是整個正方形（和以前一樣往上 4%）；淺色的框裡置中；首頁小框裡放大 134%
  if(mini){st.S=W*1.34;st.cx=W*.5;st.cy=W*.46;}else if(mode==='box'){st.S=W*.9667;st.cx=W/2;st.cy=H/2;}else{st.S=W;st.cx=W/2;st.cy=W*.46;}
  st.k=st.S/540;st.sc=st.S/340;
  st.cut=n<=0?99:n>=30?-1:gxThOf(n-1)-.45;st.rCut=st.cut<0?0:27*Math.exp(.195*st.cut);
  st.core=n>=30?1:Math.max(0,(n/30-.6)/.4)*.45;
  st.stars=[];for(let k=0;k<30;k++){const a=gxArm(k%2,gxThOf(k)),q=gxProj(st,a[0],a[1]);st.stars.push({x:q[0],y:q[1],ph:k*1.7});}
  const R=gxRand(7+n*13+(mini?5:0));
  // 沿著旋臂流的星塵（旋臂中間流得快、兩邊慢）
  st.ps=[];const np=mini?640:1500;
  for(let i=0;i<np;i++){const cc=R()<.035?3:R()<.3?2:0,ga=gxG(R),gb=gxG(R);st.ps.push({j:i%2,th:GX_T0+R()*(GX_T1-GX_T0),v:(.025+.045*R())*(1-.45*Math.min(1,Math.hypot(ga,gb)/1.6)),gx:ga,gy:gb,big:R()<.17?1:0,c:cc,tier:Math.floor(R()*3),rt:50+R()*30});}
  // 散在旋臂之間、慢慢繞著中心轉的星塵；中心一團暖色的
  st.hs=[];const nh=mini?140:380;
  for(let i=0;i<nh;i++){const r=Math.pow(R(),.7)*235;st.hs.push({r,a:R()*6.2832,w:.018*Math.sqrt(40/(r+20)),big:R()<.1?1:0,c:R()<.5?2:0,tier:Math.floor(R()*3)});}
  const nb=mini?60:170;for(let i=0;i<nb;i++){const rb=Math.abs(gxG(R))*26+2;st.hs.push({r:rb,a:R()*6.2832,w:.05*Math.sqrt(20/(rb+10)),big:R()<.12?1:0,c:1,tier:Math.floor(R()*3),core:1});}
  st.grp=[];for(let i=0;i<80;i++)st.grp.push([]);
  st.mt=5+R()*5;st.me=null;st.R=R;st.base=gxBase(st);
  return st;
}
// 不動的底：框的背景和遠方的小星（深色主題的勳章頁是透明的，用主題自己的背景）、銀河底下的光暈、中心
function gxBase(st){
  const {W,H,d}=st,b=gxCv(W*d,H*d),g=b.getContext('2d'),R=gxRand(91);g.scale(d,d);
  if(st.mini){const rg=g.createRadialGradient(W*.5,H*.45,0,W*.5,H*.45,W*.75);rg.addColorStop(0,'#161c40');rg.addColorStop(1,'#070914');g.fillStyle=rg;g.fillRect(0,0,W,H);}
  else if(st.mode==='box'){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0a0d24');gr.addColorStop(1,'#020309');g.fillStyle=gr;g.fillRect(0,0,W,H);
    for(let i=0;i<Math.round(W*H/600);i++){const r0=R();g.fillStyle='rgba(228,232,255,'+(.06+.5*r0*r0*r0).toFixed(3)+')';g.beginPath();g.arc(R()*W,R()*H,.3+R()*.7,0,6.2832);g.fill();}}
  // 光暈先畫在小圖上再放大，邊緣比較柔
  const S=st.S,Z=Math.round(S/3),lo=gxCv(Z,Z),x=lo.getContext('2d'),p=Math.max(.15,Math.min(1,st.n/30)),sk=Z/540,Rg=gxRand(23);
  x.translate(Z/2,Z/2);x.rotate(-.42);x.scale(sk,sk*.4);
  const dg=x.createRadialGradient(0,0,0,0,0,250);dg.addColorStop(0,'rgba(255,236,210,.16)');dg.addColorStop(.3,'rgba(170,186,240,.07)');dg.addColorStop(1,'rgba(120,140,200,0)');
  x.globalAlpha=p;x.fillStyle=dg;x.beginPath();x.arc(0,0,250,0,7);x.fill();
  x.globalCompositeOperation='lighter';
  for(let i=0;i<1300;i++){const j=i%2,t=.8+Rg()*10.4,a=gxArm(j,t),sc=6+a[2]*.09,ox=gxG(Rg)*sc,oy=gxG(Rg)*sc,rd=8+Rg()*12,vv=gxVis(st,t);
    x.globalAlpha=a[2]<60?.04+.96*vv:.12+.88*vv;x.fillStyle=a[2]<60?'rgba(255,214,176,.011)':'rgba(130,160,255,.044)';x.beginPath();x.arc(a[0]+ox,a[1]+oy,rd,0,7);x.fill();}
  if(st.core>0){const cg=x.createRadialGradient(0,0,0,0,0,70);cg.addColorStop(0,'rgba(255,240,218,.3)');cg.addColorStop(.2,'rgba(255,222,184,.18)');cg.addColorStop(.55,'rgba(255,206,160,.08)');cg.addColorStop(1,'rgba(255,200,160,0)');
    x.globalAlpha=st.core;x.fillStyle=cg;x.beginPath();x.arc(0,0,70,0,7);x.fill();}
  g.imageSmoothingEnabled=true;g.drawImage(lo,st.cx-S/2,st.cy-S/2,S,S);
  return b;
}
// 每一格。t 秒、dt 這一格過了幾秒；rm＝減少動態效果（停在一張靜止的畫面）
function gxDraw(st,t,dt,rm){
  const g=st.g,P=GX_P,mini=st.mini,n=st.n;let i,k;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,st.c.width,st.c.height);g.drawImage(st.base,0,0);g.setTransform(st.d,0,0,st.d,0,0);
  const lastK=n>=1?Math.min(29,n-1):-1,nextK=n<30?n:-1;
  // 「今天那一顆亮起來」（一天只播一次）：0–1 秒還沒亮；1–4 秒附近的星塵往那裡聚攏；4 秒亮起來、送出一圈光；之後慢慢鬆開
  if(st.cer0===-1)st.cer0=t;
  const ct=st.cer0!=null&&!rm?t-st.cer0:99,cer=ct<7.5,pre=cer&&ct<4;let gk=0;
  if(cer&&lastK>=0)gk=ct<1?0:ct<4?gxEase((ct-1)/3):1-gxEase(gxClamp((ct-4)/2.8));
  const gs=lastK>=0?st.stars[lastK]:null,ns=nextK>=0?st.stars[nextK]:null,nk=rm?0:.2*(.5+.5*Math.sin(t*.7));
  g.globalCompositeOperation='lighter';g.lineCap='round';
  const grp=st.grp;for(i=0;i<grp.length;i++)grp[i].length=0;
  // 把每一顆星塵放進「顏色 × 大小 × 閃的快慢 × 亮度」的組，一組畫一次
  const put=(x,y,c,big,tier,lv)=>{
    if(gs&&gk>0){const dx=gs.x-x,dy=gs.y-y,dd=Math.hypot(dx,dy),rr=mini?20:44;if(dd<rr){const f=.88*gk*Math.sqrt(1-dd/rr);x+=dx*f;y+=dy*f;if(lv===1)lv=0;}}
    if(ns&&nk>0){const ex=ns.x-x,ey=ns.y-y,de=Math.hypot(ex,ey),r2=mini?14:34;if(de<r2){const f2=nk*Math.sqrt(1-de/r2);x+=ex*f2;y+=ey*f2;}}
    grp[lv===2?72+big*3+tier:lv*24+c*6+big*3+tier].push(x,y);};
  const tt=rm?0:t,span=GX_T1-GX_T0;
  for(i=0;i<st.ps.length;i++){
    const p=st.ps[i],th=GX_T0+(((p.th-GX_T0-p.v*tt)%span)+span)%span,e=gxClamp((th-GX_T0)/.5)*gxClamp((GX_T1-th)/.9),vv=gxVis(st,th)*e;if(e<.25)continue;
    const a=gxArm(p.j,th),s=4+a[2]*.085,q=gxProj(st,a[0]+p.gx*s,a[1]+p.gy*s);let c=p.c;
    if(c!==3&&a[2]<p.rt)c=1;
    if(a[2]<40&&(i%3))continue;
    const inner=a[2]<58;   // 靠近中心的星塵淡一點、少一點，中間那顆星才看得出來
    if(inner&&st.core>0&&(i&1))continue;
    put(q[0],q[1],c,inner&&!mini?0:p.big,p.tier,vv>.66?(inner?1:0):vv>.25?1:2);}
  for(i=0;i<st.hs.length;i++){const h=st.hs[i],an=h.a+h.w*tt,hv=h.core?st.core*.9:st.cut<0?1:gxClamp((h.r-st.rCut)/(st.rCut*.15+4)),hq=gxProj(st,h.r*Math.cos(an),h.r*Math.sin(an));
    put(hq[0],hq[1],h.r<55?1:h.c,h.big,h.tier,hv>.66?0:hv>.25?1:2);}
  const lw=mini?[.85,1.5]:[1.15,2.2];
  for(k=0;k<78;k++){const L=grp[k];if(!L.length)continue;
    const dim=k>=72,lv=dim?2:Math.floor(k/24),cc=dim?0:Math.floor((k%24)/6),big=dim?Math.floor((k-72)/3):Math.floor((k%6)/3),tier=k%3,tw=rm?.8:.6+.4*Math.sin(t*(.8+tier*.45)+tier*2.1+cc);
    g.beginPath();for(i=0;i<L.length;i+=2){g.moveTo(L[i]-.15,L[i+1]);g.lineTo(L[i]+.15,L[i+1]);}
    g.lineWidth=lw[big];g.strokeStyle='rgba('+(dim?P.dim:P.c[cc])+','+gxA(P.aw[big]*tw*P.lvA[lv])+')';g.stroke();}
  // 30 天完整：一道光沿著兩條旋臂往中心走
  if(n>=30&&!rm)for(let j=0;j<2;j++){const wu=(t*.11+j*.5)%1,wth=GX_T1-.6-wu*(GX_T1-2.2),wa=gxArm(j,wth),wq=gxProj(st,wa[0],wa[1]),we=Math.sin(Math.PI*wu);
    gxBlob(g,wq[0],wq[1],mini?8:22,'rgba('+P.halo+','+gxA(.3*we)+')','rgba('+P.halo+',0)');}
  // 銀河最中間的那顆星：第 30 天最大最亮，有十字光芒，慢慢一亮一暗；第 18 天以後先出現一顆小的
  if(st.core>0){const oq=gxProj(st,0,0),ob=rm?.5:.5+.5*Math.sin(t*.5),os=(n>=30?1:.3+.4*st.core/.45)*(mini?.34:1)*st.sc,ox=oq[0],oy=oq[1];
    gxBlob(g,ox,oy,62*os*(1+.06*ob),'rgba('+P.warm+','+gxA(.18*(.85+.15*ob))+')','rgba('+P.warm+',0)');
    gxBlob(g,ox,oy,34*os,'rgba(255,238,214,.45)','rgba(255,226,190,0)');
    const gl2=(42+6*ob)*os;g.lineWidth=Math.max(.7,1.5*os);
    const lg2=g.createLinearGradient(ox-gl2,oy,ox+gl2,oy);lg2.addColorStop(0,'rgba(255,240,220,0)');lg2.addColorStop(.5,'rgba(255,248,236,.85)');lg2.addColorStop(1,'rgba(255,240,220,0)');g.strokeStyle=lg2;g.beginPath();g.moveTo(ox-gl2,oy);g.lineTo(ox+gl2,oy);g.stroke();
    const lg3=g.createLinearGradient(ox,oy-gl2*.8,ox,oy+gl2*.8);lg3.addColorStop(0,'rgba(255,240,220,0)');lg3.addColorStop(.5,'rgba(255,248,236,.85)');lg3.addColorStop(1,'rgba(255,240,220,0)');g.strokeStyle=lg3;g.beginPath();g.moveTo(ox,oy-gl2*.8);g.lineTo(ox,oy+gl2*.8);g.stroke();
    const orr=12*os*(1+.05*ob),og=g.createRadialGradient(ox,oy,0,ox,oy,orr);og.addColorStop(0,'rgba(255,255,255,1)');og.addColorStop(.55,'rgba(255,250,238,.98)');og.addColorStop(1,'rgba(255,236,206,0)');
    g.fillStyle=og;g.beginPath();g.arc(ox,oy,orr,0,6.2832);g.fill();}
  // 星星：還沒亮的是淡淡的小圈；明天要亮的那一顆輕輕呼吸；亮了的有光暈和十字光芒，各自閃；最新的那一顆每 4 秒送出一圈光
  for(k=0;k<30;k++){const S=st.stars[k],on=k<n&&!(pre&&k===lastK),last=k===lastK&&on;
    if(!on){if(mini)continue;const fa=k===nextK||(pre&&k===lastK)?.32+.2*Math.sin(t*1.4):.26;g.strokeStyle='rgba('+P.fut+','+gxA(fa)+')';g.lineWidth=.8;g.beginPath();g.arc(S.x,S.y,2.6,0,6.2832);g.stroke();continue;}
    const tw2=rm?.9:.82+.18*Math.sin(t*1.9+S.ph),m=mini?.55:1;
    if(last){gxBlob(g,S.x,S.y,14*m,'rgba('+P.halo+','+gxA(.55*tw2)+')','rgba('+P.halo+',0)');
      if(!rm&&!(cer&&ct<6)){const pq=(t%4)/4;g.strokeStyle='rgba('+P.ring+','+gxA(.42*(1-pq))+')';g.lineWidth=1;g.beginPath();g.arc(S.x,S.y,(4+16*pq)*m,0,6.2832);g.stroke();}}
    else gxBlob(g,S.x,S.y,7.5*m,'rgba('+P.halo+','+gxA(.5*tw2)+')','rgba('+P.halo+',0)');
    if(!mini||last){const gl=(last?9:4.5)*m+(rm?0:1.4*Math.sin(t*1.3+S.ph));g.strokeStyle='rgba('+P.glint+','+gxA((last?.8:.6)*tw2)+')';g.lineWidth=last?.9:.7;
      g.beginPath();g.moveTo(S.x-gl,S.y);g.lineTo(S.x+gl,S.y);g.moveTo(S.x,S.y-gl);g.lineTo(S.x,S.y+gl);g.stroke();}
    g.fillStyle='rgba('+P.star+','+gxA(tw2+.1)+')';g.beginPath();g.arc(S.x,S.y,(last?2.2:1.6)*(mini?.7:1),0,6.2832);g.fill();}
  // 聚攏時那裡越來越亮；亮起來的那一下：一團光加一圈往外擴的光
  if(cer&&gs){if(ct>=1&&ct<4)gxBlob(g,gs.x,gs.y,(mini?8:18)+(mini?8:26)*gk,'rgba('+P.burst+','+gxA(.32*gk)+')','rgba('+P.burst+',0)');
    if(ct>=4&&ct<5.4){const bq=(ct-4)/1.4,bm=mini?.35:1;gxBlob(g,gs.x,gs.y,(22+70*bq)*bm,'rgba('+P.burst+','+gxA(.5*(1-bq))+')','rgba('+P.burst+',0)');
      g.strokeStyle='rgba('+P.ring+','+gxA(.5*(1-bq))+')';g.lineWidth=1.2;g.beginPath();g.arc(gs.x,gs.y,(8+64*bq)*bm,0,6.2832);g.stroke();}}
  // 流星（勳章頁才有）：每隔十幾秒一顆
  if(!mini&&!rm){st.mt-=dt;
    if(st.mt<=0&&!st.me){const R=st.R;st.mt=12+R()*6;st.me={x:st.W*(.45+.5*R()),y:st.H*(.12+.25*R()),a:2.4+R()*.25,t:0,life:.75+R()*.2};}
    const me=st.me;
    if(me){me.t+=dt;if(me.t>=me.life)st.me=null;
      else{const mq=me.t/me.life,hx=me.x+Math.cos(me.a)*480*me.t,hy=me.y+Math.sin(me.a)*480*me.t,tl=Math.min(110,480*me.t),tx=hx-Math.cos(me.a)*tl,ty=hy-Math.sin(me.a)*tl,al=Math.sin(Math.PI*Math.min(1,mq*1.15));
        const lg=g.createLinearGradient(hx,hy,tx,ty);lg.addColorStop(0,'rgba(255,255,255,'+gxA(.9*al)+')');lg.addColorStop(1,'rgba(180,205,255,0)');
        g.strokeStyle=lg;g.lineWidth=1.6;g.beginPath();g.moveTo(hx,hy);g.lineTo(tx,ty);g.stroke();gxBlob(g,hx,hy,6,'rgba(255,255,255,'+gxA(.75*al)+')','rgba(200,220,255,0)');}}}
  g.globalCompositeOperation='source-over';
}
// 畫布：勳章頁一張、首頁卡片一張，看得到才畫；都看不到兩秒以後就停
const gal = { st: [null, null], raf: 0, last: null, idle: 0 };
function galSync() { if (!gal.raf) { gal.last = null; gal.idle = 0; gal.raf = requestAnimationFrame(galLoop); } }
function galLoop(now) {
  gal.raf = 0;
  const rm = reducedMotion(), t = now / 1000, dt = gal.last == null ? 0 : Math.min(.05, Math.max(0, now - gal.last) / 1000);
  gal.last = now;
  const onHome = Object.values(screens).every(x => x.hidden);
  let live = false, drew = false;
  [$('bGalCv'), $('litCv')].forEach((c, i) => {
    const key = c.dataset.gk || '', show = !!key && c.clientWidth > 0 && (i === 0 || onHome);
    if (!show) return;
    live = true;
    let st = gal.st[i];
    if (!st || st.c !== c || st.key !== key || Math.abs(c.clientWidth - st.W) > 2) {
      const [mode, nn] = key.split('|'), n = +nn || 0, td = today();
      // 今天練過、今天第一次打開勳章頁：播一次「今天那一顆亮起來」
      const cer = mode !== 'mini' && n > 0 && !!bdg().days[td] && state.litCer !== td && !(st && st.key === key);
      if (cer) { state.litCer = td; save(); }
      st = gal.st[i] = gxMake(c, n, mode, cer); st.key = key; st.drawn = false;
    }
    if (!rm || !st.drawn) { gxDraw(st, rm ? 9 : t, dt, rm); st.drawn = true; drew = true; }
  });
  gal.idle = live ? 0 : gal.idle + dt;
  if ((live && !rm) || (!live && gal.idle < 2) || drew) gal.raf = requestAnimationFrame(galLoop);
}
let bTab = 'gal';
// 地藏王菩薩的畫（docs/assets/dizang.jpg，900×1257）；檔案還沒放上來時，先不顯示「下一張」預告
let dizangOk = false;
{ const im = new Image(); im.onload = () => { dizangOk = true; if (!screens.badges.hidden) renderBadges(); }; im.src = 'assets/dizang.jpg'; }
// 點亮：90 天一輪，每 30 天換一張：銀河（每天一顆星）→ 地藏王菩薩的畫（5×6 塊）→ 海上日落（橫的油畫，docs/assets/sea-sunset.jpg，1320×864，6×5 塊）
// 兩幅畫都從最下面一排往上翻，每排先中間再往兩側；海上日落的太陽剛好在一塊裡（第 2 排第 3 格），留到最後一天
const LIT_PIC = [null,
  { t: '地藏王菩薩的畫', sub: '地藏王菩薩', c: 5, r: 6, ord: [2, 1, 3, 0, 4] },
  { t: '海上日落', sub: '海上日落', c: 6, r: 5, ord: [2, 3, 1, 4, 0, 5], last: 8 }];
const litStage = nd => { const stg = nd > 0 ? Math.floor((nd - 1) / 30) : 0; return { k: stg % 3, lit: nd - stg * 30, full: Math.floor(stg / 3) }; };
function litTiles(p, lit) {
  const rk = {}; let q = 0;
  for (let r = p.r - 1; r >= 0; r--) for (const c of p.ord) { const i = r * p.c + c; if (i !== p.last) rk[i] = q++; }
  if (p.last != null) rk[p.last] = q;
  return Array.from({ length: 30 }, (_, i) => ({ pos: (i % p.c) * 100 / (p.c - 1) + '% ' + Math.floor(i / p.c) * 100 / (p.r - 1) + '%', on: rk[i] < lit, last: rk[i] === lit - 1 }));
}
function renderBadges() {
  const B = bdg();
  const SP = 30, nd = Object.keys(B.days).length, { k: lk, lit, full } = litStage(nd), pic = LIT_PIC[lk], isJ = !!pic;
  $('bStageJ').hidden = !isJ; $('bStageG').hidden = isJ;
  $('bStageJ').classList.toggle('sea', lk === 2);
  $('bNext').hidden = lk === 2 || (lk === 0 && !dizangOk); $('bNext').classList.toggle('sea', lk === 1);
  $('bNextTitle').textContent = lk === 1 ? '海上日落' : '地藏王菩薩的畫';
  $('bNextDesc').textContent = lk === 1 ? '這張畫完整後，每練習一天翻開一塊，從岸邊的水光往上，第 90 天太陽亮起來。' : '銀河完成後，每練習一天翻開一塊，從蓮花座往上，第 60 天整張畫完整。';
  $('bJText').hidden = !isJ;
  $('bJText').textContent = lk === 2 ? '現在正在翻開「海上日落」這幅油畫，從岸邊的水光往上，最後一塊是太陽，第 90 天整張畫完整。之後再從新的銀河開始。' : '現在正在翻開地藏王菩薩的畫，從蓮花座往上，第 60 天整張畫完整。';
  $('bNextLeft').textContent = lit >= SP ? '明天開始' : '再 ' + (SP - lit) + ' 天';
  $('bTiles').innerHTML = '';
  if (pic) for (const { pos, on, last } of litTiles(pic, lit)) {
    const cell = document.createElement('div'), t = document.createElement('div');
    cell.className = 'bj-cell' + (on ? ' on' : '');
    t.className = 'bj-tile' + (last ? ' last' : '');
    t.style.backgroundPosition = pos;
    cell.appendChild(t); $('bTiles').appendChild(cell);
  }
  $('bJSub').textContent = pic ? pic.sub + '・' + lit + ' / 30' : '';
  $('bTiles').setAttribute('aria-label', pic ? pic.sub + '：30 塊已經翻開 ' + lit + ' 塊' : '');
  // 銀河（星塵版）：深色主題直接畫在背景上；淺色主題放在銀河黑的框裡，天數寫在框下面
  const dk = DARK_THEMES.includes(state.theme);
  $('bStageG').classList.toggle('box', !dk);
  $('bGalCv').dataset.gk = bTab === 'gal' && !isJ ? (dk ? 'stage' : 'box') + '|' + lit : '';
  $('bGalCv').setAttribute('aria-label', '銀河：30 顆星已經點亮 ' + lit + ' 顆');
  $('bSpiralNote').textContent = $('bJNote').textContent = nd ? '已經練習 ' + nd + ' 天' + (full > 0 && !isJ ? '，這是第 ' + (full + 1) + ' 個銀河' : '') : '每練習一天，就亮一顆星';
  // 印章
  $('bStamps').innerHTML = '';
  let n = 0;
  STAMPS.forEach(([k, name, rule, test], i) => {
    const on = test(B); if (on) n++;
    const el = document.createElement('div');
    el.className = 'bitem';
    el.innerHTML = '<div class="bstamp' + (on ? ' on' : '') + (i % 3 === 1 ? ' square' : '') + '"></div><span class="bsmall"></span>';
    el.firstChild.textContent = name;
    if (on) el.firstChild.style.transform = 'rotate(' + ST_ROT[i] + 'deg)';
    el.lastChild.textContent = rule;
    const LS = LC_ST[k];
    if (LS) {   // 百字明、大悲：還沒拿到之前，下面寫目前連續幾天
      el.lastChild.classList.add('bal');
      if (!on) { const p = document.createElement('span'); p.className = 'bprog'; p.textContent = Math.min(LS.days, streak(B[LS.key] || {})) + ' / ' + LS.days + ' 天'; el.appendChild(p); }
    }
    $('bStamps').appendChild(el);
  });
  $('bGalMeta').textContent = nd + ' 天';
  $('bStMeta').textContent = n + ' / ' + STAMPS.length;
  $('bTabGal').hidden = bTab !== 'gal';
  $('bStamps').hidden = bTab !== 'st';
  document.querySelectorAll('.btab').forEach(b => b.classList.toggle('on', b.dataset.tab === bTab));
  galSync();
}
// 完成畫面上，依序跳出這次拿到的新印章
function showAward() {
  const aw = awards[0];
  $('award').hidden = !aw;
  if (!aw) return;
  const sp = STAMPS.findIndex(x => x[0] === aw);
  if (sp < 0) { awards.shift(); showAward(); return; }
  $('awStamp').textContent = STAMPS[sp][1];
  $('awStamp').classList.toggle('square', sp % 3 === 1);
  $('awTitle').textContent = STAMPS[sp][2];
  $('awSub').textContent = '已經蓋在你的印章冊裡。';
}
const mins = sec => Math.max(1, Math.round(sec / 60));
// 首頁的「點亮」卡片：銀河（或地藏王菩薩的畫）練到哪裡，再提醒今天練了沒；點一下打開勳章的「點亮」
function renderLit() {
  const B = bdg(), SP = 30, nd = Object.keys(B.days).length, { k: lk, lit, full } = litStage(nd);
  const pic = LIT_PIC[lk], isJ = !!pic, done = !!B.days[today()], stk = streak(B.days);
  const dk = DARK_THEMES.includes(state.theme);
  // 今天點掉了就不出現，明天再出現
  if (state.litHide === today()) { $('lit').hidden = true; return; }
  $('lit').hidden = false; $('lit').classList.remove('bye'); $('lit').classList.toggle('dk', dk);
  $('litGal').hidden = isJ; $('litJ').hidden = !isJ; $('litJ').classList.toggle('sea', lk === 2);
  // 銀河：小框是銀河黑，裡面是會動的星塵銀河（淺色主題也一樣）
  $('lit').classList.toggle('gal', !isJ);
  $('litCv').dataset.gk = isJ ? '' : 'mini|' + lit;
  if (!isJ) galSync();
  else {
    $('litTiles').innerHTML = '';
    for (const { pos, on } of litTiles(pic, lit)) { const t = document.createElement('div'); t.className = on ? 'on' : ''; t.style.backgroundPosition = pos; $('litTiles').appendChild(t); }
  }
  const more = isJ ? '再翻開一塊' : '再亮一顆星', fin = lit >= SP;
  const note = !nd ? '每練習一天，就點亮一顆星。從今天開始吧。'
    : done ? (fin ? (lk === 2 ? '整張畫完整了！明天開始新的銀河。' : lk === 1 ? '整張畫完整了！明天開始翻開下一張「海上日落」。' : '銀河完整了！明天開始翻開地藏王菩薩的畫。') : (isJ ? '今天翻開了一塊，明天再來翻下一塊。' : '今天的星已經亮了，明天再來點亮下一顆。'))
    : stk >= 2 ? '已經連續 ' + stk + ' 天，今天也來練一次，' + more + '。' : '今天還沒練。完成一次練習，就' + more + '。';
  const big = !nd ? '還沒有點亮' : isJ ? '翻開 ' + lit + ' / 30' : '已經點亮 ' + nd + ' 天';
  const title = pic ? pic.t : full > 0 ? '第 ' + (full + 1) + ' 個銀河・' + lit + ' / 30' : '點亮銀河・' + lit + ' / 30';
  $('litTitle').textContent = title; $('litBig').textContent = big; $('litNote').textContent = note;
  $('litNote').classList.toggle('todo', !!nd && !done);
  $('lit').setAttribute('aria-label', title + '，' + big + '。' + note + '點一下關掉這個提醒，明天會再出現');
}
function renderToday() {
  renderLit();
  const it = todayLog(), rows = EX.filter(e => it[e.id]).map(e => ({ name: e.name, n: it[e.id].n, sec: it[e.id].sec }));
  const n = rows.reduce((a, r) => a + r.n, 0), sec = rows.reduce((a, r) => a + r.sec, 0);
  // 今天點掉了就不出現，明天練了再出現
  const off = !n || state.todayHide === today();
  $('today').hidden = off;
  if (off) return;
  $('today').classList.remove('bye');
  $('today').setAttribute('aria-label', '今天練習 ' + mins(sec) + ' 分鐘，完成 ' + n + ' 次。點一下關掉，明天練了會再出現');
  $('todayMin').textContent = mins(sec) + ' 分鐘';
  $('todayN').textContent = '完成 ' + n + ' 次';
  $('todayRows').innerHTML = '';
  rows.forEach(r => {
    const row = document.createElement('div');
    row.className = 'today-row';
    row.innerHTML = '<span></span><span></span>';
    row.children[0].textContent = r.name;
    row.children[1].textContent = r.n + ' 次 · ' + mins(r.sec) + ' 分鐘';
    $('todayRows').appendChild(row);
  });
}

// ---------- 節奏計算 ----------
const bpmOf = ex => { const c = state.custom[ex.id]; return c && c.length === 1 ? c[0] : ex.bpm; };
const F478 = { 4780: [4, 7, 8, 0], 4086: [4, 0, 8, 6] };
const fKey = () => (state.fMode === '4086' ? '4086' : '4780');
function secsOf(ex) {
  if (ex.id === '478') { const m = fKey(), c = state.custom['478-' + m]; return c && c.length === 4 ? c : F478[m]; }
  if (ex.fixed) return ex.base.map(b => b[1]);
  if (ex.bpm) { const h = 30 / bpmOf(ex); return [h, h]; }
  const c = state.custom[ex.id];
  // 練習的段數改過的話（例如鼻孔交替呼吸多了一段閉氣），舊的自訂秒數就不再適用
  return c && c.length === ex.base.length ? c : ex.base.map(b => b[1]);
}
// 鼻孔交替呼吸可選三段（吸・閉・吐）或四段（吸・閉・吐・閉）；三段時略過吐氣後的閉氣
const n3 = ex => ex.id === 'nostril' && state.nMode !== '4';
const seq478 = () => (fKey() === '4086' ? [[0, '吸氣'], [2, '吐氣'], [3, '閉氣']] : [[0, '吸氣'], [1, '閉氣'], [2, '吐氣']]);
const seqOf = ex => ex.id === '478' ? seq478() : (n3(ex) ? ex.seq.filter(([bi]) => bi !== 3) : ex.seq || ex.base.map((b, i) => [i, b[3] || b[2]]));
const cycleOf = ex => { const s = secsOf(ex); return seqOf(ex).reduce((a, [bi]) => a + s[bi], 0); };

// ---------- 諧振式呼吸：慢慢變慢 ----------
// 從比較快的速度開始，每一口氣比上一口長一點點，慢到目標（原本的每分鐘次數）就停在那裡
const bsNum = b => (Math.round(b * 10) / 10).toFixed(1).replace(/\.0$/, '');   // 每分鐘幾次：8.1、6
// 從每分鐘幾次開始（至少比目標多 1 次，最多 20 次）、花幾分鐘慢下來（1 到 300 分鐘；10 分鐘以內一次調 1 分鐘，10 到 60 分鐘一次調 5 分鐘，超過 60 分鐘一次調 10 分鐘）
const bsFromOf = ex => Math.min(20, Math.max(bpmOf(ex) + 1, Math.round(+state.bellyFrom || 12)));
const bsRampOf = () => Math.min(300, Math.max(1, Math.round(+state.bellyRamp || 3)));
function bsAdj(ex, k, d) {
  if (k === 'bellyFrom') state.bellyFrom = Math.min(20, Math.max(bpmOf(ex) + 1, bsFromOf(ex) + d));
  else { const v = bsRampOf(), n = d > 0 ? (v < 10 ? v + 1 : v < 60 ? Math.floor(v / 5) * 5 + 5 : Math.floor(v / 10) * 10 + 10) : (v <= 10 ? v - 1 : v <= 60 ? Math.ceil(v / 5) * 5 - 5 : Math.ceil(v / 10) * 10 - 10); state.bellyRamp = Math.min(300, Math.max(1, n)); }
  save(); renderSetup();
}
function bsSum(ex, open) {
  const f = bsFromOf(ex), t = bpmOf(ex), R = bsRampOf(), m = state.minutes;
  if (!open && R > m) return '總練習長度只有 ' + m + ' 分鐘，所以整段都在慢慢變慢，最後才到每分鐘 ' + t + ' 次。想用 ' + R + ' 分鐘慢下來，請把總練習長度調長，或選「不限時間」。';
  if (!open && R === m) return '整段 ' + m + ' 分鐘都在慢慢變慢，最後才到每分鐘 ' + t + ' 次。想在 ' + t + ' 次多練一會兒，可以把總練習長度調長。';
  return '前 ' + R + ' 分鐘，從每分鐘 ' + f + ' 次慢慢變成 ' + t + ' 次；' + (open ? '之後' : '剩下的時間') + '停在 ' + t + ' 次。';
}
// bs：這一次練習的排法（沒有選慢慢變慢時是 null）。p0／p1＝第一口氣／目標的一吸一吐幾秒，inc＝每一口氣比上一口多幾秒，R＝大約幾秒慢下來
// per／cum＝已經開始的每一口氣：幾秒、從第幾秒開始（從第一口氣算起，暫停的時間不算）；hold＝按了「先停在這個速度」
let bs = null;
function bsNew(ex, total) {
  const p1 = 60 / bpmOf(ex), p0 = 60 / bsFromOf(ex), R = Math.min(bsRampOf() * 60, total || 1e9), N = Math.max(2, Math.round(R / ((p0 + p1) / 2)));
  return { p0, p1, R, inc: (p1 - p0) / (N - 1), per: [], cum: [], hold: false, total: total || 0 };
}
const bsNextP = (b, last) => b.hold ? last : Math.min(b.p1, last + b.inc);
// 第 t 秒在哪一口氣：st＝那一口氣從第幾秒開始，p＝那一口氣幾秒。還沒開始的口氣照現在的規則往下排
function bsAt(t) {
  const b = bs, n = b.cum.length; let i = n - 1;
  while (i > 0 && b.cum[i] > t) i--;
  if (n && i < n - 1) return { st: b.cum[i], p: b.cum[i + 1] - b.cum[i] };
  let st = n ? b.cum[i] : 0, p = n ? b.per[i] : b.p0;
  while (t >= st + p) { st += p; p = bsNextP(b, p); }
  return { st, p };
}
const bsLv = t => { if (t < 0) return 0; const a = bsAt(t); return (1 - Math.cos(2 * Math.PI * (t - a.st) / a.p)) / 2; };   // 0＝吐完，1＝吸滿
const bsNow = () => waveStart == null ? 0 : ((gPause0 || performance.now()) - waveStart) / 1000;
// 波形：畫現在前面 10 秒到這一口氣結束後 11 秒；每一口氣開始、或按了「先停在這個速度」時重畫
function bsPath() {
  const t = bsNow(), a = bsAt(Math.max(0, t)), t1 = Math.max(t, a.st + a.p) + 11, pts = [];
  for (let x = t - 10; x <= t1; x += .125) pts.push((x * 16).toFixed(1) + ' ' + (140 - 120 * bsLv(x)).toFixed(1));
  return 'M' + pts.join(' L');
}
// 練習畫面上的字和速度線：現在每分鐘幾次、這一輪幾秒、速度線（練過的照實際，還沒練的照現在的規則排）、按鈕的字
function bsDraw() {
  const b = bs; if (!b) return;
  const t = Math.max(0, bsNow()), n = b.cum.length, per = n ? b.per[n - 1] : b.p0, top = per >= b.p1 - 1e-6, pts = [];
  for (let i = 0; i < n; i++) pts.push([b.cum[i], b.per[i]]);
  if (!n) pts.push([0, b.p0]);
  let st = pts[pts.length - 1][0], p = pts[pts.length - 1][1], reach = top ? st : null;
  const lim = b.total || Math.max(b.R * 1.5, t + 30);
  for (let k = 0; k < 12000 && st < lim && reach == null; k++) { st += p; p = bsNextP(b, p); pts.push([st, p]); if (p >= b.p1 - 1e-6) reach = st; }
  const X1 = b.total || Math.max(b.R * 1.5, t + 30, reach != null ? reach + 30 : 0);
  const X = v => (4 + 262 * v / X1).toFixed(1), Y = q => (6 + 40 * (Math.min(b.p1, Math.max(b.p0, q)) - b.p0) / ((b.p1 - b.p0) || 1)).toFixed(1);
  const last = pts[pts.length - 1];
  let k = 0; while (k < pts.length - 1 && pts[k + 1][0] <= t) k++;
  const nx = pts[k + 1], f = nx ? Math.min(1, Math.max(0, (t - pts[k][0]) / ((nx[0] - pts[k][0]) || 1))) : 0, yv = nx ? pts[k][1] + (nx[1] - pts[k][1]) * f : pts[k][1], tx = Math.min(t, X1);
  $('bsPlan').setAttribute('d', 'M' + pts.map(([a, q]) => X(a) + ' ' + Y(q)).join(' L') + ' L' + X(Math.max(X1, last[0])) + ' ' + Y(last[1]));
  $('bsDone').setAttribute('d', 'M' + pts.slice(0, k + 1).map(([a, q]) => X(a) + ' ' + Y(q)).join(' L') + ' L' + X(tx) + ' ' + Y(yv));
  $('bsMark').setAttribute('cx', X(tx)); $('bsMark').setAttribute('cy', Y(yv));
  const hi = bsNum(60 / b.p0), lo = bsNum(60 / b.p1), now = bsNum(60 / per);
  $('bsHi').textContent = hi; $('bsLo').textContent = lo; $('bsEndT').textContent = fmt(Math.round(X1));
  $('bsChart').setAttribute('aria-label', '速度變化：從每分鐘 ' + hi + ' 次到 ' + lo + ' 次，現在 ' + now + ' 次');
  $('bsRateVal').textContent = now;
  $('cycleSec').textContent = fmtS(Math.round(per * 10) / 10) + ' · ' + (top ? '已經到目標' : b.hold ? '先停在這個速度' : '慢慢變慢中');
  $('bsHoldBtn').textContent = b.hold ? '繼續變慢' : '先停在這個速度';
  $('bsHoldBtn').style.visibility = top ? 'hidden' : '';
}
function bsHoldTgl() { if (!bs) return; bs.hold = !bs.hold; $('wavePath').setAttribute('d', bsPath()); bsDraw(); }

function adj(ex, i, d) {
  if (ex.id === '478') {
    const s = secsOf(ex).slice(), n = d > 0 ? Math.floor(s[i]) + 1 : Math.ceil(s[i]) - 1;
    s[i] = Math.min(60, Math.max(0, n));
    if (seqOf(ex).every(([bi]) => s[bi] === 0)) return;
    state.custom = { ...state.custom, ['478-' + fKey()]: s };
  } else if (ex.bpm) {
    const n = Math.min(12, Math.max(1, bpmOf(ex) + d));
    state.custom = { ...state.custom, [ex.id]: [n] };
  } else {
    const s = secsOf(ex).slice();
    const n = d > 0 ? Math.floor(s[i]) + 1 : Math.ceil(s[i]) - 1;
    s[i] = Math.min(60, Math.max(0, n));
    if (s.slice(0, n3(ex) ? 3 : s.length).every(v => v === 0)) return; // 用到的段不能全部都是 0
    state.custom = { ...state.custom, [ex.id]: s };
  }
  save();
  renderSetup();
}

// ---------- 波形 ----------
function waveSegs(ex) {
  const secs = secsOf(ex); let t = 0, lv = 0; const segs = [];
  seqOf(ex).forEach(([bi]) => {
    const k = ex.base[bi][0], d = secs[bi], to = k === IN ? (ex.base[bi][4] || 1) : k === OUT ? 0 : lv;
    segs.push({ t0: t, t1: t + d, from: lv, to }); t += d; lv = to;
  });
  return { T: t, segs, W: Math.max(300, t * 16) };
}
const segAt = (w, tm) => w.segs.find(s => tm < s.t1) || w.segs[w.segs.length - 1];
function waveAt(w, tm) {
  const s = segAt(w, tm), p = Math.min(1, Math.max(0, (tm - s.t0) / ((s.t1 - s.t0) || 1)));
  const e = (1 - Math.cos(Math.PI * p)) / 2, v = s.from + (s.to - s.from) * e;
  return [tm / w.T * w.W, 140 - v * 120];
}
function waveD(ex) {
  const w = waveSegs(ex), pts = [], N = Math.max(120, Math.ceil(w.T * 8));
  for (let c = -1; c <= 1; c++) for (let i = 0; i <= N; i++) {
    const [x, y] = waveAt(w, w.T * i / N); pts.push((x + c * w.W).toFixed(1) + ' ' + y.toFixed(1));
  }
  return 'M' + pts.join(' L');
}

// ---------- 鯨豚式呼吸：會放大縮小的球 ----------
// 吸氣時平滑地變大；吐氣時慢慢縮小，邊緣變成流動的細波浪、外面有幾圈淡淡的波紋往外散（有阻力、要出聲）
const ball = $('animBall');
function drawBall(phase, prog, now) {
  const ease = x => .5 - .5 * Math.cos(Math.PI * x), cl = x => Math.max(0, Math.min(1, x));
  const tt = now / 1000, v = phase === 'in' ? ease(prog) : 1 - ease(prog), r = 34 + 70 * v;
  const sh = phase === 'in' || reducedMotion() ? 0 : cl(prog * 8) * cl((1 - prog) * 6), amp = sh * 2.6, N = 96;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const a = i / N * 6.2832, rr = r + amp * Math.sin(a * 16 + tt * 9) + amp * .4 * Math.sin(a * 7 - tt * 5);
    d += (i ? 'L' : 'M') + (150 + rr * Math.cos(a)).toFixed(2) + ' ' + (125 + rr * Math.sin(a)).toFixed(2);
  }
  ball.querySelector('[data-k="ball"]').setAttribute('d', d + 'Z');
  ball.querySelector('[data-k="halo"]').setAttribute('r', (r + 6).toFixed(2));
  ball.querySelectorAll('[data-k="rip"]').forEach((el, i) => {
    const u = ((tt / 2.2) + i / 3) % 1;
    el.setAttribute('r', (r + 6 + u * 34).toFixed(1));
    el.setAttribute('opacity', (sh * .5 * (1 - u)).toFixed(3));
  });
}

function tick() {
  const ex = EX[cur];
  if (ex && bs && ex.id === 'belly') {
    if (waveStart != null) {
      const tm = bsNow();
      $('waveDot').style.transform = 'translate(150px,' + (140 - 120 * bsLv(tm)).toFixed(2) + 'px)';
      $('waveG').setAttribute('transform', 'translate(' + (150 - tm * 16).toFixed(2) + ' 0)');
    }
  } else if (ex && waveStart != null) {
    const w = waveSegs(ex), now = performance.now(), tm = ((now - waveStart) / 1000) % w.T;
    if (ex.id === 'res') {
      const sg = segAt(w, tm);
      drawBall(sg.to > sg.from ? 'in' : 'ex', (tm - sg.t0) / ((sg.t1 - sg.t0) || 1), now);
    } else {
      const [x, y] = waveAt(w, tm);
      $('waveDot').style.transform = 'translate(150px,' + y + 'px)';
      $('waveG').setAttribute('transform', 'translate(' + (150 - x).toFixed(2) + ' 0)');
    }
  }
  raf = requestAnimationFrame(tick);
}

// ---------- 背景音樂（手碟、非洲鼓，練習開始時淡入） ----------
let audio = null, fadeIv = 0, loopIv = 0, loopPair = [];
let duck = 1; // 冰人呼吸時背景音樂調小（WH_DUCK），讓呼吸提示音聽得清楚
const musicVol = () => state.vol * duck;
function playMusic(kind) {
  stopMusic(true);
  if (MUSIC_LISTS[kind]) { playList(MUSIC_LISTS[kind]); return; }
  if (kind.startsWith('mine:')) { if (myUrls[kind.slice(5)]) playList([myUrls[kind.slice(5)]]); return; }
  if (!MUSIC_FILES[kind]) return;
  const srcs = [].concat(MUSIC_FILES[kind]);
  const au = new Audio(srcs.shift());
  let switching = false;
  au.onerror = () => { if (srcs.length && audio === au) { switching = true; au.src = srcs.shift(); au.play().catch(() => {}).finally(() => { switching = false; }); } };
  // 被系統停掉（例如切去看影片）時，提示音也一起停
  au.addEventListener('pause', () => { if (audio === au && !switching && !au.error) pauseAllAudio(); });
  au.loop = true; au.volume = 0; au.play().catch(() => {});
  audio = au;
  fadeInWhenPlaying(au);
  const cut = LOOPCUT[kind];
  if (cut) {
    // 快播到結尾淡出前，換另一個播放器從淡入之後接著播
    au.loop = false;
    const B = new Audio();
    B.addEventListener('pause', () => { if (audio === B) pauseAllAudio(); });
    loopPair = [au, B];
    loopIv = setInterval(() => {
      const a = audio;
      if (a !== au && a !== B) return;
      if (!B.src && au.currentSrc) B.src = au.currentSrc;
      if (!a.duration || a.paused || a.currentTime < a.duration - cut[1]) return;
      const nx = a === au ? B : au;
      nx.currentTime = cut[0]; nx.volume = a.volume;
      audio = nx; nx.play().catch(() => {}); a.pause();
    }, 40);
  }
}
function playList(list) {
  let k = 0;
  const au = new Audio(list[0]);
  const next = () => {
    if (audio !== au) return;
    k = (k + 1) % list.length;
    // 下一首是同一個檔案就從頭重播，不必重新載入
    if (au.src.endsWith(list[k])) au.currentTime = 0; else au.src = list[k];
    au.play().catch(() => {});
  };
  au.onended = next; au.onerror = next;
  // 播完一首時也會觸發 pause，那不算被系統停掉
  au.addEventListener('pause', () => { if (audio === au && !au.ended && !au.error) pauseAllAudio(); });
  au.volume = 0; au.play().catch(() => {});
  audio = au;
  fadeInWhenPlaying(au);
}
// 真的有聲音了才淡入：還沒存在手機裡的背景聲音，第一次要先下載完才會開始播
function fadeInWhenPlaying(au) {
  let v = 0, go = false;
  const run = () => {
    if (go) return; go = true;
    clearInterval(fadeIv);
    fadeIv = setInterval(() => { v = Math.min(1, v + .05); if (audio && !musicHeld) audio.volume = v * musicVol(); if (v >= 1) clearInterval(fadeIv); }, 60);
  };
  if (!au.paused && au.readyState >= 3) run(); else au.addEventListener('playing', run, { once: true });
}
function stopMusic(immediate) {
  clearInterval(fadeIv); clearInterval(loopIv); clearInterval(holdIv); musicHeld = false;
  const au = audio; audio = null;
  loopPair.forEach(a => { if (a !== au) a.pause(); }); loopPair = [];
  if (!au) return;
  if (immediate) { au.pause(); return; }
  const from = au.volume, t0 = performance.now();
  const iv = setInterval(() => {
    const p = Math.min(1, (performance.now() - t0) / 600);
    au.volume = from * (1 - p);
    if (p >= 1) { clearInterval(iv); au.pause(); }
  }, 30);
}
// 練習按了暫停：背景音樂 0.8 秒內慢慢變小聲、停在原地；按繼續：從停的地方接著播，1 秒內回到原本的音量
// musicHeld＝音樂因為暫停停著（不是被系統停掉的，回到網頁時也不要自己播起來）
let musicHeld = false, holdIv = 0;
function musicHold() {
  if (musicHeld) return;
  musicHeld = true; clearInterval(holdIv); clearInterval(fadeIv);
  const au = audio;
  if (!au) return;
  if (au.paused) { au.pause(); return; }   // 還在下載、還沒開始播：不要等一下自己播起來
  const v0 = au.volume; let k = 0;
  holdIv = setInterval(() => {
    k++;
    if (audio !== au || !musicHeld) { clearInterval(holdIv); return; }
    au.volume = Math.max(0, v0 * (1 - k / 16));
    if (k >= 16) { clearInterval(holdIv); au.pause(); }
  }, 50);
}
function musicGo() {
  if (!musicHeld) return;
  musicHeld = false; clearInterval(holdIv);
  if (ac && ac.state !== 'running') ac.resume().catch(() => {});
  const au = audio;
  if (!au) return;
  if (au.paused) au.play().catch(() => {});
  const v0 = au.volume, to = musicVol(); let k = 0;
  holdIv = setInterval(() => {
    k++;
    if (audio !== au || musicHeld) { clearInterval(holdIv); return; }
    au.volume = v0 + (to - v0) * Math.min(1, k / 20);
    if (k >= 20) clearInterval(holdIv);
  }, 50);
}

// ---------- 我的錄音（使用者自己上傳，只存在這台裝置的瀏覽器裡，不會上傳到網站） ----------
const MINE_MAX = 30;   // 最多幾個。檔案大小不設限；裝置留給網站的空間不夠時存不進去，addMine 會跳出提示
let mine = [];        // [{ id, name }]
const myUrls = {};    // id → 播放用的網址
const stripExt = n => String(n || '').replace(/\.[^.]+$/, '') || '錄音';
function idb(mode, fn) {
  return new Promise((ok, no) => {
    const r = indexedDB.open('haohao-mine', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f');
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('f', mode), q = fn(tx.objectStore('f'));
      tx.oncomplete = () => ok(q && q.result);
      tx.onerror = tx.onabort = () => no(tx.error);   // 空間不夠時，有些瀏覽器只會觸發 abort
    };
  });
}
function loadMine() {
  const keys = [], vals = [];
  return idb('readonly', st => {
    const c = st.openCursor();
    c.onsuccess = () => { const cur = c.result; if (cur) { keys.push(cur.key); vals.push(cur.value); cur.continue(); } };
  }).then(() => {
    mine = [];
    keys.forEach((k, i) => {
      const v = vals[i];
      if (v && v.blob) { myUrls[k] = URL.createObjectURL(v.blob); mine.push({ id: String(k), name: stripExt(v.name) }); }
    });
  }).catch(() => {}).then(() => {
    // 選的錄音已經不在了（例如清除過瀏覽器資料），或那首音樂已下架（例如水下），改回「無」
    const gone = m => m.startsWith('mine:') ? !myUrls[m.slice(5)] : !MUSIC.some(([k]) => k === m);
    if (gone(state.music)) { state.music = 'none'; save(); }
    if (state.wh && state.wh.music && gone(state.wh.music)) { state.wh = { ...state.wh, music: 'none' }; save(); }
    if (cur != null && !screens.setup.hidden) renderSetup();
    if (cur != null && !screens.rbSetup.hidden) rbRenderSetup();
    if (cur != null && !screens.whSetup.hidden) whRenderSetup();
    if (cur != null && !screens.lsSetup.hidden) lsRenderSetup();
  });
}
function addMine(f) {
  const id = Date.now().toString(36);
  idb('readwrite', st => st.put({ blob: f, name: f.name }, id)).then(() => {
    myUrls[id] = URL.createObjectURL(f);
    mine.push({ id, name: stripExt(f.name) });
    // 在「觀想」上傳的，就選為觀想的背景音樂
    if (!screens.vizFull.hidden) { vzSetM('mine:' + id); return; }
    // 在冰人呼吸設定頁上傳的，就選為冰人呼吸的背景音樂；其他練習（包括重生呼吸）共用一般的背景音樂
    if (cur != null && EX[cur].id === 'wimhof') { whSet('music', 'mine:' + id); return; }
    // 在聆聽設定頁上傳的，直接加進選的聲音（最多 3 種）
    if (cur != null && EX[cur].id === 'listen') {
      if (lqMode() === 'seq') { if (lsSheet) { lsSheet = { ...lsSheet, k: 'mine:' + id, d: 0 }; if (lsSheet.m === 'once') lqDur(lsSheet.k); } }
      else { const s = lsSel(); if (s.length < LS_MAX) state.lsSel = [...s, 'mine:' + id]; save(); }
      lsRenderSetup(); return;
    }
    state.music = 'mine:' + id; save(); renderMusicSetup();
  }).catch(() => alert('無法儲存這個檔案。可能是這台裝置留給網站的空間不夠，請換小一點的檔案試試。'));
}
function delMine(m) {
  if (!confirm('要刪除「' + m.name + '」嗎？')) return;
  idb('readwrite', st => st.delete(m.id)).catch(() => {});
  if (myUrls[m.id]) URL.revokeObjectURL(myUrls[m.id]);
  delete myUrls[m.id];
  mine = mine.filter(x => x.id !== m.id);
  if (state.music === 'mine:' + m.id) { state.music = 'none'; save(); }
  if (state.wh && state.wh.music === 'mine:' + m.id) { state.wh = { ...state.wh, music: 'none' }; save(); }
  if (Array.isArray(state.lsSel) && state.lsSel.includes('mine:' + m.id)) { state.lsSel = state.lsSel.filter(k => k !== 'mine:' + m.id); save(); }
  // 接著播的清單裡用到這個錄音的段落也拿掉
  if (Array.isArray(state.lsSeq) && state.lsSeq.some(x => x && x.k === 'mine:' + m.id)) { state.lsSeq = state.lsSeq.filter(x => !(x && x.k === 'mine:' + m.id)); save(); }
  lsSheet = null; lsSeqOpen = null;
  renderMusicSetup();
}
// 上傳或刪除錄音後，重畫目前打開的設定頁
function renderMusicSetup() { if (cur != null && EX[cur].id === 'rebirth') rbRenderSetup(); else if (cur != null && EX[cur].id === 'listen') lsRenderSetup(); else if (cur != null && EX[cur].id === 'bone') bpRenderSetup(); else if (cur != null && EX[cur].id === 'recite') rcRenderSetup(); else renderSetup(); }
$('mineFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) addMine(f); });

// ---------- 節拍音效（即時合成） ----------
let ac = null, noiseBuf = null, breath = null;
function ctx() {
  if (!ac) {
    // iPhone 靜音模式下仍要播放音效（Safari 17+）
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ac = new (window.AudioContext || window.webkitAudioContext)();
    // 提示音被系統中斷時，背景音樂也一起停
    ac.onstatechange = () => { if (ac.state === 'running') return; if (ls) { lsSysPause(); return; } if (practicing() && !syncPaused) pauseAllAudio(); };
    // 在點擊當下播一段無聲，解鎖手機上的音效
    const s = ac.createBufferSource();
    s.buffer = ac.createBuffer(1, 1, ac.sampleRate);
    s.connect(ac.destination); s.start(0);
  }
  if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume();
  return ac;
}

// ---------- 背景音樂與提示音保持一致 ----------
// 練習中只要其中一個被系統停掉，另一個也跟著停；回到網頁時兩個一起恢復
let syncPaused = false;
const practicing = () => !screens.run.hidden || !$('whRun').hidden || !$('whHold').hidden || !$('rbRun').hidden || !$('bpRun').hidden || !$('rcRun').hidden;
const showResumeTip = on => document.querySelectorAll('.resume-tip').forEach(b => { b.hidden = !on; });
function pauseAllAudio() {
  if (!practicing() || syncPaused || musicHeld) return;   // 按了暫停、我們自己停的音樂，不算被系統停掉
  syncPaused = true;
  stopCue();
  if (audio && !audio.paused) audio.pause();
  if (ac && ac.state === 'running') ac.suspend();
  keepAlive.pause();
  showResumeTip(true);
}
const audioStopped = () => (ac && ac.state !== 'running') || (audio && audio.paused && !musicHeld);
let resumeCheck = 0;
function resumeAllAudio() {
  clearTimeout(resumeCheck);
  if (!practicing()) { syncPaused = false; return; }
  syncPaused = false;
  showResumeTip(false);
  if (ac && ac.state !== 'running') ac.resume().catch(() => {});
  if (audio && audio.paused && !musicHeld) audio.play().catch(() => {});   // 按了暫停的話，音樂等按「繼續」再播
  keepAlive.play().catch(() => {});
  // iPhone 不允許網頁自己恢復聲音，失敗的話顯示「點一下繼續」
  resumeCheck = setTimeout(() => { if (practicing() && audioStopped()) { syncPaused = false; pauseAllAudio(); } }, 800);
}
function onReturn() {
  if (!document.hidden && practicing() && (syncPaused || audioStopped())) resumeAllAudio();
}
document.addEventListener('visibilitychange', onReturn);
window.addEventListener('pageshow', onReturn);
window.addEventListener('focus', onReturn);

// 較舊的 iPhone 在靜音模式會把合成音效靜音，播放一段無聲音檔可以避免
const keepAlive = (() => {
  const n = 4000, buf = new Uint8Array(44 + n), v = new DataView(buf.buffer);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) buf[o + i] = s.charCodeAt(i); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  str(36, 'data'); v.setUint32(40, n, true); buf.fill(128, 44);
  let bin = ''; buf.forEach(b => { bin += String.fromCharCode(b); });
  const a = new Audio('data:audio/wav;base64,' + btoa(bin));
  a.loop = true;
  a.setAttribute('playsinline', '');
  return a;
})();
function noise() {
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ac.createBufferSource();
  s.buffer = noiseBuf; s.loop = true;
  return s;
}
function stopBreath() {
  const b = breath; if (!b) return;
  breath = null;
  const t = ac.currentTime;
  try {
    // 從目前音量淡出，避免直接跳回預定值造成「啪」一聲
    const gn = b.g.gain;
    if (gn.cancelAndHoldAtTime) gn.cancelAndHoldAtTime(t);
    else { const v = gn.value; gn.cancelScheduledValues(t); gn.setValueAtTime(v, t); }
    gn.setTargetAtTime(0, t, .08);
    b.s.stop(t + .5);
  } catch (e) {}
}
// 諧振式呼吸：每段開頭敲一下鼓（吸氣高音、吐氣低音）；at 是要在什麼時間敲（試聽用），不給就是現在
function drumFx(high, at) {
  if (syncPaused) return; // 暫停中不要排入聲音，否則恢復時會一次全部響起
  ctx();
  const now = at || ac.currentTime, f0 = high ? 520 : 390;
  [[1, .32, .22], [1.5, .12, .12], [2.4, .06, .07]].forEach(([m, v, d]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = m === 1 ? 'triangle' : 'sine';
    o.frequency.setValueAtTime(f0 * m * 1.15, now);
    o.frequency.exponentialRampToValueAtTime(f0 * m, now + .02);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(v, now + .002);
    g.gain.exponentialRampToValueAtTime(.001, now + d);
    o.connect(g); g.connect(ac.destination);
    o.start(now); o.stop(now + d + .05);
  });
  const s = noise(), hp = ac.createBiquadFilter(), ng = ac.createGain();
  hp.type = 'highpass'; hp.frequency.value = 4000;
  ng.gain.setValueAtTime(.1, now); ng.gain.exponentialRampToValueAtTime(.001, now + .025);
  s.connect(hp); hp.connect(ng); ng.connect(ac.destination);
  s.start(now); s.stop(now + .04);
}
// 其他練習：每段開頭播放提示音（吸氣、吸氣後閉氣、吐氣、吐氣後閉氣）。兩組可在設定頁切換：
// 鈴聲：audio/cues/ 四個音檔，已去掉開頭空白並調成一樣大聲
// 舌鼓：原本的 audio/cue-in、cue-out、cue-hold.wav（鋼舌鼓高低音，兩次閉氣都是木魚）
const CUESETS = [['bell', '鈴聲'], ['drum', '舌鼓']];
// 諧振式呼吸只有吸氣、吐氣，提示音另外選：鼓聲（原本的，預設）或鈴聲（和上面的鈴聲同一組）
const BELLYCUES = [['beat', '鼓聲'], ['bell', '鈴聲']];
const CUE_KEYS = ['in', 'hold-in', 'out', 'hold-out'];
const cueBufs = {};
let cueSrc = null;
function cueUrl(set, key) {
  return set === 'drum' ? 'audio/cue-' + (key.startsWith('hold') ? 'hold' : key) + '.wav' : 'audio/cues/' + key + '.wav';
}
function loadCue(key, set) {
  const u = cueUrl(set || state.cueSet || 'bell', key);
  return cueBufs[u] || (cueBufs[u] = fetch(u).then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).catch(() => null));
}
function loadCues() {
  ctx(); stopPreview();
  CUE_KEYS.forEach(key => loadCue(key));
  if (state.bellyCue === 'bell') { loadCue('in', 'bell'); loadCue('out', 'bell'); }
}
// 設定頁點選提示音時試聽一輪：吸氣、閉氣、吐氣、閉氣，每個間隔 1 秒
let preview = [], previewTok = 0, previewEnd = 0;
function stopPreview() {
  previewTok++;
  preview.forEach(s => { try { s.stop(); } catch (e) {} });
  preview = [];
}
// 諧振式呼吸試聽吸氣、吐氣兩聲（belly 為 true）；鼓聲是即時合成的，直接排兩下
function previewCues(set, belly) {
  ctx(); stopPreview();
  const tok = previewTok;
  keepAlive.play().catch(() => {});
  clearTimeout(previewEnd);
  previewEnd = setTimeout(() => { if (!practicing() && !ls) keepAlive.pause(); }, 6000);
  if (belly && set === 'beat') { const t0 = ac.currentTime + .05; drumFx(true, t0); drumFx(false, t0 + 1.2); return; }
  const keys = belly ? ['in', 'out'] : CUE_KEYS, gap = belly ? 1.2 : 1;
  Promise.all(keys.map(key => loadCue(key, set))).then(bufs => {
    if (tok !== previewTok) return;
    const t0 = ac.currentTime + .05;
    bufs.forEach((b, i) => {
      if (!b) return;
      const s = ac.createBufferSource(), g = ac.createGain();
      g.gain.value = .6; s.buffer = b;
      s.connect(g); g.connect(ac.destination); s.start(t0 + i * gap);
      preview.push(s);
    });
  });
}
// 閉氣要分吸氣後還是吐氣後：往前找最近一段不是閉氣的呼吸
function prevKind(ex, seq, i) {
  for (let j = 1; j < seq.length; j++) {
    const q = ex.base[seq[(i - j + seq.length) % seq.length][0]][0];
    if (q !== HOLD) return q;
  }
  return IN;
}
function cueFx(k, gain, prev, set) {
  if (syncPaused) return;
  loadCues();
  const key = k === IN ? 'in' : k === OUT ? 'out' : prev === OUT ? 'hold-out' : 'hold-in';
  loadCue(key, set).then(b => {
    if (!b) return;
    const s = ac.createBufferSource(), g = ac.createGain();
    g.gain.value = gain || .6; s.buffer = b;
    s.connect(g); g.connect(ac.destination); s.start();
    cueSrc = { s, g };
  });
}
function stopCue() {
  const c = cueSrc; if (!c) return;
  cueSrc = null;
  const t = ac.currentTime;
  try { c.g.gain.setTargetAtTime(0, t, .08); c.s.stop(t + .4); } catch (e) {}
}

// ---------- 畫面 ----------
const screens = { badges: $('badges'), setup: $('setup'), run: $('run'), done: $('done'), whSetup: $('whSetup'), whRun: $('whRun'), whHold: $('whHold'), whDone: $('whDone'), rbSetup: $('rbSetup'), rbRun: $('rbRun'), rbDone: $('rbDone'), lsSetup: $('lsSetup'), lsRun: $('lsRun'), lsDone: $('lsDone'), bpSetup: $('bpSetup'), bpRun: $('bpRun'), bpDone: $('bpDone'), rcSetup: $('rcSetup'), rcRun: $('rcRun'), rcDone: $('rcDone'), remind: $('remindPage'), draw: $('drawPage'), video: $('videoPage'), reader: $('readerPage'), recipe: $('recipePage'), relisten: $('relistenPage'), set: $('setPage'), viz: $('vizPage'), vizFull: $('vizFull') };
function show(mode) {
  for (const k in screens) screens[k].hidden = k !== mode;
  // 離開朗讀、抽牌：正在唸的停掉（rdUi、rdOne 在下面「朗讀」那一段；一開始還沒有東西在唸）
  if (rdOne && mode !== 'draw') rdKill();
  if (rdUi && rdUi.p && rdUi.p.on && mode !== 'reader') { rdKill(); rdUi.p.on = false; }
  document.body.style.overflow = mode ? 'hidden' : '';
  galSync();
  remindRender();   // 首頁的「提醒自己」：回首頁的時候重畫
  drawRender();     // 首頁「抽牌」那一列的小字、抽牌的畫面
}
function bind(key, val) { document.querySelectorAll('[data-bind="' + key + '"]').forEach(el => { el.textContent = val; }); }

function renderHome() {
  const list = $('list');
  list.innerHTML = '';
  EX.forEach((ex, i) => {
    const row = document.createElement('button');
    row.className = 'row' + (ex.wip ? ' row-wip' : '');
    const icon = document.createElement('div');
    icon.className = 'row-icon';
    icon.innerHTML = '<svg viewBox="0 0 32 32">' + (ICON_SVGS[ex.id]
      || '<path d="' + ICONS[ex.id] + '" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>') + '</svg>';
    const name = document.createElement('span');
    name.className = 'row-name';
    name.textContent = ex.label || ex.name;
    const main = document.createElement('div');
    main.className = 'row-main';
    main.append(icon, name);
    row.append(main);
    if (ex.wip) {
      // 還沒做好的練習：灰掉、標示「未上架」，不能點
      row.setAttribute('aria-disabled', 'true');
      const tag = document.createElement('span');
      tag.className = 'row-tag'; tag.textContent = '未上架';
      row.append(tag);
    } else row.addEventListener('click', () => openEx(i));
    list.appendChild(row);
  });
  // 「觀想」：全螢幕的動畫，可以選背景音樂（不算練習）
  const zr = document.createElement('button');
  zr.className = 'row row-viz'; zr.dataset.action = 'vz-open';
  zr.innerHTML = '<span class="row-main"><span class="row-icon">' + VIZ_ICON + '</span><span class="row-name">觀想</span></span>';
  list.appendChild(zr);
  // 「影片」：收藏 YouTube 影片，在網站裡播（不算練習）
  const vr = document.createElement('button');
  vr.className = 'row row-video'; vr.dataset.action = 'vd-open';
  vr.innerHTML = '<span class="row-main"><span class="row-icon">' + VIDEO_ICON + '</span><span class="row-name">影片</span></span>';
  list.appendChild(vr);
  // 「共修重聽」：七屆全球共修的重聽打勾表（不算練習）
  const lr = document.createElement('button');
  lr.className = 'row row-relisten'; lr.dataset.action = 'rl-open';
  lr.innerHTML = '<span class="row-main"><span class="row-icon">' + RELISTEN_ICON + '</span><span class="row-name">共修重聽</span></span>';
  list.appendChild(lr);
  // 「抽牌」：隨時抽一張自己寫的句子來看
  const dr = document.createElement('button');
  dr.className = 'row row-draw'; dr.dataset.action = 'draw-open';
  dr.innerHTML = '<span class="row-main"><span class="row-icon">' + DRAW_ICON + '</span><span class="row-name">抽牌</span></span>';
  list.appendChild(dr);
  // 「朗讀」：貼上文字，用手機內建的語音一句一句唸（不算練習）
  const rr = document.createElement('button');
  rr.className = 'row row-reader'; rr.dataset.action = 'rd-open';
  rr.innerHTML = '<span class="row-main"><span class="row-icon">' + READER_ICON + '</span><span class="row-name">朗讀</span></span>';
  list.appendChild(rr);
  // 「食譜」：食譜卡，可以放照片（不算練習）
  const cr = document.createElement('button');
  cr.className = 'row row-recipe'; cr.dataset.action = 'rp-open';
  cr.innerHTML = '<span class="row-main"><span class="row-icon">' + RECIPE_ICON + '</span><span class="row-name">食譜</span></span>';
  list.appendChild(cr);
  // 最下面兩列「勳章」「設定」：原本在右上角選單裡（選單只留感謝、隱私權）
  for (const [cls, act, icon, name] of [['row-badges', 'badges-open', BADGE_ICON, '勳章'], ['row-set', 'set-open', SET_ICON, '設定']]) {
    const r = document.createElement('button');
    r.className = 'row ' + cls; r.dataset.action = act;
    r.innerHTML = '<span class="row-main"><span class="row-icon">' + icon + '</span><span class="row-name">' + name + '</span></span>';
    list.appendChild(r);
  }
  drawRender();
}

const MODES = {
  nostril: { key: 'nMode', def: '3', opts: [['3', '三段（吸・閉・吐）'], ['4', '四段（吸・閉・吐・閉）']] },
  478: { key: 'fMode', def: '4780', opts: [['4780', '4-7-8-0'], ['4086', '4-0-8-6']] },
};
// 背景音樂選項（一般練習和冰人呼吸共用）：內建音樂、我的錄音、「＋ 上傳錄音」
function musicGrid(box, current, pick) {
  box.innerHTML = '';
  MUSIC.concat(mine.map(m => ['mine:' + m.id, m.name])).forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (k === current ? ' on' : '');
    b.textContent = l; b.title = l; b.dataset.snd = k;
    b.addEventListener('click', () => pick(k));
    box.appendChild(b);
  });
  if (mine.length < MINE_MAX) {
    const b = document.createElement('button');
    b.className = 'music-opt music-upload';
    b.textContent = upLabel();
    b.addEventListener('click', () => $('mineFile').click());
    box.appendChild(b);
  }
}
function renderSetup() {
  const ex = EX[cur], secs = secsOf(ex), cycle = cycleOf(ex);
  bind('name', ex.name);
  bind('desc', ex.desc);
  bind('minutes', state.minutes);
  $('wip').hidden = !ex.wip;
  $('setupBody').hidden = !!ex.wip;
  if (ex.wip) return;

  $('adjust').hidden = !!ex.fixed;
  $('rhythmTitle').textContent = ex.bpm ? '呼吸次數' : '每段秒數';
  // 諧振式呼吸：固定速度／慢慢變慢
  const isBelly = ex.id === 'belly', slow = isBelly && !!state.bellySlow;
  $('bellyModes').hidden = !isBelly;
  $('bellyModes').innerHTML = '';
  if (isBelly) [[false, '固定速度'], [true, '慢慢變慢']].forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (slow === k ? ' on' : '');
    b.textContent = l; b.setAttribute('aria-pressed', slow === k);
    b.addEventListener('click', () => { state.bellySlow = k; save(); renderSetup(); });
    $('bellyModes').appendChild(b);
  });
  const rows = ex.id === '478'
    ? seqOf(ex).map(([bi]) => ({ label: ex.base[bi][2], val: fmtS(secs[bi]), i: bi }))
    : slow
    ? [{ label: '開始：每分鐘', val: bsFromOf(ex) + ' 次', dec: () => bsAdj(ex, 'bellyFrom', -1), inc: () => bsAdj(ex, 'bellyFrom', 1) },
       { label: '慢到：每分鐘', val: bpmOf(ex) + ' 次', i: 0 },
       { label: '花多久慢下來', val: bsRampOf() + ' 分鐘', dec: () => bsAdj(ex, 'bellyRamp', -1), inc: () => bsAdj(ex, 'bellyRamp', 1) }]
    : ex.bpm
    ? [{ label: '每分鐘', val: bpmOf(ex) + ' 次', i: 0 }]
    : (n3(ex) ? ex.base.slice(0, 3) : ex.base).map((b, i) => ({ label: b[2], val: fmtS(secs[i]), i }));
  // 練習方式：鼻孔交替呼吸（三段／四段）、吸／吐後閉氣（4-7-8-0／4-0-8-6）
  const modes = MODES[ex.id];
  $('nModeBox').hidden = !modes;
  $('nModes').innerHTML = '';
  if (modes) modes.opts.forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + ((state[modes.key] || modes.def) === k ? ' on' : '');
    b.textContent = l;
    b.addEventListener('click', () => { state[modes.key] = k; save(); renderSetup(); });
    $('nModes').appendChild(b);
  });
  $('phaseRows').innerHTML = '';
  rows.forEach(r => {
    const row = document.createElement('div');
    row.className = 'phase-row';
    row.innerHTML = '<span class="phase-row-label"></span><div class="stepper"><button class="step" aria-label="減少">−</button><span class="step-val"></span><button class="step" aria-label="增加">+</button></div>';
    row.querySelector('.phase-row-label').textContent = r.label;
    row.querySelector('.step-val').textContent = r.val;
    const [dec, inc] = row.querySelectorAll('.step');
    dec.addEventListener('click', r.dec || (() => adj(ex, r.i, -1)));
    inc.addEventListener('click', r.inc || (() => adj(ex, r.i, 1)));
    $('phaseRows').appendChild(row);
  });
  const r1 = Math.round(cycle * 10) / 10;
  $('cycleText').classList.toggle('bs-sum', slow);
  $('bsCare').hidden = !slow;
  $('cycleText').textContent = slow ? bsSum(ex, noEnd(ex)) : ex.bpm
    ? '每 ' + fmtS(r1) + '一吸一吐，吸氣與吐氣各 ' + fmtS(Math.round(cycle * 5) / 10)
    : '一輪 ' + fmtS(r1) + '，' + state.minutes + ' 分鐘約 ' + Math.floor(state.minutes * 60 / cycle) + ' 輪';

  $('minutes').value = state.minutes;
  // 總練習長度：諧振式呼吸可以選「不限時間」，其他練習只有拉桿
  const canOpen = ex.id === 'belly', open = noEnd(ex);
  $('lenModes').hidden = !canOpen;
  $('lenPanel').classList.toggle('len-pick', canOpen);
  $('lenModes').innerHTML = '';
  if (canOpen) [[false, '定時'], [true, '不限時間']].forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (open === k ? ' on' : '');
    b.textContent = l; b.setAttribute('aria-pressed', open === k);
    b.addEventListener('click', () => { state.bellyNoEnd = k; save(); renderSetup(); });
    $('lenModes').appendChild(b);
  });
  $('lenSlider').hidden = open;
  $('lenNote').hidden = !open;
  $('lenVal').textContent = $('startLen').textContent = open ? '不限時間' : state.minutes + ' 分鐘';
  $('music').innerHTML = '';
  musicGrid($('music'), state.music, k => { state.music = k; save(); renderSetup(); });
  $('mineBox').hidden = !mine.length;
  $('mineRows').innerHTML = '';
  mine.forEach(m => {
    const row = document.createElement('div');
    row.className = 'mine-row';
    row.innerHTML = '<span></span><button>刪除</button>';
    row.firstChild.textContent = m.name;
    row.lastChild.addEventListener('click', () => delMine(m));
    $('mineRows').appendChild(row);
  });
  $('musicHint').hidden = state.music === 'none';
  // 提示音：諧振式呼吸選鼓聲或鈴聲（自己記一組），其他練習選鈴聲或舌鼓
  const belly = ex.id === 'belly';
  $('cueGrid').innerHTML = '';
  (belly ? BELLYCUES : CUESETS).forEach(([k, l]) => {
    const cur = belly ? (state.bellyCue || 'beat') : (state.cueSet || 'bell');
    const b = document.createElement('button');
    b.className = 'music-opt' + (cur === k ? ' on' : '');
    b.textContent = l;
    b.addEventListener('click', () => { if (belly) state.bellyCue = k; else state.cueSet = k; save(); renderSetup(); previewCues(k, belly); });
    $('cueGrid').appendChild(b);
  });
}

// ---------- 流程 ----------
function clearPhase() { phaseTimers.forEach(t => { clearTimeout(t); clearInterval(t); }); phaseTimers = []; }
function clearAll() {
  clearPhase(); cancelAnimationFrame(raf); stopBreath(); stopCue(); keepAlive.pause(); syncPaused = false; clearTimeout(resumeCheck); showResumeTip(false);
  timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
}

function openEx(i) {   // 不能叫 open，會蓋掉瀏覽器的 window.open（Google 登入要用它開視窗）
  clearAll(); stopMusic(true);
  cur = i;
  if (EX[i].own) { if (EX[i].id === 'rebirth') rbOpen(); else if (EX[i].id === 'listen') lsOpen(); else if (EX[i].id === 'bone') bpOpen(); else if (EX[i].id === 'recite') rcOpen(); else whOpen(); return; }
  renderSetup();
  show('setup');
  screens.setup.scrollTop = 0;
}
function closeEx() {
  if (rb) rbEnd();
  if (bp) bpEnd();
  if (rc) rcEnd();
  g = null; gPause0 = null; gPausedUi(false);
  lsStopAll();
  clearAll(); stopMusic(); releaseWake(); duck = 1;
  cur = null;
  renderToday();
  show(null);
  syncResume();   // 練習中沒做的同步，回到首頁再做
  $('whSafety').hidden = true;
  $('rbSafety').hidden = true;
  $('bpSafety').hidden = true;
}

function dotEl(ex) { return ex.id === 'box' ? $('boxDot') : ex.id === 'nostril' ? $('nDot') : null; }
function setDot(el, x, y, dur) {
  el.style.transition = dur ? 'transform ' + dur + 's linear' : 'none';
  el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  if (!dur) void el.offsetWidth;
}

// 方塊、鼻孔交替：第 i 段圓點要走到哪個角
function dotTarget(ex, i) {
  const by = ex.id === 'nostril' ? 218 : 216;
  const BL = [0, by], TL = [0, 0], TR = [216, 0], BR = [216, by];
  return ex.id === 'nostril' ? (n3(ex) ? [TL, TR, BR, TR, TL, BL] : [TL, TR, BR, BR, TR, TL, BL, BL])[i] : [TL, TR, BR, BL][i % 4];
}
// 跑第 i 個階段；0 秒的階段直接跳過
function run(i) {
  const ex = EX[cur], seq = seqOf(ex), secs = secsOf(ex), [bi, label] = seq[i], B = ex.id === 'belly' ? bs : null;
  let t = secs[bi];
  // 慢慢變慢：吸氣（每一口氣的開頭）時記下這一口氣從第幾秒開始、幾秒；吸和吐各一半
  if (B) {
    if (i === 0) {
      const now = performance.now();
      if (!B.cum.length) { waveStart = now; B.cum.push(0); B.per.push(B.p0); }
      else { B.cum.push((now - waveStart) / 1000); B.per.push(bsNextP(B, B.per[B.per.length - 1])); }
    }
    t = B.per[B.per.length - 1] / 2;
  }
  clearPhase();
  const k = ex.base[bi][0];
  stopBreath();
  if (t) { if (ex.id === 'belly') { if (state.bellyCue === 'bell') cueFx(k, 0, null, 'bell'); else drumFx(k === IN); } else cueFx(k, 0, k === HOLD ? prevKind(ex, seq, i) : null); }
  if (i === 0 && !B) waveStart = performance.now();
  if (B) { if (i === 0) $('wavePath').setAttribute('d', bsPath()); bsDraw(); }
  const el = dotEl(ex);
  if (el) {
    const nc = dotTarget(ex, i);
    if (i === 0) setDot(el, 0, ex.id === 'nostril' ? 218 : 216, 0); // 每輪從左下角出發
    setDot(el, nc[0], nc[1], t);
  }
  if (!t) { run((i + 1) % seq.length); return; }
  gPh = { t, t0: performance.now(), next: (i + 1) % seq.length, label, nc: el ? dotTarget(ex, i) : null };   // 暫停後要接著走：這一段多長、什麼時候開始、下一段、圓點要走到哪
  brPhase = { k, prev: k === HOLD ? prevKind(ex, seq, i) : null, t0: performance.now(), dur: t };  // 螢火蟲跟著呼吸亮暗用
  $('phaseLabel').textContent = label;
  left = t >= 1 ? Math.ceil(t) : null;
  $('countText').textContent = left == null ? '' : left;
  if (t >= 1) phaseTimers.push(setInterval(() => { if (left > 1) left--; $('countText').textContent = left; }, 1000));
  phaseTimers.push(setTimeout(() => run((i + 1) % seq.length), t * 1000));
}

// 諧振式呼吸選了「不限時間」：沒有結束時間，練到按「結束」
const noEnd = ex => ex.id === 'belly' && !!state.bellyNoEnd;
// 不限時間：從第一段開始到現在練了幾秒（暫停的時間不算）
const gEl = () => g ? Math.max(0, ((gPause0 || performance.now()) - g.goAt) / 1000) : 0;
function updateTotal() {
  bsDraw();   // 慢慢變慢：速度線上的圓點跟著時間走
  if (g && g.open) { $('totalText').textContent = fmt(Math.floor(gEl())); return; }
  $('totalText').textContent = fmt(totalLeft);
  $('progress').style.width = Math.min(100, 100 - (totalLeft / (state.minutes * 60)) * 100) + '%';
}

function start() {
  clearAll(); bs = null;
  // 按下開始後先等 2.5 秒（讓音樂先進來、準備好），再開始第一段
  const LEAD = 2500;
  duck = 1;
  const ex = EX[cur], open = noEnd(ex), total = open ? 0 : state.minutes * 60, end = Date.now() + LEAD + total * 1000;
  ctx(); // 在按下按鈕時就啟用音效，手機瀏覽器才不會擋
  loadCues();
  keepAlive.play().catch(() => {});
  if (state.music !== 'none' && !audio) playMusic(state.music);

  $('animBox').hidden = ex.id !== 'box';
  $('animN').hidden = ex.id !== 'nostril';
  ball.toggleAttribute('hidden', ex.id !== 'res'); // SVG 元素沒有 .hidden 屬性
  $('animWave').hidden = ['box', 'nostril', 'res'].includes(ex.id);
  $('wavePath').setAttribute('d', waveD(ex));
  $('waveG').setAttribute('transform', 'translate(150 0)');
  $('waveDot').style.transform = 'translate(150px,140px)';
  $('cycleSec').textContent = fmtS(Math.round(cycleOf(ex) * 10) / 10);
  const el = dotEl(ex);
  if (el) setDot(el, 0, ex.id === 'nostril' ? 218 : 216, 0);
  $('phaseLabel').textContent = '';
  $('countText').textContent = '';

  totalLeft = total;
  $('totalPre').textContent = open ? '已練' : '剩';
  $('progressBar').style.visibility = open ? 'hidden' : '';
  $('gStopBtn').textContent = open ? '結束' : '停止';
  g = null;
  if (open) $('totalText').textContent = '0:00';
  $('progress').style.transition = 'none';
  if (!open) updateTotal();
  void $('progress').offsetWidth;
  $('progress').style.transition = '';
  bind('minutes', state.minutes);
  show('run');

  waveStart = null;
  // 諧振式呼吸選了「慢慢變慢」：多出現在每分鐘幾次、速度線和「先停在這個速度」，暫停和停止並排
  bs = ex.id === 'belly' && state.bellySlow ? bsNew(ex, total) : null;
  screens.run.classList.toggle('bs', !!bs); $('runBtns').classList.toggle('bs', !!bs);
  $('bsRate').hidden = $('bsChart').hidden = $('bsHoldBtn').hidden = !bs;
  if (bs) { $('wavePath').setAttribute('d', bsPath()); bsDraw(); }
  raf = requestAnimationFrame(tick);
  // g：這次練習的時間表（暫停時整個往後挪）。goAt 準備好、開始第一段，endAt 練完；open＝不限時間，沒有 endAt
  const now = performance.now();
  g = { total, open, exId: ex.id, goAt: now + LEAD, endAt: open ? null : now + LEAD + total * 1000, go: false }; gPause0 = null; gPh = null;
  gPausedUi(false);
  gSched();
}
// 照時間表排好：開始第一段、每秒更新剩下的時間、時間到練完
function gSched() {
  const now = performance.now(), G = g;
  if (!G.go) timers.push(setTimeout(() => { G.go = true; run(0); }, Math.max(0, G.goAt - now)));
  if (G.open) { timers.push(setInterval(updateTotal, 1000)); return; }   // 不限時間：每秒更新「已練」，不會自己結束
  timers.push(setInterval(() => { totalLeft = Math.min(G.total, (G.endAt - performance.now()) / 1000); updateTotal(); }, 1000));
  timers.push(setTimeout(() => { clearAll(); stopMusic(); g = null; gPause0 = null; logDone(G.exId, G.total); $('doneTime').textContent = fmt(G.total); show('done'); showAward(); }, Math.max(0, G.endAt - now)));
}
function gPausedUi(on) { $('gPauseBtn').hidden = on; $('gResumeBtn').hidden = !on; }
// 暫停：倒數、圓點、波形、主題的動態背景都停在原地，提示音收掉，背景音樂慢慢變小聲、停在原地
function gPause() {
  if (!g || gPause0 || screens.run.hidden) return;
  const now = performance.now(); gPause0 = now; musicHold();
  clearPhase(); timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; cancelAnimationFrame(raf); stopBreath(); stopCue();
  if (!g.open) totalLeft = Math.min(g.total, (g.endAt - now) / 1000);
  updateTotal();
  const el = dotEl(EX[cur]);
  if (el) { const m = new DOMMatrixReadOnly(getComputedStyle(el).transform); setDot(el, m.m41, m.m42, 0); }
  $('phaseLabel').textContent = '已暫停';
  gPausedUi(true);
}
// 繼續：時間表往後挪暫停的時間，這一段剩下的部分接著走完，再進下一段
function gResume() {
  if (!g || !gPause0) return;
  musicGo();
  const now = performance.now(), dt = now - gPause0; gPause0 = null;
  g.goAt += dt; if (g.endAt != null) g.endAt += dt; if (waveStart != null) waveStart += dt; if (brPhase) brPhase.t0 += dt;
  gSched();
  const ph = gPh;
  if (g.go && ph) {
    ph.t0 += dt;
    const rem = Math.max(0, ph.t0 + ph.t * 1000 - now), el = dotEl(EX[cur]);
    if (el && ph.nc) setDot(el, ph.nc[0], ph.nc[1], rem / 1000);
    $('phaseLabel').textContent = ph.label;
    if (ph.t >= 1) { left = Math.max(1, Math.ceil(rem / 1000)); $('countText').textContent = left; phaseTimers.push(setInterval(() => { if (left > 1) left--; $('countText').textContent = left; }, 1000)); }
    phaseTimers.push(setTimeout(() => run(ph.next), rem));
  } else $('phaseLabel').textContent = '';
  raf = requestAnimationFrame(tick);
  gPausedUi(false);
}

// 練習中下面的按鈕：定時的是「停止」（回設定、不記錄）；不限時間的是「結束」：練了 10 秒以上就到完成畫面、記進今天的練習，不到 10 秒當作沒開始
function stopEx() {
  const G = g, sec = G && G.open && G.go ? Math.floor(gEl()) : 0;
  if (sec >= 10) { clearAll(); stopMusic(); g = null; gPause0 = null; gPausedUi(false); logDone(G.exId, sec); $('doneTime').textContent = fmt(sec); show('done'); showAward(); return; }
  clearAll(); stopMusic(); g = null; gPause0 = null; gPausedUi(false);
  renderSetup();
  show('setup');
}

// ---------- 冰人呼吸 ----------
// 換氣（快速深呼吸）→ 吐氣後閉氣（自己決定何時吸氣）→ 深吸一口憋 15 秒 → 吐氣，重複數輪
const WH_DEF = { breaths: 30, rounds: 3, mode: 'free', sound: true, vibe: true };
const WH_PACE = [1.7, 1.3];        // 每口吸、吐秒數
const WH_VIDEO = [60, 90, 120];
const WH_DUCK = .6;                // 冰人呼吸時背景音樂的音量比例    // 「跟隨影片節奏」每輪閉氣目標
const fmtUp = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const whCfg = () => Object.assign({}, WH_DEF, state.wh || {});
const wh = { phase: null, round: 1, now: 1, holds: [], t0: 0, paused: false };
let wakeLock = null;

function whSet(k, v) { state.wh = { ...whCfg(), [k]: v }; save(); whRenderSetup(); }
function whRenderSetup() {
  const c = whCfg();
  $('whBreaths').textContent = c.breaths;
  $('whRounds').textContent = c.rounds;
  $('whHoldDesc').textContent = c.mode === 'video' ? '1:00 起' : '自己決定';
  const rows = [
    ['呼吸次數', c.breaths + ' 次', () => whSet('breaths', Math.max(20, c.breaths - 5)), () => whSet('breaths', Math.min(40, c.breaths + 5))],
    ['輪數', c.rounds + ' 輪', () => whSet('rounds', Math.max(1, c.rounds - 1)), () => whSet('rounds', Math.min(10, c.rounds + 1))],
  ];
  $('whRows').innerHTML = '';
  rows.forEach(([label, val, dec, inc]) => {
    const row = document.createElement('div');
    row.className = 'phase-row';
    row.innerHTML = '<span class="phase-row-label"></span><div class="stepper"><button class="step" aria-label="減少">−</button><span class="step-val"></span><button class="step" aria-label="增加">+</button></div>';
    row.querySelector('.phase-row-label').textContent = label;
    row.querySelector('.step-val').textContent = val;
    const [d, i] = row.querySelectorAll('.step');
    d.addEventListener('click', dec); i.addEventListener('click', inc);
    $('whRows').appendChild(row);
  });
  $('whModes').innerHTML = '';
  [['free', '自由模式'], ['video', '跟隨影片節奏']].forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (c.mode === k ? ' on' : '');
    b.textContent = l;
    b.addEventListener('click', () => whSet('mode', k));
    $('whModes').appendChild(b);
  });
  $('whModeNote').textContent = c.mode === 'video'
    ? '每輪閉氣依序為 1:00、1:30、2:00，時間到會提示吸氣。不舒服就提早吸氣。'
    : '閉氣時碼表往上數，不設目標。想吸氣時按下按鈕即可。';
  musicGrid($('whMusic'), c.music || 'none', k => whSet('music', k));
  $('whToggles').innerHTML = '';
  [['sound', '聲音'], ['vibe', '震動']].forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'wh-toggle' + (c[k] ? ' on' : '');
    b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', c[k]);
    b.innerHTML = '<span></span><span class="wh-switch"></span>';
    b.firstChild.textContent = l;
    b.addEventListener('click', () => whSet(k, !c[k]));
    $('whToggles').appendChild(b);
  });
}
function whOpen() {
  whRenderSetup();
  show('whSetup');
  screens.whSetup.scrollTop = 0;
  if (!state.whAck) whSafety(true);
}
function whSafety(on) {
  $('whSafety').hidden = !on;
  $('whChk').checked = false; $('whAckBtn').disabled = true;
  $('whAckBox').hidden = !!state.whAck;
  $('whSafetyClose').hidden = !state.whAck;
}
$('whChk').addEventListener('change', e => { $('whAckBtn').disabled = !e.target.checked; });

// 聲音與震動
const whSound = () => whCfg().sound && !syncPaused;
function buzz(p) { if (whCfg().vibe && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
function tone(f, d, v, type) {
  if (!whSound()) return;
  ctx();
  const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .01); g.gain.exponentialRampToValueAtTime(.0001, now + d);
  o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + d + .05);
}
function bell(f) { [[1, .14, 2.6], [2.76, .04, 1.5], [5.4, .015, .8]].forEach(([m, v, d]) => tone(f * m, d, v)); }
function whCue(k, prev) { if (whSound()) cueFx(k, .35, prev); }
// 人聲呼吸錄音（audio/breath-in.mp3、breath-out.mp3）；錄音音量小，載入時自動放大。沒有檔案時改用輕柔的短音
const breathBufs = {};
function loadBreath(b) {
  return breathBufs[b] || (breathBufs[b] = fetch('audio/breath-' + b + '.mp3')
    .then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no)))
    .then(buf => {
      let pk = 0;
      for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; } }
      buf.norm = pk > 0 ? Math.min(80, .6 / pk) : 1;
      return buf;
    }).catch(() => null));
}
function breathCue(k) {
  if (!whSound()) return;
  const run = wh.run;
  loadBreath(k === IN ? 'in' : 'out').then(buf => {
    if (wh.run !== run || !whSound()) return;
    if (!buf) { tone(k === IN ? 392 : 330, .35, .05); return; }
    const now = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), gv = .8 * buf.norm;
    s.buffer = buf;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(gv, now + .03);
    // 吸氣錄音在最後一刻才結束，加一段柔和收尾，避免聽起來被切斷
    if (k === IN) { const e = now + buf.duration; g.gain.setValueAtTime(gv, e - .45); g.gain.exponentialRampToValueAtTime(gv * .02, e); }
    s.connect(g); g.connect(ac.destination); s.start(now, k === IN ? 0 : .15);
  });
}

// 練習中螢幕不要自動變暗
function lockWake() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { wakeLock = l; }).catch(() => {}); } catch (e) {} }
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && wh.phase && (!$('whRun').hidden || !$('whHold').hidden)) lockWake(); });

// 呼吸圓圈
function circ(sc, dur, ease) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = $('whCirc');
    el.style.transition = dur ? 'transform ' + dur + 's ' + ease : 'none';
    el.style.transform = 'scale(' + sc + ')';
  }));
}
function whAt(fn, abs) { phaseTimers.push(setTimeout(fn, Math.max(0, abs - performance.now()))); }
function whText(big, small, label, hint) {
  $('whBig').textContent = big; $('whSmall').textContent = small;
  $('whLabel').textContent = label; $('whHint').textContent = hint;
}
function whRoundText() { bind('whRound', '第 ' + wh.round + ' 輪 / 共 ' + whCfg().rounds + ' 輪'); }
function whPausedUi(on) {
  wh.paused = on;
  $('whPauseBtn').hidden = on; $('whResumeBtn').hidden = !on;
}

function whStart() {
  clearAll(); stopMusic(true);
  $('whSafety').hidden = true;
  ctx(); loadCues(); loadBreath('in'); loadBreath('out');
  keepAlive.play().catch(() => {});
  lockWake();
  wh.holds = []; wh.run = {}; wh.start = performance.now();
  duck = WH_DUCK;
  const wm = whCfg().music || 'none';
  if (wm !== 'none') playMusic(wm);
  whPausedUi(false);
  whBetween(1);
}
function whBetween(r) {
  clearPhase();
  wh.phase = 'between'; wh.round = r; whRoundText();
  show('whRun');
  whText('', '', '第 ' + r + ' 輪', '準備開始換氣');
  circ(.35, .6, 'ease');
  whAt(() => whBreathe(1), performance.now() + 2500);
}
function whBreathe(n) {
  clearPhase();
  const c = whCfg(), [ti, te] = WH_PACE;
  wh.phase = 'breathe';
  const step = (i, t0) => {
    wh.now = i;
    whText(String(i), '/ ' + c.breaths, '吸飽', c.breaths - i < 3 ? '最後幾口，準備吐氣後閉氣' : '');
    circ(1, ti, 'cubic-bezier(.3,.1,.4,1)');
    if (i === c.breaths) bell(523.25);
    breathCue(IN);
    whAt(() => { $('whLabel').textContent = '放鬆吐出'; circ(.35, te, 'cubic-bezier(.5,0,.8,.6)'); breathCue(OUT); }, t0 + ti * 1000);
    const t1 = t0 + (ti + te) * 1000;
    whAt(() => (i < c.breaths ? step(i + 1, t1) : whHold()), t1);
  };
  step(n, performance.now());
}
function whHold() {
  clearPhase();
  const tgt = whCfg().mode === 'video' ? WH_VIDEO[Math.min(wh.round, 3) - 1] : 0;
  wh.phase = 'hold'; wh.t0 = performance.now();
  $('whHoldTime').textContent = '0:00';
  $('whTarget').hidden = !tgt;
  $('whTarget').textContent = tgt ? fmtUp(tgt) + ' 時提示吸氣，不舒服就提早吸氣' : '';
  show('whHold');
  buzz(60); whCue(HOLD, OUT);
  let k = 1;
  phaseTimers.push(setInterval(() => {
    const e = (performance.now() - wh.t0) / 1000;
    $('whHoldTime').textContent = fmtUp(e);
    if (e >= 30 * k) { k++; tone(660, .5, .05); } // 每 30 秒輕響一聲
    if (tgt && e >= tgt) whBreatheIn();
  }, 250));
}
function whBreatheIn() {
  if (wh.phase !== 'hold') return;
  wh.holds.push((performance.now() - wh.t0) / 1000);
  whRecover();
}
function whRecover() {
  clearPhase();
  wh.phase = 'recover';
  show('whRun');
  whText('15', '', '深吸一口氣，憋住', '');
  circ(1, 1.6, 'ease-out'); whCue(IN); buzz(60);
  const T = performance.now();
  for (let s = 1; s <= 15; s++) whAt(() => {
    const left = 15 - s;
    if (left > 0) { $('whBig').textContent = left; if (left <= 3) { tone(880, .12, .12, 'triangle'); buzz(80); } }
    else whRest();
  }, T + s * 1000);
}
function whRest() {
  clearPhase();
  wh.phase = 'rest';
  whText('', '', '吐氣', '放鬆，準備下一輪');
  circ(.35, 3, 'ease-in-out'); whCue(OUT);
  whAt(() => {
    bell(392);
    if (wh.round < whCfg().rounds) whBetween(wh.round + 1);
    else { logDone('wimhof', (performance.now() - wh.start) / 1000); whDone(); } // 全部輪數練完才算一次
  }, performance.now() + 4000);
}
function whDone() {
  clearAll(); releaseWake(); stopMusic(); duck = 1;
  wh.phase = null; wh.run = null;
  const h = wh.holds.slice();
  if (h.length) { state.whHist = [...(state.whHist || []), { d: Date.now(), h: h.map(x => Math.round(x)) }].slice(-50); save(); }
  $('whResultsBox').hidden = !h.length;
  $('whResults').innerHTML = '';
  h.forEach((x, i) => {
    const row = document.createElement('div');
    row.className = 'wh-result';
    row.innerHTML = '<span></span><span></span>';
    row.children[0].textContent = '第 ' + (i + 1) + ' 輪';
    row.children[1].textContent = fmtUp(x);
    $('whResults').appendChild(row);
  });
  show('whDone');
  showAward();
}
function whStop() {
  stopCue();
  if (wh.holds.length) { whDone(); return; }
  clearAll(); releaseWake(); stopMusic(); duck = 1;
  wh.phase = null; wh.run = null;
  whRenderSetup(); show('whSetup');
}
function whPause() {
  clearPhase(); stopCue(); musicHold();
  circ(.35, .4, 'ease');
  whPausedUi(true);
  whText('', '', '已暫停', '按「繼續」接著練習');
}
function whResume() {
  whPausedUi(false); musicGo();
  const p = wh.phase, r = wh.round;
  if (p === 'breathe') whBreathe(wh.now || 1);
  else if (p === 'recover') whRecover();
  else if (p === 'between') whBetween(r);
  else if (r < whCfg().rounds) whBetween(r + 1);
  else whDone();
}
function whAction(a) {
  if (a === 'start') whStart();
  else if (a === 'stop') whStop();
  else if (a === 'pause') whPause();
  else if (a === 'resume') whResume();
  else if (a === 'in') whBreatheIn();
  else if (a === 'safety') whSafety(true);
  else if (a === 'safety-close') $('whSafety').hidden = true;
  else if (a === 'ack') { if ($('whChk').checked) { state.whAck = true; save(); $('whSafety').hidden = true; } }
}

// ---------- 重生呼吸 ----------
// 用鼻子輕鬆吸、爽快吐，吸吐之間沒有空檔：幾口小呼吸（四小一大、六小一大或九小一大）＋一口大呼吸（吸長一點、爽快吐掉、放鬆一下），一直循環到時間到。
// 快呼吸：只做小呼吸，一口接一口，不做大呼吸（四口算一組，拇指琴照 Do、Re、Mi、Sol 循環）
// custom.rebirth = [小呼吸一吸一吐秒數, 大呼吸（吸、吐、放鬆）秒數]；每次 0.1 秒，0 秒就不做那一種呼吸，兩個不能都是 0
const rbOf = () => { const c = state.custom.rebirth; return c && c.length === 2 ? c : [1.5, 4]; };
const RB_MODES = [['4', '四小一大'], ['6', '六小一大'], ['9', '九小一大'], ['fast', '快呼吸']], RB_MODE_NAME = { 4: '四小一大', 6: '六小一大', 9: '九小一大' };
const rbModeOf = m => (RB_MODES.some(([k]) => k === m) ? m : '4');
const rbFast = () => state.rMode === 'fast';
const rbN = () => (state.rMode === '9' ? 9 : state.rMode === '6' ? 6 : 4);
// 實際用的速度：快呼吸不做大呼吸；小呼吸設成 0 秒的話，快呼吸還是用預設的 1.5 秒
const rbOfE = () => { const [a, b] = rbOf(); return rbFast() ? [a || 1.5, 0] : [a, b]; };
// 吐氣提示音：呼吸聲（預設，真人錄的一吸一吐，小呼吸、大呼吸各一組，吸氣和吐氣分開）、手鼓、水滴、拇指琴（後三個當場合成）
// 呼吸聲在吸氣開始時放吸氣的錄音、水滴落地時放吐氣的錄音；其他三個只在吐氣時響
const RBSNDS = [['breath', '呼吸聲'], ['hand', '手鼓'], ['drop', '水滴'], ['kalimba', '拇指琴']];
const RB_BREATH = { si: 'audio/rb-breath-small-in.wav', so: 'audio/rb-breath-small-out.wav', bi: 'audio/rb-breath-big-in.wav', bo: 'audio/rb-breath-big-out.wav' };
const rbSndOf = k => (RBSNDS.some(([x]) => x === k) ? k : 'breath');
const rbExBufs = {};
function rbExBuf(b) {
  return rbExBufs[b] || (rbExBufs[b] = fetch(RB_BREATH[b]).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).catch(() => null));
}
// 放一段呼吸錄音：b 是 si/so/bi/bo；每次音量、快慢差一點點。d 有給的話，到這一段結束前淡掉（速度調很快時，吸氣聲不會拖到下一段）
function rbBreath(out, b, t, d) {
  rbExBuf(b).then(buf => {
    if (!buf || (out !== rbOutG && out !== rbPvG)) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t0 = Math.max(t, ac.currentTime), v = .75 * (1 + (Math.random() - .5) * .16);
    s.buffer = buf; s.playbackRate.value = 1 + (Math.random() - .5) * .06; g.gain.setValueAtTime(v, t0);
    s.connect(g); g.connect(out); s.start(t0);
    if (d && d < buf.duration) { g.gain.setValueAtTime(v, t0 + Math.max(.03, d - .08)); g.gain.linearRampToValueAtTime(0, t0 + d); s.stop(t0 + d + .02); }
  });
}
const RB_N4 = [523.25, 587.33, 659.25, 783.99], RB_N6 = [392, 440, 523.25, 587.33, 659.25, 783.99], RB_N9 = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
// big 是大呼吸那一口（聲音深一點、長一點）；j 是第幾口小呼吸，n 是一組幾口小呼吸。每一聲的音高、音量隨機差一點點，重複幾百次也不會像機器
function rbSynthFx(out, k, big, j, n, t, nz) {
  const rv = a => 1 + (Math.random() - .5) * a;
  const tone = (type, f0, f1, glide, v, dec) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + glide);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + dec);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dec + .05);
  };
  if (k === 'drop') {
    const f = (big ? 620 : 900) * rv(.12), v = 1.25 * rv(.2);
    tone('sine', f, f * (big ? 2.1 : 1.9), big ? .09 : .06, .34 * v, big ? .17 : .11);   // 水泡的聲音：音高很快往上
    tone('sine', f * .45, f * .4, .02, .06 * v, .04);                                    // 落水那一下
  } else if (k === 'kalimba') {
    const L = n === 9 ? RB_N9 : n === 6 ? RB_N6 : RB_N4, f = big ? 261.63 : L[Math.min(Math.max(j || 0, 0), L.length - 1)], v = .8 * rv(.15);
    tone('sine', f, f, 0, .42 * v, big ? 1 : .55);                  // 簧片的主音
    tone('sine', f * 2, f * 2, 0, (big ? .16 : .06) * v, big ? .5 : .25);  // 高八度：低音 Do 在手機喇叭上也聽得到
    tone('sine', f * 5.95, f * 5.95, 0, .07 * v, .035);            // 手指撥下去那一下
  } else {
    const f = (big ? 200 : 245) * rv(.05), v = .8 * rv(.2);
    tone('sine', f * 1.25, f, .09, .5 * v, big ? .55 : .32);        // 鼓皮的主音：敲下去音高往下掉，像把氣放掉
    tone('sine', f * 1.62, f * 1.5, .06, .16 * v, big ? .28 : .16); // 鼓身的共鳴
    tone('triangle', f * 2.3, f * 2.2, .03, .05 * v, .08);
    if (nz) {                                                       // 手掌碰到鼓皮
      const bp = ac.createBiquadFilter(), ng = ac.createGain();
      bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .7;
      ng.gain.setValueAtTime(.07 * v, t); ng.gain.exponentialRampToValueAtTime(.001, t + .03);
      nz.connect(bp); bp.connect(ng); ng.connect(out); nz.start(t); nz.stop(t + .05);
    }
  }
}
let rb = null, rbRaf = 0, rbOutG = null, rbPvG = null;
const rbNow = () => (rb.pausedAt != null ? rb.pausedAt - rb.offset : performance.now() - rb.offset);
// 一組：n 口小呼吸（吸 60%、吐 40%）＋大呼吸（吸 47.5%、吐 22.5%、放鬆 30%）；設成 0 秒的那一種呼吸就跳過
function rbSegs() {
  const [a, b] = rbOfE(), n = rbN(), q = [];
  for (let j = 0; j < n; j++) q.push({ ph: 'sin', d: a * .6, j }, { ph: 'sout', d: a * .4, j });
  q.push({ ph: 'bin', d: b * .475, j: n }, { ph: 'bout', d: b * .225, j: n }, { ph: 'brest', d: b * .3, j: n });
  return q.filter(x => x.d > 0);
}
const rbKind = () => { if (rbFast()) return '快呼吸'; const [a, b] = rbOf(); return a === 0 ? '只做大呼吸' : b === 0 ? '只做小呼吸' : RB_MODE_NAME[rbN()]; };

function rbOpen() {
  rbRenderSetup();
  show('rbSetup');
  screens.rbSetup.scrollTop = 0;
  if (!state.rbAck) rbSafety(true);
}
function rbSafety(on) {
  $('rbSafety').hidden = !on;
  $('rbChk').checked = false; $('rbAckBtn').disabled = true;
  $('rbAckBox').hidden = !!state.rbAck;
  $('rbSafetyClose').hidden = !state.rbAck;
}
$('rbChk').addEventListener('change', e => { $('rbAckBtn').disabled = !e.target.checked; });
function rbOpts(box, list, isOn, pick) {
  box.innerHTML = '';
  list.forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (isOn(k) ? ' on' : '');
    b.textContent = l;
    b.addEventListener('click', () => pick(k));
    box.appendChild(b);
  });
}
function rbRenderSetup() {
  const [a, b] = rbOf(), fast = rbFast(), mode = rbModeOf(state.rMode);
  bind('minutes', state.minutes);
  $('rbMinutes').value = state.minutes;
  rbOpts($('rbModes'), RB_MODES, k => mode === k, k => { state.rMode = k; save(); rbRenderSetup(); });
  $('rbModeNote').textContent = fast ? '只做小呼吸，一口接一口，不做大呼吸。'
    : a === 0 ? '速度裡的小呼吸設成 0 秒，現在只做大呼吸。' : b === 0 ? '速度裡的大呼吸設成 0 秒，現在只做小呼吸。'
    : RB_MODE_NAME[mode].slice(0, 1) + '口小呼吸，再一口大呼吸，一組約 ' + Math.round(rbN() * a + b) + ' 秒。';
  $('rbSpeedNote').textContent = fast ? '快呼吸只做小呼吸，只要調這一個速度。' : '設成 0 秒就不做那一種呼吸。';
  $('rbRows').innerHTML = '';
  (fast ? [['小呼吸', 0]] : [['小呼吸', 0], ['大呼吸', 1]]).forEach(([label, i]) => {
    const row = document.createElement('div');
    row.className = 'phase-row';
    row.innerHTML = '<span class="phase-row-label"></span><div class="stepper"><button class="step" aria-label="減少">−</button><span class="step-val"></span><button class="step" aria-label="增加">+</button></div>';
    row.querySelector('.phase-row-label').textContent = label;
    row.querySelector('.step-val').textContent = fmtS((fast ? rbOfE() : [a, b])[i]);
    const [dec, inc] = row.querySelectorAll('.step');
    dec.addEventListener('click', () => rbAdj(i, -1));
    inc.addEventListener('click', () => rbAdj(i, 1));
    $('rbRows').appendChild(row);
  });
  $('rbReset').hidden = a === 1.5 && b === 4;
  // 背景音樂：和其他練習共用同一個設定
  musicGrid($('rbMusic'), state.music, k => { state.music = k; save(); rbRenderSetup(); });
  $('rbMineBox').hidden = !mine.length;
  $('rbMineRows').innerHTML = '';
  mine.forEach(m => {
    const row = document.createElement('div');
    row.className = 'mine-row';
    row.innerHTML = '<span></span><button>刪除</button>';
    row.firstChild.textContent = m.name;
    row.lastChild.addEventListener('click', () => delMine(m));
    $('rbMineRows').appendChild(row);
  });
  $('rbMusicHint').hidden = state.music === 'none';
  const snd = rbSndOf(state.rbSnd);
  rbOpts($('rbSnds'), RBSNDS, k => snd === k, k => { state.rbSnd = k; save(); rbRenderSetup(); rbPreview(k); });
  $('rbSndNote').textContent = '每次吐氣響一聲，點一下可以試聽。' + (snd === 'breath' ? '吸氣、吐氣都有聲音：小呼吸用短的那一組，大呼吸用長的那一組。' : snd === 'kalimba'
    ? (fast ? '每一口往上彈一個音：Do、Re、Mi、Sol，一直循環。' : rbN() === 9 ? '九口小呼吸從低音 Sol 一路往上彈，大呼吸回到更低的 Do。' : rbN() === 6 ? '六口小呼吸是 Sol、La、Do、Re、Mi、Sol 往上走，大呼吸回到低音 Do。' : '四口小呼吸是 Do、Re、Mi、Sol 往上走，大呼吸回到低音 Do。閉著眼睛也知道做到第幾口。')
    : fast ? '快呼吸每一口都是小呼吸的聲音。' : '大呼吸那一口會深一點、長一點。');
}
// 速度：每次 0.1 秒，小 0～3 秒、大 0～8 秒
function rbAdj(i, d) {
  const c = rbOf().slice();
  if (rbFast() && !c[0]) c[0] = 1.5;
  const v = Math.min(i ? 8 : 3, Math.max(0, Math.round((c[i] + d * .1) * 10) / 10));
  if (v === 0 && (c[1 - i] === 0 || (rbFast() && i === 0))) return;   // 快呼吸只有小呼吸，不能設成 0
  c[i] = v; state.custom = { ...state.custom, rebirth: c }; save(); rbRenderSetup();
}
// 試聽：手鼓、水滴是小、小、大；拇指琴把一整組的音彈一遍
function rbStopPv() {
  const g = rbPvG; if (!g) return;
  rbPvG = null;
  try { const t = ac.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .08); setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 150); } catch (e) {}
}
function rbPreview(k) {
  ctx(); stopPreview(); rbStopPv();
  keepAlive.play().catch(() => {});
  clearTimeout(previewEnd);
  previewEnd = setTimeout(() => { if (!practicing() && !ls) keepAlive.pause(); }, 5000);
  const g = ac.createGain(); g.connect(ac.destination); rbPvG = g;
  const t0 = ac.currentTime + .05, n = rbN(), fast = rbFast();   // 快呼吸：試聽都是小呼吸
  if (k === 'breath') { (fast ? [['si', 0], ['so', .75], ['si', 1.5], ['so', 2.25]] : [['si', 0], ['so', .75], ['bi', 1.45], ['bo', 2.75]]).forEach(([b, dt]) => rbBreath(g, b, t0 + dt)); return; }   // 一口小呼吸、一口大呼吸
  if (k === 'kalimba') { for (let j = 0; j < n; j++) rbSynthFx(g, k, false, j, n, t0 + j * .32, null); if (!fast) rbSynthFx(g, k, true, n, n, t0 + n * .32 + .1, null); return; }
  [0, 1, 2].forEach(i => rbSynthFx(g, k, !fast && i === 2, i, n, t0 + i * .5, noise()));
}
function rbFadeOut() {
  const g = rbOutG; if (!g) return;
  rbOutG = null;
  try { const t = ac.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .12); setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 250); } catch (e) {}
}

// 練習
function rbStart() {
  clearAll(); stopMusic(true); rbStopPv(); cancelAnimationFrame(rbRaf);
  $('rbSafety').hidden = true;
  ctx(); keepAlive.play().catch(() => {}); lockWake();
  rbFadeOut(); rbOutG = ac.createGain(); rbOutG.connect(ac.destination);
  ['si', 'so', 'bi', 'bo'].forEach(rbExBuf);
  if (state.music !== 'none') playMusic(state.music);   // 背景音樂：和其他練習一樣，開始時播放
  rb = { offset: 0, pausedAt: null, ph: 'ready', segI: 0, segs: null, segT: 0, phT: 0, hit: false, ripT: null };
  rb.phT = rbNow();
  rbPausedUi(false);
  $('rbSub').textContent = rbFast() ? '快呼吸・小呼吸 ' + fmtS(rbOfE()[0]) : rbOf()[0] === 0 ? '大呼吸 ' + fmtS(rbOf()[1]) : '小呼吸 ' + fmtS(rbOf()[0]);
  $('rbLeft').textContent = fmt(state.minutes * 60);
  $('rbProgress').style.transition = 'none'; $('rbProgress').style.width = '0%'; void $('rbProgress').offsetWidth; $('rbProgress').style.transition = '';
  rbText('準備', '坐好或平躺，放鬆肩膀');
  $('rbDots').style.visibility = 'hidden';
  show('rbRun');
  const tick = () => { rbTick(); rbRaf = requestAnimationFrame(tick); };
  rbRaf = requestAnimationFrame(tick);
}
function rbText(label, hint) {
  if ($('rbLabel').textContent !== label) $('rbLabel').textContent = label;
  if ($('rbHint').textContent !== hint) $('rbHint').textContent = hint;
}
function rbTick() {
  const r = rb;
  if (!r || r.pausedAt != null) return;
  const now = rbNow(), el = (now - r.phT) / 1000;
  if (r.ph === 'ready') { rbBall(1, 1, .45 + .06 * Math.sin(el * 2.2), 0, false); rbRip(now); if (el >= 3) rbGo(r.phT + 3000); return; }
  let s = r.segs[r.segI], e = (now - r.segT) / 1000, moved = false, missed = null;
  while (e >= s.d) {
    if (rbIsOut(s) && !r.hit) missed = s;   // 很快的速度下，一整段吐氣可能在兩個畫面之間就過去了：還是要響一聲
    r.segT += s.d * 1000; r.segI++; moved = true; r.hit = false;
    if (r.segI >= r.segs.length) { if (r.segT >= r.endAt) { rbFinish(r.segT); return; } r.segI = 0; r.segs = rbSegs(); }   // 時間到了就在這一組做完時結束
    s = r.segs[r.segI]; e = (now - r.segT) / 1000;
  }
  if (moved) rbSegStart(s);
  const left = Math.max(0, Math.ceil((r.endAt - now) / 1000));
  if (left !== r.left) {
    r.left = left;
    $('rbLeft').textContent = fmt(left);
    $('rbProgress').style.width = Math.min(100, 100 - left / (state.minutes * 60) * 100) + '%';
  }
  const k = Math.min(1, e / s.d), d = rbDrop(s.ph, k);
  rbBall(d.y, d.op, d.sc, d.st, d.big);
  // 水滴落到底的那一刻：響提示音、濺起水珠
  if (rbIsOut(s) && !r.hit && k >= rbKh(s.ph)) { r.hit = true; rbHit(s, r.segT + rbKh(s.ph) * s.d * 1000); }
  else if (missed) rbHit(missed, now);
  rbRip(now);
}
function rbGo(at) {
  const r = rb;
  r.ph = 'go'; r.goT = at; r.endAt = at + state.minutes * 60000; r.segs = rbSegs(); r.segI = 0; r.segT = at; r.phT = at; r.left = null;
  $('rbDots').style.visibility = rbFast() ? 'hidden' : 'visible';   // 快呼吸不用數，不顯示小點
  rbSegStart(r.segs[0]);
}
function rbSegStart(s) {
  const fast = rbFast(), lab = fast ? '快呼吸' : s.ph === 'sin' || s.ph === 'sout' ? '第 ' + (s.j + 1) + ' 口' : s.ph === 'brest' ? '放鬆' : '大呼吸';
  const hint = rbNow() >= rb.endAt ? (fast ? '快結束了，做完這幾口就停' : '最後一組，做完就結束') : fast ? '一口接一口，鼻子輕鬆吸、爽快吐，吸吐之間沒有空檔' : s.ph === 'bin' ? '吸長一點' : s.ph === 'bout' ? '爽快地吐出去' : s.ph === 'brest' ? '放鬆一下，接著下一組' : '鼻子輕鬆吸、爽快吐，吸吐之間沒有空檔';
  rbText(lab, hint);
  rbDots(s);
  // 呼吸聲：吸氣一開始就放吸氣的錄音
  if ((s.ph === 'sin' || s.ph === 'bin') && rbSndOf(state.rbSnd) === 'breath' && !syncPaused && rbOutG) rbBreath(rbOutG, s.ph === 'bin' ? 'bi' : 'si', ac.currentTime, s.d);
}
// 水滴只從上面往下掉：吸氣時在上面慢慢聚成一滴（大呼吸聚得比較大），吐氣時掉下來，落地就消失、濺起小水珠
const rbIsOut = s => s.ph === 'sout' || s.ph === 'bout';
const rbKh = ph => (ph === 'bout' ? .17 : .3);   // 吐氣這一段的前 30%（大呼吸 17%，掉得比較快）水滴就落到底
function rbDrop(ph, k) {
  const grow = q => Math.sin(Math.min(1, q / .9) * Math.PI / 2);
  if (ph === 'sin') return { y: 1, op: Math.min(1, k / .2), sc: .2 + .55 * grow(k), st: 0, big: false };
  if (ph === 'bin') return { y: 1, op: Math.min(1, k / .15), sc: .25 + .9 * grow(k), st: 0, big: true };
  if (ph === 'sout' || ph === 'bout') {
    const big = ph === 'bout', kh = rbKh(ph), s0 = big ? 1.15 : .75;
    if (k < kh) { const q = k / kh; return { y: 1 - q * q, op: 1, sc: s0, st: .9 * Math.sin(Math.PI * q), big }; }
    return { y: 0, op: 0, sc: s0, st: 0, big };
  }
  return { y: 0, op: 0, sc: 1, st: 0, big: false };
}
// 落地：決定這次濺起的小水珠（小呼吸 4 顆、大呼吸 7 顆，方向和力道每次都有一點不同），響提示音
function rbHit(s, t) {
  const big = s.ph === 'bout', n = big ? 7 : 4;
  rb.ripT = t; rb.ripBig = big;
  rb.spl = Array.from({ length: n }, (_, i) => ({ a: ((i + .5) / n - .5) * 2.3 + (Math.random() - .5) * .25, v: (big ? 240 : 160) * (.8 + .4 * Math.random()) }));
  if (syncPaused || !rbOutG) return;
  const snd = rbSndOf(state.rbSnd);
  if (snd === 'breath') rbBreath(rbOutG, big ? 'bo' : 'so', ac.currentTime);
  else rbSynthFx(rbOutG, snd, big, s.j, rbN(), ac.currentTime, noise());
}
// y 是高度（0 底下、1 上面），op 透明度，sc 大小，st 掉落時拉長，big 是大呼吸那一滴（帶一點金光）
function rbBall(y, op, sc, st, big) {
  const b = $('rbDrop'), sy = sc * (1 + .25 * st), sx = sc * (1 - .1 * st);
  b.style.transform = 'translateY(' + (2 + 160 * (1 - y)).toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
  b.style.opacity = op;
  b.style.filter = big ? 'drop-shadow(0 0 14px rgba(243,197,106,.45))' : 'drop-shadow(0 0 4px rgba(90,170,192,.25))';
  const sh = $('rbShadow');
  sh.style.opacity = (.25 * (1 - y) * op).toFixed(2);
  sh.style.transform = 'scale(' + (1 - .6 * y).toFixed(2) + ')';
}
// 濺起的小水珠，大呼吸中間還會彈起一小柱水
function rbRip(now) {
  const ds = document.querySelectorAll('#rbSplash [data-s]'), jet = $('rbJet');
  if (!rb || rb.ripT == null || reducedMotion()) { ds.forEach(el => { el.style.opacity = 0; }); jet.style.opacity = 0; return; }
  const tt = (now - rb.ripT) / 1000, g = 1100, spl = rb.spl || [];
  ds.forEach((el, i) => {
    const q = spl[i];
    if (!q || tt < 0) { el.style.opacity = 0; return; }
    const vx = q.v * Math.sin(q.a), vy = q.v * Math.cos(q.a), T = 2 * vy / g;
    if (tt > T) { el.style.opacity = 0; return; }
    el.style.opacity = (1 - Math.pow(tt / T, 4)).toFixed(2);
    el.style.transform = 'translate(' + (vx * tt).toFixed(1) + 'px,' + (-vy * tt + g * tt * tt / 2).toFixed(1) + 'px)';
  });
  const T = .55;
  if (rb.ripBig && tt >= 0 && tt < T) { const v = Math.sin(Math.PI * tt / T); jet.style.opacity = (.9 * Math.min(1, v * 3)).toFixed(2); jet.style.transform = 'scaleY(' + v.toFixed(3) + ')'; }
  else jet.style.opacity = 0;
}
// 下方的小點：數到第幾口，金色那顆是大呼吸
function rbDots(s) {
  const n = rbN(), [a, b] = rbOfE();
  document.querySelectorAll('#rbDots [data-d]').forEach((el, i) => {
    el.style.display = (i < 9 && (i >= n || a === 0)) || (i === 9 && b === 0) ? 'none' : '';
    const idx = i === 9 ? n : i, on = s && idx <= s.j;
    el.style.background = on ? (i === 9 ? '#e0a94a' : '#5aaac0') : 'transparent';
  });
}
function rbPausedUi(on) { $('rbPauseBtn').hidden = on; $('rbResumeBtn').hidden = !on; }
function rbPause() { if (!rb || rb.pausedAt != null) return; rb.pausedAt = performance.now(); musicHold(); rbPausedUi(true); rbText('已暫停', '按「繼續」接著練習'); }
function rbResume() {
  if (!rb || rb.pausedAt == null) return;
  musicGo();
  rb.offset += performance.now() - rb.pausedAt; rb.pausedAt = null; rbPausedUi(false);
  if (rb.ph === 'go') rbSegStart(rb.segs[rb.segI]); else rbText('準備', '坐好或平躺，放鬆肩膀');
}
function rbEnd() { cancelAnimationFrame(rbRaf); releaseWake(); rbFadeOut(); stopMusic(); keepAlive.pause(); rb = null; }
// 練完：時間到、最後一組做完才算一次；中途停止不記錄
function rbFinish(at) {
  const sec = Math.max(1, Math.round((at - rb.goT) / 1000));
  rbEnd();
  if (!syncPaused) { ctx(); [[1, .14, 2.6], [2.76, .04, 1.5], [5.4, .015, .8]].forEach(([m, v, d]) => {
    const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = 523.25 * m; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .01); g.gain.exponentialRampToValueAtTime(.0001, now + d);
    o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + d + .05);
  }); }
  logDone('rebirth', sec);
  $('rbDoneText').textContent = mins(sec) + ' 分鐘・' + rbKind();
  show('rbDone');
  showAward();
}
function rbStop() { rbEnd(); syncPaused = false; showResumeTip(false); rbRenderSetup(); show('rbSetup'); }
function rbAction(a) {
  if (a === 'start') rbStart();
  else if (a === 'stop') rbStop();
  else if (a === 'pause') rbPause();
  else if (a === 'resume') rbResume();
  else if (a === 'safety') rbSafety(true);
  else if (a === 'safety-close') $('rbSafety').hidden = true;
  else if (a === 'ack') { if ($('rbChk').checked) { state.rbAck = true; save(); $('rbSafety').hidden = true; } }
  else if (a === 'reset') { const c = { ...state.custom }; delete c.rebirth; state.custom = c; save(); rbRenderSetup(); }
}
$('rbMinutes').addEventListener('input', e => { state.minutes = Math.min(30, Math.max(1, +e.target.value)); save(); rbRenderSetup(); });

// ---------- 白骨觀：靜坐觀想左腳的大拇趾（方法參考楊定一博士） ----------
// 安定 30 秒（自然呼吸）→ 觀想 8 秒 → 皮、肉、筋膜各 15 秒撥開（選「直接露出骨頭」或減少動態效果就跳過）→ 只剩白骨，只專注在這裡（每 3 分鐘換一句提醒）→ 最後 30 秒回到呼吸 → 響一聲鐘結束
// 練習畫面用主題自己的背景和顏色；左腳和白骨的畫法在設定裡選（「動畫」：白骨1 月白、白骨2 白描、白骨3 燭光），還沒選過一律是白骨1
const BP_REM = ['走神了也沒關係，輕輕回到大拇趾', '不用用力，只是看著它', '只看這一段白骨，其他一概不理'];
let bp = null, bpRaf = 0;
const bnSkin = () => (state.bnSkin === '2' || state.bnSkin === '3' ? state.bnSkin : '1');
const bpLook = () => BONE['bone' + bnSkin()];
function bpOpen() {
  bpRenderSetup();
  show('bpSetup');
  screens.bpSetup.scrollTop = 0;
  if (!state.bnAck) bpSafety(true);
}
function bpSafety(on) {
  $('bpSafety').hidden = !on;
  $('bpChk').checked = false; $('bpAckBtn').disabled = true;
  $('bpAckBox').hidden = !!state.bnAck;
  $('bpSafetyClose').hidden = !state.bnAck;
}
$('bpChk').addEventListener('change', e => { $('bpAckBtn').disabled = !e.target.checked; });
function bpRenderSetup() {
  const m = state.bnMin || 10, open = !!state.bnOpen;
  $('bpMinutes').value = m; $('bpMinVal').textContent = m; $('bpMinBtn').textContent = m;
  rbOpts($('bpOpenOpts'), [[false, '自動撥皮肉'], [true, '直接露出骨頭']], v => open === v, v => { state.bnOpen = v; save(); bpRenderSetup(); });
  $('bpOpenNote').textContent = open ? '安定下來以後，直接是撥好、露出白骨的樣子。' : '安定下來以後，皮、肉、筋膜一層層撥開，約 1 分鐘撥完，之後停住。';
  const skin = bnSkin();
  rbOpts($('bpSkinOpts'), [['1', '白骨1'], ['2', '白骨2'], ['3', '白骨3']], v => skin === v, v => { state.bnSkin = v; save(); bpRenderSetup(); });
  $('bpSkinNote').textContent = { 1: '月白：白骨泛著月光。', 2: '白描：墨線勾出來的白骨。', 3: '燭光：白骨透著燭光。' }[skin] + '只換腳和白骨的畫法，背景還是你原本的主題。';
  // 背景音樂：和其他練習共用同一個設定
  musicGrid($('bpMusic'), state.music, k => { state.music = k; save(); bpRenderSetup(); });
  $('bpMineBox').hidden = !mine.length;
  $('bpMineRows').innerHTML = '';
  mine.forEach(mm => {
    const row = document.createElement('div');
    row.className = 'mine-row';
    row.innerHTML = '<span></span><button>刪除</button>';
    row.firstChild.textContent = mm.name;
    row.lastChild.addEventListener('click', () => delMine(mm));
    $('bpMineRows').appendChild(row);
  });
  $('bpMusicHint').hidden = state.music === 'none';
}
$('bpMinutes').addEventListener('input', e => { state.bnMin = Math.min(30, Math.max(3, +e.target.value)); save(); bpRenderSetup(); });
const bpEl = () => (bp ? ((bp.pAt != null ? bp.pAt : performance.now()) - bp.t0 - bp.off) / 1000 : 0);
function bpAt(el) {
  const T = bp.T, quick = bp.open || reducedMotion();
  if (el >= T - 30) return { ph: 3, lab: '回到呼吸', hint: '慢慢把注意力帶回呼吸，再感覺整個身體', fade: Math.min(1, (el - (T - 30)) / 10) };
  if (el < 30) return { ph: quick ? 3 : 0, lab: '安定下來', hint: '坐好，放鬆肩膀，先自然地呼吸幾口', fade: 0 };
  const e = el - 30, P = BN_T0 + 3 * BN_LAYER;
  if (!quick && e < P) {
    if (e < BN_T0) return { ph: 0, lab: '觀想', hint: '把注意力放到左腳的大拇趾', fade: 0 };
    const p = (e - BN_T0) / BN_LAYER, n = ['皮', '肉', '筋膜'][Math.min(2, Math.floor(p))];
    return { ph: p, lab: '剝去' + n, hint: '想像大拇趾的' + n + '一層層剝開，不急，慢慢來', fade: 0 };
  }
  const f = e - (quick ? 0 : P), k = Math.floor(f / 180), rem = k > 0 && f - k * 180 < 20;
  return { ph: 3, lab: '只剩白骨', hint: rem ? BP_REM[(k - 1) % BP_REM.length] : '只專注在這裡，其他一概不理', fade: 0 };
}
function bpText(l, h) { if ($('bpLabel').textContent !== l) $('bpLabel').textContent = l; if ($('bpHint').textContent !== h) $('bpHint').textContent = h; }
function bpPausedUi(on) { $('bpPauseBtn').hidden = on; $('bpResumeBtn').hidden = !on; }
function bpStart() {
  clearAll(); stopMusic(true); stopPreview(); cancelAnimationFrame(bpRaf);
  $('bpSafety').hidden = true;
  ctx(); keepAlive.play().catch(() => {}); lockWake();
  if (state.music !== 'none') playMusic(state.music);   // 背景音樂：和其他練習一樣，開始時播放
  const m = state.bnMin || 10;
  bp = { t0: performance.now(), off: 0, pAt: null, T: m * 60, open: !!state.bnOpen, cv: null, last: null, left: -1 };
  bpPausedUi(false);
  $('bpLeft').textContent = fmt(m * 60);
  $('bpProgress').style.transition = 'none'; $('bpProgress').style.width = '0%'; void $('bpProgress').offsetWidth; $('bpProgress').style.transition = '';
  bpText('安定下來', '坐好，放鬆肩膀，先自然地呼吸幾口');
  show('bpRun');
  const tick = () => { bpTick(); bpRaf = requestAnimationFrame(tick); };
  bpRaf = requestAnimationFrame(tick);
}
function bpTick() {
  if (!bp) return;
  const el = bpEl();
  if (bp.pAt == null && el >= bp.T) { bpFinish(); return; }
  const st = bpAt(Math.min(el, bp.T));
  if (bp.pAt == null) {
    bpText(st.lab, st.hint);
    const left = Math.max(0, Math.ceil(bp.T - el));
    if (left !== bp.left) { bp.left = left; $('bpLeft').textContent = fmt(left); $('bpProgress').style.width = Math.min(100, el / bp.T * 100) + '%'; }
  }
  bpDraw(st);
}
// 畫面：主題自己的背景照常（和其他練習一樣），這張透明的畫布上只畫左腳，大拇趾在正中間偏上，只有大拇趾亮；回到呼吸時整隻腳慢慢淡一點、白骨的光收起來
// 其他腳趾偏暗時往主題的底色沉（白骨主題用原本的顏色）
function bpVeil() {
  if (BONE[state.theme]) return '';
  const c = getComputedStyle(document.documentElement).getPropertyValue('--screen').trim(), m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return '';
  const n = parseInt(m[1], 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',.62)';
}
function bpDraw(st) {
  const c = $('bpCv'), W = c.clientWidth, H = c.clientHeight;
  if (!W || !H) return;
  const d = Math.min(2, window.devicePixelRatio || 1), k = bpLook(), veil = bpVeil(), t = performance.now() / 1000;
  if (!bp.cv || bp.cv.k !== k || bp.cv.veil !== veil || c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) {
    c.width = Math.round(W * d); c.height = Math.round(H * d);
    bp.cv = { k, veil, off: bnOff(W, H, d), cache: {} };
  }
  const g2 = c.getContext('2d');
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, c.width, c.height); g2.setTransform(d, 0, 0, d, 0, 0);
  // 手機橫放：畫布只佔左半邊（styles.css），腳畫大一點、放在左半邊的正中間。腳的範圍大約是 X−1.53S～X+0.33S、Y～Y+1.65S
  let S = Math.min(160, W * .4, H * .2), X = W / 2, Y = Math.max(84, H * .15);
  // 電腦橫向：畫布是整個畫面，腳放在左欄的正中間
  if (deskLand()) { const cw = Math.min(W, 1120); S = Math.min(230, (cw / 2 - 64) / 1.86, (H - 150) / 1.68); X = (W - cw) / 2 + cw / 4 + .6 * S; Y = (H + 33) / 2 - .81 * S; }
  else if (landscape()) { S = Math.min(160, (W - 64) / 1.86 * .9, (H - 90) / 1.68); X = W / 2 + .6 * S; Y = (H + 33) / 2 - .81 * S; }
  const pulse = (reducedMotion() ? .5 : .5 + .5 * Math.sin(t * 2 * Math.PI / 10)) * (1 - st.fade);
  c.style.opacity = (1 - .45 * st.fade).toFixed(3);
  bnToeC(g2, k, X, Y, S, st.ph, pulse, bp.cv.off, bp.cv.cache, 1, veil);
}
function bpPause() { if (!bp || bp.pAt != null) return; bp.pAt = performance.now(); musicHold(); bpPausedUi(true); bpText('已暫停', '按「繼續」接著練習'); }
function bpResume() { if (!bp || bp.pAt == null) return; musicGo(); bp.off += performance.now() - bp.pAt; bp.pAt = null; bpPausedUi(false); }
function bpEnd() { cancelAnimationFrame(bpRaf); releaseWake(); stopMusic(); keepAlive.pause(); bp = null; }
// 練完：時間到響一聲鐘，記進今天的練習；中途停止不記錄
function bpFinish() {
  const sec = Math.round(bp.T);
  bpEnd();
  if (!syncPaused) { ctx(); [[1, .14, 2.6], [2.76, .04, 1.5], [5.4, .015, .8]].forEach(([m, v, d]) => {
    const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = 523.25 * m; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .01); g.gain.exponentialRampToValueAtTime(.0001, now + d);
    o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + d + .05);
  }); }
  logDone('bone', sec);
  $('bpDoneText').textContent = mins(sec) + ' 分鐘・白骨觀';
  show('bpDone');
  showAward();
}
function bpStop() { bpEnd(); syncPaused = false; showResumeTip(false); bpRenderSetup(); show('bpSetup'); }
function bpAction(a) {
  if (a === 'start') bpStart();
  else if (a === 'stop') bpStop();
  else if (a === 'pause') bpPause();
  else if (a === 'resume') bpResume();
  else if (a === 'safety') bpSafety(true);
  else if (a === 'safety-close') $('bpSafety').hidden = true;
  else if (a === 'ack') { if ($('bpChk').checked) { state.bnAck = true; save(); $('bpSafety').hidden = true; } }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && bp) lockWake(); });

// ---------- 朗誦：唸「唵阿吽」、「唵阿」（畫面中間一個大字）或「百字明咒」、「大悲咒」（長咒：畫面中間是第幾遍和咒文），跟著錄音唸 ----------
// 兩段錄音是瓊文、煜琪和心靈錄的，原檔只剪掉頭尾、開頭唸誦前的小雜音換成無聲，沒有重新壓縮。下面是照聲音分析出來的每個字起訖秒數
// 3＝「唵阿吽」：吸一口氣，唵、阿接著唸，停一下再短短一聲吽，共 15 遍。每一口氣記：唵開始、阿開始、吽開始、吽結束
// 2＝「唵阿」：一口氣唸一個字，唵、阿輪流，共 22 個字（11 遍）。每個字記：開始、結束
const RC_CH = ['唵', '阿', '吽'];
const RC_REC = {
  3: { src: 'audio/om-ahhum-solo.mp4?v=2', T: 313.9, br: [[2.93,9.63,19.26,20.58],[24.3,31.01,40.99,42.24],[45.07,50.37,58.49,59.83],[62.58,70.03,79.61,80.8],[83.5,89.04,98.19,99.41],[102.11,107.69,116.78,118.07],[121.24,127.79,138.67,139.9],[143.34,150.47,160.52,161.75],[164.27,170.95,180.62,181.97],[184.77,191.84,201.55,202.84],[206.24,214.37,224.12,225.4],[228.34,235.26,245.61,246.86],[249.68,257.4,268.19,269.4],[273.21,280.41,290.01,291.3],[294.86,302.76,311.95,313.21]] },
  2: { src: 'audio/om-ah-solo.mp4?v=2', T: 387.5, ch: [[3.09,16.77],[21.54,35.42],[40.06,54.76],[58.55,73.1],[76.65,90.97],[94.66,107.89],[112.35,126.15],[130.26,140.8],[144.79,157.41],[161.32,173.65],[178.19,191.26],[195.09,209.19],[214.03,228.36],[232.91,246.08],[250.23,263.79],[268.45,282.41],[287.04,301.41],[305.88,319.66],[323.44,335.67],[339.59,353.12],[356.56,370.25],[373.48,386.87]] },
};
const RC_INFO = {
  3: { name: '唵阿吽', desc: '吸一口氣，唸「唵」接著唸「阿」，停一下再短短一聲「吽」；再吸氣，唸下一遍。', len: '5 分 14 秒', lenNote: '一遍一口氣，15 到 20 秒，中間吸氣 3 到 4 秒', what: '唵 → 阿 → 吽', whatNote: '唵 5 到 8 秒、阿 7 到 10 秒，吽很短，共 15 遍' },
  2: { name: '唵阿', desc: '吸一口氣，把一個字唸得又長又穩；再吸氣，唸下一個字。', len: '6 分 28 秒', lenNote: '一個字 10 到 15 秒，中間換氣 3 到 5 秒', what: '唵、阿輪流', whatNote: '一口氣唸一個字，共 22 個字（11 遍）' },
};
// 百字明咒：朋友 Andrew魯啦啦唱頌的錄音（和背景音樂裡的「百字明咒」是同一個檔）。錄音裡一共 13 遍，end＝每一遍唱完的秒數（從波形量出來的）
// 一次 21 遍：整段放完，再從頭接 8 遍。text＝畫面上的咒文（字和空白都照原樣，只分成 9 行）
const RC_BZ = {
  src: 'audio/andrew.mp3', dur: 340.79, end: [28.24, 55.38, 81.83, 106.63, 133.45, 158.91, 183.19, 209.31, 235.68, 260.6, 288.69, 314.62, 340.21],
  text: ['嗡 邊雜薩埵薩瑪雅 瑪努巴拉雅', '邊雜薩埵喋諾巴 地札則卓美巴哇', '蘇埵卡唷美巴哇 蘇波卡唷美巴哇', '阿努惹多美巴哇', '薩哇悉地美札雅剎 薩哇嘎瑪速札美', '積當希哩呀 咕嚕吽', '哈哈哈哈 後', '巴嘎溫 薩哇達他嘎達 邊雜瑪美穆雜', '邊雜巴哇 瑪哈薩瑪雅 薩埵 阿'],
  key: 'bz', n: BZ_N, days: BZ_DAYS, stamp: '百字明', verb: '唱頌', rule: '每天 ' + BZ_N + ' 遍',
  name: '百字明咒', desc: '跟著 Andrew魯啦啦的唱頌，一起唸百字明咒。他唱完一遍就算一遍，一次 ' + BZ_N + ' 遍，不用自己數。', len: '9 分 10 秒', lenNote: '一遍大約 25 秒。他唱完一遍，畫面上就算一遍', what: BZ_N + ' 遍', whatNote: 'Andrew魯啦啦唱頌。錄音裡是 13 遍，放完會從頭接下去，到第 ' + BZ_N + ' 遍結束',
};
// 大悲咒：朋友雅茵唱誦的錄音（和背景音樂裡的「大悲咒」是同一個檔）。錄音裡一共 3 遍，end＝每一遍唱完的秒數（從波形量出來的）
// 一次 7 遍：整段放兩次，再接 1 遍。text＝畫面上的咒文（使用者給的靈鷲山版本，只拿掉複製時斷行留下的空白，分成 5 段）
const RC_DB = {
  key: 'db', n: DB_N, days: DB_DAYS, stamp: '大悲', verb: '唱誦', para: true, rule: '每天唸完一次（幾遍都算）',
  src: 'audio/dabei.mp3', dur: 225.98, end: [74.48, 150.3, 224.21],
  text: ['南無喝囉怛那哆囉夜耶．南無阿唎耶，婆盧羯帝爍缽囉耶．菩提薩埵婆耶．摩訶薩埵婆耶．摩訶迦盧尼迦耶．唵，薩皤囉罰曳．數怛那怛寫．南無悉吉慄埵伊蒙阿唎耶．婆盧吉帝室佛囉愣馱婆．南無那囉謹墀．醯利摩訶皤哆沙咩．', '薩婆阿他豆輸朋，阿逝孕，薩婆薩哆那摩婆薩哆，那摩婆伽，摩罰特豆．怛姪他．唵，阿婆盧醯．盧迦帝．迦羅帝．夷醯唎．摩訶菩提薩埵，薩婆薩婆．摩囉摩囉，摩醯摩醯唎馱孕．俱盧俱盧羯蒙．度盧度盧罰闍耶帝．摩訶罰闍耶帝．陀囉陀囉．地唎尼．室佛囉耶．', '遮囉遮囉．摩麼罰摩囉．穆帝隸．伊醯伊醯．室那室那．阿囉參佛囉舍利．罰沙罰參．佛囉舍耶．呼嚧呼嚧摩囉．呼嚧呼嚧醯利．娑囉娑囉，悉唎悉唎．蘇嚧蘇嚧．', '菩提夜菩提夜．菩馱夜菩馱夜．彌帝唎夜．那囉謹墀．地利瑟尼那．波夜摩那．娑婆訶．悉陀夜．娑婆訶．摩訶悉陀夜．娑婆訶．悉陀喻藝．室皤囉耶．娑婆訶．那囉謹墀．娑婆訶．摩囉那囉．娑婆訶．悉囉僧阿穆佉耶，娑婆訶．娑婆摩訶阿悉陀夜．娑婆訶．', '者吉囉阿悉陀夜．娑婆訶．波陀摩羯悉陀夜．娑婆訶．那囉謹墀皤伽囉耶．娑婆訶．摩婆利勝羯囉夜．娑婆訶．南無喝囉怛那哆囉夜耶，南無阿唎耶．婆嚧吉帝．爍皤囉夜．娑婆訶．唵，悉殿都．漫多囉．跋陀耶，娑婆訶．'],
  name: '大悲咒', desc: '跟著雅茵的唱誦，一起唸大悲咒。她唱完一遍就算一遍，一次 ' + DB_N + ' 遍，不用自己數。', len: '8 分 46 秒', lenNote: '一遍大約 75 秒。她唱完一遍，畫面上就算一遍', what: DB_N + ' 遍', whatNote: '雅茵唱誦。錄音裡是 3 遍，放完會從頭接下去，到第 ' + DB_N + ' 遍結束',
};
// rcWhat 對到哪一段長咒；印章對到哪一段長咒
const RC_LONG = { bz: RC_BZ, db: RC_DB }, LC_ST = { bz30: RC_BZ, db30: RC_DB };
// 第 k 遍唱完的時間（錄音放完一輪再從頭接下去）；放到第 el 秒時已經唱完幾遍
const lcEnd = (L, k) => (k <= 0 ? 0 : Math.floor((k - 1) / L.end.length) * L.dur + L.end[(k - 1) % L.end.length]);
const lcCnt = (L, el) => { let k = 0; while (k < L.n && lcEnd(L, k + 1) <= el + 1e-6) k++; return k; };
RC_BZ.T = lcEnd(RC_BZ, BZ_N); RC_DB.T = lcEnd(RC_DB, DB_N);
// 大悲咒可以選唸幾遍；rcLong＝照設定算好遍數、長度和說明的那一段長咒
const RC_DB_NS = [3, 7, 21, 108];
const dbN = () => (RC_DB_NS.includes(+state.rcDbN) ? +state.rcDbN : DB_N);
const rcLong = () => {
  const L = RC_LONG[state.rcWhat]; if (L !== RC_DB) return L || null;
  const n = dbN(), T = lcEnd(RC_DB, n);
  return { ...RC_DB, n, T, len: rcDur(Math.round(T)), what: n + ' 遍',
    desc: '跟著雅茵的唱誦，一起唸大悲咒。她唱完一遍就算一遍，一次 ' + n + ' 遍，不用自己數。',
    whatNote: n <= RC_DB.end.length ? '雅茵唱誦。錄音裡剛好是 3 遍，放完就結束' : '雅茵唱誦。錄音裡是 3 遍，放完會從頭接下去，到第 ' + n + ' 遍結束' };
};
const rcBz = () => !!rcLong();
const RC_TAU = 2 * Math.PI, RC_SERIF = '"Noto Serif TC","Songti TC","PMingLiU",serif';
const rcE = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const rcA = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
const rcN = () => (state.rcWhat === '2' ? 2 : 3);
// 整段切成一段一段：吸氣（in）、唸一個字（ch）。唵阿吽一口氣接著唸三個字，所以三個 ch 連在一起
function rcSegs(n) {
  const S = []; let t = 0;
  if (n === 3) RC_REC[3].br.forEach((b, k) => { S.push({ kind: 'in', si: 0, set: k, t0: t, dur: b[0] - t }); for (let j = 0; j < 3; j++) S.push({ kind: 'ch', si: j, set: k, t0: b[j], dur: b[j + 1] - b[j] }); t = b[3]; });
  else RC_REC[2].ch.forEach((r, k) => { S.push({ kind: 'in', si: k % 2, set: k >> 1, t0: t, dur: r[0] - t }); S.push({ kind: 'ch', si: k % 2, set: k >> 1, t0: r[0], dur: r[1] - r[0] }); t = r[1]; });
  S.n = n; S.T = RC_REC[n].T; S.sets = n === 3 ? RC_REC[3].br.length : Math.ceil(RC_REC[2].ch.length / 2);
  // 同一口氣：b0＝這口氣開始唸的時間、bd＝這口氣總共唸多久（光圈和外圈照整口氣慢慢收）
  for (let k = 0; k < S.length; k++) { const s = S[k], p = S[k - 1]; if (s.kind === 'ch') s.b0 = p && p.kind === 'ch' ? p.b0 : s.t0; }
  for (let k = S.length - 1; k >= 0; k--) { const s = S[k], p = S[k + 1]; if (s.kind === 'ch') s.bd = p && p.kind === 'ch' ? p.bd : s.t0 + s.dur - s.b0; }
  return S;
}
function rcAt(S, t) {
  const tt = Math.max(0, Math.min(S.T - .001, t)); let i = 0;
  for (; i < S.length - 1; i++) if (tt < S[i].t0 + S[i].dur) break;
  const sg = S[i], tau = Math.min(sg.dur, Math.max(0, tt - sg.t0)), ch = sg.kind === 'ch', pv = i > 0 ? S[i - 1] : null, u = sg.dur > 0 ? tau / sg.dur : 1;
  return { tt, i, sg, tau, u, rem: sg.dur - tau, ch, psi: pv ? pv.si : -1, pch: ch && !!pv && pv.kind === 'ch', nx: S[i + 1] || null, bu: ch ? Math.min(1, (sg.t0 + tau - sg.b0) / sg.bd) : u };
}
// 以下都畫在 312×292 的範圍裡（外面會照畫面大小縮放）。C＝主題的顏色；rm＝減少動態效果
function rcTxt(g, C, s, x, y, font, col, a) {
  g.save(); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (C.sh) { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 5; g.shadowOffsetY = 1; }
  g.fillStyle = rcA(col, a == null ? 1 : a); g.fillText(s, x, y); g.restore();
}
// 光圈的大小：吸氣變大，唸的時候（整口氣）慢慢變小（和呼吸練習的圓點同一個方向）
const rcLvl = (c, rm) => (rm ? (c.ch ? .7 : .4) : c.ch ? 1 - rcE(c.bu) : rcE(c.u));
// 聲音的漣漪：唸的時候一圈一圈往外散
function rcRipples(g, cx, cy, r0, grow, c, col, amp, rm) {
  if (!c.ch || rm) return;
  const gap = 1.5, life = 3;
  for (let k = Math.max(0, Math.ceil((c.tau - life) / gap)); k * gap <= c.tau; k++) {
    const age = c.tau - k * gap, v = age / life, a = amp * (1 - v) * Math.min(1, age / .35) * Math.min(1, c.rem / .6);
    if (a <= .004) continue;
    g.strokeStyle = rcA(col, a); g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, r0 + grow * v, 0, RC_TAU); g.stroke();
  }
}
// 外圈：這口氣還剩多長（唸的時候慢慢收掉，吸氣時補回來）
function rcArc(g, C, cx, cy, R, c) {
  g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = rcA(C.mut, .28); g.beginPath(); g.arc(cx, cy, R, 0, RC_TAU); g.stroke();
  const fr = c.ch ? 1 - c.bu : c.u; if (fr <= .002) return;
  g.strokeStyle = rcA(C.acc, c.ch ? 1 : .45); g.beginPath(); g.arc(cx, cy, R, -RC_TAU / 4, -RC_TAU / 4 + RC_TAU * fr); g.stroke();
}
function rcDisc(g, C, cx, cy, r, c, rm) {
  const pulse = c.ch && !rm ? .5 + .5 * Math.sin(c.tau * RC_TAU * 1.1) : 0, k = C.dark ? 1.5 : 1, gr = g.createRadialGradient(cx, cy, r * .1, cx, cy, r);
  gr.addColorStop(0, rcA(C.acc, (.25 + .05 * pulse) * k)); gr.addColorStop(1, rcA(C.acc, .11 * k));
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, RC_TAU); g.fill(); g.strokeStyle = rcA(C.acc, .4); g.lineWidth = 1.2; g.stroke();
}
// 中間的大字：唸的時候是現在的字；吸氣時前一個字淡出、下一個字淡入；同一口氣換字時很快換過去
function rcBig(g, C, c, x, y, size, scale, rm) {
  let show = c.sg.si, op = 1;
  if (!rm) {
    if (!c.ch) { if (c.u < .42) { if (c.psi >= 0) { show = c.psi; op = 1 - rcE(c.u / .42); } else op = 0; } else op = rcE((c.u - .42) / .58); }
    else if (c.pch && c.tau < .5) { if (c.tau < .2) { show = c.psi; op = 1 - rcE(c.tau / .2); } else op = rcE((c.tau - .2) / .3); }
  }
  if (op <= .005) return;
  g.save(); g.translate(x, y); g.scale(scale, scale); rcTxt(g, C, RC_CH[show], 0, size * .04, '700 ' + size + 'px ' + RC_SERIF, C.ink, op); g.restore();
}
// 一個大字：上面一排字標出現在唸哪一個；中間的光圈和外圈是這口氣還剩多長
function rcView(g, c, S, C, rm) {
  const cx = 156, cy = 163, lvl = rcLvl(c, rm), r = 60 + 30 * lvl, gap = 30, x0 = cx - (S.n - 1) * gap / 2;
  for (let j = 0; j < S.n; j++) {
    const on = j === c.sg.si, x = x0 + j * gap;
    rcTxt(g, C, RC_CH[j], x, 14, '700 17px ' + RC_SERIF, on ? C.ink : C.mut, on ? 1 : .6);
    if (on) { g.strokeStyle = rcA(C.acc, 1); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, 27); g.lineTo(x + 9, 27); g.stroke(); }
  }
  rcArc(g, C, cx, cy, 122, c); rcRipples(g, cx, cy, r + 3, 24, c, C.acc, .36, rm); rcDisc(g, C, cx, cy, r, c, rm); rcBig(g, C, c, cx, cy, 74, .9 + .1 * lvl, rm);
}
// 畫面用主題自己的顏色：字、重點色（呼吸圓點的顏色）、淡色；深色主題光圈亮一點，油畫、影片主題的字加暗影
let rcC = null;
function rcColors() {
  const key = state.theme; if (rcC && rcC.key === key) return rcC;
  const cs = getComputedStyle(document.documentElement), rgb = v => {
    v = (v || '').trim(); let m = /^#([0-9a-f]{3})$/i.exec(v); if (m) return m[1].split('').map(h => parseInt(h + h, 16));
    m = /^#([0-9a-f]{6})$/i.exec(v); if (m) { const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
    m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(v); return m ? [+m[1], +m[2], +m[3]] : null;
  }, get = (v, d) => rgb(cs.getPropertyValue(v)) || rgb(d), bg = get('--screen', '#eef4f5');
  return rcC = { key, ink: get('--ink', '#15303a'), acc: get('--dot', '#5aaac0'), mut: get('--muted-2', '#5d7f8a'), dark: (bg[0] * .299 + bg[1] * .587 + bg[2] * .114) < 110, sh: key === 'oil' || key === 'vfire' || key === 'falls' || key === 'stream' || key === 'candle' || !!WIDE_VID[key] };
}
let rc = null, rcRaf = 0;
function rcOpen() {
  $('rcErr').hidden = true;
  rcRenderSetup();
  show('rcSetup');
  screens.rcSetup.scrollTop = 0;
}
function rcRenderSetup() {
  const L = rcLong(), bz = !!L, n = rcN(), I = bz ? L : RC_INFO[n];
  $('rcDesc').textContent = I.desc;
  rbOpts($('rcWhatOpts'), [['3', '唵阿吽'], ['2', '唵阿'], ['bz', '百字明咒'], ['db', '大悲咒']], v => (bz ? L.key : String(n)) === v, v => { state.rcWhat = v; save(); $('rcErr').hidden = true; rcRenderSetup(); });
  // 錄音卡片下面的說明：長咒寫印章的規則和現在連續幾天
  const B = bz ? bdg() : null, bzN = B ? streak(B[L.key] || {}) : 0;
  $('rcRecFoot').textContent = !bz ? '畫面會跟著錄音裡的聲音走，一起唸就好。'
    : ((B[L.key + 'Best'] || 0) >= L.days ? '「' + L.stamp + '」印章已經拿到了。' : L.rule + '，連續 ' + L.days + ' 天，印章冊會多一顆「' + L.stamp + '」。每週可以休息 1 天不中斷。') + (bzN > 0 ? '現在連續 ' + bzN + ' 天。' : '');
  // 朗誦的時候都不放背景音樂，只聽錄音（背景音樂的設定留著，其他練習照常放）
  $('rcNoMusic').textContent = bz ? '唸' + L.name + '的時候不放背景音樂，只聽' + L.verb + '。' : '朗誦的時候不放背景音樂，只聽錄音。';
  $('rcRecLen').textContent = I.len; $('rcRecLenNote').textContent = I.lenNote; $('rcRecWhat').textContent = I.what; $('rcRecWhatNote').textContent = I.whatNote;
  $('rcStartT').textContent = I.len;
  // 大悲咒：唸幾遍
  const db = bz && L.key === 'db';
  $('rcDbNBox').hidden = !db;
  if (db) {
    $('rcDbNOpts').innerHTML = '';
    RC_DB_NS.forEach(k => {
      const b = document.createElement('button');
      b.className = 'music-opt' + (k === L.n ? ' on' : '');
      b.innerHTML = '<b></b><small></small>';
      b.firstChild.textContent = k + ' 遍'; b.lastChild.textContent = fmt(Math.round(lcEnd(RC_DB, k)));
      b.addEventListener('click', () => { state.rcDbN = k; save(); rcRenderSetup(); });
      $('rcDbNOpts').appendChild(b);
    });
  }
}
function rcText(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function rcPausedUi(on) { $('rcPauseBtn').hidden = on; $('rcResumeBtn').hidden = !on; }
function rcKill() {
  cancelAnimationFrame(rcRaf);
  if (rc && rc.au) { const au = rc.au; au.onpause = au.onended = au.onerror = au.ontimeupdate = null; try { au.pause(); } catch (e) {} }
  rc = null;
}
function rcStart() {
  clearAll(); stopMusic(true); stopPreview(); rcKill();
  ctx(); keepAlive.play().catch(() => {}); lockWake();
  // 朗誦的時候都不放背景音樂，只聽錄音
  if (rcBz()) { rcBzStart(); return; }
  const n = rcN(), S = rcSegs(n), au = new Audio(RC_REC[n].src);
  au.preload = 'auto'; au.setAttribute('playsinline', '');
  const b = rc = { n, S, au, pAt: null, i: -1, left: -1, br: null, cv: null };
  au.onended = () => { if (rc === b) rcFinish(); };
  au.onerror = () => { if (rc === b) rcFail(); };
  // 錄音被系統停掉（來電、拔耳機）：練習一起暫停
  au.onpause = () => { if (rc === b && !au.ended && b.pAt == null) rcPause(); };
  const p = au.play(); if (p && p.catch) p.catch(e => { if (rc === b && e && e.name !== 'AbortError') rcFail(); });
  rcPausedUi(false); rcBzUi(false);
  rcText('rcName', '朗誦・' + RC_INFO[n].name + '・跟著錄音');
  rcText('rcLeft', fmt(S.T)); rcText('rcLabel', '吸氣'); rcText('rcHint', '接著唸「唵」'); rcText('rcCnt', ''); rcText('rcRep', '第 1 遍・共 ' + S.sets + ' 遍');
  $('rcProgress').style.transition = 'none'; $('rcProgress').style.width = '0%'; void $('rcProgress').offsetWidth; $('rcProgress').style.transition = '';
  show('rcRun');
  const tick = () => { rcTick(); rcRaf = requestAnimationFrame(tick); };
  rcRaf = requestAnimationFrame(tick);
}
// 百字明咒的畫面和唵阿吽的畫面二選一；矮的手機上唸百字明咒時「暫停」「停止」並排
function rcBzUi(on) { $('bzBox').hidden = !on; $('rcBox').hidden = on; $('rcTextBox').hidden = on; $('rcActions').classList.toggle('bz', on); }
function rcBzShow(k) { rcText('bzNum', String(k + 1)); [...$('bzDots').children].forEach((e, i) => { const c = i < k ? 'on' : i === k ? 'cur' : ''; if (e.className !== c) e.className = c; }); }
// 長咒（百字明咒、大悲咒）：跟著錄音，唱完一遍算一遍，唱完最後一遍就結束。錄音裡的遍數不夠時，放完從頭接下去（loop＝已經放完幾輪）
function rcBzStart() {
  const L = rcLong(), au = new Audio(L.src);
  au.preload = 'auto'; au.setAttribute('playsinline', '');
  const b = rc = { bz: true, lc: L, S: { T: L.T }, au, pAt: null, left: -1, br: null, loop: 0, k: 0 };
  au.onended = () => { if (rc !== b) return; if ((b.loop + 1) * L.dur >= L.T - .01) { rcFinish(); return; } b.loop++; try { au.currentTime = 0; } catch (e) {} const p = au.play(); if (p && p.catch) p.catch(() => {}); };
  au.onerror = () => { if (rc === b) rcFail(); };
  au.onpause = () => { if (rc === b && !au.ended && b.pAt == null) rcPause(); };   // 錄音被系統停掉（來電、拔耳機）：練習一起暫停
  au.ontimeupdate = () => { if (rc === b) rcBzTick(); };   // 螢幕關掉、切到別的分頁時，照樣數得到最後一遍
  const p = au.play(); if (p && p.catch) p.catch(e => { if (rc === b && e && e.name !== 'AbortError') rcFail(); });
  rcPausedUi(false); rcBzUi(true);
  rcText('rcName', '朗誦・' + L.name); rcText('rcLeft', fmt(Math.round(L.T))); rcText('bzSub', '共 ' + L.n + ' 遍');
  $('bzDots').innerHTML = ''; if (L.n <= 21) for (let i = 0; i < L.n; i++) $('bzDots').appendChild(document.createElement('span'));
  $('bzDots').style.display = L.n > 21 ? 'none' : '';   // 108 遍：點太多，不畫
  $('bzDots').classList.toggle('few', L.n <= 7);
  $('bzText').innerHTML = ''; L.text.forEach(t => { const s = document.createElement('span'); s.textContent = t; $('bzText').appendChild(s); });
  $('bzText').classList.toggle('para', !!L.para);
  $('bzText').scrollTop = 0; rcBzShow(0);
  $('rcProgress').style.transition = 'none'; $('rcProgress').style.width = '0%'; void $('rcProgress').offsetWidth; $('rcProgress').style.transition = '';
  show('rcRun');
  const tick = () => { rcTick(); rcRaf = requestAnimationFrame(tick); };
  rcRaf = requestAnimationFrame(tick);
}
function rcBzTick() {
  const b = rc; if (!b || !b.bz) return;
  const el = b.loop * b.lc.dur + (b.au.currentTime || 0), k = lcCnt(b.lc, el);
  if (k >= b.lc.n) { rcFinish(); return; }
  if (k !== b.k) { b.k = k; rcBzShow(k); }
  const left = Math.max(0, Math.ceil(b.lc.T - el));
  if (left !== b.left) { b.left = left; rcText('rcLeft', fmt(left)); $('rcProgress').style.width = Math.min(100, el / b.lc.T * 100) + '%'; }
}
function rcTick() {
  const b = rc; if (!b) return;
  if (syncPaused && b.pAt == null) rcPause();   // 聲音被系統停掉：整個練習一起暫停
  if (b.bz) { rcBzTick(); return; }
  const el = b.au.currentTime || 0, c = rcAt(b.S, el);
  if (b.pAt == null) {
    if (c.i !== b.i) {   // 會跟著呼吸動的主題背景：吸氣算吸，唸字算吐（同一口氣唸好幾個字時算一整口氣）
      b.i = c.i;
      b.br = c.ch ? { k: OUT, t0: performance.now() - (c.sg.t0 + c.tau - c.sg.b0) * 1000, dur: Math.max(.1, c.sg.bd) } : { k: IN, t0: performance.now() - c.tau * 1000, dur: Math.max(.1, c.sg.dur) };
    }
    const ch = RC_CH[c.sg.si];
    rcText('rcLabel', c.ch ? '唸「' + ch + '」' : '吸氣');
    rcText('rcHint', !c.ch ? '接著唸「' + ch + '」' : c.nx && c.nx.kind === 'ch' ? '接著唸「' + RC_CH[c.nx.si] + '」' : c.pch ? '唸完再吸氣' : '一口氣唸長、唸穩');
    rcText('rcCnt', String(Math.max(1, Math.ceil(c.rem - 1e-6))));
    rcText('rcRep', '第 ' + (c.sg.set + 1) + ' 遍・共 ' + b.S.sets + ' 遍');
    const left = Math.max(0, Math.ceil(b.S.T - el));
    if (left !== b.left) { b.left = left; rcText('rcLeft', fmt(left)); $('rcProgress').style.width = Math.min(100, el / b.S.T * 100) + '%'; }
  }
  rcDraw(c);
}
// 畫在 312×292 的範圍裡，再照畫面能用的大小縮放、放在正中間
function rcDraw(c) {
  const cv = $('rcCv'), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H || !rc) return;
  const d = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const g2 = cv.getContext('2d'), k = Math.min(W / 312, H / 292, 1.3), q = d * k;
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, cv.width, cv.height); g2.setTransform(q, 0, 0, q, d * (W - 312 * k) / 2, d * (H - 292 * k) / 2);
  rcView(g2, c, rc.S, rcColors(), reducedMotion());
}
function rcPause() {
  const b = rc; if (!b || b.pAt != null) return;
  b.pAt = performance.now(); try { b.au.pause(); } catch (e) {}
  rcPausedUi(true); rcText('rcLabel', '已暫停'); rcText('rcHint', '按「繼續」接著練習'); rcText('rcCnt', '');
  if (b.bz) rcText('bzSub', '已暫停・按「繼續」接著練習');
}
function rcResume() {
  const b = rc; if (!b || b.pAt == null) return;
  if (syncPaused) resumeAllAudio(); else { ctx(); keepAlive.play().catch(() => {}); }
  if (b.br) b.br.t0 += performance.now() - b.pAt;
  b.pAt = null; b.i = -1; rcPausedUi(false);
  if (b.bz) rcText('bzSub', '共 ' + b.lc.n + ' 遍');
  const p = b.au.play(); if (p && p.catch) p.catch(() => {});
}
function rcEnd() { rcKill(); releaseWake(); stopMusic(); keepAlive.pause(); }
// 錄音播完：響一聲鐘，記進今天的練習；中途停止不記錄
function rcFinish() {
  const b = rc, bz = !!b.bz, sec = Math.round(b.S.T), name = bz ? b.lc.name + ' ' + b.lc.n + ' 遍' : RC_INFO[b.n].name;
  rcEnd();
  if (!syncPaused) { ctx(); [[1, .14, 2.6], [2.76, .04, 1.5], [5.4, .015, .8]].forEach(([m, v, d]) => {
    const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = 523.25 * m; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .01); g.gain.exponentialRampToValueAtTime(.0001, now + d);
    o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + d + .05);
  }); }
  logDone('recite', sec, bz ? { lc: b.lc.key } : null);
  $('rcDoneText').textContent = rcDur(sec) + '・' + name;
  // 唸完長咒：多一行「連續第幾天」
  $('bzStreak').hidden = !bz;
  if (bz) { const L = b.lc, B = bdg(), N = streak(B[L.key] || {}), got = (B[L.key + 'Best'] || 0) >= L.days; $('bzStreak').textContent = got && N === L.days ? '連續 ' + L.days + ' 天，印章蓋好了' : got || N >= L.days ? '連續第 ' + N + ' 天' : '連續第 ' + N + ' 天・再 ' + (L.days - N) + ' 天蓋印章'; }
  show('rcDone');
  showAward();
}
const rcDur = sec => { sec = Math.round(sec); const m = Math.floor(sec / 60), r = sec % 60; if (m >= 60) { const h = Math.floor(m / 60), mm = m % 60; return h + ' 小時' + (mm ? ' ' + mm + ' 分' : ''); } return m ? (r ? m + ' 分 ' + r + ' 秒' : m + ' 分鐘') : r + ' 秒'; };
// 錄音播不出來：回到設定，說明原因
function rcFail() { rcEnd(); syncPaused = false; showResumeTip(false); rcRenderSetup(); $('rcErr').textContent = '錄音播不出來。請確認網路後再試一次。'; $('rcErr').hidden = false; show('rcSetup'); }
function rcStop() { rcEnd(); syncPaused = false; showResumeTip(false); rcRenderSetup(); show('rcSetup'); }
function rcAction(a) {
  if (a === 'start') rcStart();
  else if (a === 'stop') rcStop();
  else if (a === 'pause') rcPause();
  else if (a === 'resume') rcResume();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && rc) lockWake(); });

// ---------- 聆聽：不做呼吸練習，單純聽聲音 ----------
// 最多同時 3 種聲音，各自調音量；時間 10–60 分鐘或不限，結束前慢慢變小聲（音量平方曲線，聽起來比較均勻）
// 自動變暗：開始播放後 10 秒沒碰螢幕，蓋上一層全黑的畫面。不算練習次數、不給印章
// 每種聲音一條音軌：同一個網站（或自己上傳）的音檔接到自己的 GainNode，iPhone 也能各自調音量、慢慢變小聲
const LS_MAX = 3, LS_MINS = [10, 20, 30, 45, 60, 0], LS_FADES = [1, 10], LS_DIM_AFTER = 10000;
// 「接著播」：一段播完接下一段。最多 6 段；每段設播幾次（預設 1 次，最多 30 次）或幾分鐘；安靜只能設幾分鐘
// 換段：慢慢交疊（前後各 2.5 秒）、直接接上、中間安靜（淡出 2 秒、安靜 10 秒、淡入 2 秒）
const LQ_MAX = 6, LQ_XF = [['x', '慢慢交疊'], ['cut', '直接接上'], ['gap', '中間安靜']], LQ_HALF = 2.5, LQ_GAP = 10, LQ_GFADE = 2, LQ_NMAX = 30;
const LQ_DARK = ['dark', 'night', 'fire', 'oil', 'vfire', 'candle', 'fireflies', 'chakra', 'chakra7', 'gold', 'senko', 'falls', 'stream', 'sea', 'bsun', 'bjelly', 'bturtle', 'bcave', 'space', 'aurora', 'city', 'milky', 'sun', 'fmist', 'ftree', 'frain'];   // 深色的主題：「一起播／接著播」選中的那一邊改用重點色
const lqOnceOk = k => typeof k === 'string' && k !== 'silence' && k !== 'none';   // 有音檔的聲音都可以設「播幾次」；安靜不行
let ls = null, lsIv = 0, lsWarn = false, lsWarnT = 0;
// 接著播：加一段／改一段的視窗 { i, k, m, n, d }、清單上展開的那一段、正在拖的那一段、每個聲音播一遍幾秒（-1 是讀不到）
let lsSheet = null, lsSeqOpen = null, lsSeqDrag = null, lqDrag = null, lsVolHold = false;
const lqd = {}, lqf = {};   // lqf：每個音檔幾秒（好幾個檔案接成的，跳段要用）
// 正在拖進度條 { i 第幾段, v 幾秒 }、「我的清單」的視窗 { t: name 取名字／改名字、del 刪除、swap 換一份、full 存滿了, id }
let lqSk = null, lqOv = null;
const LQ_SMAX = 20;   // 存起來的清單最多幾份
const lsKnown = k => typeof k === 'string' && (k.startsWith('mine:') ? !!myUrls[k.slice(5)] : k !== 'none' && MUSIC.some(([x]) => x === k));
const lsSel = () => (Array.isArray(state.lsSel) ? state.lsSel : []).filter(lsKnown).slice(0, LS_MAX);
const lsVolOf = k => { const v = (state.lsVol || {})[k]; return typeof v === 'number' ? v : .7; };
function lsName(k) {
  if (k.startsWith('mine:')) { const m = mine.find(x => x.id === k.slice(5)); return m ? m.name : '我的錄音'; }
  const m = MUSIC.find(([x]) => x === k); return m ? m[1] : k;
}
function lsToggle(k) {
  const sel = lsSel();
  if (sel.includes(k)) { state.lsSel = sel.filter(x => x !== k); lsWarn = false; }
  else if (sel.length < LS_MAX) state.lsSel = [...sel, k];
  else { lsWarnGo(); return; }
  save(); lsRenderSetup();
}
// 已經選了 3 種還點別的：提醒最多 3 種（說明變紅色 2.5 秒）
function lsWarnGo() {
  clearTimeout(lsWarnT); lsWarn = true; lsRenderSetup();
  lsWarnT = setTimeout(() => { lsWarn = false; if (!screens.lsSetup.hidden) lsRenderSetup(); }, 2500);
}
function lsSetVol(k, v) {
  state.lsVol = { ...(state.lsVol || {}), [k]: v }; save();
  (ls ? ls.tr : []).forEach(t => { if (t.k === k) { t.v = v; lsApply(t, .06); } });
}
// 音量列：名稱、滑桿、（設定頁才有）× 取消
function lsVolRows(box, items, canDel) {
  box.innerHTML = '';
  items.forEach(({ k, v }) => {
    const row = document.createElement('div');
    row.className = 'ls-vol';
    row.innerHTML = '<span class="ls-vol-name"></span><input type="range" min="0" max="1" step="0.05" aria-label="音量">' + (canDel ? '<button class="ls-vol-del" aria-label="取消這個聲音">×</button>' : '');
    row.firstChild.textContent = lsName(k);
    const r = row.querySelector('input');
    r.value = v;
    r.addEventListener('input', () => lsSetVol(k, +r.value));
    if (canDel) row.lastChild.addEventListener('click', () => lsToggle(k));
    box.appendChild(row);
  });
}
function lsOpts(box, opts, isOn, pick) {
  box.innerHTML = '';
  opts.forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (isOn(k) ? ' on' : '');
    b.textContent = l;
    b.addEventListener('click', () => pick(k));
    box.appendChild(b);
  });
}
function lsRenderSetup() {
  const mode = lqMode(), isSeq = mode === 'seq';
  if (isSeq) lqList().forEach(x => { if (x.m === 'once' && !(x.d > 0) && lqOk(x)) lqDur(x.k); });   // 還不知道多長的（例如從別台裝置同步來的），先去讀
  const LQ = lqList(), qTotal = isSeq ? lqPlan().total : 0, qMin = Math.max(1, Math.round(qTotal / 60));
  const sel = lsSel(), full = sel.length >= LS_MAX, min = isSeq ? qTotal / 60 : +state.lsMin || 0, fd = +state.lsFade || 1, fm = min ? Math.round(Math.min(fd, min / 2) * 10) / 10 : 0, warn = lsWarn && full;
  // 一起播／接著播
  const md = $('lsMode');
  md.innerHTML = '';
  md.classList.toggle('lq-dk', LQ_DARK.includes(state.theme));
  [['mix', '一起播'], ['seq', '接著播']].forEach(([k, lb]) => {
    const b = document.createElement('button');
    b.className = mode === k ? 'on' : '';
    b.textContent = lb; b.setAttribute('aria-pressed', mode === k);
    b.addEventListener('click', () => { state.lsMode = k; lsSeqOpen = null; lsWarn = false; save(); lsRenderSetup(); });
    md.appendChild(b);
  });
  $('lsMixBox').hidden = isSeq; $('lsMinBox').hidden = isSeq;
  $('lsSeqBox').hidden = !isSeq; $('lqXfBox').hidden = !isSeq;
  if (isSeq) lqRenderSetup(LQ, qTotal, qMin);
  $('lsSelNote').textContent = '最多選 ' + LS_MAX + ' 種' + (sel.length ? '・已選 ' + sel.length : '');
  $('lsSelNote').classList.toggle('warn', warn);
  const box = $('lsSounds');
  box.innerHTML = '';
  MUSIC.filter(([k]) => k !== 'none').concat(mine.map(m => ['mine:' + m.id, m.name])).forEach(([k, l]) => {
    const on = sel.includes(k), b = document.createElement('button');
    b.className = 'music-opt' + (on ? ' on' : '') + (!on && full ? ' ls-off' : '');
    b.textContent = l; b.title = l; b.dataset.snd = k; b.setAttribute('aria-pressed', on);
    b.addEventListener('click', () => lsToggle(k));
    box.appendChild(b);
  });
  if (mine.length < MINE_MAX) {
    const b = document.createElement('button');
    b.className = 'music-opt music-upload' + (full ? ' ls-off' : '');
    b.textContent = upLabel();
    b.addEventListener('click', () => { if (lsSel().length >= LS_MAX) lsWarnGo(); else $('mineFile').click(); });
    box.appendChild(b);
  }
  $('lsVolBox').hidden = !sel.length;
  lsVolRows($('lsVols'), sel.map(k => ({ k, v: lsVolOf(k) })), true);
  $('lsMixNote').textContent = !sel.length ? '先選一種聲音。最多可以選 3 種一起播，例如雨聲加手碟。'
    : full ? (warn ? '最多只能選 3 種。' : '已經選了 3 種。') + '想換別的，先點一個已選的取消。'
    : '可以再選，最多 3 種一起播。播放時也能調音量。';
  $('lsMixNote').classList.toggle('warn', warn);
  $('lsMineBox').hidden = !mine.length;
  $('lsMineRows').innerHTML = '';
  mine.forEach(m => {
    const row = document.createElement('div');
    row.className = 'mine-row';
    row.innerHTML = '<span></span><button>刪除</button>';
    row.firstChild.textContent = m.name;
    row.lastChild.addEventListener('click', () => delMine(m));
    $('lsMineRows').appendChild(row);
  });
  lsOpts($('lsMins'), LS_MINS.map(m => [m, m ? m + ' 分鐘' : '不限']), m => m === min, m => { state.lsMin = m; save(); lsRenderSetup(); });
  $('lsFadeBox').hidden = !min;
  lsOpts($('lsFades'), LS_FADES.map(f => [f, '最後 ' + f + ' 分鐘']), f => f === fd, f => { state.lsFade = f; save(); lsRenderSetup(); });
  $('lsTimeNote').textContent = isSeq ? (!min ? '' : fm < fd ? '全部加起來比較短，會在最後 ' + fm + ' 分鐘慢慢變小聲，播完就停。' : '全部播完之前，聲音會慢慢變小，不會突然斷掉。')
    : !min ? '不限時間：想停的時候按「停止」。'
    : fm < fd ? '時間比較短，會在最後 ' + fm + ' 分鐘慢慢變小聲，時間到就停。' : '聲音會慢慢變小，時間到就停，不會突然斷掉。';
  const dk = !!state.lsDim;
  $('lsDimBox').innerHTML = '';
  const t = document.createElement('button');
  t.className = 'wh-toggle' + (dk ? ' on' : '');
  t.setAttribute('role', 'switch'); t.setAttribute('aria-checked', dk);
  t.innerHTML = '<span>自動變暗</span><span class="wh-switch"></span>';
  t.addEventListener('click', () => { state.lsDim = !state.lsDim; save(); lsRenderSetup(); });
  $('lsDimBox').appendChild(t);
  $('lsDimNote').textContent = (dk ? '開始播放後，10 秒沒碰螢幕，畫面就會變暗，適合睡前。點一下螢幕就會顯示控制。' : '播放時也可以按「變暗」，讓畫面暗下來。') + '播放時螢幕不會自動關掉，播完才會。';
  $('lsStartBtn').textContent = isSeq ? (qTotal > 0 ? '開始聆聽 · ' + qMin + ' 分鐘' : '開始聆聽') : min ? '開始聆聽 · ' + min + ' 分鐘' : '開始聆聽';
  $('lsStartBtn').classList.toggle('ls-off', isSeq ? !(qTotal > 0) : !sel.length);
  lqRenderSheet();
  lqOvRender();
}
function lsOpen() {
  lsWarn = false;
  lsSheet = null; lsSeqOpen = null; lsSeqDrag = null; lqDrag = null; lqOv = null;
  Object.keys(lqd).forEach(k => { if (lqd[k] === -1) delete lqd[k]; });   // 上次讀不到長度的，這次打開再讀一次
  lsRenderSetup();
  show('lsSetup');
  screens.lsSetup.scrollTop = 0;
}
// 一條音軌：音檔（循環、輪播或自己上傳的）＋雨聲、水晶缽多一層當場合成的聲音
// 接著播會多給 o：hold 先載入、輪到了才播；once 播完幾遍就停，不循環；pool 開始播放（點擊）時就建好的播放器
function lsTrack(k, l, o) {
  o = o || {};
  const a0 = ctx(), g = a0.createGain();
  g.gain.value = 0; g.connect(a0.destination);
  const t = { k, l, v: lsVolOf(k), g, els: [], nodes: [], ivs: [], cur: null, sw: false, direct: false, hold: !!o.hold, dead: false };
  const live = () => ls === l && !l.paused;
  const list = MUSIC_LISTS[k] || (k.startsWith('mine:') ? [myUrls[k.slice(5)]] : null);
  const srcs = list ? null : [].concat(MUSIC_FILES[k] || []);
  const first = list ? list[0] : srcs[0];
  // 同一個網站（或自己上傳）的音檔才接到 GainNode；別的網站的音檔直接調 volume，至少一定聽得到
  try { const u = new URL(first, location.href); t.direct = !(u.protocol === 'blob:' || u.origin === location.origin); } catch (e) { t.direct = true; }
  const mk = src => {
    const a = (o.pool && o.pool.shift()) || new Audio();
    a.preload = 'auto'; a.setAttribute('playsinline', '');
    if (src) a.src = src;
    if (!t.direct) { try { a0.createMediaElementSource(a).connect(g); } catch (e) { t.direct = true; } }
    if (t.direct) a.volume = 0;
    // 被系統停掉（來電、別的 App 開始播放…）：整個暫停，等使用者按「繼續」
    a.addEventListener('pause', () => { if (a._sp) { a._sp = 0; return; } if (t.cur === a && !a.ended && !t.sw && !t.dead && live()) lsSysPause(); });
    t.els.push(a);
    return a;
  };
  if (srcs) {
    const a = mk(srcs.shift());
    a.loop = !o.once;
    if (o.once) {
      let n = 1;
      t.pass = () => n - 1;
      a.onended = () => { if (ls !== l || n >= o.once) return; n++; a.currentTime = 0; if (live()) a.play().catch(() => {}); };
      // 結尾不播的音檔（MEND）：播到結尾前幾秒就算播完一遍；還要再播就從頭，播完了就停在那裡
      if (MEND[k]) t.ivs.push(setInterval(() => {
        if (ls !== l || a._fin || a.paused || !a.duration || a.currentTime < a.duration - MEND[k]) return;
        if (n < o.once) { n++; a.currentTime = 0; } else { a._fin = 1; a._sp = 1; a.pause(); }
      }, 40));
    }
    a.onerror = () => { if (srcs.length && ls === l) { a.src = srcs.shift(); if (live()) a.play().catch(() => {}); } };
    const cut = LOOPCUT[k];
    if (cut && !o.once) {
      // 頭尾有淡入淡出的音檔：跳過頭尾，兩個播放器接替
      a.loop = false;
      const b = mk();
      t.ivs.push(setInterval(() => {
        if (!b.src && a.currentSrc) b.src = a.currentSrc;
        const c = t.cur;
        if (!c || c.paused || !c.duration || c.currentTime < c.duration - cut[1]) return;
        const nx = c === a ? b : a;
        nx.currentTime = cut[0]; t.cur = nx; nx.play().catch(() => {}); c.pause();
      }, 40));
    }
    t.cur = a; if (!o.hold) a.play().catch(() => {});
    // 跳段：正在出聲的那個播放器跳過去就好，循環的接點照舊
    t.pos = () => (t.cur && t.cur.currentTime) || 0;
    t.seek = x => { const c = t.cur; c._fin = 0; c.currentTime = x; if (live() && !t.hold && c.paused) c.play().catch(() => {}); };
  } else {
    let i = 0, pass = 1;
    const a = mk(list[0]);
    const next = () => {
      if (ls !== l) return;
      i++;
      if (i >= list.length) { if (o.once && pass >= o.once) return; pass++; i = 0; }
      t.sw = true;
      if (a.src.endsWith(list[i])) a.currentTime = 0; else a.src = list[i];
      t.sw = false;
      if (live()) a.play().catch(() => {});
    };
    // 跳段：好幾個檔案接成的當成一整首，跳到別的檔案就換檔案；還沒載好之前先記著要去哪裡
    let want = null;
    t.pass = () => pass - 1;
    t.pos = () => (want != null ? want : list.slice(0, i).reduce((s, u) => s + (lqf[u] || 0), 0) + (a.currentTime || 0));
    t.seek = x => {
      const at = x;
      let j = 0;
      while (j < list.length - 1 && x >= (lqf[list[j]] || 0)) { x -= lqf[list[j]] || 0; j++; }
      if (list[j] === list[i] && want == null) a.currentTime = x;
      else {
        want = at; t.sw = true;
        a.onloadedmetadata = () => { a.onloadedmetadata = null; want = null; t.sw = false; a.currentTime = x; };
        a.src = list[j];
      }
      i = j;
      if (live() && !t.hold && a.paused) a.play().catch(() => {});
    };
    a.onended = next; a.onerror = () => { want = null; t.sw = false; a.onloadedmetadata = null; if (list.length > 1) next(); };
    t.cur = a; if (!o.hold) a.play().catch(() => {});
  }
  const flt = (type, fr) => { const n = a0.createBiquadFilter(); n.type = type; n.frequency.value = fr; return n; };
  const gn = v => { const n = a0.createGain(); n.gain.value = v; return n; };
  if (k === 'rain') {
    const s = noise(), hp = flt('highpass', 900), lp = flt('lowpass', 6000), gg = gn(.35);
    s.connect(hp); hp.connect(lp); lp.connect(gg); gg.connect(g); s.start(); t.nodes.push(s);
  }
  if (k === 'bowl') {
    [[196, .06], [294, .035], [392, .025], [523.25, .012]].forEach(([fr, v], i) => {
      const o = a0.createOscillator(), gg = gn(v), lf = a0.createOscillator(), d = gn(v * .6);
      o.type = 'sine'; o.frequency.value = fr; o.connect(gg); gg.connect(g);
      lf.frequency.value = .07 + i * .03; lf.connect(d); d.connect(gg.gain);
      o.start(); lf.start(); t.nodes.push(o, lf);
    });
  }
  return t;
}
const lsEl = () => (ls ? ((ls.paused ? ls.pAt : performance.now()) - ls.t0) / 1000 : 0);
// 整體音量：開頭 3 秒淡入；有設時間的，最後一段慢慢變小聲
function lsLevel() {
  if (!ls || ls.paused) return 0;
  const el = lsEl();
  let f = Math.min(1, el / 3);
  if (ls.total) { const r = Math.max(0, Math.min(1, (ls.total - el) / ls.fade)); f *= r * r; }
  return f;
}
function lsApply(t, tc) {
  const v = t.hold ? 0 : t.v * lsLevel() * (t.e == null ? 1 : t.e);
  try { t.g.gain.setTargetAtTime(v, ac.currentTime, tc || .15); } catch (e) {}
  if (t.direct) t.els.forEach(a => { a.volume = Math.max(0, Math.min(1, v)); });
}
function lsTick() {
  const l = ls;
  if (!l) return;
  const el = lsEl();
  if (l.total && el >= l.total) { lsEnd(); return; }
  if (l.seq) lqTick();
  if (!l.paused) l.tr.forEach(t => lsApply(t, l.seq && l.xf === 'cut' ? .03 : 0));
  if (!l.paused && state.lsDim && $('lsDim').hidden && performance.now() - l.poke > LS_DIM_AFTER) lsDimShow(true);
  if (!$('lsDim').hidden && BONE[state.theme]) lsDimDraw();
  lsUpdate();
}
function lsUpdate() {
  const l = ls;
  if (!l) return;
  const el = lsEl(), left = l.total ? Math.max(0, l.total - el) : 0, tt = l.total ? fmt(left) : fmt(Math.floor(el));
  const qs = l.seq, qg = qs ? qs[Math.min(qs.length - 1, l.cur || 0)] : null;
  $('lsTop').textContent = (l.total ? '剩 ' : '已播 ') + tt;
  $('lsBar').style.visibility = l.total && !qs ? 'visible' : 'hidden';   // 接著播用下面分段的進度條
  $('lsProgress').style.width = (l.total ? Math.min(100, el / l.total * 100) : 0) + '%';
  $('lsStatus').textContent = l.paused ? (l.sys ? '聲音被系統暫停了，按「繼續」接著播放' : '已暫停') : l.total && left <= l.fade ? '正在慢慢變小聲'
    : qs ? (el > qg.e + .3 && qg !== qs[qs.length - 1] ? '安靜一下，下一段馬上開始' : '這一段還有 ' + fmtUp(Math.ceil(Math.max(0, qg.e - el))))
    : BONE[state.theme] ? BN_TXT[4] : '';
  if (qs) lqUpdate(l, el);
  $('lsDimTime').textContent = l.paused ? '已暫停' : tt;
  $('lsPauseBtn').hidden = l.paused; $('lsResumeBtn').hidden = !l.paused;
  screens.lsRun.classList.toggle('ls-paused', l.paused);
}
function lsDimShow(on) { $('lsDim').hidden = !on; if (on && BONE[state.theme]) lsDimDraw(); }
function lsStart() {
  if (lqMode() === 'seq') { lqStart(); return; }
  const sel = lsSel();
  if (!sel.length) return;
  lsStopAll(); clearAll(); stopMusic(true);
  ctx(); keepAlive.play().catch(() => {}); lockWake();
  const m = +state.lsMin || 0, total = m * 60, now = performance.now();
  const l = { tr: [], t0: now, paused: false, pAt: 0, sys: false, total, fade: total ? Math.min((+state.lsFade || 1) * 60, total / 2) : 0, poke: now };
  ls = l;
  l.tr = sel.map(k => lsTrack(k, l));
  $('lsNames').textContent = sel.map(lsName).join('・');
  lsVolRows($('lsRunVols'), l.tr.map(t => ({ k: t.k, v: t.v })), false);
  lsRunMode(false);
  lsDimShow(false);
  lsIv = setInterval(lsTick, 200);
  lsUpdate();
  show('lsRun');
  screens.lsRun.scrollTop = 0;
}
function lsPause() {
  const l = ls;
  if (!l || l.paused) return;
  l.paused = true; l.pAt = performance.now();
  l.tr.forEach(t => { try { t.g.gain.setTargetAtTime(0, ac.currentTime, .08); } catch (e) {} if (t.direct) t.els.forEach(a => { a.volume = 0; }); });
  setTimeout(() => { if (ls === l && l.paused) l.tr.forEach(t => t.els.forEach(a => { if (!a.paused) a.pause(); })); }, 350);
  lsDimShow(false);
  lsUpdate();
}
function lsSysPause() { if (!ls || ls.paused) return; ls.sys = true; lsPause(); }
function lsResume() {
  const l = ls;
  if (!l || !l.paused) return;
  ctx(); keepAlive.play().catch(() => {});
  const now = performance.now();
  l.t0 += now - l.pAt; l.paused = false; l.sys = false; l.poke = now;
  l.tr.forEach(t => { const a = t.cur; if (a && a.paused && !a.ended && !a._fin && !t.hold) a.play().catch(() => {}); lsApply(t, .4); });
  lsUpdate();
}
// ---------- 聆聽：接著播（一段播完接下一段） ----------
// 清單裡的每一段：{ k 聲音（'silence' 是安靜）, m 幾分鐘或 'once'（播完）, n 播幾遍, d 播一遍幾秒（只有「播完」用得到） }
const lqMode = () => (state.lsMode === 'seq' ? 'seq' : 'mix');
const lqXf = () => (LQ_XF.some(([k]) => k === state.lsXf) ? state.lsXf : 'x');
const lqList = () => (Array.isArray(state.lsSeq) ? state.lsSeq : []).filter(x => x && typeof x.k === 'string').slice(0, LQ_MAX);
// 這台裝置播得出來的才算（別台裝置上傳的錄音、這個版本沒有的聲音都不算）
const lqOk = x => x.k === 'silence' || lsKnown(x.k);
const lqName = k => (k === 'silence' ? '安靜' : lsName(k));
// 這一段幾秒；「播完」但還不知道多長的，回傳 0
const lqSec = x => (x.m === 'once' ? (x.d > 0 ? x.d * (x.n || 1) : 0) : (+x.m || 0) * 60);
const lqKnown = k => (lqd[k] > 0 ? lqd[k] : 0);
function lqLenText(x) {
  if (x.m !== 'once') return x.m + ' 分鐘';
  if (!(x.d > 0)) return lqd[x.k] === -1 ? '讀不到長度' : '讀取中…';
  return (x.n || 1) + ' 次・' + Math.max(1, Math.round(x.d * (x.n || 1) / 60)) + ' 分';
}
// 把「播一次」有多長寫回清單裡用到這個聲音的每一段（還有開著的視窗）
function lqPutDur(k, d) {
  let ch = false;
  const L = (Array.isArray(state.lsSeq) ? state.lsSeq : []).map(x => (x && x.k === k && x.m === 'once' && x.d !== d ? (ch = true, { ...x, d }) : x));
  if (ch) { state.lsSeq = L; save(); }
  if (lsSheet && lsSheet.k === k && lsSheet.m === 'once' && lsSheet.d !== d) lsSheet = { ...lsSheet, d };
}
// 讀一個聲音播一次有多長（秒）：只讀音檔的開頭，不會整個下載
function lqDur(k) {
  if (lqd[k] > 0) { lqPutDur(k, lqd[k]); return; }
  if (lqd[k] != null) return;   // 正在讀，或讀不到
  lqd[k] = 0;
  const L = MUSIC_LISTS[k] || (MUSIC_FILES[k] ? [[].concat(MUSIC_FILES[k])[0]] : [myUrls[k.slice(5)]]), uniq = [...new Set(L)], dur = {};
  let left = uniq.length;
  const done = () => {
    if (--left > 0) return;
    const d = Math.round((L.reduce((a, u) => a + (dur[u] || 0), 0) - (MEND[k] || 0)) * 10) / 10;
    lqd[k] = d > 0 ? d : -1;
    if (d > 0) lqPutDur(k, d);
    if (!screens.lsSetup.hidden) lsRenderSetup();
  };
  uniq.forEach(u => {
    if (!u) { done(); return; }
    const a = new Audio();
    a.preload = 'metadata';
    a.onloadedmetadata = () => { dur[u] = lqf[u] = isFinite(a.duration) ? a.duration : 0; a.onerror = null; a.removeAttribute('src'); done(); };
    a.onerror = () => { a.onloadedmetadata = null; done(); };
    a.src = u;
  });
}
function lqMove(i, j) {
  const L = lqList();
  if (j < 0 || j >= L.length || i === j) return;
  L.splice(j, 0, L.splice(i, 1)[0]);
  state.lsSeq = L; lsSeqOpen = lsSeqOpen === i ? j : null;
  save(); lsRenderSetup();
}
function lqDel(i) {
  const L = lqList();
  L.splice(i, 1);
  state.lsSeq = L; lsSeqOpen = null;
  save(); lsRenderSetup();
}
// 加一段／改一段的視窗（i = -1 是加新的）
function lqSheetOpen(i) {
  const L = lqList(), x = i >= 0 ? L[i] : null;
  if (!x && L.length >= LQ_MAX) return;
  const used = L.map(y => y.k), first = (MUSIC.find(([k]) => k !== 'none' && !used.includes(k)) || MUSIC[1])[0];
  // 新加的一段預設「播 1 次」
  // mm：記住分鐘數，照次數播的時候換回分鐘用得到
  lsSheet = x ? { i, k: x.k, m: x.m, n: x.n || 1, d: x.d || 0, mm: x.m === 'once' ? 15 : +x.m || 15 } : { i: -1, k: first, m: 'once', n: 1, d: lqKnown(first), mm: 15 };
  lsSeqOpen = null;
  if (x && x.m === 'once' && !(x.d > 0) && lqOk(x)) lqRetry(x.k);
  if (!x) lqRetry(first);
  lsRenderSetup();
  $('lqSheetBox').scrollTop = 0;
}
function lqSheetClose() { lsSheet = null; lqRenderSheet(); }
// 上次讀不到長度的（例如當時沒有網路），再讀一次
function lqRetry(k) { if (lqd[k] === -1) delete lqd[k]; lqDur(k); }
function lqSheetPick(k) {
  const sh = lsSheet;
  if (!sh) return;
  const once = sh.m === 'once' && lqOnceOk(k);
  lsSheet = { ...sh, k, m: once ? 'once' : sh.m === 'once' ? sh.mm || 15 : sh.m, d: once ? lqKnown(k) : 0 };
  if (once) lqRetry(k);
  lqRenderSheet();
}
function lqSheetLen(m) {
  const sh = lsSheet;
  if (!sh) return;
  if (m !== 'once') lsSheet = { ...sh, m, mm: m };
  else if (!lqOnceOk(sh.k)) return;
  else { lsSheet = { ...sh, m: 'once', n: sh.n || 1, d: lqKnown(sh.k) || sh.d || 0 }; lqRetry(sh.k); }
  lqRenderSheet();
}
// 兩個 ＋ －：調「播幾次」（1–30）就照次數播，調「播幾分鐘」（1–180）就照分鐘播
function lqSheetStepN(dv) {
  const sh = lsSheet;
  if (!sh || !lqOnceOk(sh.k)) return;
  if (sh.m !== 'once') lqRetry(sh.k);
  lsSheet = { ...sh, m: 'once', n: Math.max(1, Math.min(LQ_NMAX, (sh.n || 1) + dv)), d: sh.m === 'once' ? sh.d : lqKnown(sh.k) || sh.d || 0 };
  lqRenderSheet();
}
function lqSheetStepM(dv) {
  const sh = lsSheet;
  if (!sh) return;
  const v = Math.max(1, Math.min(180, (sh.m === 'once' ? sh.mm || 15 : +sh.m || 15) + dv));
  lsSheet = { ...sh, m: v, mm: v };
  lqRenderSheet();
}
function lqSheetOk() {
  const sh = lsSheet;
  if (!sh) return;
  const L = lqList(), x = sh.m === 'once' ? { k: sh.k, m: 'once', n: sh.n || 1, d: sh.d || lqKnown(sh.k) || 0 } : { k: sh.k, m: +sh.m || 15 };
  if (sh.i >= 0 && sh.i < L.length) L[sh.i] = x; else if (L.length < LQ_MAX) L.push(x);
  state.lsSeq = L; lsSheet = null;
  save(); lsRenderSetup();
}
// 按住 ≡ 上下拖：手指每移過一列的高度，就和隔壁那一段對調
function lqDragDown(i, e) {
  if (lqList().length < 2) return;
  const grip = e.currentTarget, row = grip.closest('[data-lqrow]');
  try { grip.setPointerCapture(e.pointerId); } catch (_) {}
  lsSeqOpen = null; lsSeqDrag = i;
  lqRenderList();   // 先把展開的那一列收起來，再量一列有多高
  lqDrag = { i, y: e.clientY, h: row && row.offsetHeight ? row.offsetHeight : 57, moved: false };
}
function lqDragMove(e) {
  const d = lqDrag;
  if (!d) return;
  const L = lqList(), j = Math.max(0, Math.min(L.length - 1, d.i + Math.round((e.clientY - d.y) / d.h)));
  if (j === d.i) return;
  L.splice(j, 0, L.splice(d.i, 1)[0]);
  d.y += (j - d.i) * d.h; d.i = j; d.moved = true;
  state.lsSeq = L; lsSeqDrag = j;
  lqRenderList();
}
function lqDragUp() {
  const d = lqDrag;
  if (!d) return;
  lqDrag = null; lsSeqDrag = null;
  if (d.moved) save();
  lsRenderSetup();
}
// 清單的一列。按鈕都是看「這一列現在排第幾」，所以列可以一直留著，只換上面的字
function lqRow() {
  const row = document.createElement('div');
  row.dataset.lqrow = '1';
  row.innerHTML = '<div class="lq-main"><span class="lq-grip" role="img" aria-label="按住上下拖，調整順序">≡</span>'
    + '<button class="lq-name"><span class="lq-n"></span><span class="lq-label"></span></button>'
    + '<button class="lq-len" aria-label="改這一段的長度"></button><button class="lq-del" aria-label="刪除這一段">×</button></div>'
    + '<div class="lq-more" hidden><button class="lq-up">往上</button><button class="lq-dn">往下</button><button class="lq-edit">改長度</button><button class="lq-red">刪除</button></div>';
  const idx = () => [...row.parentNode.children].indexOf(row), q = s => row.querySelector(s), on = (s, f) => q(s).addEventListener('click', () => f(idx()));
  on('.lq-name', i => { lsSeqOpen = lsSeqOpen === i ? null : i; lqRenderList(); });
  on('.lq-len', lqSheetOpen); on('.lq-edit', lqSheetOpen);
  on('.lq-del', lqDel); on('.lq-red', lqDel);
  on('.lq-up', i => lqMove(i, i - 1)); on('.lq-dn', i => lqMove(i, i + 1));
  const grip = q('.lq-grip');
  grip.addEventListener('pointerdown', e => lqDragDown(idx(), e));
  grip.addEventListener('pointermove', lqDragMove);
  grip.addEventListener('pointerup', lqDragUp);
  grip.addEventListener('pointercancel', lqDragUp);
  return row;
}
// 播放順序的清單。列數一樣就原地換字：拖的時候手指抓著的那個 ≡ 不能被換掉
function lqRenderList() {
  const LQ = lqList(), box = $('lqList');
  box.hidden = !LQ.length;
  while (box.children.length > LQ.length) box.lastChild.remove();
  while (box.children.length < LQ.length) box.appendChild(lqRow());
  LQ.forEach((x, i) => {
    const row = box.children[i], ok = lqOk(x), open = lsSeqOpen === i, q = s => row.querySelector(s);
    row.className = 'lq-row' + (open ? ' open' : '') + (lsSeqDrag === i ? ' drag' : '');
    q('.lq-n').textContent = i + 1;
    q('.lq-label').textContent = ok ? lqName(x.k) : '這台裝置沒有這個錄音';
    q('.lq-label').classList.toggle('lq-gone', !ok);
    q('.lq-name').setAttribute('aria-expanded', open);
    q('.lq-len').textContent = lqLenText(x);
    q('.lq-more').hidden = !open;
    q('.lq-up').classList.toggle('ls-off', i === 0);
    q('.lq-dn').classList.toggle('ls-off', i === LQ.length - 1);
  });
}
// 「接著播」的設定：播放順序、換段的方式
function lqRenderSetup(LQ, qTotal, qMin) {
  const xf = lqXf(), full = LQ.length >= LQ_MAX;
  $('lqTotal').textContent = qTotal > 0 ? '共 ' + qMin + ' 分鐘' : LQ.length ? '還算不出來' : '還沒有加';
  lqSRender();
  lqRenderList();
  $('lqAdd').classList.toggle('ls-off', full);
  const how = '按住 ≡ 可以上下拖；點一下名字，可以往上、往下、改長度或刪除。';
  $('lqNote').textContent = (!LQ.length ? '先加一段。一段播完會接下一段，最多 ' + LQ_MAX + ' 段。' : full ? '已經排了 ' + LQ_MAX + ' 段，這是最多了。' + how : how + '最多 ' + LQ_MAX + ' 段。')
    + (LQ.some(x => !lqOk(x)) ? '有的段落用到的錄音不在這台裝置上，播放時會跳過。' : '');
  lsOpts($('lqXf'), LQ_XF, k => k === xf, k => { state.lsXf = k; save(); lsRenderSetup(); });
  $('lqXfNote').textContent = xf === 'cut' ? '前一段播到最後，下一段馬上開始，中間沒有重疊。' : xf === 'gap' ? '前一段淡掉之後，安靜 10 秒，下一段再慢慢出來。' : '前一段慢慢變小、下一段慢慢變大，大約 5 秒。';
}
// 加一段／改一段的視窗
function lqRenderSheet() {
  const sh = lsSheet;
  $('lqSheet').hidden = !sh;
  screens.lsSetup.classList.toggle('lq-lock', !!sh);   // 視窗開著的時候，後面的設定頁不要跟著捲
  if (!sh) return;
  $('lqSheetTitle').textContent = sh.i >= 0 ? '改這一段' : '加一段';
  $('lqSheetOk').textContent = sh.i >= 0 ? '改好了' : '加進去';
  const mk = (box, lb, on, cls, pick) => {
    const b = document.createElement('button');
    b.className = 'music-opt' + (on ? ' on' : '') + (cls ? ' ' + cls : '');
    b.textContent = lb; b.title = lb; b.setAttribute('aria-pressed', on);
    b.addEventListener('click', pick);
    box.appendChild(b);
    return b;
  };
  const snd = $('lqSnds');
  snd.innerHTML = '';
  [...MUSIC.filter(([k]) => k !== 'none'), ...mine.map(m => ['mine:' + m.id, m.name]), ['silence', '安靜']]
    .forEach(([k, lb]) => { mk(snd, lb, sh.k === k, k === 'silence' && sh.k !== k ? 'lq-dash' : '', () => lqSheetPick(k)).dataset.snd = k; });
  if (mine.length < MINE_MAX) mk(snd, upLabel(), false, 'music-upload', () => $('mineFile').click()).removeAttribute('aria-pressed');
  // 播多久：播幾次、播幾分鐘各一個 ＋ －，正在用的那一個有框
  const noOnce = !lqOnceOk(sh.k), byN = sh.m === 'once';
  $('lqDurN').classList.toggle('on', byN); $('lqDurN').classList.toggle('off', noOnce);
  $('lqDurM').classList.toggle('on', !byN);
  $('lqDurN').querySelectorAll('button').forEach(b => { b.disabled = noOnce; });
  $('lqNPick').setAttribute('aria-pressed', byN); $('lqMPick').setAttribute('aria-pressed', !byN);
  $('lqNText').textContent = noOnce ? '—' : (sh.n || 1) + ' 次';
  $('lqNSide').textContent = noOnce ? '安靜不能用' : sh.d > 0 ? '約 ' + Math.max(1, Math.round(sh.d * (sh.n || 1) / 60)) + ' 分鐘' : lqd[sh.k] === -1 ? '讀不到長度' : '讀取長度中…';
  $('lqMText').textContent = (byN ? sh.mm || 15 : +sh.m || 15) + ' 分鐘';
  $('lqSheetNote').textContent = sh.k === 'silence' ? '「安靜」是一段沒有聲音的時間，只能設分鐘。用 － ＋ 一分鐘一分鐘調。'
    : byN ? '現在照次數播：整首播完算一次，播完第 ' + (sh.n || 1) + ' 次才換下一段（最多 ' + LQ_NMAX + ' 次）。調下面的「播幾分鐘」，就改成照分鐘播。'
    : '現在照分鐘播：聲音會一直循環，播滿 ' + sh.m + ' 分鐘才換下一段。調上面的「播幾次」，就改成照次數播。';
}
// 每一段從第幾秒播到第幾秒。「中間安靜」的話，兩段之間多留 10 秒
function lqPlan() {
  const xf = lqXf(), L = lqList().filter(x => lqOk(x) && lqSec(x) > 0), gap = xf === 'gap' ? LQ_GAP : 0;
  let t = 0;
  const seg = L.map((x, i) => {
    const s = t, len = lqSec(x);
    t = s + len + (i < L.length - 1 ? gap : 0);
    return { k: x.k, once: x.m === 'once' ? (x.n || 1) : 0, s, e: s + len, len, t: null, st: 0, pool: null };
  });
  return { seg, total: t, xf };
}
function lqStart() {
  const p = lqPlan();
  if (!p.seg.length) return;
  lsStopAll(); clearAll(); stopMusic(true);
  ctx(); keepAlive.play().catch(() => {}); lockWake();
  // iPhone 只讓「點擊當下建立的播放器」之後自己開始播，所以每一段要用的播放器現在就先建好（這時還不載入音檔）
  p.seg.forEach(g => { if (g.k !== 'silence') g.pool = LOOPCUT[g.k] && !g.once ? [new Audio(), new Audio()] : [new Audio()]; });
  const now = performance.now(), total = p.total;
  const l = { tr: [], t0: now, paused: false, pAt: 0, sys: false, total, fade: Math.min((+state.lsFade || 1) * 60, total / 2), poke: now, seq: p.seg, xf: p.xf, cur: 0, sig: null };
  ls = l;
  // 分段的進度條：每一段的寬度照它的長度
  const bar = $('lqBar');
  bar.innerHTML = '';
  p.seg.forEach(g => {
    const d = document.createElement('div');
    d.className = 'lq-seg';
    d.style.flex = Math.max(1, Math.round(g.len)) + ' 1 0';
    d.innerHTML = '<div class="lq-seg-bar"><div></div></div><span></span>';
    d.lastChild.textContent = lqName(g.k);
    bar.appendChild(d);
  });
  p.seg.forEach(g => { if (g.k !== 'silence') lqDur(g.k); });   // 進度條要知道一首多長
  lqSk = null;
  lsRunMode(true);
  lqTick();
  lsDimShow(false);
  lsIv = setInterval(lsTick, 200);
  lsUpdate();
  show('lsRun');
  screens.lsRun.scrollTop = 0;
}
// 每 0.2 秒看一次：快輪到的那一段先載入（不出聲）、時間到開始播、換段時調音量，播完的收掉
function lqTick() {
  const l = ls;
  if (!l || !l.seq) return;
  const el = lsEl(), xf = l.xf, h = xf === 'x' ? LQ_HALF : 0, S = l.seq, cl = v => Math.max(0, Math.min(1, v));
  if (!l.paused) S.forEach((g, i) => {
    const first = i === 0, last = i === S.length - 1, on = g.s - (first ? 0 : h), off = g.e + (last ? 0 : h);
    if (g.st === 0 && el >= off) g.st = 3;   // 被「下一段」整段跳過
    if (g.st === 0 && el >= on - 6) { g.st = 1; if (g.k !== 'silence') { g.t = lsTrack(g.k, l, { hold: true, once: g.once, pool: g.pool }); l.tr.push(g.t); } }
    if (g.st === 1 && el >= on) { g.st = 2; if (g.t) { g.t.hold = false; if (g.t.cur) g.t.cur.play().catch(() => {}); } }
    if (g.st === 2 && g.t) {
      // 這一段自己的音量：交疊用正弦／餘弦，兩段加起來聽起來一樣大聲
      let v = 1;
      if (xf === 'x') {
        if (!first && el < g.s + h) v = Math.sin(Math.PI / 2 * cl((el - on) / (2 * h)));
        if (!last && el > g.e - h) v = Math.min(v, Math.cos(Math.PI / 2 * cl((el - (g.e - h)) / (2 * h))));
      } else if (xf === 'gap') {
        if (!first) v = cl((el - g.s) / LQ_GFADE);
        if (!last) v = Math.min(v, cl((g.e - el) / LQ_GFADE));
      } else if (!last && el >= g.e) v = 0;
      g.t.e = v;
    }
    if (g.st > 0 && g.st < 3 && el >= off + (xf === 'cut' ? .4 : 1)) { g.st = 3; if (g.t) { const t = g.t; g.t = null; l.tr = l.tr.filter(x => x !== t); lsKill(t); } }
  });
  let c = 0;
  S.forEach((g, i) => { if (el >= g.s) c = i; });
  l.cur = c;
}
// 收掉一條音軌（很快地淡掉，再把音檔放掉）
function lsKill(t) {
  const t0 = ac ? ac.currentTime : 0;
  t.dead = true;
  try { t.g.gain.cancelScheduledValues(t0); t.g.gain.setValueAtTime(t.g.gain.value, t0); t.g.gain.linearRampToValueAtTime(0, t0 + .3); } catch (e) {}
  t.ivs.forEach(clearInterval);
  t.els.forEach(a => { a.onended = null; a.onerror = null; a.onloadedmetadata = null; });
  setTimeout(() => {
    t.els.forEach(a => { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} });
    t.nodes.forEach(n => { try { n.stop(); } catch (e) {} });
    try { t.g.disconnect(); } catch (e) {}
  }, 400);
}
// 「下一段」：直接跳到快要換段的地方，照選的方式接過去
function lqNext() {
  const l = ls;
  if (!l || !l.seq) return;
  const i = l.cur, S = l.seq;
  if (i >= S.length - 1) return;
  const el = lsEl(), to = S[i + 1].s - (l.xf === 'x' ? LQ_HALF : 0) - .05;
  if (to > el) l.t0 -= (to - el) * 1000;
  l.poke = performance.now();
  lsTick();
}
// ---------- 跳到想聽的地方 ----------
// 現在這一段放的那首有多長（秒）；安靜、讀不到長度、還沒開始出聲的是 0，不放進度條
function lqSkLen() {
  const l = ls, g = l && l.seq && l.seq[l.cur], t = g && g.t, d = g ? lqKnown(g.k) : 0;
  if (!t || t.hold || !d) return 0;
  if (g.once) return g.len / g.once;
  return Math.max(0, d + (MEND[g.k] || 0) - (LOOPCUT[g.k] ? LOOPCUT[g.k][1] : 0));
}
// 照次數播：這一段剩多久跟著變；照分鐘播：只有聲音跳，時間不變
function lqSeek(x) {
  const l = ls, d = lqSkLen();
  if (!d) return;
  const S = l.seq, g = S[l.cur];
  x = Math.max(0, Math.min(d - 1, x));
  if (g.once) {
    l.t0 -= (g.s + Math.min(g.once - 1, g.t.pass()) * d + x - lsEl()) * 1000;
    // 正在換段的時候往回跳：下一段先停住，等輪到它再從頭播（播放器留著用，iPhone 才播得出來）
    const el = lsEl(), h = l.xf === 'x' ? LQ_HALF : 0;
    S.forEach((n, i) => {
      if (i <= l.cur || n.st !== 2 || el >= n.s - h) return;
      n.st = 1;
      const t = n.t;
      if (!t) return;
      t.hold = true; lsApply(t, .05);
      if (t.cur && !t.cur.paused) { t.cur._sp = 1; t.cur.pause(); }
      t.seek(0);
    });
  }
  g.t.seek(x);
  l.poke = performance.now();
  lsTick();
}
function lqHop(d) { if (lqSkLen()) lqSeek(ls.seq[ls.cur].t.pos() + d); }
// 拖的時候只換數字，放開（change）才跳
$('lqSkIn').addEventListener('input', e => { if (ls && ls.seq) { lqSk = { i: ls.cur, v: +e.target.value }; lqSkRender(); } });
$('lqSkIn').addEventListener('change', e => {
  const k = lqSk;
  lqSk = null;
  if (ls && ls.seq && (!k || k.i === ls.cur)) lqSeek(+e.target.value);
});
function lqSkRender() {
  const l = ls, d = lqSkLen();
  $('lqSeek').hidden = !(d > 1);
  if (!(d > 1)) return;
  const g = l.seq[l.cur], drag = !!lqSk && lqSk.i === l.cur, v = Math.max(0, Math.min(d, drag ? lqSk.v : g.t.pos())), inp = $('lqSkIn');
  inp.max = Math.max(1, Math.floor(d - 1));
  if (!drag) inp.value = Math.floor(v);
  inp.setAttribute('aria-valuetext', fmtUp(v));
  $('lqSkPos').textContent = fmtUp(v); $('lqSkDur').textContent = fmtUp(d);
  $('lqSkTip').textContent = drag ? '放開就從這裡播' : '';
  $('lqSkPass').textContent = !g.once ? '循環播放' : g.once > 1 ? '第 ' + Math.min(g.once, g.t.pass() + 1) + ' 次 / 共 ' + g.once + ' 次' : '播 1 次';
}
// ---------- 我的清單：把排好的「接著播」存起來 ----------
// state.lqS：[{ id, n 名字, L 每一段, xf 換段的方式, c 存的時間 }]，照存的先後排；state.lqSId：現在排的是從哪一份來的
const LQ_SKEY = /^q[a-z0-9]+$/;
function lqSAll(v) {
  return (Array.isArray(v) ? v : []).filter(x => x && LQ_SKEY.test(x.id) && Array.isArray(x.L)).map(x => ({
    id: x.id, n: [...String(x.n || '')].slice(0, 20).join('') || '未命名', xf: LQ_XF.some(([k]) => k === x.xf) ? x.xf : 'x', c: +x.c || 0,
    L: x.L.filter(y => y && typeof y.k === 'string').slice(0, LQ_MAX).map(y => (y.m === 'once' ? { k: y.k, m: 'once', n: Math.max(1, Math.min(LQ_NMAX, +y.n || 1)), d: +y.d || 0 } : { k: y.k, m: Math.max(1, Math.min(180, +y.m || 15)) }))
  })).sort((x, y) => x.c - y.c || (x.id < y.id ? -1 : 1));
}
const lqSSig = (L, xf) => JSON.stringify([L.map(x => [x.k, x.m, x.m === 'once' ? x.n || 1 : 0]), xf]);
// 現在排的是哪一份、和存的一不一樣
function lqSNow() {
  const x = lqSAll(state.lqS).find(y => y.id === state.lqSId) || null;
  return { x, same: !!x && lqSSig(x.L, x.xf) === lqSSig(lqList(), lqXf()) };
}
function lqSPut(x) {
  state.lsSeq = x.L.map(y => (y.m === 'once' ? { ...y, d: y.d || lqKnown(y.k) } : { ...y }));
  state.lsXf = x.xf; state.lqSId = x.id; lsSeqOpen = null; lqOv = null;
  save(); lsRenderSetup();
}
// 現在排的還沒存就換別份：先問
function lqSPick(id) {
  const c = lqSNow(), x = lqSAll(state.lqS).find(y => y.id === id);
  if (!x || (c.same && c.x.id === id)) return;
  if (!lqList().length || c.same) lqSPut(x); else lqOvOpen({ t: 'swap', id });
}
function lqSUpd() {
  const c = lqSNow();
  if (!c.x) return;
  state.lqS = lqSAll(state.lqS).map(y => (y.id === c.x.id ? { ...y, L: lqList(), xf: lqXf() } : y));
  save(); lsRenderSetup();
}
function lqSText(x, dirty) {
  const D = x.L.map(z => lqSec(z.m === 'once' ? { ...z, d: z.d || lqKnown(z.k) } : z)), sec = D.reduce((a, b) => a + b, 0) + (x.xf === 'gap' ? LQ_GAP * (D.length - 1) : 0);
  return D.length + ' 段' + (D.every(v => v > 0) ? '・' + Math.max(1, Math.round(sec / 60)) + ' 分鐘' : '') + (dirty ? '・改過了' : '');
}
function lqSRender() {
  const A = lqSAll(state.lqS), c = lqSNow(), has = lqList().length > 0, box = $('lqSaved');
  $('lqSNone').hidden = !!A.length; box.hidden = !A.length;
  box.innerHTML = '';
  A.forEach(x => {
    const on = !!c.x && c.x.id === x.id, row = document.createElement('div');
    row.className = 'lq-s-row' + (on ? ' on' : '');
    row.innerHTML = '<button class="lq-s-pick"><span class="lq-s-name"></span><span class="lq-s-sub"></span></button><button class="lq-s-edit">修改</button>';
    row.querySelector('.lq-s-name').textContent = x.n;
    row.querySelector('.lq-s-sub').textContent = lqSText(x, on && !c.same);
    row.firstChild.setAttribute('aria-pressed', on);
    row.firstChild.addEventListener('click', () => lqSPick(x.id));
    row.lastChild.setAttribute('aria-label', '修改「' + x.n + '」');
    row.lastChild.addEventListener('click', () => lqOvOpen({ t: 'name', id: x.id }));
    box.appendChild(row);
  });
  $('lqSNew').hidden = !has || !!c.x;
  $('lqSDirty').hidden = !has || !c.x || c.same;
  $('lqSUpd').textContent = c.x ? '更新「' + c.x.n + '」' : '';
}
// 「我的清單」的視窗：打開時填好名字，畫面重畫時不動到正在打的字
function lqOvOpen(o) {
  lqOv = o;
  const x = lqSAll(state.lqS).find(y => y.id === o.id);
  $('lqOvIn').value = o.t === 'name' && x ? x.n : '';
  $('lqOvNote').textContent = o.t === 'swap' && x ? '換成「' + x.n + '」以後，現在排的內容就不見了。' : o.t === 'del' ? '只刪掉這份清單，聲音不會不見。' : o.t === 'full' ? '這是最多了。先刪掉一份，再存新的。' : '';
  lqOvRender();
}
function lqOvRender() {
  const o = lqOv, x = o && o.id ? lqSAll(state.lqS).find(y => y.id === o.id) : null;
  if (o && o.id && !x) { lqOv = null; lqOvRender(); return; }   // 那一份剛好被別台裝置刪掉了
  $('lqOvBg').hidden = !o;
  screens.lsSetup.classList.toggle('lq-lock', !!o || !!lsSheet);
  if (!o) return;
  $('lqOvTitle').textContent = o.t === 'name' ? (o.id ? '修改清單' : '存成新的清單') : o.t === 'del' ? '刪除「' + x.n + '」？' : o.t === 'swap' ? '現在排的還沒存' : '已經存了 ' + LQ_SMAX + ' 份';
  $('lqOvField').hidden = o.t !== 'name';
  $('lqOv2').hidden = !(o.t === 'swap' || (o.t === 'name' && o.id));
  $('lqOv2').textContent = o.t === 'swap' ? '先不換' : '刪除這份';
  $('lqOv1').hidden = o.t === 'full';
  $('lqOv1').textContent = o.t === 'name' ? (o.id ? '改好了' : '存起來') : o.t === 'del' ? '刪除' : '不存，換過去';
}
function lqOvOk() {
  const o = lqOv, A = lqSAll(state.lqS);
  if (!o) return;
  if (o.t === 'swap') { lqSPut(A.find(y => y.id === o.id)); return; }
  if (o.t === 'del') { state.lqS = A.filter(y => y.id !== o.id); if (state.lqSId === o.id) state.lqSId = ''; }
  else {
    const n = $('lqOvIn').value.trim();
    if (!n) { $('lqOvNote').textContent = '先取一個名字。'; return; }
    if (o.id) state.lqS = A.map(y => (y.id === o.id ? { ...y, n } : y));
    else {
      const c = Date.now(), id = 'q' + c.toString(36) + Math.random().toString(36).slice(2, 6);
      state.lqS = [...A, { id, n, L: lqList(), xf: lqXf(), c }]; state.lqSId = id;
    }
  }
  lqOv = null;
  save(); lsRenderSetup();
}
$('lqOvIn').addEventListener('input', () => { $('lqOvNote').textContent = ''; });
$('lqOvIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); lqOvOk(); } });
const cl01 = v => Math.max(0, Math.min(1, v));
// 接著播的播放畫面：第幾段、分段的進度條、接下來是什麼、現在聽得到的那一段的音量
function lqUpdate(l, el) {
  const S = l.seq, c = Math.min(S.length - 1, l.cur || 0), last = c >= S.length - 1, near = !last && S[c].e - el <= 6;
  $('lqIdx').textContent = '第 ' + (c + 1) + ' 段 / 共 ' + S.length + ' 段';
  $('lsNames').textContent = lqName(S[c].k);
  [...$('lqBar').children].forEach((b, i) => {
    const g = S[i];
    b.firstChild.firstChild.style.width = (i < c ? 100 : i > c ? 0 : Math.round(cl01((el - g.s) / g.len) * 1000) / 10) + '%';
    b.classList.toggle('on', i === c);
  });
  $('lqNextBox').textContent = last ? '這是最後一段，播完會慢慢變小聲。'
    : (near ? '正在換到：' : '接下來：') + lqName(S[c + 1].k) + (near ? '' : ' · ' + (S[c + 1].once ? '約 ' : '') + Math.max(1, Math.round(S[c + 1].len / 60)) + ' 分鐘');
  $('lqNextBox').classList.toggle('near', near);
  $('lqNextBtn').classList.toggle('ls-off', last);
  lqSkRender();
  // 音量列只列現在聽得到的（換段的那幾秒是兩段）；手指正在拉音量的時候先不換
  const act = l.tr.filter(t => !t.hold), sig = act.map(t => t.k).join('|');
  if (sig !== l.sig && !lsVolHold) {
    l.sig = sig;
    lsVolRows($('lsRunVols'), act.map(t => ({ k: t.k, v: t.v })), false);
    $('lsRunVols').hidden = !act.length;
  }
}
// 播放畫面：一起播和接著播，用到的東西不一樣
function lsRunMode(seq) {
  $('lqIdx').hidden = !seq; $('lqRunBox').hidden = !seq; $('lqActions').hidden = !seq; $('lsStopBtn').hidden = seq;
  $('lsNames').classList.toggle('lq-big', seq);
  screens.lsRun.classList.toggle('lq-mode', seq);
  if (!seq) $('lqSeek').hidden = true;
  $('lsRunVols').hidden = false;
}
// 停掉所有音軌：0.5 秒淡出後才真的停
function lsStopAll() {
  clearInterval(lsIv); lsIv = 0;
  const l = ls;
  ls = null;
  if (!l) return;
  const t0 = ac ? ac.currentTime : 0;
  l.tr.forEach(t => {
    try { t.g.gain.cancelScheduledValues(t0); t.g.gain.setValueAtTime(t.g.gain.value, t0); t.g.gain.linearRampToValueAtTime(0, t0 + .5); } catch (e) {}
    t.ivs.forEach(clearInterval);
    t.els.forEach(a => { a.onended = null; a.onerror = null; a.onloadedmetadata = null; });
  });
  setTimeout(() => {
    l.tr.forEach(t => {
      t.els.forEach(a => { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} });
      t.nodes.forEach(n => { try { n.stop(); } catch (e) {} });
      try { t.g.disconnect(); } catch (e) {}
    });
  }, 600);
  keepAlive.pause();
  lsDimShow(false);
  screens.lsRun.classList.remove('ls-paused');
}
function lsEnd() {
  const l = ls;
  if (!l) return;
  lsStopAll(); releaseWake();
  $('lsDoneText').textContent = '聽了 ' + Math.max(1, Math.round(l.total / 60)) + ' 分鐘。' + (state.lsDim ? '晚安。' : '');
  screens.lsDone.classList.toggle('ls-dark', !!state.lsDim);
  show('lsDone');
}
function lsStop() { lsStopAll(); releaseWake(); lsRenderSetup(); show('lsSetup'); }
function lsAction(a) {
  if (a === 'start') lsStart();
  else if (a === 'pause') lsPause();
  else if (a === 'resume') lsResume();
  else if (a === 'stop') lsStop();
  else if (a === 'dim') lsDimShow(true);
  else if (a === 'wake') { if (ls) ls.poke = performance.now(); lsDimShow(false); }
  else if (a === 'add') lqSheetOpen(-1);
  else if (a === 'next') lqNext();
  else if (a === 'back15') lqHop(-15);
  else if (a === 'fwd15') lqHop(15);
  else if (a === 'list-add') lqOvOpen({ t: lqSAll(state.lqS).length >= LQ_SMAX ? 'full' : 'name', id: '' });
  else if (a === 'list-upd') lqSUpd();
  else if (a === 'list-close') { lqOv = null; lqOvRender(); }
  else if (a === 'list-ok') lqOvOk();
  else if (a === 'list-2') { if (lqOv && lqOv.t === 'name') lqOvOpen({ t: 'del', id: lqOv.id }); else { lqOv = null; lqOvRender(); } }
  else if (a === 'sheet-close') lqSheetClose();
  else if (a === 'sheet-ok') lqSheetOk();
  else if (a === 'n-dn') lqSheetStepN(-1);
  else if (a === 'n-up') lqSheetStepN(1);
  else if (a === 'm-dn') lqSheetStepM(-1);
  else if (a === 'm-up') lqSheetStepM(1);
  else if (a === 'n-pick') lqSheetLen('once');
  else if (a === 'm-pick') { if (lsSheet && lsSheet.m === 'once') lqSheetLen(lsSheet.mm || 15); }
}
// 手指正在拉音量的時候，音量列先不要換掉
$('lsRunVols').addEventListener('pointerdown', () => { lsVolHold = true; });
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { lsVolHold = false; }));
// 碰到螢幕就重新計時，10 秒沒碰才變暗
['pointerdown', 'input', 'keydown'].forEach(ev => $('lsRun').addEventListener(ev, () => { if (ls) ls.poke = performance.now(); }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && ls) { lockWake(); lsTick(); } });

// ---------- 抽牌的牌和句子：可以有好幾副牌 ----------
// 使用者自己新增的句子，一句屬於一副牌，可以在「抽牌」裡隨時抽一張來看。每一副牌有自己的牌卡名稱、牌背的顏色，
// 所有牌的句子會輪流出現在首頁最上面（每次回來換一句）。網站本身不放任何內容。
// state.decks：牌的清單 [{ id, n 牌卡名稱, col 牌背的顏色, home, c 建立的時間 }]，照建立的先後排。
//   home 以前是「這副牌的句子要不要顯示在首頁」的開關，現在不用了（還沒更新的裝置還會看，所以照舊記著、照舊同步）。
//   空的＝只有原本的那一副（DECK0，代號 d0）。第一次改它的名稱、顏色、開關，或加第二副牌的時候，才把它寫進清單
// state.remind：句子 [{ id, t 內容, c 新增的時間, d 屬於哪一副 }]，照新增的先後排。d 沒有記、或那一副已經不在了，就算第一副
//   （所以放在 d0 的句子不用記 d；改版以前的句子、還沒更新的裝置新增的句子都沒有 d，自然落在第一副）
// state.remindMode：以前是首頁每天顯示「全部」或「輪流一句」的選擇，現在不用了（還沒更新的裝置還會看）。以上三項跟著雲端同步
// 首頁的「提醒自己」：所有牌的所有句子，隨機一句；網站開著的時候不換，離開 10 分鐘以上再回來就換下一句。一輪不重複，全部出現過才重新洗牌
// （練習完成的畫面以前也有，使用者 12/10 說只留首頁的）
// state.remindOff：抽牌畫面上方的「提醒自己」關掉了（首頁不顯示；抽牌照常）。跟著雲端同步
// state.remindPick：這台裝置的紀錄 { cur: 這一次顯示的那一句, t: 上次離開網站的時間, s: [這一輪出現過的], last: 上一次顯示的那一句 }。各台裝置自己記，不同步
// state.remindHide：以前首頁那一塊「點一下收起來」記的（12/11 拿掉了這個功能），現在不看它
var REMIND_MAX = 100;   // 一句最多幾個字
var REMIND_GAP = 10 * 60 * 1000;   // 離開網站多久再回來，首頁的提醒就換一句（10 分鐘）
var DECK_MAX = 12, DECK_NAME_MAX = 12;   // 最多幾副牌；牌卡名稱最多幾個字
const DECK0 = { id: 'd0', n: '我的句子', col: 'black', home: true, c: 0 };
// 牌背可以選的顏色（花樣現在只有星空）。顏色本身寫在 styles.css 的 .deck-c-代號
const DECK_COLS = [['theme', '跟著主題'], ['black', '黑'], ['navy', '深藍'], ['green', '墨綠'], ['wine', '酒紅'], ['purple', '紫'], ['brown', '咖啡'], ['ivory', '象牙白']];
const DECK_ID = /^[a-z0-9]+$/i;
// 「編輯這副牌」的畫面：mode 是清單／新增一句／修改一句／一次貼很多句／新的一副牌／換顏色；id 正在改哪一句；msg 剛剛做了什麼；
// del、kdel 是不是在問要不要刪（一句、整副牌）；mv 修改時要搬到哪一副；from 從哪裡進來的（按返回回到那裡）；
// draft 還沒建立的新牌 { n, col }；colFor 現在是在幫誰選顏色（'new' 新的那一副、'deck' 現在這一副）
var remindUi = { mode: 'list', id: null, msg: '', del: false, kdel: false, mv: null, from: 'home', draft: null, colFor: 'deck' };
var deckCur = null;   // 現在看的是哪一副（在選牌的畫面點進去的那一副）
function remindLen(s) { return Array.from(String(s)).length; }   // 照「字」算，表情符號算一個字
function remindCut(s) { return Array.from(String(s)).slice(0, REMIND_MAX).join(''); }
function remindAll() { return (Array.isArray(state.remind) ? state.remind : []).filter(x => x && typeof x.id === 'string' && typeof x.t === 'string' && x.t.trim()); }
function deckAll() { const K = (Array.isArray(state.decks) ? state.decks : []).filter(k => k && typeof k.id === 'string' && DECK_ID.test(k.id)); return K.length ? K : [DECK0]; }
function deckColOf(k) { return k && DECK_COLS.some(c => c[0] === k.col) ? k.col : 'black'; }
function deckColName(c) { return (DECK_COLS.find(x => x[0] === c) || DECK_COLS[1])[1] + (c === 'theme' ? '（換主題會跟著換）' : ''); }
function deckName(k) { return String((k && k.n) || '').trim() || '沒有名字的牌'; }
function deckCutName(s) { return Array.from(String(s)).slice(0, DECK_NAME_MAX).join(''); }
function deckCurId() { const K = deckAll(); return K.some(k => k.id === deckCur) ? deckCur : K[0].id; }
function deckGet(id) { const K = deckAll(), i = id || deckCurId(); return K.find(k => k.id === i) || K[0]; }
function deckOf(x, K) { return x.d && K.some(k => k.id === x.d) ? x.d : K[0].id; }
function deckCards(id) { const K = deckAll(); return remindAll().filter(x => deckOf(x, K) === id); }
// 改一副牌的名稱、顏色或開關。原本那一副第一次被改的時候，在這裡寫進清單
function deckSet(id, patch) { state.decks = deckAll().map(k => (k.id === id ? { ...k, ...patch } : { ...k })); save(); }
// 一句記在哪一副：放在原本那一副（d0）的不用記
function deckTag(x, id) { const o = { id: x.id, t: x.t, c: x.c }; if (id && id !== DECK0.id) o.d = id; return o; }
// 牌背的星空：畫在抽牌畫面那一張牌上（index.html），其他地方要用就複製一份
function deckStars() { const s = $('drawStars').cloneNode(true); s.removeAttribute('id'); return s; }
// 一小疊牌（選牌的畫面、換顏色的畫面用）：後面墊兩張，最上面那一張有細框和星空
function deckPile(k, big) {
  const p = document.createElement('span');
  p.className = 'deck-pile deck-c-' + deckColOf(k) + (big ? ' big' : '');
  p.setAttribute('aria-hidden', 'true');
  p.innerHTML = '<span class="deck-pile-b b2"></span><span class="deck-pile-b"></span><span class="deck-pile-top"></span>';
  p.lastChild.appendChild(deckStars());
  return p;
}
// 「牌背」那一格：小圖和顏色的名字
function deckPaintBack(thumbId, nameId, k) {
  const el = $(thumbId);
  el.className = 'deck-thumb deck-c-' + deckColOf(k);
  if (!el.firstChild) el.appendChild(deckStars());
  $(nameId).textContent = deckColName(deckColOf(k));
}
// 會顯示在首頁的句子：所有牌的所有句子
function remindHomeAll() { return remindAll(); }
// 首頁要顯示的提醒：這一次挑的那一句
function remindNow() {
  const R = remindHomeAll();
  if (state.remindOff || !R.length) return [];
  const it = R.find(x => x.id === (state.remindPick || {}).cur);
  return it ? [it] : [];
}
// 還沒有這一次要顯示的那一句（第一次打開、離開 10 分鐘以上再回來、那一句被刪掉、剛加第一句）：從這一輪還沒出現過的句子裡隨機挑一句。
// 全部都出現過了就重新洗牌，重新洗牌後的第一句不會和上一次的一樣
function remindEnsure() {
  const R = remindHomeAll(), P = state.remindPick || {};
  if (state.remindOff || !R.length || R.some(x => x.id === P.cur)) return;
  let seen = (Array.isArray(P.s) ? P.s : []).filter(i => R.some(x => x.id === i)), pool = R.filter(x => !seen.includes(x.id));
  if (!pool.length) { seen = []; pool = R.length > 1 ? R.filter(x => x.id !== P.last) : R; }
  const it = pool[Math.floor(Math.random() * pool.length)];
  state.remindPick = { cur: it.id, t: P.t || 0, s: [...seen, it.id], last: it.id };
  save();
}
// 離開網站（切到別的 App、鎖螢幕、關掉分頁）：記下時間
function remindLeave() { state.remindPick = { ...(state.remindPick || {}), t: Date.now() }; save(); }
// 打開網站、回到網站：離開了 10 分鐘以上（或第一次打開），就是新的一次：換下一句，上一次點掉的那一塊也回來
function remindBack() {
  const P = state.remindPick || {};
  if (P.t && Date.now() - P.t < REMIND_GAP) return;
  state.remindPick = { ...P, cur: null }; remindFull = null; save();
}
// 首頁那一句按了「看全文」：記那一句的代號，只在這一次（不存、不同步）。換一句、重新整理就回到兩行
let remindFull = null;
// 首頁最上面的那一塊：有提醒才出現；這一次被點掉了就不出現
function remindRender() {
  remindEnsure();
  const now = remindNow(), el = $('remindHome'), box = el.querySelector('.remind-lines');
  box.textContent = '';
  now.forEach(r => { const s = document.createElement('span'); s.textContent = r.t; box.appendChild(s); });
  el.hidden = !now.length;
  remindMeasure();
}
// 量首頁那一句兩行放不放得下：放不下才出現「看全文」。看不到（別的畫面、收起來了）就先不量，回首頁時再量
function remindMeasure() {
  const el = $('remindHome'), s = el.querySelector('.remind-lines span'), now = remindNow(), full = !!s && !!now.length && remindFull === now[0].id;
  el.classList.toggle('full', full);
  let long = full;
  if (!full && s) { if (!s.clientHeight) return; long = s.scrollHeight > s.clientHeight + 2; }
  el.classList.toggle('more', long);
  $('remindMore').hidden = !long;
  $('remindMore').setAttribute('aria-expanded', full);
  $('remindMoreT').textContent = full ? '收合' : '看全文';
}
window.addEventListener('resize', remindMeasure);
try { document.fonts.ready.then(remindMeasure); } catch (e) {}
// 「編輯這副牌」的畫面（和它底下的新增一句、修改一句、一次貼很多句、新的一副牌、換顏色）
function remindRenderPage() {
  remindEnsure();   // 先決定這一次首頁是哪一句，「首頁」的標記才對
  const K = deckAll(), many = K.length > 1, k = deckGet(), R = deckCards(k.id), n = R.length, now = remindNow(), U = remindUi;
  const form = U.mode === 'add' || U.mode === 'edit', bulk = U.mode === 'bulk', editing = U.mode === 'edit' && R.some(x => x.id === U.id);
  screens.remind.classList.toggle('dk', DARK_THEMES.includes(state.theme));   // 「跟著主題」的牌背在深色主題用壓暗的顏色
  $('remindList').hidden = U.mode !== 'list';
  $('remindForm').hidden = !form;
  $('remindBulk').hidden = !bulk;
  $('deckNew').hidden = U.mode !== 'new';
  $('deckColor').hidden = U.mode !== 'color';
  if (form) {
    $('remindFormTitle').textContent = editing ? '修改這一句' : '新增一句';
    $('remindDel').hidden = !editing || U.del;
    $('remindAsk').hidden = !editing || !U.del;
    // 修改的時候，有兩副以上可以把這一句搬到另一副
    const mv = $('remindMove'), box = $('remindMoveOpts'), to = K.some(x => x.id === U.mv) ? U.mv : k.id;
    mv.hidden = !(editing && many);
    box.textContent = '';
    if (!mv.hidden) K.forEach(x => {
      const b = document.createElement('button'), on = x.id === to;
      b.className = 'remind-pill' + (on ? ' on' : ''); b.dataset.action = 'deck-move'; b.dataset.id = x.id; b.setAttribute('aria-pressed', on); b.textContent = deckName(x);
      box.appendChild(b);
    });
    remindCount();
    return;
  }
  if (bulk) { remindBulkCount(); return; }
  if (U.mode === 'new') {
    const f = U.draft || { n: '', col: 'black' };
    deckPaintBack('deckNewThumb', 'deckNewColName', f);
    $('deckNewCnt').textContent = Math.min(DECK_NAME_MAX, remindLen($('deckNewName').value)) + ' / ' + DECK_NAME_MAX;
    return;
  }
  if (U.mode === 'color') {
    const t = U.colFor === 'new' ? (U.draft || { col: 'black' }) : k, col = deckColOf(t), prev = $('deckPrev'), cols = $('deckCols');
    prev.textContent = ''; prev.appendChild(deckPile(t, true));
    if (cols.children.length !== DECK_COLS.length) {
      cols.textContent = '';
      DECK_COLS.forEach(([c, label]) => {
        const b = document.createElement('button'), dot = document.createElement('i'), s = document.createElement('span');
        b.className = 'deck-col'; b.dataset.action = 'deck-col'; b.dataset.col = c; dot.className = 'deck-dot deck-c-' + c; dot.setAttribute('aria-hidden', 'true'); s.textContent = label;
        b.append(dot, s); cols.appendChild(b);
      });
    }
    [...cols.children].forEach(b => { const on = b.dataset.col === col; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    return;
  }
  $('remindDesc').textContent = '這副牌裡的每一句都抽得到。' + (state.remindOff ? '首頁最上面的「提醒自己」現在關著，可以在抽牌畫面的上方打開。' : '首頁最上面會從所有的牌裡隨機顯示一句，離開 10 分鐘以上再回來就換一句。');
  $('remindStore').textContent = sync ? '會跟著雲端同步，存在你自己的 Google 雲端硬碟，別人看不到。' : '只存在這台裝置上，不會傳到網站。';
  // 牌卡名稱：正在打字的時候不動欄位（例如另一台裝置的資料剛好同步進來）
  const inp = $('deckName');
  if (document.activeElement !== inp) inp.value = String(k.n || '');
  $('deckNameCnt').textContent = Math.min(DECK_NAME_MAX, remindLen(inp.value)) + ' / ' + DECK_NAME_MAX;
  deckPaintBack('deckThumb', 'deckColName', k);
  $('remindInfo').textContent = U.msg || (!n ? '' : '一共 ' + n + ' 句，每一句都抽得到。');
  $('remindEmpty').hidden = n > 0;
  const box = $('remindItems');
  box.textContent = '';
  R.forEach((x, i) => {
    const b = document.createElement('button'), top = document.createElement('span'), no = document.createElement('span'), t = document.createElement('span');
    b.className = 'remind-item'; b.dataset.action = 'remind-edit'; b.dataset.id = x.id;
    top.className = 'remind-item-top'; no.textContent = '第 ' + (i + 1) + ' 句'; top.appendChild(no);
    if (now.includes(x)) { const tag = document.createElement('span'); tag.className = 'remind-today'; tag.textContent = '首頁'; top.appendChild(tag); }
    t.className = 'remind-item-t'; t.textContent = x.t;
    b.append(top, t); box.appendChild(b);
  });
  // 刪除這副牌：只剩一副的時候不能刪
  $('deckDel').hidden = !many || U.kdel;
  $('deckAsk').hidden = !many || !U.kdel;
  $('deckAskText').textContent = '「' + deckName(k) + '」' + (n ? '和裡面的 ' + n + ' 句都' : '') + '會刪掉，找不回來。';
}
// 打字的時候：超過字數就截掉，更新字數和「儲存」能不能按。注音、倉頡還在選字的時候不動欄位，選好了再截
function remindCount(e) {
  const t = $('remindText');
  if (!(e && e.isComposing) && remindLen(t.value) > REMIND_MAX) t.value = remindCut(t.value);
  $('remindCnt').textContent = Math.min(REMIND_MAX, remindLen(t.value)) + ' / ' + REMIND_MAX;
  $('remindSave').setAttribute('aria-disabled', !t.value.trim());
}
$('remindText').addEventListener('input', remindCount);
$('remindText').addEventListener('compositionend', () => remindCount());
// 牌卡名稱：一樣超過字數就截掉。選字的時候先不存，選好了才存（現在這一副馬上存；還沒建立的新牌先記著）
function deckNameInput(inp, composing) {
  const isNew = inp.id === 'deckNewName';
  if (!composing && remindLen(inp.value) > DECK_NAME_MAX) inp.value = deckCutName(inp.value);
  $(isNew ? 'deckNewCnt' : 'deckNameCnt').textContent = Math.min(DECK_NAME_MAX, remindLen(inp.value)) + ' / ' + DECK_NAME_MAX;
  if (composing) return;
  const v = deckCutName(inp.value);
  if (isNew) { if (remindUi.draft) remindUi.draft.n = v; }
  else if (v !== String(deckGet().n || '')) { deckSet(deckCurId(), { n: v }); drawRender(); }
}
['deckName', 'deckNewName'].forEach(id => {
  $(id).addEventListener('input', e => deckNameInput(e.target, !!e.isComposing));
  $(id).addEventListener('compositionend', e => deckNameInput(e.target, false));
});
// 一次貼很多句：一行一句，空的行不算；太長的只留前面 REMIND_MAX 個字
function remindParse() {
  let over = 0;
  const a = $('remindBulkText').value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { if (remindLen(l) > REMIND_MAX) { over++; return remindCut(l).trim(); } return l; });
  return { a, over };
}
function remindBulkCount() {
  const r = remindParse(), n = r.a.length, b = $('remindBulkSave');
  $('remindBulkInfo').textContent = !n ? '還沒有貼上任何句子。' : '看到 ' + n + ' 句。' + (r.over ? '其中 ' + r.over + ' 句超過 ' + REMIND_MAX + ' 個字，只留前 ' + REMIND_MAX + ' 個字。' : '');
  b.textContent = n ? '加入 ' + n + ' 句' : '加入';
  b.setAttribute('aria-disabled', !n);
}
$('remindBulkText').addEventListener('input', remindBulkCount);
function remindBulkSave() {
  const r = remindParse();
  if (!r.a.length) return;
  const now = Date.now(), head = now.toString(36) + Math.random().toString(36).slice(2, 6), cur = deckCurId();
  state.remind = [...remindAll(), ...r.a.map((t, i) => deckTag({ id: head + i.toString(36), t, c: now + i }, cur))];   // 代號一句一個，新增的時間照貼上的順序往後排；都放在現在這一副
  drawReset(cur);
  save();
  remindRender(); drawRender();
  remindGo('list', null, '加入了 ' + r.a.length + ' 句，現在就抽得到。');
}
// 換到清單、新增、修改、一次貼很多句、新的一副牌或換顏色。表單剛打開時把要修改的那一句放進欄位。from 沒給就照原本的
function remindGo(mode, id, msg, from) {
  const was = remindUi;
  remindUi = { mode: mode || 'list', id: id == null ? null : id, msg: msg || '', del: false, kdel: false, mv: null, from: from || was.from || 'home', draft: was.draft || null, colFor: was.colFor || 'deck' };
  const m = remindUi.mode;
  if (m === 'add' || m === 'edit') { const it = remindAll().find(x => x.id === remindUi.id); $('remindText').value = m === 'edit' && it ? it.t : ''; }
  if (m === 'bulk') $('remindBulkText').value = '';
  if (m === 'list') $('deckName').value = String(deckGet().n || '');
  if (m === 'new') $('deckNewName').value = remindUi.draft ? remindUi.draft.n : '';
  remindRenderPage();
  screens.remind.scrollTop = 0;
  if (m === 'add' || m === 'bulk') { try { $(m === 'add' ? 'remindText' : 'remindBulkText').focus(); } catch (e) {} }
}
// 存一句。修改的時候可以順便搬到另一副牌（remindUi.mv）
function remindSave() {
  const tv = remindCut($('remindText').value.trim()).trim();
  if (!tv) return;
  const L = remindAll(), K = deckAll(), cur = deckCurId(), editing = remindUi.mode === 'edit' && L.some(x => x.id === remindUi.id);
  const id = editing ? remindUi.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const to = editing && K.some(k => k.id === remindUi.mv) ? remindUi.mv : cur, moved = to !== cur;
  state.remind = editing ? L.map(x => (x.id === id ? deckTag({ id, t: tv, c: x.c }, to) : x)) : [...L, deckTag({ id, t: tv, c: Date.now() }, cur)];
  drawReset(cur);
  if (moved) drawReset(to);
  save();
  remindRender(); drawRender();
  remindGo('list', null, editing ? (moved ? '改好了，搬到「' + deckName(deckGet(to)) + '」了。' : '改好了。')
    : '加進去了，現在就抽得到。');
}
// 刪掉一句。刪的如果是「上一次顯示的那一句」，把記號退到它的前一句，這樣今天會改顯示它的下一句
function remindDel() {
  const L = remindAll(), ok = L.some(x => x.id === remindUi.id);
  if (ok) {
    state.remind = L.filter(x => x.id !== remindUi.id);
    drawReset(deckCurId());
    save();
    remindRender(); drawRender();
  }
  remindGo('list', null, ok ? '刪掉了。' : '');
}
// 新的一副牌：先取牌卡名稱、選牌背的顏色。from 是從哪裡按的（'shelf' 選牌的畫面、'draw' 抽牌的畫面），取消的時候回到那裡
function deckNewOpen(from) {
  if (deckAll().length >= DECK_MAX) return;
  remindUi.draft = { n: '', col: 'black' };
  show('remind');
  remindGo('new', null, '', from);
}
function deckCreate() {
  const K = deckAll(), f = remindUi.draft || {};
  if (K.length >= DECK_MAX) return;
  const id = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  state.decks = [...K.map(k => ({ ...k })), { id, n: deckCutName(String(f.n || '').trim()) || '第 ' + (K.length + 1) + ' 副牌', col: deckColOf(f), home: false, c: Date.now() }];
  deckCur = id;
  remindUi.draft = null;
  save();
  drawRender();
  remindGo('list', null, '建立好了。加幾句，就可以抽了。', 'draw');
}
// 刪掉一副牌：裡面的句子和這副牌的抽牌紀錄一起刪掉。只剩一副的時候不能刪
function deckDelete() {
  const K = deckAll(), id = deckCurId();
  if (K.length < 2) return;
  const gone = {}, D = drawRecs(), by = { ...D.by };
  deckCards(id).forEach(x => { gone[x.id] = 1; });
  state.remind = remindAll().filter(x => !gone[x.id]);
  state.decks = K.filter(k => k.id !== id).map(k => ({ ...k }));
  delete by[id];
  state.draw = { by, last: D.last === id ? null : D.last };
  deckCur = null;
  save();
  remindRender();
  drawOpen(deckAll().length > 1 ? 'shelf' : 'deck');
}
function deckAction(a, b) {
  const U = remindUi, k = deckGet();
  if (a === 'color') { U.colFor = U.mode === 'new' ? 'new' : 'deck'; remindGo('color'); }
  else if (a === 'col') {
    const c = DECK_COLS.some(x => x[0] === b.dataset.col) ? b.dataset.col : 'black';
    if (U.colFor === 'new') { if (U.draft) U.draft.col = c; } else if (c !== deckColOf(k)) deckSet(k.id, { col: c });
    remindRenderPage(); drawRender();
  }
  else if (a === 'color-done') remindGo(U.colFor === 'new' ? 'new' : 'list');
  else if (a === 'new-cancel') { const to = U.from === 'shelf' ? 'shelf' : 'deck'; U.draft = null; drawOpen(to); }
  else if (a === 'create') deckCreate();
  else if (a === 'move') { U.mv = b.dataset.id; remindRenderPage(); }
  else if (a === 'del') { U.kdel = true; remindRenderPage(); try { $('deckAsk').scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  else if (a === 'del-no') { U.kdel = false; remindRenderPage(); }
  else if (a === 'del-yes') deckDelete();
}
function remindAction(a, b) {
  if (a === 'tap' && !$('remindHome').classList.contains('more')) return;   // 點首頁那一句：兩行放得下就沒有反應；放不下的和「看全文」一樣
  if (a === 'full' || a === 'tap') {   // 「看全文」／「收合」
    const now = remindNow();
    remindFull = now.length && remindFull !== now[0].id ? now[0].id : null;
    remindMeasure();
  }
  else if (a === 'sw') {   // 抽牌畫面上方的「提醒自己」開關
    state.remindOff = !state.remindOff;
    save(); remindRender(); drawRender();
  }
  else if (a === 'close') { if (remindUi.from === 'draw') drawOpen('deck'); else show(null); }   // 從抽牌進來的，回到這副牌的抽牌畫面
  else if (a === 'add') remindGo('add');
  else if (a === 'bulk') remindGo('bulk');
  else if (a === 'cancel') remindGo();
  else if (a === 'edit') remindGo('edit', b.dataset.id);
  else if (a === 'save') remindSave();
  else if (a === 'bulk-save') remindBulkSave();
  else if (a === 'del') { remindUi.del = true; remindRenderPage(); }
  else if (a === 'del-no') { remindUi.del = false; remindRenderPage(); }
  else if (a === 'del-yes') remindDel();
}

// ---------- 抽牌 ----------
// 首頁最下面的一列。只有一副牌：點進去就是一疊蓋著的牌，點一下翻開一張。有兩副以上：先選一副，再抽。
// 不限次數；每一副各抽各的，一輪不重複，像真的一副牌，抽過的先放旁邊，全部抽完才重新洗牌。新增、修改、刪除句子以後那一副重新洗牌。
// state.draw：這台裝置每一副牌這一輪抽過哪幾句、最近抽到哪一句、是哪一天抽的，和最近抽的是哪一副
//   { by: { 牌的代號: { seen: [id], cur: id, day: 日期 } }, last: 牌的代號 }。各台裝置自己記，不同步。
//   改版以前是 { seen, cur, day }（那時候只有一副牌）：讀的時候當成第一副的紀錄，不會重來
// 圖示：兩張疊在一起的撲克牌，前面那一張有一個黑桃
const DRAW_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true">'
  + '<rect x="6" y="7" width="13" height="18" rx="2.5" transform="rotate(-14 12.5 16)" style="fill:var(--chip);stroke:var(--accent);stroke-width:1.8"></rect>'
  + '<rect x="12.5" y="7" width="13" height="18" rx="2.5" transform="rotate(9 19 16)" style="fill:var(--card);stroke:var(--accent);stroke-width:1.8"></rect>'
  + '<path d="M0 -6.6 C-1.6 -4.4 -5.6 -1.9 -5.6 1.3 C-5.6 3.2 -4.2 4.4 -2.6 4.4 C-1.6 4.4 -0.7 4 -0.2 3.2 C-0.3 4.6 -0.9 5.8 -1.9 6.6 L1.9 6.6 C0.9 5.8 0.3 4.6 0.2 3.2 C0.7 4 1.6 4.4 2.6 4.4 C4.2 4.4 5.6 3.2 5.6 1.3 C5.6 -1.9 1.6 -4.4 0 -6.6 Z" transform="translate(19 16.2) rotate(9) scale(.66)" style="fill:var(--accent);stroke:none"></path></svg>';
// ph：'back' 牌蓋著；'face' 翻開了；'down' 正在蓋回去，等一下換下一張再翻開。scr：'shelf' 選牌的畫面；'deck' 一副牌的抽牌畫面
var drawUi = { ph: 'back', scr: 'deck' };
var drawT = 0;
function drawRecs() {
  const D = state.draw && typeof state.draw === 'object' && !Array.isArray(state.draw) ? state.draw : {};
  if (D.by && typeof D.by === 'object' && !Array.isArray(D.by)) return { by: D.by, last: typeof D.last === 'string' ? D.last : null };
  const f = deckAll()[0].id, seen = Array.isArray(D.seen) ? D.seen : [];
  return D.cur || seen.length ? { by: { [f]: { seen, cur: D.cur, day: D.day } }, last: f } : { by: {}, last: null };
}
function drawRec(id) { const r = drawRecs().by[id]; return r && typeof r === 'object' ? r : {}; }
function drawSeen(id) { const s = drawRec(id).seen; return Array.isArray(s) ? s : []; }
// 新增、修改、刪除句子以後，那一副重新洗牌（今天抽到的那一張還留著）
function drawReset(id) { const D = drawRecs(); state.draw = { by: { ...D.by, [id]: { ...drawRec(id), seen: [] } }, last: D.last }; }
// 這副牌最近抽到的那一句（被刪掉了就沒有）
function drawCard(id) { const cur = drawRec(id).cur; return deckCards(id).find(x => x.id === cur) || null; }
// 抽一張：這一輪還沒抽過的裡面隨機一句；都抽過了就重新洗牌（重新洗牌後的第一張不會和剛剛那張一樣）
function drawTake(id) {
  const R = deckCards(id), D = drawRecs(), cur = drawRec(id).cur;
  if (!R.length) return false;
  let seen = drawSeen(id).filter(i => R.some(x => x.id === i)), pool = R.filter(x => !seen.includes(x.id));
  if (!pool.length) { seen = []; pool = R.length > 1 ? R.filter(x => x.id !== cur) : R; }
  const it = pool[Math.floor(Math.random() * pool.length)];
  state.draw = { by: { ...D.by, [id]: { seen: [...seen, it.id], cur: it.id, day: today() } }, last: id };
  save();
  return true;
}
// 選牌的畫面：每一副一格，最後一格是「新的一副牌」
function drawShelfRender(K) {
  $('drawShelfSub').textContent = '選一副牌' + (K.length >= DECK_MAX ? '（最多 ' + DECK_MAX + ' 副）' : '');
  const box = $('drawTiles');
  box.textContent = '';
  K.forEach(k => {
    const b = document.createElement('button'), nm = document.createElement('span'), ct = document.createElement('span'), c = deckCards(k.id).length;
    b.className = 'deck-tile'; b.dataset.action = 'draw-pick'; b.dataset.id = k.id;
    nm.className = 'deck-name'; nm.textContent = deckName(k);
    ct.className = 'deck-cnt'; ct.textContent = c ? c + ' 張' : '還沒有句子';
    b.append(deckPile(k), nm, ct); box.appendChild(b);
  });
  if (K.length < DECK_MAX) {
    const b = document.createElement('button'), plus = document.createElement('span'), nm = document.createElement('span');
    b.className = 'deck-tile deck-add'; b.dataset.action = 'draw-new';
    plus.className = 'deck-plus'; plus.setAttribute('aria-hidden', 'true'); plus.textContent = '＋';
    nm.className = 'deck-name'; nm.textContent = '新的一副牌';
    b.append(plus, nm); box.appendChild(b);
  }
}
// 抽牌的畫面（首頁那一列 12/18 起只寫「抽牌」，不再有小字）
function drawRender() {
  const K = deckAll(), many = K.length > 1;
  if (screens.draw.hidden) return;
  const shelf = many && drawUi.scr === 'shelf', k = deckGet(), R = deckCards(k.id), n = R.length, card = drawCard(k.id);
  screens.draw.classList.toggle('dk', DARK_THEMES.includes(state.theme));   // 「跟著主題」的牌背在深色主題用壓暗的顏色
  $('drawTitle').textContent = shelf || !many ? '抽牌' : deckName(k);
  $('remindSw').setAttribute('aria-checked', !state.remindOff);
  $('remindSw').hidden = many && !shelf;   // 有好幾副牌時，開關只在選牌的畫面；進到一副牌就不顯示
  $('drawShelf').hidden = !shelf;
  $('drawOne').hidden = shelf;
  if (shelf) { drawShelfRender(K); return; }
  if (!card && drawUi.ph !== 'back') drawUi.ph = 'back';   // 開著的那一張被刪掉了（例如另一台裝置刪的，同步過來）：回到蓋著的樣子
  const ph = drawUi.ph, up = ph === 'face', seen = drawSeen(k.id), left = R.filter(x => !seen.includes(x.id)).length, len = card ? remindLen(card.t) : 0;
  $('drawCard').className = 'draw-card deck-c-' + deckColOf(k);
  $('drawCount').textContent = !n ? '' : left > 0 ? '這一輪還有 ' + left + ' 張' : n + ' 張都抽過了，再抽會重新洗牌';
  $('drawDeck').hidden = !n;
  $('drawNone').hidden = n > 0;
  $('drawNone').textContent = many ? '這副牌還沒有句子。先加幾句，再回來抽。' : '還沒有句子。先加幾句想提醒自己的話，再回來抽。';
  $('drawFlip').classList.toggle('up', up);
  // 牌正在蓋回去的時候先不換字，蓋好了才換成下一張。字多的用小一點的字
  if (ph !== 'down') { const t = $('drawText'); t.textContent = card ? card.t : ''; t.className = 'draw-text' + (len > 70 ? ' xl' : len > 40 ? ' lg' : ''); }
  $('drawCard').setAttribute('aria-label', up && card ? '抽到的牌：' + card.t + '。再點一下，換下一張' : '蓋著的一疊牌，點一下翻開最上面那一張');
  $('drawHint').textContent = !n ? '' : ph === 'back' ? '點一下牌，翻開' : '再點一下牌，換下一張';
  // 牌翻開了：下面多一個「唸出來」（這個瀏覽器沒有內建語音就不出現）
  $('drawSay').hidden = !(up && card && rdTTS());
  $('drawSayT').textContent = rdOne ? '停止' : '唸出來';
  $('drawSay').setAttribute('aria-label', rdOne ? '停止唸' : '把這一句唸出來');
  $('drawMain').textContent = !n ? '＋ 新增一句' : ph === 'back' ? '抽一張' : '再抽一張';
  $('drawMine').textContent = n ? '編輯這副牌（' + n + ' 句）' : '編輯這副牌';
  $('drawMore').hidden = many || K.length >= DECK_MAX;   // 只有一副的時候，在這裡加第二副
}
// 打開抽牌。scr 沒給：有兩副以上先到選牌的畫面，只有一副直接到那一副
function drawOpen(scr) {
  clearTimeout(drawT);
  drawUi.ph = 'back';
  drawUi.scr = scr || (deckAll().length > 1 ? 'shelf' : 'deck');
  $('drawFlip').classList.remove('up');
  show('draw');
  screens.draw.scrollTop = 0;
}
function drawAction(a, b) {
  const many = deckAll().length > 1;
  if (a === 'open') { setMenu(false); drawOpen(); }
  else if (a === 'close') {
    rdHush(); clearTimeout(drawT); drawUi.ph = 'back'; $('drawFlip').classList.remove('up');
    if (many && drawUi.scr === 'deck') { drawUi.scr = 'shelf'; drawRender(); screens.draw.scrollTop = 0; }   // 從一副牌回到選牌的畫面
    else show(null);
  }
  else if (a === 'pick') { deckCur = b.dataset.id; drawOpen('deck'); }
  else if (a === 'say') { const c = drawCard(deckCurId()); if (c) rdSayOne(c.t); }
  else if (a === 'new') { clearTimeout(drawT); deckNewOpen(many && drawUi.scr === 'shelf' ? 'shelf' : 'draw'); }
  else if (a === 'mine') { clearTimeout(drawT); show('remind'); remindGo('list', null, '', 'draw'); }
  else if (a === 'take') {
    rdHush();
    const id = deckCurId();
    // 這副牌還沒有句子：直接去新增第一句
    if (!deckCards(id).length) { show('remind'); remindGo('add', null, '', 'draw'); return; }
    if (drawUi.ph === 'back') { if (drawTake(id)) drawUi.ph = 'face'; drawRender(); }
    else if (drawUi.ph === 'face') {
      // 牌開著：蓋回去，換一張再翻開。開了「減少動態效果」就直接換
      if (reducedMotion()) { drawTake(id); drawRender(); return; }
      drawUi.ph = 'down'; drawRender();
      clearTimeout(drawT);
      drawT = setTimeout(() => { if (screens.draw.hidden || drawUi.ph !== 'down') return; drawUi.ph = drawTake(deckCurId()) ? 'face' : 'back'; drawRender(); }, 420);
    }
  }
}
// ---------- 觀想：全螢幕的動畫（第一支「從家園飄向太陽系」），可以選背景音樂。不算練習、不記錄 ----------
// 播放程式在 assets/visualize/home-to-solar.js（three.js 加動畫），圖在 home-to-solar.bin，按「開始」才下載；改了檔案，下面的 VZ_VER 要加一
// state.vzM：背景音樂，和 state.music 一樣的代號，只放在這台裝置。動畫自己沒有聲音
// scr：'cover' 開始前、'load' 準備中、'play' 播放、'end' 看完、'error' 播不出來。pz 暫停中、ui 按鈕看得到、mu 選音樂的視窗打開
const VIZ_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 13.5c3 4.7 6.8 6.8 11 6.8s8-2.1 11-6.8M16 20.3V25M9.5 18.6 7.3 22.5M22.5 18.6 24.7 22.5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const VZ_VER = 2, VZ_URL = 'assets/visualize/home-to-solar';
const vz = { scr: 'cover', pz: false, ui: false, mu: false, pct: 0, run: null, p: null, t: 0, fs: false };
const vzM = () => { const k = state.vzM || 'none'; return lsKnown(k) ? k : 'none'; };
const vzName = k => (k === 'none' ? '無' : lsName(k));
function vzRender() {
  const s = vz.scr, el = screens.vizFull;
  el.dataset.scr = s;
  $('vzCover').hidden = s !== 'cover'; $('vzLoad').hidden = s !== 'load'; $('vzErr').hidden = s !== 'error'; $('vzPlay').hidden = s !== 'play'; $('vzEnd').hidden = s !== 'end';
  $('vzTop').hidden = s === 'end' || (s === 'play' && !vz.ui); $('vzLeave').textContent = s === 'play' ? '← 離開' : '← 返回';
  $('vzCtl').hidden = !vz.ui; $('vzPause').hidden = vz.pz; $('vzGo').hidden = !vz.pz;
  $('vzTap').setAttribute('aria-label', vz.ui ? '收起按鈕' : '顯示按鈕');
  $('vzMuName').textContent = vzName(vzM());
  $('vzSheet').hidden = !vz.mu;
}
function vzPct(n) { vz.pct = n; $('vzPctT').textContent = '準備中 ' + n + '%'; $('vzPctB').style.width = n + '%'; }
function vzSheetRender() { musicGrid($('vzMusic'), vzM(), vzSetM); $('vzVolRow').hidden = vzM() === 'none'; $('vzVol').value = state.vol; }
function vzGo(scr) { Object.assign(vz, { scr, pz: false, ui: false }); if (scr === 'end' || scr === 'error') vz.mu = false; vzRender(); }
// 播放程式只載入一次
let vzLibP = null;
function vzLib() {
  if (window.HaoSolar) return Promise.resolve();
  return vzLibP || (vzLibP = new Promise((ok, no) => { const e = document.createElement('script'); e.src = VZ_URL + '.js?v=' + VZ_VER; e.onload = () => (window.HaoSolar ? ok() : no(new Error('沒有載入'))); e.onerror = no; document.head.appendChild(e); }).catch(e => { vzLibP = null; throw e; }));
}
function vzStart() {
  vzKill(); stopPreview(); duck = 1;
  const run = vz.run = {}, me = () => vz.run === run && !screens.vizFull.hidden, m = vzM();
  if (m !== 'none') playMusic(m);   // 手機規定要在按下去的當下開始播
  try {
    const d = document.documentElement;
    if (!document.fullscreenElement && d.requestFullscreen) { const q = d.requestFullscreen({ navigationUI: 'hide' }); if (q && q.then) q.then(() => { vz.fs = true; if (!me()) vzExitFs(); }, () => {}); }
  } catch (e) {}
  vz.mu = false; vzPct(0); vzGo('load');
  vzLib().then(() => {
    if (!me()) return;
    const c = document.createElement('canvas'); $('vzHost').replaceChildren(c);
    const p = vz.p = window.HaoSolar({ canvas: c, pack: VZ_URL + '.bin?v=' + VZ_VER,
      onProgress: x => { const n = Math.round(x * 100); if (me() && n !== vz.pct) vzPct(n); },
      onState: x => {
        if (!me()) return;
        clearTimeout(vz.t);
        if (x === 'play') { musicGo(); vzGo('play'); }
        else if (x === 'pause') { musicHold(); vz.pz = true; vz.ui = true; vzRender(); }
        else if (x === 'end') vzGo('end');
        else if (x === 'error') vzFail();
      } });
    return p.ready.then(() => {
      if (!me()) return;
      if (document.hidden) { vzGo('play'); musicHold(); vz.pz = true; vz.ui = true; vzRender(); } else p.play();
    });
  }).catch(e => { if (me()) { console.error(e); vzFail(); } });
}
function vzFail() { vzKill(); vzGo('error'); }
// 停掉動畫和音樂，把顯示卡的記憶體還回去（畫布拿掉，下次用新的一張）
function vzKill() { clearTimeout(vz.t); vz.run = null; if (vz.p) { try { vz.p.dispose(); } catch (e) {} vz.p = null; } $('vzHost').replaceChildren(); stopMusic(); }
function vzExitFs() { if (!vz.fs) return; vz.fs = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {} }
// 按鈕過 3 秒自己收起來（暫停中不收）
function vzWake() { clearTimeout(vz.t); vz.t = setTimeout(() => { if (!vz.pz) { vz.ui = false; vzRender(); } }, 3000); }
function vzSetM(k) {
  const was = vzM();
  state.vzM = k; save(); vzRender(); vzSheetRender();
  if (!vz.run || was === k) return;
  if (k === 'none') stopMusic(); else { playMusic(k); if (vz.pz) musicHold(); }
}
function vzAction(a) {
  if (a === 'open') { setMenu(false); show('viz'); screens.viz.scrollTop = 0; }
  else if (a === 'close') show(null);
  else if (a === 'pick') { vz.mu = false; show('vizFull'); vzGo('cover'); }
  else if (a === 'back') { vzKill(); vzExitFs(); vz.mu = false; show('viz'); syncResume(); }
  else if (a === 'start') vzStart();
  else if (a === 'tap') { if (vz.ui && !vz.pz) { clearTimeout(vz.t); vz.ui = false; } else { vz.ui = true; vzWake(); } vzRender(); }
  else if (a === 'pause') { if (vz.p) vz.p.pause(); }
  else if (a === 'go') { if (vz.p) vz.p.play(); }
  else if (a === 'again') { if (vz.p) { musicGo(); vz.p.replay(); } }
  else if (a === 'music') { clearTimeout(vz.t); vz.mu = true; vzRender(); vzSheetRender(); $('vzSheetBox').scrollTop = 0; }
  else if (a === 'music-close') { vz.mu = false; vzRender(); vzWake(); }
}
$('vzSheet').addEventListener('click', e => { if (e.target === $('vzSheet')) vzAction('music-close'); });
$('vzVol').addEventListener('input', e => { state.vol = +e.target.value; save(); if (audio && !musicHeld) audio.volume = musicVol(); });

// ---------- 影片：收藏 YouTube 影片，在網站裡播。看影片不算練習、不記錄；不分類、不推薦 ----------
// state.videos：[{id, y:YouTube 影片代號, n:名字, m:分鐘（還不知道是 0）, c:加入的時間}]，照加入的先後，跟著雲端同步（一支一項 videos.代號）
// 播放器用 YouTube 的「隱私加強模式」（youtube-nocookie.com）。只有打開「影片」、看到小圖、加入或播放的時候才連到 YouTube（隱私權政策有寫）
const VD_MAX = 100, VD_NMAX = 80, VD_HOST = 'https://www.youtube-nocookie.com', VD_ID = /^[\w-]{11}$/, VD_KEY = /^v[a-z0-9]+$/;
const VIDEO_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="8" width="22" height="16" rx="4" fill="none" stroke-width="2"></rect><path class="vd-tri" d="M14 12.5v7l6-3.5z"></path></svg>';
const VD_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(21,48,58,.45)"></circle><path d="M10 8v8l6.5-4z" fill="#fff"></path></svg>';
const vdCut = t => Array.from(String(t).trim()).slice(0, VD_NMAX).join('');
const vdThumb = y => 'https://i.ytimg.com/vi/' + y + '/mqdefault.jpg';
const vdMMSS = x => { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
const vdAll = () => (Array.isArray(state.videos) ? state.videos : []);
const vdGet = id => vdAll().find(v => v.id === id) || null;
const vdName = v => (v && v.n) || '未命名影片';
// YouTube 網址 → 影片代號（認 youtu.be、watch、shorts、embed、live）；不是 YouTube 就回 null
function vdParse(raw) {
  let u; try { u = new URL(String(raw || '').trim()); } catch (e) { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const h = u.hostname.replace(/^(www|m|music)\./, ''); let id = null, m;
  if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (h === 'youtube.com' || h === 'youtube-nocookie.com') { if (u.pathname === '/watch') id = u.searchParams.get('v'); else if ((m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/))) id = m[2]; }
  return VD_ID.test(id || '') ? id : null;
}
// 載入 YouTube 的播放器程式（只載一次；載不到就算失敗）
let vdYTP = null;
function vdLoadYT() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (vdYTP) return vdYTP;
  vdYTP = new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (typeof prev === 'function') try { prev(); } catch (e) {} res(); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = () => { vdYTP = null; rej(); };
    document.head.appendChild(sc);
    setTimeout(() => { if (!(window.YT && window.YT.Player)) { vdYTP = null; rej(); } }, 15000);
  });
  return vdYTP;
}
// scr：'list' 清單、'form' 加入／修改、'play' 播放、'done' 看完了。f：表單 {id:修改哪一支, y, msg, err, del, touched, auto:{影片代號:分鐘}}。p：播放 {id, st, cur, dur}
const vdUi = { scr: 'list', f: null, p: null };
let vdFP = null, vdPY = null, vdMT = 0, vdPl = null, vdIv = 0, vdOn = null;
function vdOpen() { setMenu(false); vdKill(); vdKillPrev(); vdUi.scr = 'list'; vdUi.f = null; vdUi.p = null; show('video'); vdRender(); screens.video.scrollTop = 0; }
function vdGo(scr) { vdUi.scr = scr; vdRender(); screens.video.scrollTop = 0; }
function vdRender() {
  if (screens.video.hidden) return;
  const s = vdUi.scr, L = vdAll();
  $('vdList').hidden = s !== 'list'; $('vdForm').hidden = s !== 'form'; $('vdPlay').hidden = s !== 'play'; $('vdDone').hidden = s !== 'done';
  if (s === 'list') {
    $('vdEmpty').hidden = L.length > 0;
    $('vdAdd').textContent = L.length ? '加入影片' : '加入第一支影片';
    const box = $('vdItems'); box.innerHTML = '';
    L.forEach(v => {
      const row = document.createElement('div'); row.className = 'vd-item';
      const pb = document.createElement('button'); pb.className = 'vd-play'; pb.dataset.action = 'vd-play'; pb.dataset.id = v.id; pb.setAttribute('aria-label', '播放 ' + vdName(v));
      const th = document.createElement('span'); th.className = 'vd-th'; th.setAttribute('aria-hidden', 'true');
      const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; img.onerror = () => { img.style.visibility = 'hidden'; }; img.src = vdThumb(v.y);
      th.appendChild(img); th.insertAdjacentHTML('beforeend', VD_PLAY);
      const tx = document.createElement('span'); tx.className = 'vd-tx';
      const n = document.createElement('span'); n.className = 'vd-n'; n.textContent = vdName(v);
      const m = document.createElement('span'); m.className = 'vd-m'; m.textContent = v.m ? v.m + ' 分鐘' : 'YouTube 影片';
      tx.append(n, m); pb.append(th, tx);
      const eb = document.createElement('button'); eb.className = 'vd-edit'; eb.dataset.action = 'vd-edit'; eb.dataset.id = v.id; eb.textContent = '修改'; eb.setAttribute('aria-label', '修改 ' + vdName(v));
      row.append(pb, eb); box.appendChild(row);
    });
  } else if (s === 'form') {
    const f = vdUi.f || {}, fv = f.id ? vdGet(f.id) : null;
    $('vdFormTitle').textContent = f.id ? '修改影片' : '加入影片';
    $('vdSave').textContent = f.id ? '儲存' : '加入';
    const msg = $('vdMsg'); msg.textContent = f.msg || '在 YouTube 按「分享」，再按「複製連結」，貼在上面。'; msg.classList.toggle('err', !!f.err);
    $('vdPrev').hidden = !f.y;
    const pi = $('vdPrevImg');
    if (f.y) { const src = vdThumb(f.y); if (pi.getAttribute('src') !== src) { pi.style.visibility = ''; pi.src = src; } }
    $('vdDel').hidden = !fv || !!f.del; $('vdAsk').hidden = !fv || !f.del;
  } else if (s === 'play') {
    const P = vdUi.p || {}, v = P.id ? vdGet(P.id) : null;
    $('vdPName').textContent = v ? vdName(v) : '';
    $('vdErr').hidden = P.st !== 'error';
    $('vdYt').href = v ? 'https://www.youtube.com/watch?v=' + v.y : 'https://www.youtube.com/';
    $('vdPhase').textContent = { loading: '正在載入影片…', ready: '按影片開始播放', playing: '', paused: '暫停中', error: '到 YouTube 看影片，看完回來按「結束」' }[P.st] || '';
    vdTime();
  } else if (s === 'done') {
    const P = vdUi.p || {}, v = P.id ? vdGet(P.id) : null;
    $('vdDoneName').textContent = v ? vdName(v) : '';
  }
}
// 剩幾分鐘、進度條（每秒更新一次，不重畫整個畫面）
function vdTime() {
  const P = vdUi.p || {};
  $('vdLeft').textContent = P.dur ? '剩 ' + vdMMSS(P.dur - P.cur) : '';
  $('vdBar').style.width = P.dur ? Math.min(100, P.cur / P.dur * 100) + '%' : '0%';
}
// 加入／修改：打開表單，把網址和名字放進欄位
function vdForm(id) {
  vdKillPrev();
  const v = id ? vdGet(id) : null;
  vdUi.f = { id: v ? id : null, y: v ? v.y : '', msg: '', err: false, del: false, touched: false, auto: {} };
  $('vdUrl').value = v ? 'https://youtu.be/' + v.y : '';
  $('vdName').value = v ? v.n : '';
  vdGo('form');
  if (v) vdPrev(v.y); else try { $('vdUrl').focus(); } catch (e) {}
}
function vdOnUrl() {
  const f = vdUi.f; if (!f) return;
  const raw = $('vdUrl').value.trim(), y = vdParse(raw), was = f.y;
  let msg = '', err = false;
  if (raw && !y) { msg = '請貼上完整的 YouTube 網址，例如 https://youtu.be/…'; err = true; }
  else if (y) { const dup = vdAll().find(v => v.y === y && v.id !== f.id); msg = dup ? '這支影片已經加過了：' + vdName(dup) : '找到 YouTube 影片。'; err = !!dup; }
  Object.assign(f, { y: y || '', msg, err, del: false });
  vdRender();
  if ((y || '') !== was) vdPrev(y);
}
// 預覽：在小圖的位置放看得到的播放器（YouTube 規定至少 200×200，上面不能蓋東西），順便讀出影片的名字和長度，名字欄空著就自動填（沒網路、影片不允許嵌入就只有小圖，也不會填）
function vdKillPrev() { clearTimeout(vdMT); if (vdFP) { try { vdFP.destroy(); } catch (e) {} vdFP = null; } vdPY = null; const b = $('vdProbe'); if (b) b.innerHTML = ''; }
function vdPrev(y) {
  vdKillPrev(); if (!y) return; vdPY = y;
  vdLoadYT().then(() => {
    if (vdPY !== y) return;
    const box = $('vdProbe'); box.innerHTML = ''; const host = document.createElement('div'); box.appendChild(host);
    vdFP = new window.YT.Player(host, { host: VD_HOST, videoId: y, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0 }, events: { onReady: e => vdMeta(e.target, y, 0), onError: () => { if (vdPY === y) vdKillPrev(); } } });
  }).catch(() => {});
}
function vdMeta(p, y, tries) {
  if (vdPY !== y || !vdUi.f) return;
  let dur = 0, title = '';
  try { dur = p.getDuration() || 0; } catch (e) {}
  try { const d = p.getVideoData && p.getVideoData(); title = d && typeof d.title === 'string' ? d.title.trim() : ''; } catch (e) {}
  const f = vdUi.f, n = $('vdName');
  if (title && !f.touched && !n.value.trim()) n.value = vdCut(title);
  if (dur) f.auto[y] = Math.max(1, Math.round(dur / 60));
  if ((!dur || !title) && tries < 8) vdMT = setTimeout(() => vdMeta(p, y, tries + 1), 500);
}
function vdSave() {
  const f = vdUi.f; if (!f) return;
  const y = vdParse($('vdUrl').value);
  if (!y) { Object.assign(f, { msg: $('vdUrl').value.trim() ? '請貼上完整的 YouTube 網址，例如 https://youtu.be/…' : '先貼上影片的網址。在 YouTube 按「分享」，再按「複製連結」。', err: true }); vdRender(); try { $('vdUrl').focus(); } catch (e) {} return; }
  const L = vdAll(), dup = L.find(v => v.y === y && v.id !== f.id);
  if (dup) { Object.assign(f, { msg: '這支影片已經加過了：' + vdName(dup), err: true }); vdRender(); return; }
  if (!f.id && L.length >= VD_MAX) { Object.assign(f, { msg: '最多 ' + VD_MAX + ' 支影片，先刪掉一些再加。', err: true }); vdRender(); return; }
  const name = vdCut($('vdName').value) || '未命名影片', old = f.id ? vdGet(f.id) : null, m = f.auto[y] || (old && old.y === y ? old.m : 0);
  vdKillPrev();
  state.videos = old ? L.map(v => (v.id === old.id ? { ...v, y, n: name, m } : v)) : [...L, { id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), y, n: name, m, c: Date.now() }];
  save(); vdUi.f = null; vdGo('list');
}
// 播放：畫面換好以後，在影片框裡放播放器；播完換到「看完了」。播不了就顯示「到 YouTube 看」
function vdPlay(id) {
  const v = vdGet(id); if (!v) return;
  vdKill(); vdKillPrev();
  vdUi.p = { id, st: 'loading', cur: 0, dur: (v.m || 0) * 60 };
  vdGo('play'); lockWake();
  const me = () => vdUi.scr === 'play' && vdUi.p && vdUi.p.id === id && vdOn === id && !screens.video.hidden;
  const set = o => { if (me()) { Object.assign(vdUi.p, o); vdRender(); } };
  vdOn = id;
  vdLoadYT().then(() => {
    if (!me()) return;
    const box = $('vdHost'); box.innerHTML = ''; const host = document.createElement('div'); box.appendChild(host);
    vdPl = new window.YT.Player(host, { host: VD_HOST, videoId: v.y, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, autoplay: 1 }, events: {
      onReady: e => { if (!me()) return; vdFix(id, e.target); set({ st: 'ready' }); try { e.target.playVideo(); } catch (err) {} },
      onStateChange: e => { if (!me()) return; if (e.data === 0) { vdKill(); vdGo('done'); return; } if (e.data === 1) { vdFix(id, e.target); set({ st: 'playing' }); } else if (e.data === 2) set({ st: 'paused' }); },
      onError: () => set({ st: 'error' }) } });
    vdIv = setInterval(() => {
      const p = vdPl; if (!p || !me() || !p.getDuration) return;
      let d = 0, c = 0; try { d = p.getDuration() || 0; c = p.getCurrentTime() || 0; } catch (e) {}
      if (d) { vdUi.p.dur = d; vdUi.p.cur = c; vdTime(); }
    }, 1000);
  }, () => set({ st: 'error' }));
}
// 第一次播放時，影片的長度還不知道（或不對）就記下來
function vdFix(id, p) { let d = 0; try { d = p.getDuration() || 0; } catch (e) {} if (!d) return; const m = Math.max(1, Math.round(d / 60)), v = vdGet(id); if (v && v.m !== m) { state.videos = vdAll().map(x => (x.id === id ? { ...x, m } : x)); save(); } }
function vdKill() { clearInterval(vdIv); vdIv = 0; if (vdPl) { try { vdPl.destroy(); } catch (e) {} vdPl = null; } vdOn = null; const b = $('vdHost'); if (b) b.innerHTML = ''; if (vdUi.scr === 'play' || vdUi.scr === 'done') releaseWake(); }
function vdAction(a, b) {
  if (a === 'open') vdOpen();
  else if (a === 'close') { vdKill(); vdKillPrev(); vdUi.f = null; vdUi.p = null; show(null); }
  else if (a === 'back') { vdKill(); vdKillPrev(); vdUi.f = null; vdGo('list'); }
  else if (a === 'add') vdForm(null);
  else if (a === 'edit') vdForm(b.dataset.id);
  else if (a === 'save') vdSave();
  else if (a === 'del') { if (vdUi.f) { vdUi.f.del = true; vdRender(); } }
  else if (a === 'del-no') { if (vdUi.f) { vdUi.f.del = false; vdRender(); } }
  else if (a === 'del-yes') { const f = vdUi.f; if (!f || !f.id) return; vdKillPrev(); state.videos = vdAll().filter(v => v.id !== f.id); save(); vdUi.f = null; vdGo('list'); }
  else if (a === 'play') vdPlay(b.dataset.id);
  else if (a === 'stop') { vdKill(); vdUi.p = null; vdGo('list'); }
  else if (a === 'again') { if (vdUi.p && vdUi.p.id) vdPlay(vdUi.p.id); }
}
$('vdUrl').addEventListener('input', vdOnUrl);
$('vdPrevImg').onerror = () => { $('vdPrevImg').style.visibility = 'hidden'; };   // 預覽的小圖載不到：藏起來，留下底色和播放的圖示
$('vdName').addEventListener('input', () => { const n = $('vdName'); if (Array.from(n.value).length > VD_NMAX) n.value = Array.from(n.value).slice(0, VD_NMAX).join(''); if (vdUi.f) vdUi.f.touched = true; });
// ---------- 朗讀：貼上文字，用手機內建的語音（Web Speech API）一句一句唸。不算練習、不記錄 ----------
// state.reads：[{id, n:名字, t:文字, c:加入的時間}]，照加入的先後，跟著雲端同步（一份一項 reads.代號）
// state.rdS：{v:聲音的名稱, r:快慢, g:句間停幾秒, k:唸幾遍（0 是一直唸）}，只存在這台裝置（每台手機的聲音不一樣）
// Android 的 pause() 等於 cancel()，沒辦法從句子中間接著唸：所以本來就一句一句唸，暫停是停掉、記住第幾句，再按播放從那一句的開頭重唸。
// 一次唸太長的文字，Chrome 有時唸到一半就停住，所以長句再從逗號切開。離開畫面（關螢幕、切到別的 App）多半會停，所以唸的時候讓螢幕保持亮著
const RD_MAX = 30, RD_NMAX = 20, RD_LEN = 20000, RD_KEY = /^r[a-z0-9]+$/;
const BADGE_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.5 4 14.2 12.4M22.5 4 17.8 12.4M16 12.2a7.8 7.8 0 1 0 0 15.6a7.8 7.8 0 1 0 0-15.6ZM16 16.2L17.06 18.74L19.8 18.96L17.71 20.76L18.35 23.44L16 22L13.65 23.44L14.29 20.76L12.2 18.96L14.94 18.74Z"></path></svg>';
const SET_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 10h10.5M22.5 10H27M5 22h4.5M16.5 22H27M19 6.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M13 18.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7"></path></svg>';
const READER_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 12.5h4.5L16 8v16l-5.5-4.5H6z"></path><path d="M20 12.5c1.4 1 2.2 2.2 2.2 3.5s-.8 2.5-2.2 3.5M23 9.5c2.4 1.7 3.8 4 3.8 6.5s-1.4 4.8-3.8 6.5"></path></svg>';
const RECIPE_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5.7 4.3V9.5c0 2.6 1 4.3 2.6 5.1L7.9 26a2.1 2.1 0 0 0 4.2 0L11.7 14.6c1.6-.8 2.6-2.5 2.6-5.1V4.3M10 4.3V9.8"></path><path d="M22 4c-2.6 0-4.3 2.4-4.3 5.5 0 2.5 1 4.3 2.6 5.1L19.9 26a2.1 2.1 0 0 0 4.2 0L23.7 14.6c1.6-.8 2.6-2.6 2.6-5.1C26.3 6.4 24.6 4 22 4Z"></path></svg>';
const RD_SAY_ICON = READER_ICON;
const rdCut = (t, n) => Array.from(String(t || '')).slice(0, n).join('');
// 把文字切成一句一句（句號、問號、驚嘆號、分號、換行；後面的引號跟著前一句）。超過 80 個字的句子從逗號再切
function rdSplit(t) {
  const out = [];
  String(t || '').replace(/\r/g, '').split(/\n+/).forEach(p => {
    (p.match(/[^。！？!?；;]+[。！？!?；;」』）)"”]*|[。！？!?；;]+/g) || []).forEach(x => {
      x = x.trim(); if (!x) return;
      while (x.length > 80) { let c = x.lastIndexOf('，', 80); if (c < 20) c = 80; out.push(x.slice(0, c + 1)); x = x.slice(c + 1).trim(); }
      if (x) out.push(x);
    });
  });
  return out;
}
const rdAll = () => (Array.isArray(state.reads) ? state.reads : []);
const rdGet = id => rdAll().find(x => x.id === id) || null;
const rdSet = () => { const S = state.rdS || {}; return { v: S.v || '', r: +S.r || 0.9, g: S.g == null ? 1 : +S.g, k: S.k == null ? 1 : +S.k }; };
const rdTTS = () => ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null);
var rdUi = { scr: 'list', f: null, p: null, vOpen: false }, rdTok = 0, rdT = 0, rdWake = false, rdSL = null, rdSK = null, rdVL = false, rdOne = null;
function rdSents(id) { const x = rdGet(id), t = x ? x.t : ''; if (rdSK !== t) { rdSK = t; rdSL = rdSplit(t); } return rdSL; }
// 中文的聲音，台灣的排前面、裝在手機裡的排前面
function rdVoices() {
  const S = rdTTS(); if (!S) return [];
  if (!rdVL) { rdVL = true; try { S.addEventListener('voiceschanged', () => { if (!screens.reader.hidden && rdUi.scr === 'read') rdRender(); }); } catch (e) {} }
  return S.getVoices().filter(v => /^(zh|cmn|yue)/i.test(v.lang)).sort((a, b) => (/TW/i.test(b.lang) - /TW/i.test(a.lang)) || (b.localService - a.localService));
}
function rdVoice() { const L = rdVoices(), n = rdSet().v; return L.find(v => v.name === n) || L[0] || null; }
const rdVLab = v => (/TW/i.test(v.lang) ? '台灣' : /HK|yue/i.test(v.lang) ? '香港' : /CN/i.test(v.lang) ? '中國' : v.lang) + '・' + v.name.replace(/^(Google|Microsoft)\s*/, '');
function rdUtter(t) {
  const u = new SpeechSynthesisUtterance(t), v = rdVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'zh-TW';
  u.rate = rdSet().r;
  return u;
}
// 停掉正在唸的（換句、暫停、離開都先停）
function rdKill() {
  rdTok++; clearTimeout(rdT);
  const S = rdTTS(); if (S) try { S.cancel(); } catch (e) {}
  rdOne = null;
  if (rdWake) { rdWake = false; releaseWake(); }
}
function rdOpen() { setMenu(false); rdKill(); rdUi = { scr: 'list', f: null, p: null, vOpen: false }; show('reader'); rdRender(); screens.reader.scrollTop = 0; }
function rdGo(scr) { rdUi.scr = scr; rdUi.vOpen = false; rdUi.si = null; rdRender(); screens.reader.scrollTop = 0; }
function rdRender() {
  if (screens.reader.hidden) return;
  const s = rdUi.scr, L = rdAll();
  $('rdList').hidden = s !== 'list'; $('rdForm').hidden = s !== 'form'; $('rdRead').hidden = s !== 'read';
  if (s === 'list') {
    $('rdEmpty').hidden = L.length > 0;
    $('rdNoVoice').hidden = !!rdTTS();
    $('rdAdd').textContent = L.length ? '＋ 貼上新的文字' : '＋ 貼上第一份文字';
    const box = $('rdItems'); box.innerHTML = '';
    L.forEach(x => {
      const row = document.createElement('div'); row.className = 'vd-item';
      const pb = document.createElement('button'); pb.className = 'vd-play rd-play'; pb.dataset.action = 'rd-play'; pb.dataset.id = x.id; pb.setAttribute('aria-label', '唸 ' + x.n);
      const ic = document.createElement('span'); ic.className = 'rd-ico'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"></path></svg>';
      const tx = document.createElement('span'); tx.className = 'vd-tx';
      const n = document.createElement('span'); n.className = 'vd-n'; n.textContent = x.n;
      const m = document.createElement('span'); m.className = 'vd-m'; m.textContent = Array.from(x.t.replace(/\s/g, '')).length + ' 字・' + rdSplit(x.t).length + ' 句';
      tx.append(n, m); pb.append(ic, tx);
      const eb = document.createElement('button'); eb.className = 'vd-edit'; eb.dataset.action = 'rd-edit-one'; eb.dataset.id = x.id; eb.textContent = '修改'; eb.setAttribute('aria-label', '修改 ' + x.n);
      row.append(pb, eb); box.appendChild(row);
    });
  } else if (s === 'form') {
    const f = rdUi.f || {};
    $('rdFormTitle').textContent = f.id ? '修改文字' : '貼上新的文字';
    const msg = $('rdMsg'); msg.textContent = f.msg || '一次可以貼很長的文字，網站會一句一句唸。'; msg.classList.toggle('err', !!f.err);
    $('rdDel').hidden = !f.id || !!f.del; $('rdAsk').hidden = !f.id || !f.del;
  } else if (s === 'read') rdReadRender(true);
}
// 唸的畫面：句子、第幾句、按鈕、設定。full：連句子一起重畫（換了一份文字時）
function rdReadRender(full) {
  const P = rdUi.p || {}, x = P.id ? rdGet(P.id) : null, SL = x ? rdSents(P.id) : [], n = SL.length, C = rdSet();
  const fin = n > 0 && P.i >= n, i = Math.min(P.i || 0, Math.max(0, n - 1));
  $('rdName2').textContent = x ? x.n : '';
  $('rdPos').textContent = !n ? '' : fin ? '共 ' + n + ' 句' : '第 ' + (i + 1) + ' 句／共 ' + n + ' 句' + (C.k !== 1 ? '　第 ' + ((P.rnd || 0) + 1) + (C.k ? '／' + C.k : '') + ' 遍' : '');
  $('rdBar').style.width = n ? Math.min(100, (fin ? n : i) / n * 100) + '%' : '0%';
  const box = $('rdBox');
  if (full || box.childElementCount !== n || box.dataset.id !== P.id) {
    box.innerHTML = ''; box.dataset.id = P.id || '';
    SL.forEach((t, j) => { const b = document.createElement('button'); b.className = 'rd-s'; b.dataset.action = 'rd-at'; b.dataset.i = j; b.textContent = t; b.setAttribute('aria-label', '從這一句開始唸：' + t); box.appendChild(b); });
  }
  Array.from(box.children).forEach((b, j) => { b.classList.toggle('on', !fin && j === i); b.classList.toggle('past', !fin && j < i); });
  // 正在唸的那一句自動捲到文字框的中間（用畫面上的位置算，不受外框影響）
  const on = !fin && box.children[i];
  if (on && rdUi.si !== P.id + '|' + i) {
    rdUi.si = P.id + '|' + i;
    const br = box.getBoundingClientRect(), r = on.getBoundingClientRect();
    box.scrollTo({ top: Math.max(0, box.scrollTop + (r.top - br.top) - box.clientHeight / 2 + r.height / 2), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
  $('rdIco').setAttribute('d', P.on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M8 4v16l12-8z');
  $('rdToggle').setAttribute('aria-label', P.on ? '暫停' : '開始唸');
  $('rdPMsg').textContent = P.msg || '';
  $('rdRate').value = C.r; $('rdRateT').textContent = C.r.toFixed(1) + ' 倍';
  const seg = (el, opts, cur, key) => {
    if (!el.childElementCount) opts.forEach(([v, l]) => { const b = document.createElement('button'); b.dataset.action = 'rd-opt'; b.dataset.k = key; b.dataset.v = v; b.textContent = l; el.appendChild(b); });
    Array.from(el.children).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === cur));
  };
  seg($('rdGaps'), [[0, '不停'], [1, '1 秒'], [3, '3 秒'], [5, '5 秒']], C.g, 'g');
  seg($('rdReps'), [[1, '1 遍'], [3, '3 遍'], [7, '7 遍'], [0, '一直']], C.k, 'k');
  const VL = rdVoices(), cv = rdVoice(), has = !!rdTTS();
  $('rdVName').textContent = cv ? rdVLab(cv) : has ? '系統預設' : '沒有內建語音';
  $('rdVHint').hidden = VL.length > 0;
  $('rdVHint').textContent = has ? '沒有找到中文的聲音。可以到手機的「文字轉語音」設定下載中文語音。' : '這個瀏覽器沒有內建語音，沒辦法唸。請用手機的 Chrome 打開好好呼吸。';
  const open = rdUi.vOpen && VL.length > 0, vl = $('rdVList');
  $('rdVBtn').setAttribute('aria-expanded', open);
  vl.hidden = !open;
  if (open) {
    vl.innerHTML = '';
    VL.forEach(v => { const b = document.createElement('button'); b.dataset.action = 'rd-voice'; b.dataset.name = v.name; const on = cv && v.name === cv.name; b.setAttribute('aria-pressed', !!on); const a = document.createElement('span'); a.textContent = rdVLab(v); const c = document.createElement('span'); c.setAttribute('aria-hidden', 'true'); c.textContent = on ? '✓' : ''; b.append(a, c); vl.appendChild(b); });
  }
}
function rdForm(id) {
  rdKill();
  const x = id ? rdGet(id) : null;
  rdUi.f = { id: x ? id : null, msg: '', err: false, del: false };
  $('rdText').value = x ? x.t : '';
  $('rdName').value = x ? x.n : '';
  rdGo('form');
  if (!x) try { $('rdText').focus(); } catch (e) {}
}
function rdSave() {
  const f = rdUi.f; if (!f) return;
  const txt = $('rdText').value.replace(/\r/g, '').trim().slice(0, RD_LEN), SL = rdSplit(txt), L = rdAll();
  if (!SL.length) { Object.assign(f, { msg: '先把要唸的文字貼在上面。', err: true }); rdRender(); try { $('rdText').focus(); } catch (e) {} return; }
  if (!f.id && L.length >= RD_MAX) { Object.assign(f, { msg: '最多存 ' + RD_MAX + ' 份，先刪掉一份不用的。', err: true }); rdRender(); return; }
  const name = rdCut($('rdName').value.trim(), RD_NMAX) || rdCut(SL[0].replace(/[。！？!?；;，,、]+$/, ''), RD_NMAX);
  let id = f.id;
  if (id) state.reads = L.map(x => (x.id === id ? { ...x, n: name, t: txt } : x));
  else { id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); state.reads = [...L, { id, n: name, t: txt, c: Date.now() }]; }
  save(); rdUi.f = null; rdGo('list');   // 只存起來，回到清單；要唸再點那一份
}
function rdPlay() {
  const P = rdUi.p; if (!P) return;
  if (!rdTTS()) { P.msg = '這個瀏覽器沒有內建語音，沒辦法唸。請用手機的 Chrome 打開好好呼吸。'; rdReadRender(); return; }
  const n = rdSents(P.id).length; if (!n) return;
  if (P.i >= n) { P.i = 0; P.rnd = 0; }
  rdKill(); rdWake = true; lockWake();
  P.on = true; P.msg = ''; rdReadRender(); rdSay();
}
function rdPause(msg) { const P = rdUi.p; if (!P) return; rdKill(); P.on = false; P.msg = msg || '暫停了。再按播放，從這一句的開頭重唸。'; rdReadRender(); }
function rdSay() {
  const P = rdUi.p; if (!P || !P.on) return;
  const L = rdSents(P.id), C = rdSet(), S = rdTTS();
  if (P.i >= L.length) {
    const r = (P.rnd || 0) + 1;
    if (C.k === 0 || r < C.k) { P.i = 0; P.rnd = r; rdReadRender(); rdT = setTimeout(rdSay, C.g * 1000 + 600); return; }
    rdKill(); P.on = false; P.rnd = 0; P.msg = '唸完了。再按播放，從頭開始。'; rdReadRender(); return;
  }
  const my = ++rdTok, u = rdUtter(L[P.i]);
  u.onend = () => { if (my !== rdTok || !P.on || rdUi.p !== P) return; P.i++; rdReadRender(); rdT = setTimeout(rdSay, P.i < L.length ? C.g * 1000 : 0); };
  u.onerror = e => { if (my !== rdTok || e.error === 'interrupted' || e.error === 'canceled') return; rdKill(); P.on = false; P.msg = '這台裝置沒辦法唸（' + e.error + '）。'; rdReadRender(); };
  try { S.speak(u); } catch (e) { rdKill(); P.on = false; P.msg = '這台裝置沒辦法唸。'; rdReadRender(); }
}
// 跳到第 i 句：正在唸就從那一句接著唸；沒在唸就開始唸
function rdAt(i) {
  const P = rdUi.p; if (!P) return;
  const n = rdSents(P.id).length; if (!n) return;
  P.i = Math.max(0, Math.min(n - 1, i)); P.msg = '';
  if (P.on) { rdKill(); rdWake = true; lockWake(); rdReadRender(); rdSay(); } else rdReadRender();
}
// 抽牌：把翻開的那一句唸出來；再按一次停掉。換牌、離開抽牌也停掉
function rdHush() { if (rdOne) { rdKill(); drawRender(); } }
function rdSayOne(t) {
  if (rdOne) { rdHush(); return; }
  const S = rdTTS(); if (!S || !t) return;
  rdKill();
  const u = rdUtter(t), done = () => { if (rdOne === u) { rdOne = null; drawRender(); } };
  u.onend = done; u.onerror = done;
  rdOne = u; drawRender();
  try { S.speak(u); } catch (e) { done(); }
}
function rdAction(a, b) {
  const P = rdUi.p;
  if (a === 'open') rdOpen();
  else if (a === 'close') { rdKill(); rdUi.f = null; rdUi.p = null; show(null); }
  else if (a === 'back') { rdKill(); rdUi.f = null; rdUi.p = null; rdGo('list'); }
  else if (a === 'add') rdForm(null);
  else if (a === 'edit-one') rdForm(b.dataset.id);
  else if (a === 'edit') { if (P) rdForm(P.id); }
  else if (a === 'save') rdSave();
  else if (a === 'del') { if (rdUi.f) { rdUi.f.del = true; rdRender(); } }
  else if (a === 'del-no') { if (rdUi.f) { rdUi.f.del = false; rdRender(); } }
  else if (a === 'del-yes') { const f = rdUi.f; if (!f || !f.id) return; state.reads = rdAll().filter(x => x.id !== f.id); save(); rdUi.f = null; rdGo('list'); }
  else if (a === 'play') { rdUi.p = { id: b.dataset.id, i: 0, rnd: 0, on: false, msg: '' }; rdGo('read'); }
  else if (a === 'toggle') { if (P) P.on ? rdPause() : rdPlay(); }
  else if (a === 'prev') { if (P) rdAt((P.i >= rdSents(P.id).length ? rdSents(P.id).length : P.i) - 1); }
  else if (a === 'next') { if (P) rdAt(P.i + 1); }
  else if (a === 'at') { if (!P) return; if (P.i >= rdSents(P.id).length) P.rnd = 0; const on = P.on; rdAt(+b.dataset.i); if (!on) rdPlay(); }
  else if (a === 'opt') { state.rdS = { ...(state.rdS || {}), [b.dataset.k]: +b.dataset.v }; if (b.dataset.k === 'k' && P) P.rnd = 0; save(); rdReadRender(); }
  else if (a === 'voices') { rdUi.vOpen = !rdUi.vOpen; rdReadRender(); }
  else if (a === 'voice') { state.rdS = { ...(state.rdS || {}), v: b.dataset.name }; save(); rdUi.vOpen = false; rdReadRender(); if (P && P.on) rdAt(P.i); }
}
$('rdRate').addEventListener('input', e => { state.rdS = { ...(state.rdS || {}), r: Math.round(parseFloat(e.target.value) * 10) / 10 }; save(); rdReadRender(); });
$('rdName').addEventListener('input', () => { const n = $('rdName'); if (Array.from(n.value).length > RD_NMAX) n.value = rdCut(n.value, RD_NMAX); });
// 關螢幕、切到別的 App：停下來，回來按播放從那一句接著唸
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (rdUi.p && rdUi.p.on) rdPause('離開畫面時停下來了。再按播放，從這一句接著唸。'); rdHush(); } });
// ---------- 食譜：食譜卡（材料、步驟分開存，點一下劃掉），可以放照片。不算練習、不記錄 ----------
// state.recipes：[{id, n:名字, k:分類, m:分鐘（0 是沒填）, ing:[材料], st:[步驟], ph:[照片代號], c:加入的時間}]，新的在最前面，跟著雲端同步（一份一項 recipes.代號）
// 照片縮小以後存在這台裝置的 IndexedDB（haohao-recipe，和「我的錄音」分開），不同步；別台裝置沒有那張照片，就不顯示
const RP_MAX = 100, RP_NMAX = 30, RP_ING = 60, RP_ST = 40, RP_PH = 4, RP_PX = 1280, RP_KEY = /^c[a-z0-9]+$/, RP_PKEY = /^p[a-z0-9]+$/;
const RP_CATS = ['主菜', '配菜', '湯品', '主食', '甜點', '其他'];
function rpDb(mode, fn) {
  return new Promise((ok, no) => {
    const r = indexedDB.open('haohao-recipe', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const db = r.result, tx = db.transaction('p', mode), q = fn(tx.objectStore('p'));
      tx.oncomplete = () => { db.close(); ok(Array.isArray(q) ? q.map(x => x.result) : null); };
      tx.onerror = tx.onabort = () => { db.close(); no(tx.error); };
    };
  });
}
// 一行一項：去掉前面的符號；步驟再去掉自己寫的編號
function rpLines(t, max, len, step) {
  return String(t || '').split(/\r?\n/).map(l => {
    l = l.replace(/^\s*[-•・*＊●○▪◆]+\s*/, '');
    if (step) l = l.replace(/^\s*(?:步驟\s*)?[(（]?\d{1,2}[)）.、:：](?!\d)\s*/, '');
    return rdCut(l.trim(), len);
  }).filter(Boolean).slice(0, max);
}
// 「雞蛋 3 顆」「鹽：少許」分成名稱和份量；分不出來就整行照原樣
function rpPart(l) {
  const m = /^(.+?)[：:]\s*(.+)$/.exec(l) || /^(.+?)\s+([\d０-９½¼¾⅓⅔約半一二兩三四五六七八九十幾少適].*)$/.exec(l);
  return m ? [m[1], m[2]] : [l, ''];
}
// 把照片縮小成 JPEG（長邊 RP_PX 點），一張大約 200 到 400 KB
function rpShrink(file) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(u); no(); };
    im.onload = () => {
      const k = Math.min(1, RP_PX / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      c.toBlob(b => (b ? ok(b) : no()), 'image/jpeg', .82);
    };
    im.src = u;
  });
}
// 檢查一道食譜的內容（存起來的、從雲端來的都走這裡）；不對就回 null
function rpClean(id, x) {
  if (!RP_KEY.test(id) || !x || typeof x !== 'object') return null;
  const strs = (v, max, len) => (Array.isArray(v) ? v : []).filter(l => typeof l === 'string' && l.trim()).slice(0, max).map(l => rdCut(l, len)), m = Math.round(+x.m || 0);
  return { id, n: rdCut(String(x.n || ''), RP_NMAX) || '未命名', k: RP_CATS.includes(x.k) ? x.k : '其他', m: m > 0 && m < 1000 ? m : 0, ing: strs(x.ing, RP_ING, 80), st: strs(x.st, RP_ST, 500),
    ph: (Array.isArray(x.ph) ? x.ph : []).filter(p => typeof p === 'string' && RP_PKEY.test(p)), c: +x.c || 0 };
}
const rpAll = () => (Array.isArray(state.recipes) ? state.recipes : []);
const rpGet = id => rpAll().find(x => x.id === id) || null;
// f：正在新增或修改 { id, from:從哪個畫面來, k, ph:[照片代號], msg, del, busy }。新選的照片先放 rpNew，按「儲存」才寫進資料庫
var rpUi = { scr: 'list', id: null, q: '', cat: '', tick: {}, f: null }, rpUrl = {}, rpNew = {}, rpLd = false;
const rpHave = ph => (ph || []).filter(p => rpUrl[p]);   // 這台裝置真的有的照片
function rpLoad() {
  if (rpLd) return; rpLd = true;
  rpDb('readonly', s => [s.getAllKeys(), s.getAll()]).then(([K, V]) => {
    K.forEach((k, i) => { if (!rpUrl[k] && V[i]) rpUrl[k] = URL.createObjectURL(V[i]); });
    rpRender();
  }).catch(() => { rpLd = false; });
}
function rpDrop(ids) { ids.forEach(p => { if (rpUrl[p]) URL.revokeObjectURL(rpUrl[p]); delete rpUrl[p]; delete rpNew[p]; }); }
function rpOpen() { setMenu(false); rpLoad(); rpUi = { scr: 'list', id: null, q: '', cat: '', tick: {}, f: null }; $('rpQ').value = ''; show('recipe'); rpGo('list'); }
function rpGo(scr) { rpUi.scr = scr; $('rpZoom').hidden = true; rpRender(); screens.recipe.scrollTop = 0; }
const rpMeta = x => x.k + (x.m ? '・' + x.m + ' 分鐘' : '');
function rpEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function rpBtn(cls, act, data, text) { const b = rpEl('button', cls, text); b.dataset.action = 'rp-' + act; Object.assign(b.dataset, data); return b; }
function rpChips(box, list, on, act) {
  box.innerHTML = '';
  list.forEach(([v, l]) => { const b = rpBtn('remind-pill' + (v === on ? ' on' : ''), act, { v }, l); b.setAttribute('aria-pressed', v === on); box.appendChild(b); });
}
function rpImg(p, alt) { const i = rpEl('img'); i.alt = alt || ''; i.src = rpUrl[p]; return i; }
function rpRender() {
  if (screens.recipe.hidden) return;
  const s = rpUi.scr;
  $('rpList').hidden = s !== 'list'; $('rpForm').hidden = s !== 'form'; $('rpView').hidden = s !== 'view';
  if (s === 'list') rpListRender(); else if (s === 'form') rpFormRender(); else rpViewRender();
}
function rpListRender() {
  const L = rpAll(), has = RP_CATS.filter(c => L.some(x => x.k === c));
  if (!has.includes(rpUi.cat)) rpUi.cat = '';
  // 名字、分類、材料都找；打好幾個詞就要每個都有
  const q = rpUi.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const S = L.filter(x => { if (rpUi.cat && x.k !== rpUi.cat) return false; const h = (x.n + ' ' + x.k + ' ' + (x.ing || []).join(' ')).toLowerCase(); return q.every(w => h.includes(w)); });
  $('rpEmpty').hidden = L.length > 0; $('rpFind').hidden = !L.length; $('rpNone').hidden = !L.length || S.length > 0;
  $('rpCats').hidden = has.length < 2;
  rpChips($('rpCats'), [['', '全部'], ...has.map(c => [c, c])], rpUi.cat, 'cat');
  const box = $('rpItems'); box.innerHTML = '';
  S.forEach(x => {
    const row = rpEl('div', 'vd-item'), b = rpBtn('vd-play', 'view', { id: x.id }), th = rpEl('span', 'rp-th'), tx = rpEl('span', 'vd-tx'), p = rpHave(x.ph)[0];
    th.setAttribute('aria-hidden', 'true');
    if (p) th.appendChild(rpImg(p)); else th.innerHTML = RECIPE_ICON;
    tx.append(rpEl('span', 'vd-n', x.n), rpEl('span', 'vd-m', rpMeta(x))); b.append(th, tx);
    const eb = rpBtn('vd-edit', 'edit-one', { id: x.id }, '修改'); eb.setAttribute('aria-label', '修改 ' + x.n);
    row.append(b, eb); box.appendChild(row);
  });
}
function rpFormRender() {
  const f = rpUi.f; if (!f) return;
  $('rpFormTitle').textContent = f.id ? '修改食譜' : '新增食譜';
  const box = $('rpPhotos'), H = rpHave(f.ph); box.innerHTML = '';
  H.forEach((p, i) => {
    const d = rpEl('div', 'rp-ph'), x = rpBtn('rp-ph-x', 'ph-del', { p }); x.setAttribute('aria-label', '拿掉照片 ' + (i + 1));
    x.innerHTML = '<span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"></path></svg></span>';
    d.append(rpImg(p, '照片 ' + (i + 1)), x); box.appendChild(d);
  });
  if (H.length < RP_PH) box.appendChild(rpBtn('rp-ph-add', 'pick', {}, '＋ 照片'));
  rpChips($('rpKinds'), RP_CATS.map(c => [c, c]), f.k, 'kind');
  $('rpMsg').textContent = f.msg || ''; $('rpMsg').hidden = !f.msg;
  $('rpDel').hidden = !f.id || !!f.del; $('rpAsk').hidden = !f.id || !f.del;
}
function rpViewRender() {
  const x = rpGet(rpUi.id); if (!x) { rpGo('list'); return; }   // 別台裝置把它刪掉了
  const H = rpHave(x.ph), hero = $('rpHero'), th = $('rpThumbs');
  hero.hidden = !H.length;
  if (H.length) { hero.dataset.p = H[0]; hero.firstElementChild.src = rpUrl[H[0]]; hero.firstElementChild.alt = x.n; } else hero.firstElementChild.removeAttribute('src');
  th.hidden = H.length < 2; th.innerHTML = '';
  H.slice(1).forEach((p, i) => { const b = rpBtn('rp-ph', 'zoom', { p }); b.setAttribute('aria-label', '把照片 ' + (i + 2) + ' 放大'); b.appendChild(rpImg(p)); th.appendChild(b); });
  $('rpTitle').textContent = x.n; $('rpMeta').textContent = rpMeta(x);
  const fill = (box, wrap, L, k, parts) => {
    wrap.hidden = !L.length; box.innerHTML = '';
    L.forEach((l, i) => { const b = rpBtn('rp-line', 'tick', { k: k + i }); b.setAttribute('aria-pressed', !!rpUi.tick[k + i]); b.append(...parts(l, i)); box.appendChild(b); });
  };
  fill($('rpIngs'), $('rpIngBox'), x.ing || [], 'i', l => { const [a, b] = rpPart(l); return [rpEl('span', 'rp-a', a), rpEl('span', 'rp-b', b)]; });
  fill($('rpSts'), $('rpStBox'), x.st || [], 's', (l, i) => [rpEl('span', 'rp-no', i + 1), rpEl('span', 'rp-a', l)]);
}
function rpFormOpen(id) {
  const x = id ? rpGet(id) : null;
  rpUi.f = { id: x ? id : null, from: rpUi.scr === 'view' ? 'view' : 'list', k: x ? x.k : RP_CATS[0], ph: x ? (x.ph || []).slice() : [], msg: '', del: false, busy: false };
  $('rpName').value = x ? x.n : ''; $('rpMin').value = x && x.m ? x.m : '';
  $('rpIng').value = x ? (x.ing || []).join('\n') : ''; $('rpSt').value = x ? (x.st || []).join('\n') : '';
  rpGo('form');
}
function rpSay(o) { if (rpUi.f) { Object.assign(rpUi.f, o); rpRender(); } }
$('rpFile').addEventListener('change', async e => {
  const L = [...(e.target.files || [])], f = rpUi.f; e.target.value = '';
  if (!f || f.busy || !L.length) return;
  rpSay({ busy: true, msg: '正在放照片⋯' });
  const room = RP_PH - rpHave(f.ph).length, add = []; let bad = 0;
  for (const file of L.slice(0, room)) {
    try { const b = await rpShrink(file), id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); if (rpUi.f !== f) break; rpNew[id] = b; rpUrl[id] = URL.createObjectURL(b); add.push(id); } catch (_) { bad++; }
  }
  if (rpUi.f !== f) { rpDrop(add); return; }   // 照片還在放就按了取消
  f.ph.push(...add);
  rpSay({ busy: false, msg: bad ? '有 ' + bad + ' 張照片打不開，請換 JPG 或 PNG 的照片。' : L.length > room ? '一道食譜最多放 ' + RP_PH + ' 張照片。' : '' });
});
// 離開表單：沒有存起來的照片丟掉
function rpLeave() { rpDrop(Object.keys(rpNew)); rpUi.f = null; }
async function rpSave() {
  const f = rpUi.f; if (!f || f.busy) return;
  const n = rdCut($('rpName').value.trim(), RP_NMAX);
  if (!n) { rpSay({ msg: '請填食譜的名字。' }); try { $('rpName').focus(); } catch (e) {} return; }
  if (!f.id && rpAll().length >= RP_MAX) { rpSay({ msg: '最多存 ' + RP_MAX + ' 道，先刪掉一道不用的。' }); return; }
  const m = parseInt($('rpMin').value, 10), old = f.id ? rpGet(f.id) : null;
  const v = { n, k: f.k, m: m > 0 && m < 1000 ? m : 0, ing: rpLines($('rpIng').value, RP_ING, 80, false), st: rpLines($('rpSt').value, RP_ST, 500, true), ph: f.ph.slice() };
  const gone = ((old && old.ph) || []).filter(p => !v.ph.includes(p)), fresh = v.ph.filter(p => rpNew[p]);
  if (fresh.length || gone.length) {
    rpSay({ busy: true, msg: '儲存中⋯' });
    try { await rpDb('readwrite', s => { fresh.forEach(p => s.put(rpNew[p], p)); gone.forEach(p => s.delete(p)); }); }
    catch (e) { rpSay({ busy: false, msg: '照片存不起來，可能是這台裝置的空間不夠。拿掉照片就可以先存文字。' }); return; }
    fresh.forEach(p => { delete rpNew[p]; }); rpDrop(gone);
  }
  // 存照片的時候可能剛好同步過，所以重新拿一次清單；這道在別台被刪掉了，就當成新的加回來
  const id = f.id || 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  state.recipes = rpGet(id) ? rpAll().map(x => (x.id === id ? { ...x, ...v } : x)) : [{ id, ...v, c: old ? old.c : Date.now() }, ...rpAll()];
  save(); rpLeave(); Object.assign(rpUi, { id, tick: {} }); rpGo('view');
}
function rpDelete() {
  const f = rpUi.f, x = f && !f.busy && f.id ? rpGet(f.id) : null; if (!x) return;
  const ph = x.ph || [];
  if (ph.length) rpDb('readwrite', s => { ph.forEach(p => s.delete(p)); }).catch(() => {});
  rpLeave(); rpDrop(ph);
  state.recipes = rpAll().filter(y => y.id !== x.id); save(); rpUi.id = null; rpGo('list');
}
function rpAction(a, b) {
  const f = rpUi.f, d = b.dataset;
  if (a === 'open') rpOpen();
  else if (a === 'close') show(null);
  else if (a === 'back') { rpUi.id = null; rpGo('list'); }
  else if (a === 'add') rpFormOpen(null);
  else if (a === 'edit-one') rpFormOpen(d.id);
  else if (a === 'edit') rpFormOpen(rpUi.id);
  else if (a === 'view') { Object.assign(rpUi, { id: d.id, tick: {} }); rpGo('view'); }
  else if (a === 'cat') { rpUi.cat = d.v; rpRender(); }
  else if (a === 'tick') { const on = rpUi.tick[d.k] = !rpUi.tick[d.k]; b.setAttribute('aria-pressed', on); }
  else if (a === 'zoom') { const z = $('rpZoom'); z.firstElementChild.src = rpUrl[d.p]; z.firstElementChild.alt = $('rpTitle').textContent; z.hidden = false; }
  else if (a === 'zoom-off') $('rpZoom').hidden = true;
  else if (!f) return;
  else if (a === 'cancel') { const to = f.from; rpLeave(); rpGo(to); }
  else if (a === 'save') rpSave();
  else if (f.busy) return;   // 正在放照片或儲存：下面這些先不動
  else if (a === 'pick') $('rpFile').click();
  else if (a === 'ph-del') rpSay({ ph: f.ph.filter(p => p !== d.p), msg: '' });
  else if (a === 'kind') rpSay({ k: d.v });
  else if (a === 'del') rpSay({ del: true });
  else if (a === 'del-no') rpSay({ del: false });
  else if (a === 'del-yes') rpDelete();
}
$('rpQ').addEventListener('input', () => { rpUi.q = $('rpQ').value; rpRender(); });
// ---------- 共修重聽：七屆全球共修的重聽打勾表。不算練習次數、沒有勳章 ----------
// 個人製作的非官方工具。題目出自全部生命官方課程頁，團隊已同意列在這裡；頁面下面的出處和「非官方工具」說明要留著
// state.relisten：{ '2026-12': 'emn*' }，鍵是「屆-第幾天」，值是聽完的段落代號，跟著雲端同步（一天一項 relisten.2026-12）
// state.relistenS：{ '2026-12': 'em' }，每一段各自的想再聽。relisten 裡的 * 是以前一整天的想再聽：看成那一天每一段都標了，那一天的星星有改才換成新的寫法（還沒更新的裝置也看得到原本標的）
// state.relistenN：{ '2026-12e': '心得' }，一段一則、一則一項同步
// RL_P：一天的樣子，每一段是代號＋名稱（m 早、n 午、e 晚，其他是下午、問答、補充…，和共修重聽網站的代號一樣）
// RL_Y：[屆, 主題, 每一天是 RL_P 的第幾種（字元碼減 48）]
const RL_P = [
  'm早 n午 e晚', 'm早 x問答 n午 y下 e晚', 'm早 n午 x下 e晚', 'm早 n午1 b午2 e晚', 'm早 x問答 n午 y下1 z下2 e晚', 'm早 n午 x下1 z下2 e晚', 'm早1 a早2 n午 e晚', 'm早 x補充 n午 y下 e晚',
  'm早 x補充 n午 y下1 z下2 p下3 q下4 r下5 e晚', 'm早 n午 x下1 z下2 p下3 e晚', 'm早1 a早2 n午 x下1 z下2 e晚', 'm早 x補充 n午 y下1 z下2 p下3 e晚', 'm早1 a早2 n午1 b午2 e晚', 'm早1 a早2 n午 y下 e晚', 'm早1 a早2 n午 x下 e晚', 'm早1 a早2 x補充 n午 y下 e晚',
  'm早 s補充 n午 e晚', 'm早 x補充 n午 s提醒 y下 e晚', 'm早 x補充 n午 y下1 z下2 e晚', 'e晚', 'm早 n午 y下 e晚', 'm早 n午 x下 s傍晚 e晚', 'm早 n午 e晚 s夜', 'm早 n午',
  'n午', 'x下', 'm早', 'n午 x下', 'm早 e晚', 'm早 e晚 s補充', 'm早 e晚 s睡前 t補充', 'm早 e晚 s睡前',
  'm早 e晚 s補充1 t補充2', 'm早 e晚1 c晚2', 'm早 s補充1 e晚 t補充2', 'm早 e晚1 c晚2 s補充',
].map(p => p.split(' ').map(x => [x[0], x.slice(1)]));
const RL_Y = [
  ['2026', '信任', '00012000001200200120000012000001000000120000012000001203002452'],
  ['2025', '中道，中道到底', '60021500000120000012600001206060120600012000001200000120000012'],
  ['2024', '心，向前行', '0000072000007200000720000072000007200225892222:;2000<672006007'],
  ['2023', '清醒的呼吸', '=>000007200000?200000720000072000@0A2000007200000B222222720000'],
  ['2022', '定在心', 'C=>66066=266060=>60000=>60660=206600=>60000D>00000D200000D2002'],
  ['2021', '沒有路的路', 'C00000000DE0E000DE00000F220000D200002D200000D000000D2000000000GHHGIHHHHHHHHGHJHHJHHGHHHJKKHH'],
  ['2020', '唯識的每日靜心', 'LMLMLLNOLMLLMOLLMPQLMLMMLRLMLMLLMMQSL'],
].map(([id, t, e]) => ({ id, t, d: [...e].map(c => RL_P[c.charCodeAt(0) - 48]) }));
const RELISTEN_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M26 10.8A11.3 11.3 0 1 0 27.3 16M26.6 5v5.9h-5.9M11.6 14v4M16 11.4v9.2M20.4 14v4"></path></svg>';
const RL_PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1-4.2L16 4.8a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.7 18.5ZM14 6.8l3.2 3.2"></path></svg>';
const RL_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6"></path></svg>', RL_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"></path></svg>';
const RL_NMAX = 2000;   // 一則心得最多幾個字
const RL_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"></path></svg>';
// 題目：assets/relisten/titles.json，{ 屆: { '第幾天＋段落代號': 題目 } }，_s 是找題目用的「繁簡」字對；改了內容要把 RL_TV 加一（sw.js 的 CORE 也要改）
const RL_TV = 1;
var rlUi = { y: null, hide: false, only: false, notes: false, note: null, top: 0, q: '', open: {}, all: false };
var rlT = null, rlM = {}, rlIx = null, rlLd = false, rlBad = false;
const rlObj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const rlOf = (y, d) => { const v = rlObj(state.relisten)[y + '-' + d]; return typeof v === 'string' ? v : ''; };
// 檢查存起來的、從雲端來的資料：不認得的天數和代號拿掉
function rlClean(o) {
  const out = {};
  Object.keys(rlObj(o)).forEach(k => {
    const m = /^(\d{4})-(\d{1,3})$/.exec(k), y = m && RL_Y.find(x => x.id === m[1]), a = y && y.d[m[2] - 1];
    if (!a || typeof o[k] !== 'string') return;
    const v = [...new Set(o[k])].filter(c => c === '*' || a.some(x => x[0] === c)).sort().join('');
    if (v) out[k] = v;
  });
  return out;
}
function rlCleanS(o) { const c = rlClean(o); Object.keys(c).forEach(k => { c[k] = c[k].replace('*', ''); if (!c[k]) delete c[k]; }); return c; }
function rlCleanN(o) {
  const out = {};
  Object.keys(rlObj(o)).forEach(k => { const v = o[k]; if (typeof v === 'string' && v.trim() && rlClean({ [k.slice(0, -1)]: k.slice(-1) })[k.slice(0, -1)] && !k.endsWith('*')) out[k] = v.slice(0, RL_NMAX); });
  return out;
}
// 這一天標了想再聽的段落代號
function rlStars(y, d) { const a = RL_Y.find(x => x.id === y).d[d - 1].map(x => x[0]), v = rlObj(state.relistenS)[y + '-' + d]; return rlOf(y, d).includes('*') ? a.join('') : a.filter(c => typeof v === 'string' && v.includes(c)).join(''); }
function rlNote(y, d, c) { const v = rlObj(state.relistenN)[y + '-' + d + c]; return typeof v === 'string' ? v : ''; }
function rlMore(y) { let s = 0, n = 0; y.d.forEach((a, i) => { s += rlStars(y.id, i + 1).length; a.forEach(x => { if (rlNote(y.id, i + 1, x[0])) n++; }); }); return { s, n }; }
function rlStarFlip(y, d, c) {
  const S = { ...rlObj(state.relistenS) }, k = y + '-' + d, was = rlStars(y, d), v = was.includes(c) ? was.replace(c, '') : [...was, c].sort().join('');
  if (v) S[k] = v; else delete S[k];
  if (rlOf(y, d).includes('*')) { const o = { ...rlObj(state.relisten) }, h = o[k].replace('*', ''); if (h) o[k] = h; else delete o[k]; state.relisten = o; }
  state.relistenS = S; save(); rlRender();
}
// 心得：寫了就存；清空就是拿掉
function rlWrite(t) {
  const N = { ...rlObj(state.relistenN) }, [y, d, c] = rlUi.note, k = y + '-' + d + c;
  if (t.trim()) N[k] = t.slice(0, RL_NMAX); else delete N[k];
  state.relistenN = N; save();
}
function rlCount(y) { let n = 0, t = 0; y.d.forEach((a, i) => { const v = rlOf(y.id, i + 1); a.forEach(x => { t++; if (v.includes(x[0])) n++; }); }); return [n, t]; }
// 接著要聽的那一天：第一個還有段落沒聽的；都聽完了是 0
function rlNext(y) { return y.d.findIndex((a, i) => { const v = rlOf(y.id, i + 1); return a.some(x => !v.includes(x[0])); }) + 1; }
function rlFlip(y, d, c) {
  const o = { ...rlObj(state.relisten) }, k = y + '-' + d, was = rlOf(y, d), v = was.includes(c) ? was.replace(c, '') : [...was, c].sort().join('');
  if (v) o[k] = v; else delete o[k];
  state.relisten = o; save(); rlRender();
}
// 打開這一頁才下載題目；讀不到時沒有題目和搜尋，打勾照樣能用
function rlLoad() {
  if (rlT || rlLd) return;
  rlLd = true; rlBad = false;
  fetch('assets/relisten/titles.json?v=' + RL_TV).then(r => { if (!r.ok) throw new Error('下載失敗'); return r.json(); }).then(t => {
    const c = t._s || ''; for (let i = 0; i < c.length; i += 2) rlM[c[i]] = c[i + 1];
    rlT = t; rlLd = false; rlRender();
  }).catch(() => { rlLd = false; rlBad = true; rlRender(); });
}
// 找題目：標點、空格不算，繁體簡體、大小寫都當一樣；p 記住每個字在原本題目的位置，用來標出找到的字
const RL_SKIP = /[\s\-－—–‧．·・、，,。.！!？?「」『』（）()《》〈〉：:；;~～…'’"“”\/／]/;
function rlNorm(s) {
  let t = ''; const p = [];
  for (let i = 0; i < s.length; i++) { if (RL_SKIP.test(s[i])) continue; const l = s[i].toLowerCase(); t += rlM[l] || l; p.push(i); }
  return { t: t.replace(/瑜珈/g, '瑜伽').replace(/波罗密/g, '波罗蜜'), p };
}
function rlFind(q) {
  const W = q.split(/\s+/).map(w => rlNorm(w).t).filter(Boolean);
  if (!W.length) return null;
  if (!rlIx) { rlIx = []; RL_Y.forEach(y => y.d.forEach((a, i) => a.forEach(([c, l]) => { const t = (rlT[y.id] || {})[(i + 1) + c]; if (t) rlIx.push({ y: y.id, d: i + 1, c, l, t, n: rlNorm(t) }); }))); }
  return rlIx.filter(r => W.every(w => r.n.t.includes(w))).map(r => {
    const on = new Set();
    W.forEach(w => { for (let i = r.n.t.indexOf(w); i >= 0; i = r.n.t.indexOf(w, i + 1)) for (let k = 0; k < w.length; k++) on.add(r.n.p[i + k]); });
    return { ...r, on };
  });
}
function rlHits(F, box) {
  const say = rpEl('p', 'rl-say', F.length ? '找到 ' + F.length + ' 段' + (F.length > 80 ? '，先列出前 80 段。多打幾個字會更準。' : '') : '沒有找到。換短一點的詞試試看。');
  box.appendChild(say);
  const S = F.slice(0, 80);
  RL_Y.forEach(y => {
    const H = S.filter(r => r.y === y.id); if (!H.length) return;
    const g = rpEl('div'); g.appendChild(rpEl('h3', 'rl-hy', y.id + ' ' + y.t));
    H.forEach(r => {
      const b = rlBtn('rl-hit', 'year', { y: y.id, d: r.d }), t = rpEl('span', 'rl-ht');
      [...r.t.matchAll(/[^]/g)].forEach(({ 0: ch, index: i }) => { const hit = r.on.has(i), l = t.lastChild; if (l && (l.nodeName === 'MARK') === hit) l.textContent += ch; else t.appendChild(hit ? rpEl('mark', '', ch) : document.createTextNode(ch)); });
      b.append(t, rpEl('span', 'rl-n', '第 ' + r.d + ' 天・' + r.l + (rlOf(y.id, r.d).includes(r.c) ? '・聽完了' : '') + (rlStars(y.id, r.d).includes(r.c) ? '・想再聽' : '') + (rlNote(y.id, r.d, r.c) ? '・有心得' : ''))); g.appendChild(b);
    });
    box.appendChild(g);
  });
}
function rlBar(y) {
  const [n, t] = rlCount(y), m = rlMore(y), b = rpEl('span', 'rl-prog'), l = rpEl('span', 'vd-bar'), f = rpEl('span');
  f.style.width = n / t * 100 + '%'; l.appendChild(f); b.append(rpEl('span', 'rl-n', '聽了 ' + n + ' / ' + t + ' 段' + (m.s ? '・想再聽 ' + m.s : '') + (m.n ? '・心得 ' + m.n : '')), l); return b;
}
function rlBtn(cls, act, data, text) { const b = rpEl('button', cls, text); b.dataset.action = 'rl-' + act; Object.assign(b.dataset, data); return b; }
// 一屆的畫面：收起來的一天是一排段落（點了打勾），打開的一天每段一行，右邊有想再聽的星星、寫心得的筆
function rlYear(y, box) {
  const pills = rpEl('div', 'rp-chips'), L = rpEl('div', 'rl-list'), next = rlNext(y), Q = (rlT && rlT[y.id]) || {}, only = rlUi.only || rlUi.notes, more = rlMore(y);
  if (!only) pills.appendChild(rlBtn('remind-pill' + (rlUi.all ? ' on' : ''), 'all', {}, rlUi.all ? '全部收起' : '全部打開'));
  [['hide', '隱藏聽完的'], ['only', '只看想再聽'], ['notes', '只看心得']].forEach(([k, l]) => { const b = rlBtn('remind-pill' + (rlUi[k] ? ' on' : ''), k, {}, l); b.setAttribute('aria-pressed', rlUi[k]); pills.appendChild(b); });
  y.d.forEach((all, i) => {
    const d = i + 1, v = rlOf(y.id, d), stars = rlStars(y.id, d), lab = '第 ' + d + ' 天';
    const a = only ? all.filter(([c]) => (rlUi.only ? stars.includes(c) : rlNote(y.id, d, c))) : all;   // 只看想再聽、只看心得：只留下那幾段
    if (!a.length || (rlUi.hide && a.every(([c]) => v.includes(c)))) return;
    const op = only || rlUi.all !== !!rlUi.open[d], r = rpEl('div', 'rl-day' + (d === next ? ' next' : '')), top = rpEl('div', 'rl-top'), c = rpEl('div', op ? 'rl-ts' : 'rl-chips'); r.dataset.day = d;
    const n = only ? rpEl('span', 'rl-dn rl-do', lab) : rlBtn('rl-dn ' + (op ? 'rl-do' : 'rl-dl'), 'day', { d }, lab);
    if (!only) { n.setAttribute('aria-expanded', op); n.setAttribute('aria-label', lab); if (op) n.insertAdjacentHTML('beforeend', RL_UP); }
    if (op && d === next) n.appendChild(rpEl('span', 'rl-n', '接著聽這裡'));
    a.forEach(([code, name]) => c.appendChild((op ? rlSeg : rlChip)({ y: y.id, d, code, name, lab: lab + ' ' + name, on: v.includes(code), star: stars.includes(code), note: rlNote(y.id, d, code), t: Q[d + code] || '', full: only })));
    if (op) { top.appendChild(n); r.append(top, c); }
    else { const m = rlBtn('rl-ic', 'day', { d }); m.innerHTML = RL_DOWN; m.tabIndex = -1; m.setAttribute('aria-label', '打開' + lab + '，寫心得或標想再聽'); top.append(n, c, m); r.appendChild(top); }
    L.appendChild(r);
  });
  if (!L.firstChild) L.appendChild(rpEl('p', 'remind-sub remind-empty', rlUi.only ? (more.s ? '想再聽的都聽完了。' : '還沒有標想再聽的段落。打開一天，點那一段右邊的星星就會標起來。') : rlUi.notes ? (more.n ? '寫過心得的都聽完了。' : '還沒有寫心得。打開一天，點那一段右邊的筆就可以寫。') : '這一屆都聽完了。'));
  box.append(rlBar(y), pills);
  if (!more.s && !more.n) box.appendChild(rpEl('p', 'rl-say', '每一段右邊的星星是想再聽，筆是寫心得。'));
  if (rlBad) box.appendChild(rpEl('p', 'rl-say', '題目現在讀不到，其他照樣能用。有網路時再打開一次就會出現。'));
  box.appendChild(L);
}
function rlChip(x) {
  const b = rlBtn('rl-chip' + (x.on ? ' on' : '') + (x.name.length > 1 ? ' s' : ''), 'tick', { d: x.d, c: x.code }, x.name);
  if (x.star) b.insertAdjacentHTML('beforeend', '<span class="rl-tag star">' + RL_STAR + '</span>');
  if (x.note) b.insertAdjacentHTML('beforeend', '<span class="rl-tag pen">' + RL_PEN + '</span>');
  b.setAttribute('aria-pressed', x.on); b.setAttribute('aria-label', x.lab + (x.on ? '，聽完了' : '，還沒聽') + (x.star ? '，想再聽' : '') + (x.note ? '，有心得' : ''));
  return b;
}
function rlSeg(x) {
  const g = rpEl('div', 'rl-seg'), row = rpEl('div', 'rl-row'), k = { d: x.d, c: x.code }, b = rlBtn('rl-tick', 'tick', k), w = rpEl('span', 'rl-tt', x.t);
  if (x.on) w.appendChild(rpEl('span', 'rl-ok', '聽完了'));
  b.append(rpEl('span', 'rl-chip' + (x.on ? ' on' : '') + (x.name.length > 1 ? ' s' : ''), x.name), w);
  b.setAttribute('aria-pressed', x.on); b.setAttribute('aria-label', x.lab + (x.t ? '，' + x.t : '') + (x.on ? '，聽完了' : '，還沒聽'));
  const s = rlBtn('rl-ic star' + (x.star ? ' on' : ''), 'star', k), p = rlBtn('rl-ic pen' + (x.note ? ' on' : ''), 'note', k);
  s.innerHTML = RL_STAR; s.setAttribute('aria-pressed', x.star); s.setAttribute('aria-label', x.lab + '想再聽');
  p.innerHTML = RL_PEN; p.setAttribute('aria-label', x.lab + (x.note ? '改心得' : '寫心得'));
  row.append(b, s, p); g.appendChild(row);
  if (x.note) { const n = rlBtn('rl-note', 'note', k); n.appendChild(rpEl('span', x.full ? 'full' : '', x.note)); n.setAttribute('aria-label', x.lab + '的心得，點了可以改'); g.appendChild(n); }
  return g;
}
function rlRender() {
  if (screens.relisten.hidden) return;
  const y = RL_Y.find(x => x.id === rlUi.y), box = $('rlBody'), act = document.activeElement;
  const at = act && box.contains(act) ? { ...act.dataset } : null;   // 重畫以後，鍵盤的位置留在同一顆按鈕
  $('rlTitle').textContent = rlUi.note ? '心得' : y ? y.id + ' ' + y.t : '共修重聽';
  $('rlFind').hidden = !!y || !rlT; $('rlPad').hidden = !rlUi.note; box.hidden = !!rlUi.note;
  if (rlUi.note) {   // 正在寫心得：不動打字的格子
    const [, d, c] = rlUi.note;
    $('rlPadAt').textContent = y.id + ' ' + y.t + '・第 ' + d + ' 天・' + y.d[d - 1].find(x => x[0] === c)[1];
    $('rlPadT').textContent = ((rlT && rlT[y.id]) || {})[d + c] || '';
    return;
  }
  box.innerHTML = '';
  const F = !y && rlT && rlUi.q.trim() ? rlFind(rlUi.q) : null;
  if (F) rlHits(F, box);
  else if (!y) {
    const L = rpEl('div', 'rl-list');
    RL_Y.forEach(x => { const b = rlBtn('rl-year', 'year', { y: x.id }), t = rpEl('span', 'rl-yt'); t.append(rpEl('span', '', x.id), rpEl('span', 'rl-yn', x.t)); b.append(t, rlBar(x)); L.appendChild(b); });
    box.appendChild(L);
  } else rlYear(y, box);
  if (at && at.action) { const b = [...box.querySelectorAll('button')].find(x => x.dataset.action === at.action && x.dataset.d === at.d && x.dataset.c === at.c); if (b) b.focus({ preventScroll: true }); }
}
function rlAction(a, b) {
  const p = screens.relisten;
  if (a === 'open') { setMenu(false); rlUi = { y: null, hide: false, only: false, notes: false, note: null, top: 0, q: '', open: {}, all: false }; $('rlQ').value = ''; rlLoad(); show('relisten'); rlRender(); p.scrollTop = 0; }
  else if (a === 'back' && rlUi.note) { rlUi.note = null; rlRender(); p.scrollTop = rlUi.at; }
  else if (a === 'back') { if (!rlUi.y) { show(null); return; } rlUi.y = null; rlRender(); p.scrollTop = rlUi.top; }
  else if (a === 'year') {
    const y = b.dataset.y, d = +b.dataset.d || rlNext(RL_Y.find(x => x.id === y)) || 1;   // 從找到的題目進來是那一天，不然是接著要聽的那一天
    Object.assign(rlUi, { y, hide: false, only: false, notes: false, all: false, open: { [d]: 1 }, top: p.scrollTop }); rlRender();
    const n = p.querySelector('.rl-day[data-day="' + d + '"]');
    p.scrollTop = n && n.dataset.day > 1 ? Math.max(0, n.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop - p.clientHeight * .3) : 0;
  }
  else if (a === 'day') { const d = b.dataset.d; rlUi.open = { ...rlUi.open, [d]: !rlUi.open[d] }; rlRender(); }
  else if (a === 'all') { rlUi.all = !rlUi.all; rlUi.open = {}; rlRender(); }
  else if (a === 'hide') { rlUi.hide = !rlUi.hide; rlRender(); }
  else if (a === 'only' || a === 'notes') { const on = !rlUi[a]; rlUi.only = rlUi.notes = false; rlUi[a] = on; rlRender(); }
  else if (a === 'star') rlStarFlip(rlUi.y, +b.dataset.d, b.dataset.c);
  else if (a === 'note') { rlUi.at = p.scrollTop; rlUi.note = [rlUi.y, +b.dataset.d, b.dataset.c]; $('rlText').value = rlNote(...rlUi.note); rlRender(); p.scrollTop = 0; }
  else if (a === 'tick') rlFlip(rlUi.y, +b.dataset.d, b.dataset.c);
}
$('rlText').addEventListener('input', () => { if (rlUi.note) rlWrite($('rlText').value); });
$('rlQ').addEventListener('input', () => { rlUi.q = $('rlQ').value; rlRender(); });
$('rlQ').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); });

// 切回這個畫面：離開 10 分鐘以上，首頁的提醒換一句；過了半夜，「今天抽到」會收起來。離開的時候記下時間
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { remindBack(); remindRender(); drawRender(); } else remindLeave(); });
window.addEventListener('pagehide', remindLeave);

// ---------- 事件 ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const a = b.dataset.action;
  if (a === 'close') closeEx();
  else if (a === 'start') start();
  else if (a === 'stop') stopEx();
  else if (a === 'g-pause') gPause();
  else if (a === 'g-resume') gResume();
  else if (a === 'resume') resumeAllAudio();
  else if (a === 'badges-open') { setMenu(false); renderBadges(); screens.badges.scrollTop = 0; show('badges'); }
  else if (a === 'lit-close') {
    // 先淡掉、收起來，再記下今天關過
    const el = $('lit');
    if (el.classList.contains('bye')) return;
    el.classList.add('bye');
    setTimeout(() => { state.litHide = today(); save(); renderLit(); }, 340);
  }
  else if (a === 'today-close') {
    const el = $('today');
    if (el.classList.contains('bye')) return;
    el.classList.add('bye');
    setTimeout(() => { state.todayHide = today(); save(); renderToday(); }, 340);
  }
  else if (a === 'badges-close') show(null);
  else if (a === 'set-open') { setMenu(false); setThemeOpen(false); setFszOpen(false); show('set'); screens.set.scrollTop = 0; }   // 每次打開，主題和字體大小都先收起來
  else if (a === 'set-close') show(null);
  else if (a === 'btab') { bTab = b.dataset.tab; renderBadges(); }
  else if (a === 'award-next') { awards.shift(); showAward(); }
  else if (a.startsWith('install-')) installAction(a.slice(8), e);
  else if (a.startsWith('sync-')) syncAction(a.slice(5), b, e);
  else if (a.startsWith('off-')) offAction(a.slice(4), b, e);
  else if (a.startsWith('wh-')) whAction(a.slice(3));
  else if (a.startsWith('rb-')) rbAction(a.slice(3));
  else if (a.startsWith('ls-')) lsAction(a.slice(3));
  else if (a.startsWith('bp-')) bpAction(a.slice(3));
  else if (a.startsWith('rc-')) rcAction(a.slice(3));
  else if (a.startsWith('remind-')) remindAction(a.slice(7), b);
  else if (a.startsWith('draw-')) drawAction(a.slice(5), b);
  else if (a.startsWith('vd-')) vdAction(a.slice(3), b);
  else if (a.startsWith('vz-')) vzAction(a.slice(3));
  else if (a.startsWith('rd-')) rdAction(a.slice(3), b);
  else if (a.startsWith('rp-')) rpAction(a.slice(3), b);
  else if (a.startsWith('rl-')) rlAction(a.slice(3), b);
  else if (a.startsWith('deck-')) deckAction(a.slice(5), b);
  else if (a === 'reset') { const c = { ...state.custom }; delete c[EX[cur].id === '478' ? '478-' + fKey() : EX[cur].id]; state.custom = c; if (EX[cur].id === 'belly') { state.bellyFrom = 12; state.bellyRamp = 3; } save(); renderSetup(); }
  else if (a === 'bs-hold') bsHoldTgl();
});
$('minutes').addEventListener('input', e => {
  state.minutes = Math.min(30, Math.max(1, +e.target.value));
  save(); renderSetup();
});

// ---------- 離線使用 ----------
// 練習本身（網頁、程式、主題圖片、提示音）第一次打開時就自動存在手機裡（sw.js）。
// 背景聲音比較大，在這裡一種一種下載；有網路時播過一次的也會自動留著。存在 hh-sound，和 sw.js 用同一個地方。
const SND_CACHE = 'hh-sound';
// 每個檔案的大小（位元組），下載前顯示用；換了音檔要一起改（測試會檢查）
const SND_SIZE = {'audio/handpan.mp3': 4127996, 'audio/drums.mp3': 1460344, 'audio/rain.mp3': 2996441, 'audio/evening.mp3': 9601060, 'audio/chant.mp3': 928390, 'audio/campfire.mp3': 3393522, 'audio/rainforest.mp3': 3842615, 'audio/dabei.mp3': 2712141, 'audio/singing.mp3': 3116205, 'audio/crystalbowl.mp3': 11906583, 'audio/andrew.mp3': 5460969, 'audio/piano.m4a': 2974648, 'audio/singbowl.mp3': 21570499, 'audio/windchime.mp3': 11653582, 'audio/suikin.mp3': 3613293, 'audio/waterdrop.mp3': 3745773, 'audio/cavedrip.mp3': 3431277, 'audio/welldrip.mp3': 2293677, 'audio/hydrodrip.mp3': 2797677, 'audio/cat1.mp3': 1013229, 'audio/cat2.mp3': 1077165, 'audio/cat3.mp3': 1404909, 'audio/shurangama1.mp3': 1612530, 'audio/shurangama2.mp3': 1530610, 'audio/om-ahhum-solo.mp4': 3791658, 'audio/om-ah-solo.mp4': 4684598};
// 朗誦的兩段錄音：和背景聲音一樣算網站資料（rec:3＝唵阿吽、rec:2＝唵阿）
const REC_KEYS = ['rec:3', 'rec:2'];
const sndFiles = k => (REC_KEYS.includes(k) ? [RC_REC[k.slice(4)].src] : [...new Set(MUSIC_LISTS[k] || [].concat(MUSIC_FILES[k] || []).slice(0, 1))]);
const sndUrl = f => new URL(f, location.href).href;
const sndBytes = k => sndFiles(k).reduce((a, f) => a + (SND_SIZE[f.split('?')[0]] || 0), 0);
const fmtMB = b => (b / 1048576 < 9.95 ? (b / 1048576).toFixed(1) : Math.round(b / 1048576)) + ' MB';
const off = { sw: 'serviceWorker' in navigator && 'caches' in window, ready: false, has: new Set(), dl: {}, err: {}, busy: false };
const offKeys = () => MUSIC.map(([k]) => k).filter(k => k !== 'none').concat(REC_KEYS);
if (off.sw && location.protocol !== 'file:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(offCheck).catch(() => {}); });
}
async function offCheck() {
  if (!off.sw) return;
  try {
    const keys = await caches.keys(), app = keys.find(k => k.startsWith('hh-app-'));
    off.ready = !!(app && await (await caches.open(app)).match('./'));
    const c = await caches.open(SND_CACHE), has = new Set();
    for (const k of offKeys()) {
      let all = true;
      for (const f of sndFiles(k)) if (!(await c.match(sndUrl(f)))) { all = false; break; }
      if (all) has.add(k);
    }
    off.has = has;
  } catch (e) {}
  offMark(); if (!$('offSheet').hidden) offRender();
}
// 沒網路時，還沒下載的背景聲音標「需要網路」
function offMark() {
  let st = $('offMarkCss');
  if (!st) { st = document.createElement('style'); st.id = 'offMarkCss'; document.head.appendChild(st); }
  const need = navigator.onLine || !off.ready ? [] : offKeys().filter(k => !off.has.has(k));
  st.textContent = need.length ? need.map(k => '.music-opt[data-snd="' + k + '"]').join(',') + '{border-style:dashed;opacity:.6}'
    + need.map(k => '.music-opt[data-snd="' + k + '"]::after').join(',') + '{content:"需要網路";display:block;font-size:calc(11px * var(--fs, 1));font-weight:400;line-height:1.3;opacity:.8}' : '';
}
window.addEventListener('online', () => { offMark(); if (!$('offSheet').hidden) offRender(); });
window.addEventListener('offline', () => { offMark(); if (!$('offSheet').hidden) offRender(); });
function offRender() {
  const online = navigator.onLine, inapp = platform() === 'inapp';
  const st = $('offStatus');
  st.className = 'off-status' + (off.ready ? ' ok' : '');
  st.innerHTML = '';
  const b = document.createElement('b'), t = document.createElement('span');
  if (!off.sw) { b.textContent = '這個瀏覽器不能離線使用'; t.textContent = '請用 iPhone 的 Safari 或 Android 的 Chrome 打開。'; }
  else if (off.ready) { b.textContent = '練習已經可以離線使用'; t.textContent = '引導、提示音、主題都已經存在這支手機裡，沒有網路也能練習。'; }
  else { b.textContent = '正在準備離線使用…'; t.textContent = online ? '第一次要先存一些檔案（約 3 MB），請保持連線一下下。' : '現在沒有網路，有網路時打開一次就會準備好。'; }
  st.append(b, t);
  $('offInapp').hidden = !inapp;
  // 一個按鈕：下載網站資料（還沒下載的背景聲音一次全部下載）→ 下載中 xx% → 網站資料都下載好了
  let left = 0, got = 0, doing = 0;
  offKeys().forEach(k => { const z = sndBytes(k); if (off.has.has(k)) got += z; else { left += z; if (off.dl[k] != null) doing += z * off.dl[k]; } });
  const all = $('offAll'), done = !left, busy = off.busy;
  all.hidden = !off.sw;
  all.classList.toggle('done', done && !busy);
  all.disabled = !done && !busy && !online;
  all.textContent = busy ? '下載中 ' + Math.floor((got + doing) / (got + left) * 100) + '%' : done ? '✓ 網站資料都下載好了' : '下載網站資料';
  $('offSum').textContent = done ? '已下載 ' + fmtMB(got) + '。' : (got ? '已下載 ' + fmtMB(got) + '，' : '') + (online ? '還要下載 ' + fmtMB(left) + '，建議連上 Wi-Fi 再下載。' : '現在沒有網路，有網路時才能下載。');
}
async function offGet(k) {
  if (off.dl[k] != null || off.has.has(k)) return;
  const files = sndFiles(k), total = sndBytes(k) || 1;
  off.dl[k] = 0; delete off.err[k]; offRender();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  let base = 0, last = 0;
  try {
    const c = await caches.open(SND_CACHE);
    for (const f of files) {
      const url = sndUrl(f);
      if (await c.match(url)) { base += SND_SIZE[f.split('?')[0]] || 0; continue; }
      // 自己存（x-hh-dl：sw.js 看到就不要再存一份）
      const res = await fetch(url, { headers: { 'x-hh-dl': '1' }, cache: 'no-store' });
      if (!res.ok) throw new Error('http ' + res.status);
      const rd = res.body.getReader(), parts = [];
      let got = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        parts.push(value); got += value.length;
        off.dl[k] = Math.min(.99, (base + got) / total);
        const now = performance.now();
        if (now - last > 150) { last = now; if (!$('offSheet').hidden) offRender(); }
      }
      const blob = new Blob(parts, { type: res.headers.get('content-type') || 'audio/mpeg' });
      await c.put(url, new Response(blob, { headers: { 'Content-Type': blob.type, 'Content-Length': String(blob.size) } }));
      base += got;
    }
    off.has.add(k);
  } catch (e) { off.err[k] = 1; }
  delete off.dl[k];
  offMark(); if (!$('offSheet').hidden) offRender();
}
async function offAllGet() {
  if (off.busy || !navigator.onLine || offKeys().every(k => off.has.has(k))) return;
  off.busy = true; offRender();
  for (const k of offKeys()) { if (!navigator.onLine) break; if (!off.has.has(k)) await offGet(k); }
  off.busy = false; offRender();
}
function offAction(a, b, e) {
  if (a === 'open') { setMenu(false); $('offSheet').hidden = false; offRender(); offCheck(); }
  else if (a === 'close') { if (e.target.closest('.sheet') && !e.target.closest('.install-ok')) return; $('offSheet').hidden = true; }
  else if (a === 'all') offAllGet();
  else if (a === 'install') { $('offSheet').hidden = true; installAction('open', e); }
}

// ---------- 加到手機桌面 ----------
let installEvt = null; // Android／電腦 Chrome 可以直接跳出安裝視窗
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; $('installSheet').hidden = true; });
function platform() {
  const u = navigator.userAgent || '';
  if (/Line\//i.test(u) || /FBAN|FBAV|Instagram/i.test(u)) return 'inapp';
  if (/iPhone|iPad|iPod/i.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(u)) return 'android';
  return 'desktop';
}
const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
function installInfo() {
  const p = platform();
  if (p === 'inapp') return ['目前在 LINE 或其他 App 裡開啟', ['點右上角或右下角的「⋯」或分享按鈕', '選「用預設瀏覽器開啟」或「在 Safari／Chrome 中開啟」', '在瀏覽器裡打開首頁最下面的「設定」，再點一次「加到手機桌面」']];
  if (p === 'ios') return ['iPhone／iPad（請用 Safari 開啟）', ['點畫面下方（或網址列旁）的分享按鈕：方框加向上箭頭', '往下滑，點「加入主畫面」', '點右上角「新增」，桌面就會出現好好呼吸的圖示']];
  if (p === 'android') return ['Android（建議用 Chrome 開啟）', installEvt ? ['點下方「立即加入」', '在跳出的視窗點「安裝」或「新增」'] : ['點右上角的「⋮」選單', '點「加到主畫面」或「安裝應用程式」', '點「新增」，桌面就會出現好好呼吸的圖示']];
  return ['電腦瀏覽器', installEvt ? ['點下方「立即加入」'] : ['手機打開這個網址後，點首頁最下面的「設定」，再點「加到手機桌面」', '電腦版 Chrome／Edge 可點網址列右側的安裝圖示']];
}
function installAction(a, e) {
  if (a === 'open') {
    setMenu(false);
    const [title, steps] = installInfo();
    $('installTitle').textContent = title;
    $('installSteps').innerHTML = '';
    steps.forEach((t, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="install-n"></span><span></span>';
      li.children[0].textContent = i + 1; li.children[1].textContent = t;
      $('installSteps').appendChild(li);
    });
    $('installGo').hidden = !installEvt;
    $('installSheet').hidden = false;
  } else if (a === 'close') {
    // 點視窗內容不關閉，只有點背景或「知道了」才關
    if (e.target.closest('.sheet') && !e.target.closest('.install-ok')) return;
    $('installSheet').hidden = true;
  } else if (a === 'prompt' && installEvt) {
    const ev = installEvt; installEvt = null;
    ev.prompt();
    ev.userChoice.finally(() => { $('installSheet').hidden = true; });
  }
}
// 已經從桌面圖示打開的話，就不顯示這個選項
$('installItem').hidden = isStandalone();

// ---------- 主題（首頁「設定」裡：淺色、深色、夜空、營火1、營火2（油畫）、營火3（影片）、燭光（影片）、螢火蟲、櫻花、脈輪1、脈輪2、中脈、仙女棒；顏色在 styles.css） ----------
// 白骨1～3 不再是主題（選單拿掉了），只當作白骨觀練習裡的三種動畫；下面和 styles.css 裡 bone1～3 的背景、顏色目前用不到
const THEMES = ['light', 'dark', 'night', 'fire', 'oil', 'vfire', 'candle', 'fireflies', 'sakura', 'chakra', 'chakra7', 'gold', 'senko', 'falls', 'stream', 'sea', 'bsun', 'bjelly', 'bturtle', 'bcave', 'space', 'aurora', 'city', 'milky', 'sun', 'fmist', 'ftree', 'frain'];
const DARK_THEMES = ['dark', 'night', 'fire', 'oil', 'vfire', 'candle', 'fireflies', 'chakra', 'chakra7', 'gold', 'senko', 'falls', 'stream', 'sea', 'bsun', 'bjelly', 'bturtle', 'bcave', 'space', 'aurora', 'city', 'milky', 'sun', 'fmist', 'ftree', 'frain'];
// 海洋、海底、外太空和森林的主題有直式、橫式兩支影片：畫面寬大於等於高就用橫式，轉方向時自動換（syncWide）
const WIDE_MQ = window.matchMedia ? window.matchMedia('(min-aspect-ratio: 1/1)') : null;
const WIDE_VID = { sea: 'assets/ocean/ocean', bsun: 'assets/seabed/rays', bjelly: 'assets/seabed/jelly', bturtle: 'assets/seabed/turtle', bcave: 'assets/seabed/cave', space: 'assets/space/earth', aurora: 'assets/space/aurora', city: 'assets/space/city', milky: 'assets/space/milky', sun: 'assets/space/sun', fmist: 'assets/forest/mist', ftree: 'assets/forest/canopy', frain: 'assets/forest/rain' };
function wideFile(k) { return WIDE_VID[k] + (WIDE_MQ && WIDE_MQ.matches ? '-l' : '-p'); }
const SKY = { vfire: "url('assets/video/fire3-poster.jpg')", falls: "url('assets/falls/falls-poster.jpg')", stream: "url('assets/stream/stream-poster.jpg')", fireflies: "url('assets/themes2/fireflies.jpg')", sakura: "url('assets/themes2/sakura-run.jpg')",  // 各畫面的背景圖
  chakra: 'linear-gradient(180deg,#191340 0%,#120e2e 48%,#0b0a1c 100%)', chakra7: 'linear-gradient(180deg,#110d28 0%,#0b0920 50%,#060512 100%)', gold: 'linear-gradient(180deg,#1f1327 0%,#150d1b 50%,#0c0910 100%)',
  bone1: 'linear-gradient(180deg,#0c131a 0%,#0a1016 60%,#070b10 100%)', bone2: 'radial-gradient(ellipse at 50% 42%,#f7f3ea 0%,#f3eee3 55%,#e9e1cf 100%)', bone3: 'linear-gradient(180deg,#17120e 0%,#120e0b 60%,#0d0a08 100%)',
  senko: 'linear-gradient(180deg,#14141d 0%,#131110 55%,#12100e 100%)', oil: 'linear-gradient(180deg,#132654 0%,#10203f 38%,#0e1424 62%,#120c0a 100%)' };
// 夜空：一次畫成一張完整的星空圖（銀河、小星、少數亮星光暈），當作背景圖
let _starUrl=null;let _starV=2;const starTex=()=>{if(_starUrl)return _starUrl;try{const W=480,H=1000,k=2,c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);let r=11;const R=()=>(r=(r*16807)%2147483647)/2147483647,G=()=>(R()+R()+R()+R()-2)/2;
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#000000');bg.addColorStop(1,'#000000');x.fillStyle=bg;x.fillRect(0,0,W,H);
  const ax=-60,ay=H*.92,bx=W+60,by=H*.08,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,band=t=>[ax+dx*t,ay+dy*t];
  const blob=(px,py,rad,col)=>{const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2);};
  const hs=(i,j,s)=>{let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
  const vn=(X,Y,s)=>{const i=Math.floor(X),j=Math.floor(Y),fx=X-i,fy=Y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hs(i,j,s),b=hs(i+1,j,s),c2=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c2-a)*v+(a-b-c2+d)*u*v;};
  const fbm=(X,Y,s)=>{let t=0,am=.5,f=1;for(let o=0;o<5;o++){t+=am*vn(X*f,Y*f,s+o);f*=2.03;am*=.5;}return t;};
  const GW=240,GH=Math.round(GW*H/W),gc=document.createElement('canvas');gc.width=GW;gc.height=GH;const gx=gc.getContext('2d'),im=gx.createImageData(GW,GH),MI=new Float32Array(GW*GH);
  for(let gy=0;gy<GH;gy++)for(let gp=0;gp<GW;gp++){const px=gp/GW*W,py=gy/GH*H,rx=px-ax,ry=py-ay,t=(rx*dx+ry*dy)/(len*len),d0=rx*nx+ry*ny;
    const d=d0-(fbm(t*3,7.3,40)-.5)*70,core=Math.exp(-Math.pow((t-.6)/.16,2)),wid=50+45*core;
    const prof=Math.exp(-(d*d)/(2*wid*wid)),along=.4+.6*Math.exp(-Math.pow((t-.55)/.35,2)),n=fbm(px/70,py/70,1),n2=fbm(px/20,py/20,9);
    let I=prof*along*Math.pow(n,2.2)*2.2*(.55+.9*n2)+core*Math.exp(-(d*d)/(2*30*30))*1.1*Math.pow(n,1.5)*1.6;
    const dn=fbm(px/40+3,py/40,20),lane=Math.exp(-Math.pow((d-4-(dn-.5)*50)/(16+22*core),2)),dust=Math.min(1,Math.max(0,(dn-.3)*2.2))*lane*Math.min(1,.35+t*1.4);
    I*=1-.95*dust;I*=1-Math.max(0,fbm(px/12,py/12,30)-.5)*prof*1.3;MI[gy*GW+gp]=I;
    const w=core,o=(gy*GW+gp)*4,v=Math.min(1,I);im.data[o]=Math.min(255,(150+110*w)*v);im.data[o+1]=Math.min(255,(165+50*w)*v);im.data[o+2]=Math.min(255,(235-75*w)*v);im.data[o+3]=255;}
  gx.putImageData(im,0,0);x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;x.globalAlpha=.38;x.filter='blur(1.5px)';x.drawImage(gc,0,0,W,H);x.filter='none';x.globalAlpha=.2;x.drawImage(gc,0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  const MIat=(px,py)=>MI[Math.min(GH-1,Math.max(0,Math.floor(py/H*GH)))*GW+Math.min(GW-1,Math.max(0,Math.floor(px/W*GW)))];
  const star=(px,py,m)=>{const tc=R(),col=tc<.12?'170,195,255':tc<.25?'205,220,255':tc<.85?'255,255,255':tc<.95?'255,236,200':'255,205,160',rad=.22+m*1.05,a=Math.min(1,.18+m*.9);x.fillStyle='rgba('+col+','+a.toFixed(2)+')';x.beginPath();x.arc(px,py,rad,0,Math.PI*2);x.fill();
    if(m>.8){blob(px,py,3+m*5,'rgba('+col+','+(0.25*m).toFixed(2)+')');if(m>.93){x.strokeStyle='rgba('+col+',.22)';x.lineWidth=.4;x.beginPath();x.moveTo(px-7,py);x.lineTo(px+7,py);x.moveTo(px,py-7);x.lineTo(px,py+7);x.stroke();}}};
  for(let j=0;j<1700;j++)star(R()*W,R()*H,Math.pow(R(),3.2));
  for(let j=0,m=0;j<400000&&m<26000;j++){const px=R()*W,py=R()*H;if(R()<Math.min(1,MIat(px,py)*1.6)){const a=.12+R()*.3,cc=R();x.fillStyle=cc<.3?'rgba(200,212,255,'+a.toFixed(2)+')':cc<.85?'rgba(255,255,255,'+a.toFixed(2)+')':'rgba(255,225,190,'+a.toFixed(2)+')';const z=R()<.8?.5:.8;x.fillRect(px,py,z,z);m++;}}
  for(let j=0,m=0;j<80000&&m<4000;j++){const px=R()*W,py=R()*H;if(R()<Math.min(1,MIat(px,py)*1.4)){star(px,py,Math.pow(R(),5)*.6);m++;}}
  for(let j=0;j<22;j++)star(R()*W,R()*H*.9,.85+R()*.15);
  _starUrl='url('+c.toDataURL('image/jpeg',.9)+')';}catch(e){_starUrl='none';}return _starUrl;};
function applyTheme() {
  const t = THEMES.includes(state.theme) ? state.theme : 'light', root = document.documentElement;
  if (t === 'light') delete root.dataset.theme; else root.dataset.theme = t;
  if (t === 'night') root.style.setProperty('--sky', starTex());
  else if (t === 'fire') root.style.setProperty('--sky', reducedMotion() ? "url('assets/warm/ember-v1.jpg')" : "url('assets/warm/ember-v1-plain.jpg')");
  else if (WIDE_VID[t]) root.style.setProperty('--sky', "url('" + wideFile(t) + "-poster.jpg')");
  else if (SKY[t]) root.style.setProperty('--sky', SKY[t]);
  else root.style.removeProperty('--sky');
  syncSparks();
  document.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b.dataset.themePick === t));
  const on = document.querySelector('[data-theme-pick].on'); $('themeCur').textContent = on ? on.textContent : '';
  if (typeof renderLit === 'function') renderLit();
}
document.querySelectorAll('[data-theme-pick]').forEach(b => b.addEventListener('click', () => {
  state.theme = b.dataset.themePick;
  save(); applyTheme();
}));

// ---------- 會動的主題背景：營火的火星、螢火蟲、櫻花瓣 ----------
// 只有一個畫布，跟著目前最上層的畫面（首頁或某個練習畫面）移動；換畫面時會接著動。切到別的 App 時瀏覽器會自動暫停。
// 手機開了「減少動態效果」：營火改用畫好火星的靜態背景；螢火蟲、櫻花只畫一張靜止的。
// 手機橫放（畫面矮）：和 styles.css 最後「手機橫放」那一段用同一個條件
const LAND_MQ = window.matchMedia ? window.matchMedia('(orientation: landscape) and (max-height: 560px)') : null;
// 電腦橫向：桌機、筆電的寬畫面（條件和 styles.css 最後「電腦橫向」那一段一樣，要改就一起改）
const DESK_MQ = window.matchMedia ? window.matchMedia('(min-width: 1000px) and (min-height: 561px)') : null;
function deskLand() { return !!(DESK_MQ && DESK_MQ.matches); }
// 電腦橫向：內容右邊空白處的正中間（從左邊算）。掛在旁邊的脈輪、中脈、仙女棒放這裡，不壓到格子
const deskEdge = (W, home) => W - Math.max(30, (W / 2 - (home ? 600 : 540)) / 2);
function landscape() { return !!(LAND_MQ && LAND_MQ.matches); }
// 電腦橫向：首頁右上角的「⋯」和「好好呼吸」同一條線，點點的右邊停在格子右邊往內 32（按鈕寬高 40，點點右邊本來就有 12 的空白）。手機用 styles.css 原本的位置
function deskDots() {
  if (!deskLand()) return;
  const m = $('menu'), P = m.parentElement.getBoundingClientRect(), T = document.querySelector('.title').getBoundingClientRect(), G = $('list').getBoundingClientRect();
  if (!T.height || !G.width) return;
  m.style.setProperty('--dk-top', Math.max(0, Math.round(T.top + T.height / 2 - P.top - 20)) + 'px');
  m.style.setProperty('--dk-right', Math.round(P.right - G.right + 20) + 'px');
}
addEventListener('resize', deskDots);
if (window.ResizeObserver) { const ro = new ResizeObserver(deskDots); [document.querySelector('.home'), document.querySelector('.title'), document.querySelector('.dk-cards'), $('list')].forEach(e => ro.observe(e)); }
deskDots();
function reducedMotion() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
const FX_OF = { fire: 'sparks', oil: 'oil', vfire: 'vscrim', falls: 'fscrim', stream: 'fscrim', sea: 'wscrim', bsun: 'dscrim', bjelly: 'dscrim', bturtle: 'dscrim', bcave: 'cscrim', space: 'wscrim', aurora: 'wscrim', city: 'sscrim', milky: 'wscrim', sun: 'sscrim', fmist: 'gscrim', ftree: 'gscrim', frain: 'wscrim', candle: 'candle', fireflies: 'fireflies', sakura: 'sakura', night: 'meteors', chakra: 'chakra', chakra7: 'chakra7', gold: 'goldbeam', bone1: 'bone1', bone2: 'bone2', bone3: 'bone3', senko: 'senko' };
const fx = { c: null, raf: 0, last: null, kind: null, st: null, w: 0, h: 0, drawn: null };
let brPhase = null;  // 練習時目前這一段（吸氣、閉氣或吐氣）什麼時候開始、有多長
// 練習時吸飽的程度 0～1：吸氣慢慢變 1、吐氣慢慢變 0、閉氣時維持；不在練習（或冰人呼吸）就是 null
function breathNow() {
  if (rc && !screens.rcRun.hidden && rc.br) { const u = Math.min(1, Math.max(0, ((rc.pAt || performance.now()) - rc.br.t0) / (rc.br.dur * 1000))); return rc.br.k === IN ? u : 1 - u; }
  if (!brPhase || screens.run.hidden || cur == null || EX[cur].id === 'wimhof') return null;
  const u = Math.min(1, Math.max(0, ((gPause0 || performance.now()) - brPhase.t0) / (brPhase.dur * 1000)));   // 暫停時停在原地
  return brPhase.k === IN ? u : brPhase.k === OUT ? 1 - u : (brPhase.prev === OUT ? 0 : 1);
}
// 光點、花瓣先畫好，之後每格直接貼上
const fxImgs = {};
function glowImg(key, n, stops) {
  if (fxImgs[key]) return fxImgs[key];
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  stops.forEach(([p, col]) => r.addColorStop(p, col)); g.fillStyle = r; g.fillRect(0, 0, n, n); return fxImgs[key] = c;
}
const sparkImg = () => glowImg('spark', 32, [[0, 'rgba(255,236,190,1)'], [.18, 'rgba(255,190,100,.95)'], [.42, 'rgba(255,120,40,.35)'], [1, 'rgba(255,90,20,0)']]);
const fireflyImg = () => glowImg('firefly', 64, [[0, 'rgba(255,255,220,1)'], [.12, 'rgba(226,250,140,.95)'], [.35, 'rgba(170,230,70,.35)'], [1, 'rgba(170,230,70,0)']]);
// 櫻花瓣：前端有個小缺口，靠花心那頭比較白
function petalImgs() {
  if (fxImgs.petals) return fxImgs.petals;
  const mk = (c0, c1) => {
    const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d');
    g.beginPath(); g.moveTo(20, 37); g.bezierCurveTo(8, 30, 3, 16, 12, 5); g.quadraticCurveTo(16, 4, 20, 10); g.quadraticCurveTo(24, 4, 28, 5); g.bezierCurveTo(37, 16, 32, 30, 20, 37); g.closePath();
    const r = g.createLinearGradient(20, 37, 20, 4); r.addColorStop(0, c0); r.addColorStop(1, c1); g.fillStyle = r; g.fill();
    g.strokeStyle = 'rgba(214,110,145,.35)'; g.lineWidth = .8; g.stroke(); return c;
  };
  return fxImgs.petals = [mk('#fff1f5', '#f7b3c8'), mk('#ffe9f0', '#f39cb8'), mk('#fff6f8', '#f8c4d4')];
}
const metImg = () => glowImg('meteor', 64, [[0, 'rgba(255,255,255,1)'], [.18, 'rgba(226,238,255,.85)'], [.45, 'rgba(150,185,255,.28)'], [1, 'rgba(120,160,255,0)']]);
// 流星：從右上往左下，尾巴隨飛行距離拉開
const newMet = (W, H) => {
  const R = Math.random, a = (152 + R() * 7) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a),
    x = W * (.45 + R() * .75), y = H * (-.1 + R() * .28), v = 430 + R() * 220,
    tx = dx < 0 ? (-60 - x) / (dx * v) : 99, ty = dy > 0 ? (H + 60 - y) / (dy * v) : 99;
  return { x, y, dx, dy, v, len: 80 + R() * 70, w: 1.1 + R() * .9, age: 0, trav: 0, life: Math.max(.5, Math.min(tx, ty)) + .25 };
};
// 會閃爍的星星：亮起來、停一下、暗下去，然後換個地方重來
const newTw = (W, H) => {
  const R = Math.random;
  return { x: R() * W, y: R() * H * .92, r: 1.5 + R() * 2.4, t: -R() * 10, up: .9 + R() * 1.3, hold: .25 + R() * .7, dn: 1 + R() * 1.6, gap: 5 + R() * 9 };
};
const twA = w => {
  if (w.t < 0) return 0;
  if (w.t < w.up) return w.t / w.up;
  const b = w.t - w.up; if (b < w.hold) return 1;
  const c = b - w.hold; return c < w.dn ? 1 - c / w.dn : 0;
};
// 飛碟：慢慢橫越，幾秒後突然加速竄走，後面拖一道彩虹
const newUfo = (W, H) => {
  const R = Math.random, dir = R() < .5 ? 1 : -1;
  return { dir, x: dir > 0 ? -50 : W + 50, y0: H * (.08 + R() * .17), y: 0, v: 16 + R() * 14, s: 11 + R() * 5, t: 0, cruise: 5 + R() * 7, out: false, outT: 0, a: 0, sp: 0 };
};
const RB = ['rgba(255,95,109,', 'rgba(255,163,108,', 'rgba(255,224,102,', 'rgba(125,223,143,', 'rgba(111,200,255,', 'rgba(176,139,255,'];
function drawUfo(g, u, t) {
  const s = u.s, d = u.dir; g.save(); g.translate(u.x, u.y);
  const L = Math.min(250, s * 2 + (u.sp || 0) * .34);
  if (L > s * 2.2) {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const o = (i - 2.5) * s * .15, x0 = -d * s * .85, x1 = -d * L, gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, RB[i] + (.55 * u.a).toFixed(3) + ')'); gr.addColorStop(.45, RB[i] + (.3 * u.a).toFixed(3) + ')'); gr.addColorStop(1, RB[i] + '0)');
      g.strokeStyle = gr; g.lineWidth = s * .14; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, o); g.bezierCurveTo(x0 + (x1 - x0) * .4, o * 1.25, x0 + (x1 - x0) * .7, o * 1.6, x1, o * 2); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }
  g.globalCompositeOperation = 'lighter';
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, s * 2.4);
  gl.addColorStop(0, 'rgba(150,220,255,' + (.2 * u.a).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(120,180,255,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(0, 0, s * 2.4, 0, 6.2832); g.fill();
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = u.a; g.fillStyle = '#101d28'; g.strokeStyle = 'rgba(175,218,255,.8)'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(0, 0, s, s * .28, 0, 0, 6.2832); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -s * .04, s * .46, s * .34, 0, Math.PI, 0); g.fill(); g.stroke();
  for (let i = -1; i <= 1; i++) {
    const bl = .3 + .7 * Math.pow(Math.sin(t * 3.2 + i * 2.1), 2);
    g.fillStyle = 'rgba(255,' + Math.round(198 + 45 * bl) + ',140,' + (bl * u.a).toFixed(3) + ')';
    g.beginPath(); g.arc(i * s * .52, s * .2, s * .1, 0, 6.2832); g.fill();
  }
  g.globalAlpha = 1; g.restore();
}
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
// 脈輪、中脈兩個主題：首頁的中脈放在右邊不擋到練習名稱，練習畫面放在呼吸圖形正中間；「吸氣」和數字後面的光淡掉，字才清楚
const C7S=['244,134,146','246,172,118','242,214,134','146,210,170','136,192,236','156,160,238','206,180,248'];
const ezC=u=>u*u*(3-2*u);
const glowC=(g,x,y,r,col,a,mid)=>{if(a<=.002)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+col+','+a.toFixed(3)+')');gr.addColorStop(mid||.4,'rgba('+col+','+(a*.4).toFixed(3)+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);};
const chLay=(st,W,H,beam)=>{const l=st.lay||{},v=l.vis;
  if(v){const top=96,bot=H-110,vc=v.y+v.h/2,hh=Math.min(v.h,260),cb=l.clear&&l.clear.length?Math.max(...l.clear.map(r=>r.y+r.h)):vc+hh/2+90,root=Math.min(bot-6,cb+70),crown=top+8,throat=vc-hh*.34;
    return {run:true,x:v.x+v.w/2,top,bot:beam?bot+6:bot,k:1,clear:l.clear,ys:[root,Math.min(root-34,cb+28),vc+hh*.34,vc,throat,(crown+throat)/2,crown]};}
  const x=deskLand()?deskEdge(W,l.home):W/2+fxColW(W)/2-54,top=132,bot=beam?H+10:H-30,ys=[];for(let i=0;i<7;i++)ys.push(bot-(beam?40:18)+(top+10-(bot-(beam?40:18)))*i/6);
  return {run:false,x,top,bot,k:l.home===false?0:1,ys};};
const fxClear=(g,rs)=>{(rs||[]).forEach(r=>fxClear1(g,r));};
const fxClear1=(g,r)=>{if(!r)return;g.save();g.globalCompositeOperation='destination-out';g.translate(r.x+r.w/2,r.y+r.h/2);g.scale(Math.max(r.w/2+60,110)/80,(r.h/2+16)/80);
  const gr=g.createRadialGradient(0,0,0,0,0,80);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(.6,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(-80,-80,160,160);g.restore();};
let _chDot=null;const chDot=()=>{if(_chDot)return _chDot;const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d'),r=g.createRadialGradient(12,12,0,12,12,12);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(210,190,255,.75)');r.addColorStop(1,'rgba(210,190,255,0)');g.fillStyle=r;g.fillRect(0,0,24,24);return _chDot=c;};
let _gbDot=null;const gbDot=()=>{if(_gbDot)return _gbDot;const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d'),r=g.createRadialGradient(12,12,0,12,12,12);r.addColorStop(0,'rgba(255,246,220,1)');r.addColorStop(.3,'rgba(255,186,90,.75)');r.addColorStop(1,'rgba(255,186,90,0)');g.fillStyle=r;g.fillRect(0,0,24,24);return _gbDot=c;};
let _gbBeam=null;const gbBeam=()=>{if(_gbBeam)return _gbBeam;const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),im=g.createImageData(64,256);
  for(let y=0;y<256;y++)for(let x=0;x<64;x++){const d=(x-31.5)/13,v=y/255,a=Math.exp(-d*d)*Math.min(1,v*8,(1-v)*10),i=(y*64+x)*4;im.data[i]=255;im.data[i+1]=196;im.data[i+2]=110;im.data[i+3]=Math.round(a*255);}
  g.putImageData(im,0,0);return _gbBeam=c;};
// ---------- 白骨觀主題（白骨1 月白、白骨2 白描、白骨3 燭光）----------
// 左腳的前半段：五根腳趾和前腳掌（低頭看自己的左腳，大拇趾在右邊）。只有大拇趾會撥開：皮、肉、筋膜從趾尖沿著中線一層層往兩邊撥開，
// 只撥開前兩節，到第三節停住，撥開後不再合回去；露出的白骨會發亮。只有要撥開的大拇趾是亮的，其他腳趾和前腳掌偏暗
// 首頁右邊放一隻整隻稍暗的左腳；練習和聆聽時大拇趾在呼吸圖形／畫面的正中間。設定頁可以選「自動撥皮肉」或「直接露出骨頭」（所有練習共用）
const BONE = { bone1: 'moon', bone2: 'ink', bone3: 'candle' };
// 白骨觀主題：左腳的大拇趾（腳趾朝上，像低頭看自己的腳），皮、肉、筋膜三層從趾尖往腳背一層層剝除，最後只剩骨頭
// 座標：趾尖 y=0，往下到腳背 y≈1.2；x=0 是中線。S＝1 個單位的像素
function bnSm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function bnEz(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
// 大拇趾的寬度（一半）：趾尖圓、趾間關節稍微收、往腳背慢慢變寬
function bnHw(y) {
  var cap = .23;
  if (y < cap) { var u = (cap - y) / cap; return .275 * Math.sqrt(Math.max(0, 1 - u * u)); }
  return .275 - .024 * Math.exp(-Math.pow((y - .5) / .12, 2)) + .065 * bnSm(.66, 1.15, y);
}
// 中線：趾尖稍微往外側（左邊）偏，像真的大拇趾
function bnCx(y) { return -.035 * Math.pow(Math.max(0, 1 - y), 2); }
// 一層的外形：d 是往內縮的距離（皮 0、肉 .035、筋膜 .075）
function bnLayerPath(g, X, Y, S, d, y1, keep) {
  var L = [], R = [], y;
  for (y = 0; y <= y1; y += .01) {
    var w = bnHw(y) - d; if (w <= 0) continue;
    var wl = w * (.94 + .03 * bnSm(.4, .8, y));
    L.push([X + (bnCx(y) - wl) * S, Y + y * S]); R.push([X + (bnCx(y) + w) * S, Y + y * S]);
  }
  if (!L.length) return;
  if (!keep) g.beginPath(); g.moveTo(L[0][0], L[0][1]);
  for (var i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]);
  for (i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath();
}
// 整隻左腳的前半段：五根腳趾和前腳掌（低頭看自己的左腳：大拇趾在右邊，四根小腳趾往左排），只有大拇趾會撥開
// 大拇趾自己的三層只畫到趾根（y≈.86，撥開也停在這裡）；再往下是前腳掌，和其他腳趾一起畫，蓋住第三節
var BN_FOOT = true, BN_WEB = .86;
var BN_Y1 = BN_FOOT ? 1.02 : 1.32, BN_F0 = BN_FOOT ? .86 : .98, BN_F1 = BN_FOOT ? .99 : 1.24;
// 四根小腳趾：[中線 x, 半寬, 趾尖 y, 根部 y, 往內彎]
var BN_TOES = [[-.47, .14, .13, .8, 0], [-.79, .135, .24, .86, .02], [-1.09, .128, .36, .92, .05], [-1.36, .12, .5, .99, .1]];
var BN_FOOTST = { moon: ['#c9a691', 'rgba(255,232,214,.45)', .8, 'rgba(245,225,215,.4)'], ink: ['#ead6c0', 'rgba(80,58,40,.55)', 1.2, 'rgba(255,250,244,.75)'], candle: ['rgba(255,206,160,.16)', 'rgba(255,214,160,.72)', 1.4, null] };
// 大拇趾的輪廓線：整隻腳時兩側都只畫到趾根，下面接前腳掌的輪廓
function bnOutline(x, X, Y, S, d, y1) {
  if (!BN_FOOT) { bnLayerPath(x, X, Y, S, d, y1); x.stroke(); return; }
  var L = [], R = [], y;
  for (y = 0; y <= BN_WEB + .04; y += .01) { var w = bnHw(y) - d; if (w <= 0) continue; var wl = w * (.94 + .03 * bnSm(.4, .8, y)); L.push([X + (bnCx(y) - wl) * S, Y + y * S]); R.push([X + (bnCx(y) + w) * S, Y + y * S]); }
  if (!R.length) return;
  x.beginPath(); x.moveTo(L[L.length - 1][0], L[L.length - 1][1]);
  for (var i = L.length - 2; i >= 0; i--) x.lineTo(L[i][0], L[i][1]);
  for (i = 0; i < R.length; i++) x.lineTo(R[i][0], R[i][1]);
  x.stroke();
}
// 前腳掌和四根小腳趾的外形。回傳：填色用的封閉路徑已建好；另外給兩段要描邊的線（外側＋腳趾、內側）
function bnFootPath(g, X, Y, S) {
  var P = function (x, y) { return [X + x * S, Y + y * S]; }, A = [P(-1.42, 1.78), P(-1.48, 1.45), P(-1.5, 1.15)], B = [];
  for (var i = BN_TOES.length - 1; i >= 0; i--) {
    var t = BN_TOES[i], c = t[0], hw = t[1], tip = t[2], base = t[3], tl = t[4], cap = hw * 1.3, y;
    var wAt = function (y) { return hw * (1 + .14 * bnSm(base - .28, base, y)); }, cx = function (y) { return c + tl * (y - base); };
    for (y = base; y >= tip + cap; y -= .02) A.push(P(cx(y) - wAt(y), y));
    for (var a = Math.PI; a >= -1e-6; a -= Math.PI / 16) { var yy = tip + cap - Math.sin(a) * cap; A.push(P(cx(yy) + Math.cos(a) * hw, yy)); }
    for (y = tip + cap; y <= base - .03; y += .02) A.push(P(cx(y) + wAt(y), y));
  }
  A.push(P(bnCx(BN_WEB) - (bnHw(BN_WEB)) * .97, BN_WEB));
  // 大拇趾的趾根到腳背：沿著大拇趾的內側往下
  for (var yb = BN_WEB; yb <= 1.78; yb += .02) B.push(P(bnCx(Math.min(yb, 1.2)) + bnHw(Math.min(yb, 1.2)), yb));
  g.beginPath(); g.moveTo(A[0][0], A[0][1]);
  for (var j = 1; j < A.length; j++) g.lineTo(A[j][0], A[j][1]);
  for (j = 0; j < B.length; j++) g.lineTo(B[j][0], B[j][1]);
  g.closePath();
  return [A, B];
}
// 畫四根小腳趾和前腳掌（大拇趾趾根以上空著，撥開時下面才不會是皮）。dim＝偏暗的程度 0–1；veil＝偏暗用的顏色（不給就照主題）
var BN_DIM = { moon: 'rgba(6,10,14,.62)', ink: 'rgba(243,238,227,.62)', candle: 'rgba(12,9,7,.64)' };
var BN_UNDER = { candle: 'rgba(16,12,9,.92)' };
function bnFoot(g, k, X, Y, S, dim, off, veil) {
  if (!BN_FOOT) return;
  var mk = function (n) { var c = off[n]; if (!c) c = off[n] = document.createElement('canvas'); if (c.width !== off.width || c.height !== off.height) { c.width = off.width; c.height = off.height; } return c; };
  var c = mk('__foot'), x = c.getContext('2d'), d = off.__d, fs = BN_FOOTST[k];
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(d, 0, 0, d, 0, 0);
  x.save();
  x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); bnLayerPath(x, X, Y, S, 0, BN_WEB, true); x.clip('evenodd');
  var L = bnFootPath(x, X, Y, S); x.fillStyle = fs[0]; x.fill();
  x.strokeStyle = fs[1]; x.lineWidth = fs[2];
  L.forEach(function (pts) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j < pts.length; j++) x.lineTo(pts[j][0], pts[j][1]); x.stroke(); });
  // 小腳趾的趾甲
  BN_TOES.forEach(function (t) {
    var cx = X + (t[0] + t[4] * (t[2] + t[1] * .9 - t[3])) * S, cy = Y + (t[2] + t[1] * .9) * S;
    x.beginPath(); x.ellipse(cx, cy, t[1] * .62 * S, t[1] * .6 * S, 0, 0, 6.2832);
    if (fs[3]) { x.fillStyle = fs[3]; x.fill(); }
    if (k !== 'moon') { x.strokeStyle = fs[1]; x.lineWidth = k === 'ink' ? .8 : .9; x.globalAlpha = .7; x.stroke(); x.globalAlpha = 1; }
  });
  // 燭光的皮是半透明的：偏暗時在下面墊一層暗色，第三節（蹠骨）才不會從前腳掌透出亮光
  if (dim > 0 && BN_UNDER[k]) { x.globalCompositeOperation = 'destination-over'; bnFootPath(x, X, Y, S); x.fillStyle = BN_UNDER[k]; x.globalAlpha = dim; x.fill(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  x.restore();
  x.globalCompositeOperation = 'destination-out';
  // 往腳踝淡出
  var fo = x.createLinearGradient(0, Y + 1.36 * S, 0, Y + 1.7 * S); fo.addColorStop(0, 'rgba(0,0,0,0)'); fo.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = fo; x.fillRect(-1e4, Y + 1.36 * S, 2e4, 1e4);
  // 偏暗：只有要撥開的大拇趾（前兩節）是亮的，其他腳趾和前腳掌整片蓋一層和背景相近的顏色（不是變透明，第三節才不會透出來）
  if (dim > 0) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = veil || BN_DIM[k]; x.globalAlpha = dim; x.fillRect(-1e4, -1e4, 2e4, 2e4); x.globalAlpha = 1; }
  x.globalCompositeOperation = 'source-over';
  g.drawImage(c, 0, 0, c.width / d, c.height / d);
}
// 骨頭：遠節趾骨、近節趾骨、第一蹠骨（往腳背淡出）
var BN_BONES = [
  // [上端 y, 下端 y, [[y, 半寬]...], 上端凸出, 下端凸出]
  [.075, .395, [[.08, .062], [.1, .094], [.14, .09], [.2, .068], [.27, .078], [.34, .122], [.385, .138]], .02, -.01],
  [.43, .79, [[.44, .1], [.47, .126], [.52, .108], [.6, .08], [.68, .086], [.74, .124], [.78, .152]], .02, -.014],
  [.83, 1.22, [[.84, .132], [.88, .172], [.95, .142], [1.02, .112], [1.12, .1], [1.22, .1]], .03, 0]
];
function bnBonePath(g, X, Y, S, b) {
  var pts = b[2], top = b[0], bot = b[1], L = [], R = [];
  function hwAt(y) {
    if (y <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) if (y <= pts[i][0]) { var a = pts[i - 1], c = pts[i], u = (y - a[0]) / (c[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (c[1] - a[1]) * u; }
    return pts[pts.length - 1][1];
  }
  for (var y = top; y <= bot + 1e-6; y += .008) { var w = hwAt(y), cx = bnCx(y); L.push([X + (cx - w) * S, Y + y * S]); R.push([X + (cx + w) * S, Y + y * S]); }
  g.beginPath();
  var tc = bnCx(top);
  g.moveTo(L[0][0], L[0][1]);
  g.quadraticCurveTo(X + tc * S, Y + (top - b[3] * 2) * S, R[0][0], R[0][1]);
  for (var i = 1; i < R.length; i++) g.lineTo(R[i][0], R[i][1]);
  var bc = bnCx(bot);
  g.quadraticCurveTo(X + bc * S, Y + (bot - b[4] * 2) * S, L[L.length - 1][0], L[L.length - 1][1]);
  for (i = L.length - 2; i >= 0; i--) g.lineTo(L[i][0], L[i][1]);
  g.closePath();
}
// 趾甲（只在皮那一層）
function bnNailPath(g, X, Y, S) {
  var L = [], R = [], y;
  for (y = .05; y <= .27; y += .01) { var w = Math.min(.165, bnHw(y) - .06) * (1 - .25 * bnSm(.18, .27, y)); if (w <= 0) continue; L.push([X + (bnCx(y) - w * .95) * S, Y + y * S]); R.push([X + (bnCx(y) + w) * S, Y + y * S]); }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]);
  for (var i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]);
  g.bezierCurveTo(L[L.length - 1][0], Y + .33 * S, R[R.length - 1][0], Y + .33 * S, R[R.length - 1][0], R[R.length - 1][1]);
  for (i = R.length - 2; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath();
}
// 三種畫法
var BN_ST = {
  moon: { bone: ['#ffffff', '#e7e6e1'], boneLine: 'rgba(255,255,255,.0)', glow: 'rgba(214,232,255,.75)', glowA: .9,
    layer: [['#c9a691', 'rgba(255,232,214,.45)'], ['#a0707a', 'rgba(240,180,186,.38)'], ['rgba(170,192,214,.5)', 'rgba(232,242,252,.5)']],
    nail: 'rgba(245,225,215,.45)', edge: '255,255,255', fade: 'rgba(5,9,13,1)' },
  ink: { bone: ['#ffffff', '#f5f0e6'], boneLine: 'rgba(52,44,36,.72)', glow: 'rgba(0,0,0,.12)', glowA: 0,
    layer: [['#ead6c0', 'rgba(80,58,40,.55)'], ['#e2bcb2', 'rgba(120,62,50,.42)'], ['rgba(200,212,218,.72)', 'rgba(70,86,96,.42)']],
    nail: 'rgba(255,250,244,.75)', edge: '120,90,60', fade: 'rgba(243,238,227,1)' },
  candle: { bone: ['#fffbf2', '#f2e3c8'], boneLine: 'rgba(255,236,200,.0)', glow: 'rgba(255,196,120,.65)', glowA: .85,
    layer: [['rgba(255,206,160,.16)', 'rgba(255,214,160,.72)'], ['rgba(255,176,130,.14)', 'rgba(255,190,140,.6)'], ['rgba(255,232,205,.1)', 'rgba(255,230,200,.5)']],
    nail: null, edge: '255,220,170', fade: 'rgba(21,17,13,1)' }
};
var BN_D = [0, .036, .078];
// 畫一層（還沒剝的部分）。p＝剝除進度 0–1：從趾尖往腳背剝，剝開的邊緣有一道淡淡的光
function bnLayer(g, k, i, X, Y, S, p, cvs) {
  var st = BN_ST[k], c = cvs, x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
  x.setTransform(c.__d, 0, 0, c.__d, 0, 0);
  if (k === 'candle') {
    // 燭光：不畫皮肉，只畫三條輪廓線；剝的時候輪廓往骨頭收、慢慢淡掉
    bnLayerPath(x, X, Y, S, BN_D[i], BN_Y1);
    x.fillStyle = st.layer[i][0]; x.fill();
    x.strokeStyle = st.layer[i][1]; x.lineWidth = i === 0 ? 1.4 : 1; x.setLineDash(i === 2 ? [3, 4] : []); bnOutline(x, X, Y, S, BN_D[i], BN_Y1); x.setLineDash([]);
  } else {
    bnLayerPath(x, X, Y, S, BN_D[i], BN_Y1);
    var gr = x.createLinearGradient(X - .3 * S, 0, X + .3 * S, 0);
    gr.addColorStop(0, st.layer[i][0]); gr.addColorStop(.55, st.layer[i][0]); gr.addColorStop(1, st.layer[i][0]);
    x.fillStyle = gr; x.fill();
    if (k === 'ink') { x.strokeStyle = st.layer[i][1]; x.lineWidth = i === 0 ? 1.3 : .9; bnOutline(x, X, Y, S, BN_D[i], BN_Y1); }
    else { x.strokeStyle = st.layer[i][1]; x.lineWidth = .8; bnOutline(x, X, Y, S, BN_D[i], BN_Y1); }
    if (i === 0 && st.nail) { bnNailPath(x, X, Y, S); x.fillStyle = st.nail; x.fill(); if (k === 'ink') { x.strokeStyle = 'rgba(80,58,40,.5)'; x.lineWidth = .9; x.stroke(); } }
    if (i === 2) {
      // 筋膜：幾條順著腳趾的細線（伸趾肌腱）
      x.save(); bnLayerPath(x, X, Y, S, BN_D[2], BN_Y1); x.clip();
      x.strokeStyle = st.layer[2][1]; x.lineWidth = .7;
      [-.11, -.05, 0, .05, .11].forEach(function (o, j) { x.globalAlpha = j === 2 ? 1 : .6; x.beginPath(); for (var y = .06; y <= 1.18; y += .02) { var xx = X + (bnCx(y) + o * (bnHw(y) / .3)) * S; if (y === .06) x.moveTo(xx, Y + y * S); else x.lineTo(xx, Y + y * S); } x.stroke(); });
      x.globalAlpha = 1; x.restore();
    }
    if (i === 1) {
      // 肉：淡淡的紋理
      x.save(); bnLayerPath(x, X, Y, S, BN_D[1], BN_Y1); x.clip();
      x.strokeStyle = st.layer[1][1]; x.globalAlpha = .35; x.lineWidth = .6;
      for (var j = 0; j < 9; j++) { var o = -.22 + j * .055; x.beginPath(); for (var y = .03; y <= 1.18; y += .03) { var xx = X + (bnCx(y) + o * (bnHw(y) / .3) + .006 * Math.sin(y * 20 + j)) * S; if (y === .03) x.moveTo(xx, Y + y * S); else x.lineTo(xx, Y + y * S); } x.stroke(); }
      x.globalAlpha = 1; x.restore();
    }
  }
  // 往腳背淡出
  x.globalCompositeOperation = 'destination-out';
  var f0 = BN_FOOT && i > 0 ? .76 : BN_F0, f1 = BN_FOOT && i > 0 ? .86 : BN_F1;
  var fo = x.createLinearGradient(0, Y + f0 * S, 0, Y + f1 * S); fo.addColorStop(0, 'rgba(0,0,0,0)'); fo.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = fo; x.fillRect(-1e4, Y + f0 * S, 2e4, 1e4);
  x.globalCompositeOperation = 'source-over';
  if (p <= 0) { g.drawImage(c, 0, 0, c.width / c.__d, c.height / c.__d); return; }
  bnSplit(g, k, i, X, Y, S, p, c);
}
// 撥開：從趾尖沿著中線裂開，左右兩半往外翻開（外側不動、往外收、再往外拉一點），裂口一路往腳背延伸；
// 翻開的邊緣有一道內面的顏色，底下那層靠近邊緣有一點陰影，看起來是一層一層被撥開
var BN_FOLD = {
  moon: [['rgba(255,236,224,.85)', 'rgba(0,0,0,.42)'], ['rgba(246,196,204,.75)', 'rgba(0,0,0,.36)'], ['rgba(240,248,255,.7)', 'rgba(0,0,0,.26)']],
  ink: [['rgba(70,50,35,.7)', 'rgba(90,64,40,.16)'], ['rgba(110,56,46,.6)', 'rgba(110,56,46,.14)'], ['rgba(60,78,88,.55)', 'rgba(60,78,88,.12)']],
  candle: [['rgba(255,226,180,.85)', 'rgba(0,0,0,.1)'], ['rgba(255,200,160,.75)', 'rgba(0,0,0,.08)'], ['rgba(255,236,210,.65)', 'rgba(0,0,0,.06)']]
};
var BN_STOP = .92;   // 裂口最後停在 y≈.86（第二節和第三節之間）
function bnSplit(g, k, i, X, Y, S, p, c) {
  // 裂口從趾尖往下，只撥開前兩節，到第三節（連著腳背那一段）上緣就停住；撥開後不再合回去
  var d = c.__d, front = -.06 + BN_STOP * bnEz(p), step = 2, eL = [], eR = [], yEnd = 1.34 * S;
  // 先在另一張畫布上拼好（不透明地拼，接縫才不會有條紋），最後整張用同一個透明度畫上去
  var T = c.__tmp, t = T.getContext('2d');
  t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, T.width, T.height); t.setTransform(d, 0, 0, d, 0, 0);
  var Y0 = Math.round(Y), py, lastY = 0;
  for (py = 0; py < yEnd; py += step) {
    var y = py / S;
    if (y >= front) break;
    lastY = py + step;
    var w = bnHw(y) - BN_D[i]; if (w <= 0) continue;
    var u = bnEz((front - y) / .1), sx = 1 - .9 * u, sh = .06 * S * u;
    var cx = X + bnCx(y) * S, xl = cx - w * (.94 + .03 * bnSm(.4, .8, y)) * S - 3, xr = cx + w * S + 3, yy = Y0 + py;
    var wL = cx - xl, wR = xr - cx;
    // 左半邊：外側不動、往外收；右半邊一樣
    t.drawImage(c, xl * d, yy * d, wL * d, step * d, xl - sh, yy, wL * sx, step);
    t.drawImage(c, cx * d, yy * d, wR * d, step * d, xr + sh - wR * sx, yy, wR * sx, step);
    if (u > .03) { eL.push([xl - sh + wL * sx, yy + step / 2]); eR.push([xr + sh - wR * sx, yy + step / 2]); }
  }
  // 還沒裂開的部分一次畫
  var y1 = Y0 + lastY;
  if (y1 * d < c.height) t.drawImage(c, 0, y1 * d, c.width, c.height - y1 * d, 0, y1, c.width / d, c.height / d - y1);
  // 翻開的邊緣（內面的顏色）和底下那層的陰影
  var f = BN_FOLD[k][i];
  if (f[0] && eL.length > 1) {
    [eL, eR].forEach(function (E, side) {
      var dir = side ? -1 : 1;
      t.save();
      t.globalCompositeOperation = 'destination-over';
      t.strokeStyle = f[1]; t.lineWidth = k === 'ink' ? 5 : 7; t.filter = 'blur(3px)'; t.lineCap = 'round';
      t.beginPath(); E.forEach(function (q, j) { var x = q[0] + dir * 4; if (j) t.lineTo(x, q[1]); else t.moveTo(x, q[1]); }); t.stroke();
      t.filter = 'none'; t.globalCompositeOperation = 'source-over';
      t.strokeStyle = f[0]; t.lineWidth = k === 'ink' ? 1.1 : 1.8;
      t.beginPath(); E.forEach(function (q, j) { if (j) t.lineTo(q[0], q[1]); else t.moveTo(q[0], q[1]); }); t.stroke();
      t.restore();
    });
  }
  g.drawImage(T, 0, 0, T.width / d, T.height / d);
}
// 骨頭；pulse 0–1 讓光慢慢亮暗
function bnBone(g, k, X, Y, S, a, pulse) {
  var st = BN_ST[k];
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  if (st.glowA) {
    var gl = g.createRadialGradient(X, Y + .55 * S, 0, X, Y + .55 * S, .75 * S);
    var ga = st.glowA * (.35 + .3 * (pulse || 0));
    gl.addColorStop(0, st.glow.replace(/[\d.]+\)$/, (ga * .55).toFixed(3) + ')')); gl.addColorStop(.5, st.glow.replace(/[\d.]+\)$/, (ga * .18).toFixed(3) + ')')); gl.addColorStop(1, st.glow.replace(/[\d.]+\)$/, '0)'));
    g.save(); g.translate(X, Y + .55 * S); g.scale(.62, 1); g.translate(-X, -(Y + .55 * S)); g.fillStyle = gl; g.fillRect(X - S, Y - .3 * S, 2 * S, 1.8 * S); g.restore();
  }
  BN_BONES.forEach(function (b, j) {
    bnBonePath(g, X, Y, S, b);
    var gr = g.createLinearGradient(X - .2 * S, 0, X + .2 * S, 0); gr.addColorStop(0, st.bone[1]); gr.addColorStop(.42, st.bone[0]); gr.addColorStop(1, st.bone[1]);
    g.fillStyle = gr;
    if (st.glowA) { g.shadowColor = st.glow; g.shadowBlur = 10 + 10 * (pulse || 0); }
    else { g.shadowColor = 'rgba(60,45,30,.18)'; g.shadowBlur = 6; g.shadowOffsetY = 2; }
    g.fill(); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    if (st.boneLine && k === 'ink') { g.strokeStyle = st.boneLine; g.lineWidth = 1.1; g.stroke(); }
    // 骨頭上的一點紋理
    g.save(); bnBonePath(g, X, Y, S, b); g.clip();
    g.strokeStyle = k === 'ink' ? 'rgba(60,50,40,.16)' : 'rgba(150,140,125,.22)'; g.lineWidth = .7;
    var mid = (b[0] + b[1]) / 2; g.beginPath(); g.moveTo(X + (bnCx(mid) - .015) * S, Y + (b[0] + .04) * S); g.quadraticCurveTo(X + (bnCx(mid) + .02) * S, Y + mid * S, X + (bnCx(mid) - .01) * S, Y + (b[1] - .04) * S); g.stroke();
    g.restore();
  });
  // 蹠骨往腳背淡出
  g.globalCompositeOperation = 'destination-out';
  var b0 = BN_FOOT ? 1.08 : .98, b1 = BN_FOOT ? 1.24 : 1.2;
  var fo = g.createLinearGradient(0, Y + b0 * S, 0, Y + b1 * S); fo.addColorStop(0, 'rgba(0,0,0,0)'); fo.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = fo; g.fillRect(X - .4 * S, Y + b0 * S, .8 * S, .4 * S);
  g.globalCompositeOperation = 'source-over';
  g.restore();
}
// 完整的一幀：ph＝剝除進度 0–3（0 皮還在、1 皮剝完、2 肉剝完、3 只剩骨頭）
function bnToe(g, k, X, Y, S, ph, pulse, layerCanvas, boneA, dim) {
  // 骨頭畫在自己的一層，避免「往腳背淡出」把底下的背景也挖掉
  var bc = layerCanvas.__bone, bx = bc.getContext('2d');
  bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, bc.width, bc.height); bx.setTransform(bc.__d, 0, 0, bc.__d, 0, 0);
  bnBone(bx, k, X, Y, S, 1, pulse);
  g.globalAlpha = boneA == null ? 1 : boneA; g.drawImage(bc, 0, 0, bc.width / bc.__d, bc.height / bc.__d); g.globalAlpha = 1;
  bnFoot(g, k, X, Y, S, dim == null ? 1 : dim, layerCanvas);
  for (var i = 2; i >= 0; i--) bnLayer(g, k, i, X, Y, S, Math.max(0, Math.min(1, ph - i)), layerCanvas);
  // 撥開後露出的前兩節白骨再亮一點：筋膜撥開時慢慢亮起來（燭光一開始就透出來，跟著撥開慢慢變亮）
  bnBloom(g, k, X, Y, S, k === 'candle' ? .35 + .65 * bnEz(ph / 3) : bnEz(ph - 2), pulse);
}
var BN_GLOW = { moon: '214,232,255', candle: '255,204,140', ink: '255,255,255' };
function bnBloom(g, k, X, Y, S, r, pulse) {
  if (r <= 0) return;
  var c = BN_GLOW[k], pl = .75 + .25 * (pulse || 0), cy = Y + .42 * S;
  g.save();
  // 只在撥開的範圍（前兩節）裡亮，第三節還包著皮肉，不讓光蓋上去
  g.beginPath(); g.rect(X - S, Y - .4 * S, 2 * S, 1.2 * S); g.clip();
  if (k === 'ink') {
    // 白描：在米色的紙上，骨頭四周暈出一圈白光，再把骨頭和墨線重畫在最上面，看起來更白、更亮
    [50, 30, 14].forEach(function (b) {
      [0, 1].forEach(function (j) { bnBonePath(g, X, Y, S, BN_BONES[j]); g.shadowColor = 'rgba(255,255,255,' + (r * pl).toFixed(3) + ')'; g.shadowBlur = b; g.fillStyle = '#ffffff'; g.fill(); });
    });
    g.shadowColor = 'transparent'; g.shadowBlur = 0;
    [0, 1].forEach(function (j) {
      var b = BN_BONES[j]; bnBonePath(g, X, Y, S, b);
      var gr = g.createLinearGradient(X - .2 * S, 0, X + .2 * S, 0); gr.addColorStop(0, '#f7f3ea'); gr.addColorStop(.45, '#ffffff'); gr.addColorStop(1, '#f7f3ea');
      g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(52,44,36,.72)'; g.lineWidth = 1.1; g.stroke();
      g.save(); bnBonePath(g, X, Y, S, b); g.clip(); g.strokeStyle = 'rgba(60,50,40,.16)'; g.lineWidth = .7;
      var mid = (b[0] + b[1]) / 2; g.beginPath(); g.moveTo(X + (bnCx(mid) - .015) * S, Y + (b[0] + .04) * S); g.quadraticCurveTo(X + (bnCx(mid) + .02) * S, Y + mid * S, X + (bnCx(mid) - .01) * S, Y + (b[1] - .04) * S); g.stroke(); g.restore();
    });
  } else {
    // 月白、燭光：用「疊加」的方式畫一圈光暈，再讓骨頭本身發光
    g.globalCompositeOperation = 'lighter';
    var rg = g.createRadialGradient(X, cy, 0, X, cy, .6 * S);
    rg.addColorStop(0, 'rgba(' + c + ',' + (.3 * r * pl).toFixed(3) + ')'); rg.addColorStop(.55, 'rgba(' + c + ',' + (.1 * r * pl).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(' + c + ',0)');
    g.save(); g.translate(X, cy); g.scale(.68, 1); g.translate(-X, -cy); g.fillStyle = rg; g.fillRect(X - S, cy - S, 2 * S, 2 * S); g.restore();
    [0, 1].forEach(function (j) {
      bnBonePath(g, X, Y, S, BN_BONES[j]);
      g.shadowColor = 'rgba(' + c + ',' + (.8 * r).toFixed(3) + ')'; g.shadowBlur = 14 + 10 * pl;
      g.fillStyle = 'rgba(255,255,255,' + (.13 * r * pl).toFixed(3) + ')'; g.fill();
    });
  }
  g.restore();
}
function bnOff(W, H, d) { var c = document.createElement('canvas'); c.width = W * d; c.height = H * d; c.__d = d; var b = document.createElement('canvas'); b.width = W * d; b.height = H * d; b.__d = d; c.__bone = b; var t = document.createElement('canvas'); t.width = W * d; t.height = H * d; c.__tmp = t; return c; }

// 撥開後的三層和前腳掌會停住不動，只有白骨的光在變：先畫成一張，沒變就直接貼上，手機比較省力。dim＝其他地方偏暗的程度，veil＝偏暗用的顏色
function bnToeC(g, k, X, Y, S, ph, pulse, off, cache, dim = 1, veil = '') {
  const bc = off.__bone, bx = bc.getContext('2d');
  bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, bc.width, bc.height); bx.setTransform(bc.__d, 0, 0, bc.__d, 0, 0);
  bnBone(bx, k, X, Y, S, 1, pulse);
  g.drawImage(bc, 0, 0, bc.width / bc.__d, bc.height / bc.__d);
  const key = [k, X.toFixed(1), Y.toFixed(1), S.toFixed(1), ph.toFixed(3), dim.toFixed(2), veil, off.width, off.height].join('|');
  if (cache.key !== key) {
    const C = cache.c || (cache.c = document.createElement('canvas'));
    C.width = off.width; C.height = off.height;
    const cx = C.getContext('2d'); cx.setTransform(off.__d, 0, 0, off.__d, 0, 0);
    bnFoot(cx, k, X, Y, S, dim, off, veil);
    for (let i = 2; i >= 0; i--) bnLayer(cx, k, i, X, Y, S, Math.max(0, Math.min(1, ph - i)), off);
    cache.key = key;
  }
  g.drawImage(cache.c, 0, 0, cache.c.width / off.__d, cache.c.height / off.__d);
  bnBloom(g, k, X, Y, S, k === 'candle' ? .35 + .65 * bnEz(ph / 3) : bnEz(ph - 2), pulse);
}
// 白描的宣紙：纖維、斑點和四角稍暗，先畫好一張
function bnGrain(W, H, d) {
  const c = document.createElement('canvas'); c.width = W * d; c.height = H * d;
  const g = c.getContext('2d'); g.scale(d, d);
  let s = 5; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < W * H / 260; i++) { g.fillStyle = 'rgba(120,100,70,' + (.03 + R() * .05).toFixed(3) + ')'; g.fillRect(R() * W, R() * H, .6 + R(), .6 + R()); }
  g.strokeStyle = 'rgba(140,120,90,.06)'; g.lineWidth = .5;
  for (let i = 0; i < W * H / 3300; i++) { const x = R() * W, y = R() * H, a = R() * 6.28, l = 6 + R() * 22; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + R() * 4, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(160,130,90,0)'); v.addColorStop(1, 'rgba(160,130,90,.12)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
// 節奏：先 8 秒完整的腳趾，皮、肉、筋膜各 15 秒撥開（約 1 分鐘），之後停住。開了「減少動態效果」就直接是撥開後的樣子
const BN_T0 = 8, BN_LAYER = 15;
const bnPhOf = el => reducedMotion() ? 3 : Math.max(0, Math.min(3, (el - BN_T0) / BN_LAYER));
const BN_TXT = ['觀想左腳的大拇趾', '慢慢剝去皮', '剝去肉', '剝去筋膜', '只剩白骨。只專注在這裡，其他一概不理'];
const bnTxtOf = el => BN_TXT[reducedMotion() ? 4 : el < BN_T0 ? 0 : Math.min(4, 1 + Math.floor((el - BN_T0) / BN_LAYER))];
// 這次練習已經練了幾秒（暫停不算；聆聽用自己的計時）；不在練習就是 null。開始一次新的練習就從 0 算
let bnE = 0, bnLast = null, bnWas = false;
function bnEl() {
  if (ls && !screens.lsRun.hidden) return lsEl();
  if (!practicing()) { bnWas = false; bnLast = null; return null; }
  const now = performance.now();
  if (!bnWas) { bnWas = true; bnE = 0; bnLast = now; }
  const dt = bnLast == null ? 0 : Math.min(1, Math.max(0, now - bnLast) / 1000); bnLast = now;
  if (!(syncPaused || wh.paused || (rb && rb.pausedAt != null) || (rc && rc.pAt != null))) bnE += dt;
  return bnE;
}
// 會動的背景：白描是宣紙，月白、燭光有幾點很淡的微塵，燭光的光微微晃動；再畫左腳（練習時大拇趾在正中間）
function bnFx(k) {
  return {
    lay: true,
    init(st, W, H) { st.m = []; for (let i = 0; i < 26; i++) st.m.push({ x: Math.random() * W, y: Math.random() * H, v: 4 + Math.random() * 8, r: .5 + Math.random() * 1.1, ph: Math.random() * 6.28 }); },
    move(st, dt, W, H) { if (k === 'ink') return; for (const q of st.m) { q.y -= q.v * dt; q.ph += dt; if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; } } },
    draw(st, g, W, H, t) {
      const cw = g.canvas.width, ch = g.canvas.height, d = cw / W;
      if (!st.off || st.offW !== cw || st.offH !== ch) { st.off = bnOff(W, H, d); st.tmp = bnOff(W, H, d); st.cache = {}; st.offW = cw; st.offH = ch; st.grain = null; }
      if (k === 'ink') { if (!st.grain) st.grain = bnGrain(W, H, d); g.drawImage(st.grain, 0, 0, W, H); }
      else { g.fillStyle = k === 'moon' ? 'rgb(200,220,240)' : 'rgb(255,214,160)'; for (const q of st.m) { g.globalAlpha = .12 + .14 * Math.pow(Math.sin(q.ph), 2); g.beginPath(); g.arc(q.x + Math.sin(q.ph * .6) * 3, q.y, q.r, 0, 6.2832); g.fill(); } g.globalAlpha = 1; }
      if (k === 'candle') { const fl = .85 + .1 * Math.sin(t * 2.3) * Math.sin(t * 1.1 + 1) + .05 * Math.sin(t * 7.1); glowC(g, W / 2, H * .42, H * .55, '255,170,90', .1 * fl); }
      const l = st.lay || {}, v = l.vis, pulse = .5 + .5 * Math.sin(t * 2 * Math.PI / 10);
      let X, Y, S, A, dim = 1, ph = 3;
      if (v && st.ls) { S = Math.min(170, v.h * .78); X = v.x + v.w / 2; Y = v.y + v.h / 2 - .6 * S; A = 1; }
      else if (v) { S = Math.max(150, Math.min(200, v.h * .78)); X = v.x + v.w / 2; Y = v.y + v.h / 2 - .6 * S; A = .4; }
      else if (l.home) { S = 140; X = W - 46; Y = 180; A = .55; dim = .45; }
      else return;
      // 撥開皮肉的動畫只在「白骨觀」練習；這裡（首頁、其他練習、聆聽）一律是撥好、露出白骨的樣子
      if (A >= 1) { bnToeC(g, k, X, Y, S, ph, pulse, st.off, st.cache, dim); return; }
      const T = st.tmp, tx = T.getContext('2d');
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, T.width, T.height); tx.setTransform(d, 0, 0, d, 0, 0);
      bnToeC(tx, k, X, Y, S, ph, pulse, st.off, st.cache, dim);
      g.globalAlpha = A; g.drawImage(T, 0, 0, W, H); g.globalAlpha = 1;
      if (v) fxClear(g, l.clear);
    }
  };
}
// 聆聽變暗的畫面：放一隻淡淡的左腳，大拇趾在中間，已經撥好、露出白骨；這個畫面一律是深色，其他腳趾和前腳掌往黑暗裡沉（白描也一樣）
let bnDim = null;
function lsDimDraw() {
  const c = $('lsDimCv'), k = BONE[state.theme];
  if (!c || !k || !ls) return;
  const W = 300, H = 270, d = Math.min(2, window.devicePixelRatio || 1);
  if (c.width !== W * d || !bnDim) { c.width = W * d; c.height = H * d; bnDim = { off: bnOff(W, H, d), cache: {} }; }
  const g = c.getContext('2d'), t = performance.now() / 1000;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(d, 0, 0, d, 0, 0);
  bnToeC(g, k, W / 2, 36, 150, 3, .5 + .5 * Math.sin(t * 2 * Math.PI / 10), bnDim.off, bnDim.cache, 1, 'rgba(4,6,8,.7)');
  // 左邊和下面慢慢淡掉，不會被畫布切出一條邊
  g.globalCompositeOperation = 'destination-out';
  let f = g.createLinearGradient(0, 0, 80, 0); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, 80, H);
  f = g.createLinearGradient(0, H - 70, 0, H); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; g.fillRect(0, H - 70, W, 70);
  g.globalCompositeOperation = 'source-over';
}
// 每一種有 init（一打開就鋪滿）、move（移動）、draw（畫出來）；br 是練習時吸飽的程度，不在練習時是 null
// ── 動態背景共用的小工具 ──
const axBlob=(g,x,y,r,c0,c1)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();};
const axEase=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u);};
const axRand=seed=>{let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};};
const axCol=W=>{const w=Math.min(W,480);return [(W-w)/2,w];};   // 內容那一欄（最寬 480）的左邊和寬度
// 首頁內容有多寬：直立最寬 480；手機橫放時首頁變寬（styles.css 最寬 960），掛在右邊的脈輪、中脈、仙女棒也跟著放到右邊，不擋到第二排的練習名稱
const fxColW=W=>Math.min(W,landscape()?960:480);
// ── 仙女棒（線香花火）：照自己的節奏從花蕾一路燒到盛開，再慢慢安靜下來，不跟著呼吸 ──
// 六種花樣，後面的出現時前面的都還在：花蕾（火球顫動、幾點短短的火花）→ 牡丹（火花盡頭開一朵小花）→ 松葉（一層一層分岔）
// → 垂柳（長長的火花拖著尾巴往下垂）→ 金雨（金色火屑慢慢飄落）→ 盛開（一陣一陣炸開一整圈，有的圈帶玫瑰色或淡藍色）
const skC=v=>v<0?0:v>1?1:v,skMix=(a,b,k)=>Math.round(a+(b-a)*k);
// 燒到第 n 段（1–30，每五段多一種花樣）時的樣子，每一項 0–1；顏色從橘紅慢慢變成金白
function skLook(n){const k={n,bud:skC(1-(n-1)/5),peony:skC((n-5)/3),pine:skC((n-10)/3),willow:skC((n-15)/3),rain:skC((n-20)/3),bloom:.6*skC((n-25)/5),hot:skC(n/30)};
  k.col=[['255,'+skMix(112,166,k.hot)+','+skMix(36,66,k.hot),'255,'+skMix(206,244,k.hot)+','+skMix(140,214,k.hot)],['255,84,136','255,186,208'],['84,150,255','186,216,255']];return k;}
function skStep(st,x,y,it,dt){const R=Math.random,sp=st.sp,k=st.lk,fb=k.bloom;
  // 一道火花的花樣：松葉（往前分岔兩三層）、牡丹（盡頭開一朵小花）、或單純的一道
  const shoot=(a,kk,tint)=>{const v=(170+R()*170)*(.45+.55*it)*(1+.4*fb)*(1+.18*k.pine)*kk,sty=R()<.7*k.pine?2:R()<k.peony?1:0;
    sp.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:(.26+R()*.24)*(1+.25*fb),gen:0,fk:sty===1?.8+R()*.15:.5+R()*.3,done:false,len:(16+R()*16)*(1+.3*fb),sty,w:sty===1?1.5:1,c:tint||0});};
  st.acc+=dt*58*it*(1+1.7*fb)*(1+.4*k.pine*(1-fb));while(st.acc>=1){st.acc-=1;shoot(R()*6.2832,1,0);}
  // 花蕾：火球旁邊噼啪幾下很短的小火花
  if(k.bud>0){st.bacc+=dt*9*k.bud;while(st.bacc>=1){st.bacc-=1;const a=R()*6.2832,v=70+R()*60;sp.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.07+R()*.07,gen:9,fk:2,done:true,len:7,sty:0,w:1,c:0});}}
  // 盛開：每隔一陣子炸開一整圈，有的圈帶顏色
  if(fb>0){st.bt-=dt;if(st.bt<=0){st.bt=1.7-.8*fb+R()*.6;const nb=Math.round(10+12*fb),a0=R()*6.2832,tb=R()<.4?0:R()<.5?1:2;for(let i=0;i<nb;i++)shoot(a0+i/nb*6.2832+(R()-.5)*.12,1.15+.25*R(),tb);st.pulse=1;}}
  st.pulse=Math.max(0,st.pulse-dt*2.2);
  for(let i=sp.length-1;i>=0;i--){const p=sp[i];p.t+=dt;
    if(p.t>=p.life){if(k.rain>0&&p.gen<9&&R()<.42*k.rain&&st.gl.length<320)st.gl.push({x:p.x,y:p.y,vx:p.vx*.06,vy:p.vy*.06,t:0,life:1+R()*1.3,ph:R()*6.28});sp.splice(i,1);continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;
    if(!p.done&&p.t>p.life*p.fk){p.done=true;const a0=Math.atan2(p.vy,p.vx),v0=Math.hypot(p.vx,p.vy);
      if(p.sty===2){const n=p.gen<(fb>.5?3:2)?(p.gen===0?3+Math.floor(R()*(3+fb)):(R()<.55+.25*fb?2:0)):0;   // 松葉：往前分岔，有的再分一次
        for(let j=0;j<n;j++){const a2=a0+(R()*2-1)*.95;sp.push({x:p.x,y:p.y,vx:Math.cos(a2)*v0*.8,vy:Math.sin(a2)*v0*.8,t:0,life:.12+R()*.14,gen:p.gen+1,fk:.55,done:false,len:p.len*.62,sty:2,w:1,c:p.c});}}
      else if(p.sty===1){const n=5+Math.floor(R()*3),off=R()*6.2832;   // 牡丹：盡頭閃一下，往四面開出短短的一小朵
        for(let j=0;j<n;j++){const a2=off+j/n*6.2832+(R()-.5)*.3;sp.push({x:p.x,y:p.y,vx:Math.cos(a2)*v0*.5+p.vx*.15,vy:Math.sin(a2)*v0*.5+p.vy*.15,t:0,life:.11+R()*.09,gen:9,fk:2,done:true,len:p.len*.6,sty:1,w:1,c:p.c});}
        st.pp.push({x:p.x,y:p.y,t:0});}
      else if(p.gen===0&&R()<1-.9*k.bud){for(let j=0;j<2;j++){const a2=a0+(R()*2-1)*.8;sp.push({x:p.x,y:p.y,vx:Math.cos(a2)*v0*.8,vy:Math.sin(a2)*v0*.8,t:0,life:.1+R()*.12,gen:1,fk:2,done:true,len:p.len*.62,sty:0,w:1,c:p.c});}}}}   // 單純的一道：有時分成兩條
  for(let i=st.pp.length-1;i>=0;i--){const p=st.pp[i];p.t+=dt;if(p.t>.18)st.pp.splice(i,1);}
  // 垂柳：長長的火花，先往上、往旁邊飛，再慢慢垂下來，一路拖著尾巴
  if(k.willow>0){st.wacc+=dt*5.5*k.willow*(.5+.5*it)*(1+.7*fb);
    while(st.wacc>=1){st.wacc-=1;const a=-Math.PI*(.08+.84*R()),v=(150+R()*110)*(1+.2*fb);st.wl.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:1.1+R()*.7,tr:[x,y]});}}
  for(let i=st.wl.length-1;i>=0;i--){const p=st.wl[i];p.t+=dt;
    if(p.t>=p.life){if(k.rain>0&&st.gl.length<320)for(let j=0;j<2;j++)st.gl.push({x:p.x,y:p.y,vx:(R()-.5)*16,vy:R()*10,t:0,life:1+R()*1.3,ph:R()*6.28});st.wl.splice(i,1);continue;}
    p.vx*=1-1.1*dt;p.vy=p.vy*(1-1.1*dt)+150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    const m=p.tr.length;if(Math.hypot(p.x-p.tr[m-2],p.y-p.tr[m-1])>3){p.tr.push(p.x,p.y);if(p.tr.length>64)p.tr.splice(0,2);}}
  st.et-=dt;if(st.et<=0){st.et=(.5+R()*1.4)/Math.max(.3,it);st.em.push({x,y,vx:(R()-.5)*30,vy:10,t:0});}
  for(let i=st.em.length-1;i>=0;i--){const p=st.em[i];p.t+=dt;if(p.t>1.3){st.em.splice(i,1);continue;}p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  // 金色的火屑：慢慢往下飄，一邊閃一邊淡掉
  for(let i=st.gl.length-1;i>=0;i--){const p=st.gl[i];p.t+=dt;if(p.t>p.life){st.gl.splice(i,1);continue;}p.vy+=42*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}}
function skDraw(st,g){const C=st.lk.col;g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
  // 垂柳的尾巴：越靠近頭越亮
  for(const p of st.wl){const tr=p.tr,n=tr.length/2,fade=1-Math.pow(p.t/p.life,2);
    for(let c=0;c<4;c++){const j0=Math.floor(n*c/4),j1=c===3?n:Math.floor(n*(c+1)/4);if(j1<=j0&&c<3)continue;   // 尾巴分四段畫，一段比一段亮
      g.beginPath();g.moveTo(tr[j0*2],tr[j0*2+1]);for(let j=j0+1;j<=Math.min(n-1,j1);j++)g.lineTo(tr[j*2],tr[j*2+1]);if(c===3)g.lineTo(p.x,p.y);
      g.strokeStyle='rgba(255,206,130,'+(.72*fade*(c+1)/4).toFixed(3)+')';g.lineWidth=1.5*(.55+.15*c);g.stroke();}
    g.fillStyle='rgba(255,244,214,'+(.95*fade).toFixed(3)+')';g.beginPath();g.arc(p.x,p.y,1.4,0,6.2832);g.fill();}
  // 火花：照顏色、粗細、亮度分成幾組，一組一起畫（火花多的時候比較省力）
  const B=st.bk||(st.bk=Array.from({length:36},()=>[]));for(const b of B)b.length=0;
  for(const p of st.sp){const v=Math.hypot(p.vx,p.vy)||1,L=Math.min(p.len,p.t*v),q=p.t/p.life,a=1-q*q;B[(p.c*2+(p.w>1?1:0))*6+Math.min(5,Math.floor(a*6))].push(p.x-p.vx/v*L,p.y-p.vy/v*L,p.x,p.y);}
  for(let i=0;i<36;i++){const b=B[i];if(!b.length)continue;const c=C[Math.floor(i/12)],w=Math.floor(i/6)%2?1.5:1,a=(i%6+.5)/6;
    g.beginPath();for(let j=0;j<b.length;j+=4){g.moveTo(b[j],b[j+1]);g.lineTo(b[j+2],b[j+3]);}
    g.strokeStyle='rgba('+c[0]+','+(.3*a).toFixed(3)+')';g.lineWidth=2.6*w;g.stroke();
    g.strokeStyle='rgba('+c[1]+','+(.95*a).toFixed(3)+')';g.lineWidth=w;g.stroke();}
  for(const p of st.pp){const a=1-p.t/.18;axBlob(g,p.x,p.y,12,'rgba(255,240,206,'+(.85*a).toFixed(3)+')','rgba(255,190,110,0)');}   // 牡丹開花的那一下閃光
  for(const p of st.em){g.fillStyle='rgba(255,170,80,'+(.9*(1-p.t/1.3)).toFixed(3)+')';g.beginPath();g.arc(p.x,p.y,1.3,0,6.2832);g.fill();}
  // 金色的火屑：照亮度分五組，一組一起畫
  const G=st.gk||(st.gk=[[],[],[],[],[]]);for(const b of G)b.length=0;
  for(const p of st.gl){const a=(1-p.t/p.life)*(.55+.45*Math.sin(p.t*22+p.ph));if(a>.04)G[Math.min(4,Math.floor(a*5))].push(p.x,p.y);}
  for(let i=0;i<5;i++){const b=G[i];if(!b.length)continue;g.fillStyle='rgba(255,226,160,'+((i+.5)/5).toFixed(3)+')';g.beginPath();for(let j=0;j<b.length;j+=2){g.moveTo(b[j]+1.1,b[j+1]);g.arc(b[j],b[j+1],1.1,0,6.2832);}g.fill();}
  g.globalCompositeOperation='source-over';}
// 靜止的一束火星（開了「減少動態效果」時用）
function skStill(g,x,y){const R=axRand(11);g.globalCompositeOperation='lighter';g.lineCap='round';
  for(let i=0;i<22;i++){const a=R()*6.2832,r0=10+R()*26,r1=r0+18+R()*26,x0=x+Math.cos(a)*r0,y0=y+Math.sin(a)*r0,x1=x+Math.cos(a)*r1,y1=y+Math.sin(a)*r1,n=2+Math.floor(R()*2);
    g.strokeStyle='rgba(255,150,50,.26)';g.lineWidth=2.6;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
    g.strokeStyle='rgba(255,236,190,.85)';g.lineWidth=1;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);
    for(let j=0;j<n;j++){const a2=a+(R()*2-1)*.9,l=8+R()*10;g.moveTo(x1,y1);g.lineTo(x1+Math.cos(a2)*l,y1+Math.sin(a2)*l);}g.stroke();}
  g.globalCompositeOperation='source-over';}
// 脈輪2：七個脈輪的符號（古老的符號，自己用線畫）。0 海底輪 … 6 頂輪；整個符號的半徑當作 1
const CHK_C7=['236,70,62','247,140,50','248,206,74','96,198,112','70,180,234','104,112,226','176,116,232'];
const CHK_S=[{n:4,rc:.6,L:.4,a0:-Math.PI/2},{n:6,rc:.6,L:.4,a0:-Math.PI/2},{n:10,rc:.62,L:.38,a0:-Math.PI/2},{n:12,rc:.62,L:.38,a0:-Math.PI/2},{n:16,rc:.64,L:.36,a0:-Math.PI/2},{n:2,rc:.46,L:.54,a0:0,hw:1.05},{n:20,rc:.46,L:.54,a0:-Math.PI/2,inner:10}];
const chkA=v=>(v<0?0:v>1?1:v).toFixed(3);
const chkMix=(col,k)=>col.split(',').map(v=>Math.round(+v+(255-v)*k)).join(',');
// 一片花瓣：從圓上長出去，尖端朝外
const chkPetal=(g,a,rc,L,hw)=>{const P=(aa,rr)=>[Math.cos(aa)*rr,Math.sin(aa)*rr],b0=P(a-hw,rc),tip=P(a,rc+L),b1=P(a+hw,rc),c0=P(a-hw*1.08,rc+L*.6),c1=P(a-hw*.3,rc+L*.97),c2=P(a+hw*.3,rc+L*.97),c3=P(a+hw*1.08,rc+L*.6);
  g.moveTo(b0[0],b0[1]);g.bezierCurveTo(c0[0],c0[1],c1[0],c1[1],tip[0],tip[1]);g.bezierCurveTo(c2[0],c2[1],c3[0],c3[1],b1[0],b1[1]);};
const chkPetals=(g,i,R)=>{const s=CHK_S[i],rc=s.rc*R,L=s.L*R,hw=s.hw||Math.PI/s.n*.93;for(let k=0;k<s.n;k++)chkPetal(g,s.a0+k*2*Math.PI/s.n,rc,L,hw);if(s.inner)for(let k=0;k<s.inner;k++)chkPetal(g,s.a0+(k+.5)*2*Math.PI/s.inner,rc,L*.46,Math.PI/s.inner*.9);};
const chkTri=(g,r,dn)=>{const s=dn?1:-1;g.moveTo(0,s*r);g.lineTo(-.866*r,-s*.5*r);g.lineTo(.866*r,-s*.5*r);g.closePath();};
const chkCirc=(g,x,y,r)=>{g.moveTo(x+r,y);g.arc(x,y,r,0,6.2832);};
// 中間的圓和裡面的圖形：方形和向下的三角形、新月、三角形、六芒星、三角形裡一個圓、三角形、圓裡一個圓
const chkCore=(g,i,R)=>{const rc=CHK_S[i].rc*R;chkCirc(g,0,0,rc);
  if(i===0){const h=rc*.707;g.rect(-h,-h,h*2,h*2);g.moveTo(-h,-h);g.lineTo(h,-h);g.lineTo(0,h);g.closePath();}
  else if(i===1){const y1=.12*rc,r1=.62*rc,y2=-.06*rc,r2=.58*rc,d=y1-y2,a=(r1*r1-r2*r2+d*d)/(2*d),hh=Math.sqrt(r1*r1-a*a),py=y1-a,a1=Math.atan2(py-y1,hh),a2=Math.atan2(py-y2,hh);g.moveTo(hh,py);g.arc(0,y1,r1,a1,Math.PI-a1,false);g.arc(0,y2,r2,Math.PI-a2,a2,true);g.closePath();}
  else if(i===2)chkTri(g,rc*.92,true);
  else if(i===3){chkTri(g,rc*.92,true);chkTri(g,rc*.92,false);}
  else if(i===4){chkTri(g,rc*.92,true);chkCirc(g,0,0,rc*.46);}
  else if(i===5){chkTri(g,rc*.8,true);chkCirc(g,0,0,rc*.22);}
  else{chkCirc(g,0,0,rc*.58);chkCirc(g,0,0,rc*.16);}};
// 發光的線先畫成小圖存起來（花瓣一張、中間一張），之後每一格只要貼上去
const _chkSp={};
const chkSprite=(i,R,part,o,d)=>{const key=[i,R.toFixed(1),part,o.c,o.hi,o.lw,o.gl,d].join('|');if(_chkSp[key])return _chkSp[key];
  const m=Math.ceil(R+o.gl*1.6+o.lw+3),c=document.createElement('canvas');c.width=c.height=Math.ceil(m*2*d);const g=c.getContext('2d');g.scale(d,d);g.translate(m,m);g.lineJoin='round';g.lineCap='round';
  const path=()=>{g.beginPath();if(part==='petal')chkPetals(g,i,R);else chkCore(g,i,R);};
  path();g.shadowColor='rgba('+o.c+',1)';g.shadowBlur=o.gl*d;g.strokeStyle='rgba('+o.c+',.7)';g.lineWidth=o.lw*2.2;g.stroke();g.shadowBlur=o.gl*.45*d;g.stroke();g.shadowBlur=0;g.shadowColor='transparent';
  path();g.strokeStyle='rgba('+o.hi+',1)';g.lineWidth=o.lw;g.stroke();return _chkSp[key]={c,m};};
// 貼一個符號：rot 花瓣轉幾度（眉心輪的兩瓣固定左右）、sc 花瓣放大多少、a 亮度
const chkPut=(g,x,y,i,R,o,d,a,rot,sc)=>{if(a<=.004)return;const p=chkSprite(i,R,'petal',o,d),c=chkSprite(i,R,'core',o,d);g.globalAlpha=a>1?1:a;
  g.save();g.translate(x,y);if(rot&&i!==5)g.rotate(rot);if(sc&&sc!==1)g.scale(sc,sc);g.drawImage(p.c,-p.m,-p.m,p.m*2,p.m*2);g.restore();g.drawImage(c.c,x-c.m,y-c.m,c.m*2,c.m*2);g.globalAlpha=1;};
// 一團柔和的光（每個顏色存一張）
const _chkGl={};
const chkGlow=(g,x,y,r,col,a)=>{if(a<=.004||r<=0)return;let c=_chkGl[col];if(!c){c=_chkGl[col]=document.createElement('canvas');c.width=c.height=128;const x2=c.getContext('2d'),gr=x2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba('+col+',1)');gr.addColorStop(.25,'rgba('+col+',.5)');gr.addColorStop(.6,'rgba('+col+',.12)');gr.addColorStop(1,'rgba('+col+',0)');x2.fillStyle=gr;x2.fillRect(0,0,128,128);}
  g.globalAlpha=a>1?1:a;g.drawImage(c,x-r,y-r,r*2,r*2);g.globalAlpha=1;};
// 七個脈輪的位置：首頁在右邊排成一直列（不擋到練習名稱）；練習時從呼吸圖形上面一點排到圖形底下，正好穿過圖形中間
const chkLay=(st,W,H)=>{const l=st.lay||{},v=l.vis,cl=l.clear||[];
  // 比較寬的呼吸圖形（例如諧振式呼吸的波形）底下有一行「一輪幾秒」的小字，脈輪停在小字上面
  if(v){const x=v.x+v.w/2,top=Math.max(100,v.y-52),bot=v.y+v.h-8-(v.w-v.h>40?30:0),sp=(bot-top)/6,ys=[];for(let i=0;i<7;i++)ys.push(bot-sp*i);
    return {run:true,x,ys,R:Math.max(12,Math.min(19,sp*.37)),k:1,clear:cl};}
  const x=deskLand()?deskEdge(W,l.home):W/2+fxColW(W)/2-60,y1=H-64,y0=150,ys=[];for(let i=0;i<7;i++)ys.push(y1-(y1-y0)*i/6);
  return {run:false,x,ys,R:Math.max(14,Math.min(25,(y1-y0)/6*.34)),k:l.home===false?0:1};};
// 不動的底：星星，畫成一張和畫布一樣大的圖，每一格整張貼上去
const chkBase=(st,g,W,H,key,paint)=>{const d=Math.min(2,window.devicePixelRatio||1),k2=key+'|'+W+'|'+H+'|'+d;
  if(st.bk!==k2){const c=st.bc||document.createElement('canvas');c.width=Math.round(W*d);c.height=Math.round(H*d);const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);let a=7;const R=()=>(a=(a*16807)%2147483647)/2147483647;paint(x,R);st.bc=c;st.bk=k2;}
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(st.bc,0,0);g.restore();};
const chkStars=(x,W,H,R,n,col)=>{for(let i=0;i<n;i++){const r=R(),a=.05+.5*r*r*r;x.fillStyle='rgba('+col+','+a.toFixed(3)+')';x.beginPath();x.arc(R()*W,R()*H,.4+R()*.9,0,6.2832);x.fill();}};
// ───────── 油畫篝火：朋友的油畫（Maruchi W., 2024）＋會動的火 ─────────
// 畫：1108×1476；火的中線在 u≈.49，火心 v≈.42，火堆底 v≈.76；簽名在左下。選了這個主題才下載畫
const OIL_W=1108,OIL_H=1476;let _oilImg=null;
const oilImg=()=>{if(!_oilImg){_oilImg=new Image();_oilImg.decoding='async';_oilImg.src='assets/paint/maruchi-bonfire.jpg';}return _oilImg;};
const oilOK=()=>{const i=oilImg();return i.complete&&i.naturalWidth>0;};
const oilRand=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
const oilWob=(t,s)=>.5*Math.sin(t*1.13+s)+.3*Math.sin(t*2.71+s*1.7)+.2*Math.sin(t*5.3+s*2.9);
// 油畫的一筆：六個角、邊緣不規則（j 是六個 0–1 的亂數，同一筆每一格長得一樣）
const oilRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const oilMix=(a,b,t)=>{t=t<0?0:t>1?1:t;const A=oilRGB(a),B=oilRGB(b);return 'rgb('+Math.round(A[0]+(B[0]-A[0])*t)+','+Math.round(A[1]+(B[1]-A[1])*t)+','+Math.round(A[2]+(B[2]-A[2])*t)+')';};
const oilPick=(R,L)=>{let s=0;for(const x of L)s+=x[1];let r=R()*s;for(const x of L){r-=x[1];if(r<=0)return x[0];}return L[L.length-1][0];};
const oilPts=(x,y,len,wid,ang,j)=>{const c=Math.cos(ang),s=Math.sin(ang),hl=len/2,hw=wid/2;
  return [[-hl,-hw*(.4+.5*j[0])],[hl*(j[1]-.3),-hw],[hl,-hw*.3*j[2]],[hl*(.8+.2*j[3]),hw*(.4+.5*j[3])],[-hl*(.1+.5*j[4]),hw],[-hl*(.85+.15*j[5]),hw*(.2+.5*j[5])]].map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c]);};
const oilAdd=(g,P)=>{g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath();};
const oilFill=(g,R,n,x0,y0,x1,y1,col,ang,l0,l1,w0,w1,rim)=>{for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),P=oilPts(x,y,l0+R()*(l1-l0),w0+R()*(w1-w0),ang(x,y,R),[R(),R(),R(),R(),R(),R()]);
  g.beginPath();oilAdd(g,P);g.fillStyle=col(x,y,R);g.fill();   // 上緣一點亮、下緣一點暗（厚顏料的感覺）
  g.lineWidth=.7;g.strokeStyle='rgba(255,240,220,'+rim+')';g.beginPath();g.moveTo(P[0][0],P[0][1]);g.lineTo(P[1][0],P[1][1]);g.lineTo(P[2][0],P[2][1]);g.stroke();
  g.strokeStyle='rgba(0,0,0,'+rim+')';g.beginPath();g.moveTo(P[3][0],P[3][1]);g.lineTo(P[4][0],P[4][1]);g.lineTo(P[5][0],P[5][1]);g.stroke();}};
// 畫放在哪裡：首頁畫寬是內容欄的 1.25 倍（放大一點點，只裁掉右邊一小條），靠左下；練習和其他畫面不放大，畫寬剛好等於內容欄、貼著上緣，整幅畫的左右都看得到
const oilLay=(W,H,L)=>{const [c0,cw]=axCol(W),w=Math.round(cw*(L.home?1.25:1)),h=Math.round(OIL_H*w/OIL_W),x=Math.round(c0);
  if(!L.home&&deskLand())return {x:Math.round(Math.max(0,(W-1120)/2)+284-w/2),y:Math.max(0,Math.round((H-h)/2)),w,h};   // 電腦橫向：畫放在左欄
  return L.home?{x,y:Math.round(Math.max(H-h,H*.45-.42*h)),w,h}:{x,y:0,w,h};};
const oilAt=(r,u,v)=>[r.x+u*r.w,r.y+v*r.h];
// 畫放不滿的地方：用畫裡同一帶的顏色接著刷（上面天空、兩邊樹林、下面地上），畫的邊緣淡淡地融進去；離畫越遠越暗
const OIL_SKY=[['#1d3f8c',2],['#2a5cb4',1.2],['#173470',2],['#0f1a36',3],['#22457e',.8],['#1a3a2a',1.2],['#2b4f3e',.7],['#0e1a14',1.2]],
  OIL_WOOD=[['#0e1a14',3],['#1a3a2a',2],['#2b4f3e',.8],['#173470',.8],['#0f1a36',2]],
  OIL_GND=[['#2a120c',3],['#3a160e',3],['#4a1c10',2],['#1a0c08',2],['#8a2e16',.9],['#c8401a',.5],['#e0701a',.2],['#24401e',.3]];
const oilExt=(g,W,H,d,R,r,dk)=>{g.fillStyle='#0b1020';g.fillRect(0,0,W,H);
  // 離畫越遠越暗：上下 200px 內慢慢暗到 dk；兩邊（寬螢幕）暗得更多，畫才是主角
  const far=(x,y)=>{const dx=Math.max(r.x-x,0,x-r.x-r.w),dy=Math.max(r.y-y,0,y-r.y-r.h);return dx>0?Math.min(.9,.12+Math.hypot(dx,dy)/320):Math.min(1,dy/200)*dk;},
    sky=(x,y,R)=>oilMix(oilPick(R,OIL_SKY),'#070a14',far(x,y)),gnd=(x,y,R)=>oilMix(oilPick(R,OIL_GND),'#0a0808',far(x,y)),
    skyA=(x,y,R)=>Math.sin(x*.03+y*.05)*1.2+(R()-.5)*.8,gndA=(x,y,R)=>(R()-.5)*.9;
  // 兩邊（寬螢幕才有）：上面天空、中間樹林、下面地上（和畫的左右兩邊一樣）
  const side=(x0,x1)=>oilFill(g,R,Math.round((x1-x0)*(H+20)/34),x0,-10,x1,H+10,(x,y,R)=>{const v=(y-r.y)/r.h;return v<.2?sky(x,y,R):v>.68||(v>.56&&R()<(v-.56)/.12)?gnd(x,y,R):oilMix(oilPick(R,OIL_WOOD),'#070a14',far(x,y));},(x,y,R)=>(y-r.y)/r.h<.6?skyA(x,y,R):gndA(x,y,R),12,26,5,11,.08);
  if(r.x>0)side(-10,r.x+r.w*.08);
  if(r.x+r.w<W)side(r.x+r.w*.92,W+10);
  if(r.y>0)oilFill(g,R,Math.round(W*(r.y+70)/30),-10,-10,W+10,r.y+r.h*.12,sky,skyA,12,26,5,11,.08);
  if(r.y+r.h<H)oilFill(g,R,Math.round(W*(H-r.y-r.h+70)/28),-10,r.y+r.h-70,W+10,H+10,gnd,gndA,12,24,5,10,.1);
  if(!oilOK())return null;
  const c=document.createElement('canvas');c.width=Math.round(r.w*d);c.height=Math.round(r.h*d);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(oilImg(),0,0,c.width,c.height);
  x.globalCompositeOperation='destination-out';
  const fade=(x0,y0,x1,y1)=>{const gr=x.createLinearGradient(x0*d,y0*d,x1*d,y1*d);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(Math.min(x0,x1)*d,Math.min(y0,y1)*d,(Math.abs(x1-x0)||r.w)*d,(Math.abs(y1-y0)||r.h)*d);};
  if(r.y>0)fade(0,0,0,r.h*.08);
  if(r.y+r.h<H)fade(0,r.h,0,r.h*.93);
  if(r.x>0)fade(0,0,r.w*.07,0);
  if(r.x+r.w<W)fade(r.w,0,r.w*.93,0);
  x.globalCompositeOperation='source-over';g.drawImage(c,r.x,r.y,r.w,r.h);return c;};
// 不動的底（夜空、樹林、地上、畫），存成一張和畫布一樣大的圖；畫的位置或畫面大小變了才重畫
// 只是高度變一點（手機捲動時網址列收起來、跑出來）：等它停下來（0.3 秒）再重畫，這段時間先用原來的底
const oilBase=(st,W,H)=>{const d=Math.min(2,window.devicePixelRatio||1),ok=oilOK(),n=st.rT,k=[W,H,d,n.x,n.y,n.w,ok?1:0].join('|'),now=performance.now();
  if(st.bk!==k){const o=st.r,small=!reducedMotion()&&st.bc&&o&&st.bW===W&&o.x===n.x&&o.w===n.w&&st.bok===ok&&Math.abs(H-st.bH)<=160;
    if(small&&st.kq!==k){st.kq=k;st.kt=now;}
    if(!small||now-st.kt>300){const c=st.bc||document.createElement('canvas');c.width=Math.round(W*d);c.height=Math.round(H*d);const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
      st.pi=oilExt(x,W,H,d,oilRand(4201),n,.35);st.bc=c;st.bk=k;st.bW=W;st.bH=H;st.bok=ok;st.kq=null;st.r=n;st.shK=null;}}
  return st.bc;};
// 畫裡的火像熱氣一樣輕輕搖：把火那一帶一條一條橫著錯開（越往上錯得越多，底部不動），再用柔和的邊（火的形狀）貼回去
const oilShimmer=(st,g,r,H,tt,amp)=>{const d=Math.min(2,window.devicePixelRatio||1),u0=.12,u1=.88,x0=r.x+u0*r.w,x1=r.x+u1*r.w,y0=Math.max(0,r.y),y1=Math.min(H,r.y+.66*r.h),bw=Math.ceil(x1-x0),bh=Math.ceil(y1-y0);
  if(bw<=0||bh<=0||!st.pi)return;const K=[bw,bh,r.x,r.y,r.w,d].join('|');
  if(st.shK!==K){st.shK=K;const mk=()=>{const c=document.createElement('canvas');c.width=Math.round(bw*d);c.height=Math.round(bh*d);return c;};st.sh=mk();st.shm=mk();
    const m=st.shm.getContext('2d');m.scale(d,d);const cx=(.49-u0)*r.w,cy=r.y+.4*r.h-y0,rg=m.createRadialGradient(cx,cy,0,cx,cy,1);rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(.62,'rgba(0,0,0,1)');rg.addColorStop(1,'rgba(0,0,0,0)');
    m.translate(cx,cy);m.scale(.36*r.w,.42*r.h);m.translate(-cx,-cy);m.fillStyle=rg;m.beginPath();m.arc(cx,cy,1,0,6.2832);m.fill();}
  const s=st.sh,x=s.getContext('2d'),src=st.pi,SW=src.width,SH=src.height,step=3,baseY=r.y+.7*r.h,sx=u0*SW,sw=(u1-u0)*SW;
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,s.width,s.height);
  for(let y=0;y<bh;y+=step){const Y=y0+y,k=Math.max(0,Math.min(1,(baseY-Y)/(baseY-r.y))),a=amp*Math.pow(k,.8),v=(Y-r.y)/r.h;
    const dx=a*(Math.sin(v*22-tt*3.1+Math.sin(tt*.7)*.8)+.45*Math.sin(v*53+tt*5.3));
    x.drawImage(src,sx,v*SH,sw,step/r.h*SH,dx*d,y*d,(x1-x0)*d,step*d+1);}
  x.globalCompositeOperation='destination-in';x.drawImage(st.shm,0,0);x.globalCompositeOperation='source-over';
  g.drawImage(s,x0,y0,bw,bh);};
// 火星：從火尖附近冒出來的幾點顏料，往上飄、淡掉；edge＝從火的兩側冒出來、往外飄，帶一點光
const OIL_SPC=['#fffcf2','#fff2c4','#ffe67c','#ffcc28','#f8a41e','#ef6e1a'],OIL_SPE=['#fff2c4','#ffe67c','#ffcc28','#ffb020','#f8a41e','#ff8a24'];
const oilSpark=(R,p,first,rise)=>{p.u=.36+R()*.28;p.v=.08+R()*.22;if(p.edge){const sd=R()<.5?-1:1;p.v=.06+R()*.52;p.u=.49+sd*(.05+.3*p.v/.72)*(.85+R()*.25);p.sd=sd;}
  p.life=first?R():0;p.dur=2+R()*2.4;p.r0=rise;p.rise=rise*(.6+R()*.7);p.dx=(R()-.5)*30;p.ph=R()*6.28;p.s=2+R()*3;p.c=OIL_SPC[Math.floor(R()*6)];
  if(p.edge){p.dx=p.sd*(12+R()*46);p.c=OIL_SPE[Math.floor(R()*6)];}p.j=[R(),R(),R(),R(),R(),R()];return p;};
const oilSparks=(g,r,S,tt,sc)=>{for(const p of S){const L=Math.min(1,p.life),z=Math.sin(L*Math.PI);if(z<.1)continue;
  const x=r.x+p.u*r.w+p.dx*L+8*Math.sin(tt*1.4+p.ph),y=r.y+p.v*r.h-p.rise*L,s=p.s*z*sc;
  if(p.edge){g.globalCompositeOperation='lighter';chkGlow(g,x,y,s*3.2,'255,170,60',.5*z);g.globalCompositeOperation='source-over';}
  g.beginPath();oilAdd(g,oilPts(x,y,s*1.6,s,-1.2,p.j));g.fillStyle=p.c;g.fill();}};
// 金色火屑：一點一點從火的兩側和火尖飄出來，一邊閃一邊慢慢往上飄、停下來、淡掉
const oilFrom=(r,R)=>{let v,u,a;if(R()<.7){const sd=R()<.5?-1:1;v=.08+R()*.45;u=.49+sd*(.05+.3*v/.72)*(.8+R()*.25);a=-Math.PI/2+sd*(.25+R()*.85);}else{v=.02+R()*.14;u=.4+R()*.2;a=-Math.PI/2+(R()-.5)*1.3;}const q=oilAt(r,u,v);return [q[0],q[1],a];};
const oilFleckStep=(P,r,dt)=>{const R=Math.random;P.acc+=dt*22;while(P.acc>=1){P.acc-=1;const f=oilFrom(r,R),d=6+R()*30,v=8+R()*18;P.gl.push({x:f[0]+Math.cos(f[2])*d,y:f[1]+Math.sin(f[2])*d,vx:Math.cos(f[2])*v,vy:Math.sin(f[2])*v,t:0,life:1.2+R()*1.4,ph:R()*6.28});}
  for(let i=P.gl.length-1;i>=0;i--){const q=P.gl[i];q.t+=dt;if(q.t>q.life){P.gl.splice(i,1);continue;}q.vy-=14*dt;q.vx*=1-1.2*dt;q.vy*=1-.8*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}};
const oilFlecks=(g,pts)=>{const G=[[],[],[],[],[]];for(const p of pts)if(p[2]>.04)G[Math.min(4,Math.floor(p[2]*5))].push(p[0],p[1]);   // 照亮度分五組，一組一起畫
  for(let i=0;i<5;i++){const c=G[i];if(!c.length)continue;g.fillStyle='rgba(255,226,160,'+((i+.5)/5).toFixed(3)+')';g.beginPath();for(let j=0;j<c.length;j+=2){g.moveTo(c[j]+1.1,c[j+1]);g.arc(c[j],c[j+1],1.1,0,6.2832);}g.fill();}};
const oilStill=r=>{const R=oilRand(11),pts=[];for(let i=0;i<60;i++){const f=oilFrom(r,R),d=6+R()*50;pts.push([f[0]+Math.cos(f[2])*d,f[1]+Math.sin(f[2])*d,.3+R()*.7]);}return pts;};
// 字後面墊一點暗：首頁左邊（清單）和上面（標題）；設定頁整片壓暗一些；練習時上面、下面（按鈕）和「吸氣／數字」後面
const oilScrim=(g,W,H,L)=>{let gr;const sh=(y0,y1,a)=>{gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'rgba(8,8,12,'+a+')');gr.addColorStop(1,'rgba(8,8,12,0)');g.fillStyle=gr;g.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0));},
    blob=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(rx/80,ry/80);axBlob(g,0,0,80,'rgba(10,6,4,'+a+')','rgba(10,6,4,0)');g.restore();};
  if(L.home&&deskLand()){g.fillStyle='rgba(8,8,12,.4)';g.fillRect(0,0,W,H);return;}   // 電腦橫向：格子鋪滿整個畫面，暗影也鋪滿
  if(L.home){const [c0,cw]=axCol(W);gr=g.createLinearGradient(c0,0,c0+cw,0);gr.addColorStop(0,'rgba(8,8,12,.7)');gr.addColorStop(.55,'rgba(8,8,12,.46)');gr.addColorStop(.85,'rgba(8,8,12,.12)');gr.addColorStop(1,'rgba(8,8,12,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);sh(0,130,.5);return;}
  if(!L.vis){g.fillStyle='rgba(8,8,12,.42)';g.fillRect(0,0,W,H);sh(0,160,.4);return;}
  sh(0,100,.55);sh(H,H-190,.5);
  for(const c of L.clear||[])blob(c.x+c.w/2,c.y+c.h/2,Math.max(c.w/2+70,130),c.h/2+30,.66);};
const OIL_FX={lay:true,
  init(st){const R=oilRand(4201);st.E=[];for(let i=0;i<26;i++)st.E.push({u:.08+R()*.84,v:.7+R()*.26,f:.4+R()*1.1,ph:R()*6.28,s:.6+R()*.8});
    st.S=[];for(let i=0;i<22;i++)st.S.push(oilSpark(R,{},true,130));st.S2=[];for(let i=0;i<60;i++)st.S2.push(oilSpark(R,{edge:true},true,120));st.pk={gl:[],acc:0};st.bk=null;oilImg();},
  move(st,dt,W,H){st.rT=oilLay(W,H,st.lay||{});if(reducedMotion()||!oilOK()||!st.r)return;dt=Math.min(dt,.05);
    for(const S of [st.S,st.S2])for(const p of S){p.life+=dt/p.dur;if(p.life>=1)oilSpark(Math.random,p,false,p.r0);}
    oilFleckStep(st.pk,st.r,dt);},
  draw(st,g,W,H,t){st.cv=g.canvas;const L=st.lay||{},rm=reducedMotion(),tt=rm?20:t;if(!st.rT)st.rT=oilLay(W,H,L);
    g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(oilBase(st,W,H),0,0);g.restore();const r=st.r;   // 火、火星都照底圖上畫的位置
    if(!oilOK()){   // 畫還沒下載好：先只有夜空和地上；下載好了，減少動態效果時也補畫一格
      if(!st.wait){st.wait=1;oilImg().addEventListener('load',()=>{st.wait=0;const c=st.cv;if(!reducedMotion()||!c||!c.isConnected||!c.clientWidth)return;const w=c.clientWidth,h=c.clientHeight,x=c.getContext('2d');x.setTransform(c.width/w,0,0,c.width/w,0,0);x.clearRect(0,0,w,h);this.draw(st,x,w,h,0);},{once:true});}
      oilScrim(g,W,H,L);return;}
    if(!rm)oilShimmer(st,g,r,H,tt,2.6*r.w/540);
    g.globalCompositeOperation='lighter';   // 火光慢慢亮暗（自己的節奏）；地上的炭火一點一點地亮
    const p=oilAt(r,.49,.45),f=.75+.25*(.6*Math.sin(tt*.9)+.4*oilWob(tt*1.8,3));chkGlow(g,p[0],p[1],r.w*.42,'255,150,60',.14*f);
    for(const e of st.E){let z=Math.sin(tt*e.f+e.ph);if(z<=.2)continue;z=(z-.2)/.8;const q=oilAt(r,e.u,e.v);chkGlow(g,q[0],q[1],9*e.s*r.w/540,'255,110,40',.45*z*z);}
    g.globalCompositeOperation='source-over';oilScrim(g,W,H,L);
    const k=Math.max(.75,r.w/540);oilSparks(g,r,st.S,tt,1.3*k);oilSparks(g,r,st.S2,tt,1.4*k);
    g.globalCompositeOperation='lighter';oilFlecks(g,rm?oilStill(r):st.pk.gl.map(q=>[q.x,q.y,(1-q.t/q.life)*(.55+.45*Math.sin(q.t*22+q.ph))]));g.globalCompositeOperation='source-over';}};
// ───────── 燭光主題：美芳拍的蠟燭影片（穩定過、32.5 秒、頭尾接得起來），放在全黑的畫面上；火焰照自己的節奏，不跟呼吸 ─────────
// 影片 688×944：火焰中心大約 (345,250)，燭身中心 (345,490)。擺法：
//   首頁、設定這些畫面：蠟燭在右邊，字在左邊；設定畫面再壓暗一點
//   練習中（有動畫的練習）：火焰放在動畫的正中間，燭身往下慢慢暗掉，字才看得清楚
const CD_GEO={W:688,H:944,fx:345,fy:250,bx:345,by:490};
// 哪些練習把火焰放在動畫中間；k＝火焰相對大小，dy＝往下挪多少，fd＝燭身從火焰中心往下多少開始暗、到多少暗完（波形下面有一行小字，要早一點暗）
// 冰人呼吸（圓圈中間有數字）、重生呼吸（水滴會經過中間）、白骨觀、朗誦、聆聽：中間有自己的東西，蠟燭留在右邊
const CD_FLAME={box:{},'478':{fd:[32,82]},belly:{fd:[32,82]},nostril:{},res:{}};
const CD_RUN=1.4;   // 練習時蠟燭的大小：1＝火焰大約佔方框的七成；1.4＝火焰和方框差不多高，燭身也跟著大
const cdPlace=(st,W,H)=>{const L=st.lay||{},colW=Math.min(W,480),F=!L.home&&L.vis&&st.run?CD_FLAME[st.ex]:null;
  if(F){const k=.5*CD_RUN*Math.min(1.1,Math.max(.8,Math.min(L.vis.w,L.vis.h)/260))*(F.k||1),px=L.vis.x+L.vis.w/2,py=L.vis.y+L.vis.h/2+(F.dy||0);return {mode:'flame',k,px,py,fd:F.fd||[66,146],x:px-CD_GEO.fx*k,y:py-CD_GEO.fy*k};}
  const mode=L.home?'home':st.run?'side':'dim';
  // 手機橫放：蠟燭照螢幕高度縮放（高 390 時和直立差不多大）、靠右邊，火焰大約在四成高的地方，燭身下面超出畫面；字後面的暗影鋪滿整個寬度，左邊暗、右邊蠟燭那裡不暗
  if(landscape()||deskLand()){const k=H/780,px=W-Math.max(96,.14*W),py=.42*H+(CD_GEO.by-CD_GEO.fy)*k;return {mode,k,px,py,colW:W,x:px-CD_GEO.bx*k,y:py-CD_GEO.by*k};}
  const k=.5*colW/360,px=(W-colW)/2+.8*colW,py=Math.max(.694*H,H-.62*colW);return {mode,k,px,py,colW,x:px-CD_GEO.bx*k,y:py-CD_GEO.by*k};};
const CD_FX={lay:true,layMs:60,relay:true,init(){},move(){},
  draw(st,g,W,H){const cv=g.canvas;
    // 版面有更新才重算位置
    if(st.pl!==st.lay||st.pcv!==cv||!st.p){st.pl=st.lay;st.pcv=cv;st.p=cdPlace(st,W,H);const r=cv.getBoundingClientRect();st.sig=[Math.round(r.left+st.p.x),Math.round(r.top+st.p.y),Math.round(CD_GEO.W*st.p.k)].join(',');}
    const p=st.p,sig=st.sig;
    // 影片本身是畫布底下的 <video>：把裝著它的框搬到算好的位置（位置有變、或框換了畫面才寫）
    if(st.done!==sig||!st.box||!st.box.isConnected||st.box.style.opacity!=='1'){st.done=sig;const s=cv.parentElement,b=st.box=(s&&s.querySelector('[data-cdbox]'))||document.querySelector('[data-cdbox]');
      if(b){const [x,y,w]=sig.split(',');b.style.width=w+'px';b.style.transform='translate('+x+'px,'+y+'px)';b.style.opacity='1';}}
    // 字後面的暗影。首頁最亮；練習中蠟燭在右邊的那幾種暗一點；設定、完成這些有很多字的畫面最暗
    let gr;
    if(p.mode==='flame'){const s=p.k/.5,y0=p.py+p.fd[0]*s,y1=p.py+p.fd[1]*s;gr=g.createLinearGradient(0,y0,0,H);const a=Math.min(.98,Math.max(.02,(y1-y0)/Math.max(1,H-y0)));
      gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(a,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,.96)');g.fillStyle=gr;g.fillRect(0,y0,W,H-y0);return;}
    const c0=(W-p.colW)/2;g.fillStyle='rgba(0,0,0,'+({home:.12,side:.5}[p.mode]||.68)+')';g.fillRect(0,0,W,H);
    gr=g.createLinearGradient(c0,0,c0+p.colW,0);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(.417,'rgba(0,0,0,.5)');gr.addColorStop(.75,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}};
const FXS = {
 candle:CD_FX,
 // 仙女棒：一顆小火球，照自己的節奏一輪一輪地燒（一輪 58 秒），不跟著呼吸：花蕾 → 牡丹 → 松葉 → 垂柳 → 金雨 → 盛開，然後慢慢安靜下來，再從花蕾開始。
 // 有呼吸圓點的練習，圓點就是那顆火球；其他畫面是一根紙捻從上面垂下來，火球掛在尾端。開了「減少動態效果」就是一束靜止的火星
 senko:{lay:true,
  init(st){st.sp=[];st.em=[];st.gl=[];st.wl=[];st.pp=[];st.acc=0;st.bacc=0;st.wacc=0;st.et=1;st.bt=.6;st.pulse=0;st.t=Math.random()*49;st.lk=skLook(1);st.x=null;st.y=0;st.top=null;st.inten=.6;st.cv=null;st.dotEl=null;st.layQ=null;},
  // 這一輪燒到第幾段（1–30）：花蕾 5 秒、牡丹 8 秒，松葉、垂柳、金雨、盛開各 9 秒；接著 6 秒慢慢安靜下來，再 3 秒只剩火球
  stage(T){let c=T%58;const D=[5,8,9,9,9,9];for(let i=0;i<6;i++){if(c<D[i])return Math.min(30,1+5*(i+c/D[i]));c-=D[i];}return c<6?30-29*axEase(c/6):1;},
  // 呼吸的圓點現在在畫面的哪裡（這個畫面沒有圓點就是 null）
  dot(st){const c=st.cv;if(st.layQ!==st.lay||(st.dotEl&&!st.dotEl.isConnected)){st.layQ=st.lay;st.dotEl=(c.parentElement?[...c.parentElement.querySelectorAll('[data-fxdot]')]:[]).find(e=>e.getBoundingClientRect().width>0)||null;}   // 看得見的那一個
    const e=st.dotEl;if(!e)return null;const r=e.getBoundingClientRect(),cr=c.getBoundingClientRect();if(!r.width||!cr.width)return null;const k=c.clientWidth/cr.width;return [(r.left+r.width/2-cr.left)*k,(r.top+r.height/2-cr.top)*k];},
  move(st,dt,W,H){const rm=reducedMotion();
    if(!rm&&!(st.cv&&st.cv.isConnected)){st.sp.length=0;st.em.length=0;st.gl.length=0;st.wl.length=0;st.pp.length=0;st.x=null;return;}   // 剛換畫面：等畫布接上再開始
    if(!rm)st.t+=dt;const T=st.t,v=(st.lay||{}).vis,lw=fxColW(W),col=[(W-lw)/2,lw],d=rm?null:this.dot(st);
    if(d){st.x=d[0];st.y=d[1];st.top=null;}
    else if(v){st.x=(deskLand()?v.x+v.w+70:landscape()?v.x+v.w+20:col[0]+col[1]-46)+(rm?0:3*Math.sin(T*.8));st.y=Math.max(104,v.y-4);st.top=64;}   // 沒有圓點的練習：掛在呼吸圖形的右上方（手機橫放時圖形在左欄，掛在圖形右邊、兩欄中間）
    else if((st.lay||{}).home){st.x=(deskLand()?W-deskEdge(W,1):landscape()?col[0]+col[1]-96:col[0]+col[1]*.8)+(rm?0:3*Math.sin(T*.8));st.y=Math.min(H*.37,320);st.top=-4;}   // 首頁：從最上面垂下來，掛在右邊
    else{st.x=(deskLand()?deskEdge(W):col[0]+col[1]-46)+(rm?0:3*Math.sin(T*.8));st.y=Math.min(H*.37,320);st.top=88;}   // 其他畫面（白骨觀練習、設定頁）：靠右邊，從標題列下面垂下來，不穿過右上角的時間
    if(rm){st.inten=.8;return;}
    const n=this.stage(T);if(Math.abs(n-st.lk.n)>.04)st.lk=skLook(n);   // 越後面的段越旺：前面慢慢來，後面旺得快
    st.inten=(.14+.86*Math.pow(n/30,1.35))*(.92+.08*Math.sin(T*2.3));skStep(st,st.x,st.y,st.inten,dt);},
  draw(st,g,W,H){st.cv=g.canvas;if(st.x==null)return;const L=st.lay||{},x=st.x,y=st.y,it=st.inten,rm=reducedMotion(),k=st.lk,fb=rm?0:k.bloom,pu=rm?0:st.pulse,hot=rm?.7:k.hot,bud=rm?0:k.bud;
    if(rm)skStill(g,x,y);else skDraw(st,g);
    if(L.vis)fxClear(g,L.clear);
    // 火光最後才畫，文字後面只清掉火星，不會留下一塊暗影
    axBlob(g,x,y,150*(1+.45*fb+.2*pu),'rgba(255,140,50,'+Math.min(.5,.14*it*(1+.9*fb+.8*pu)).toFixed(3)+')','rgba(255,140,50,0)');axBlob(g,x,y,40*(1+.5*fb+.3*pu),'rgba(255,176,84,'+Math.min(.9,.55*it*(1+.3*fb)).toFixed(3)+')','rgba(255,176,84,0)');
    if(st.top!=null){const x0=x-(rm?0:3*Math.sin(st.t*.8));   // 紙捻和火球
      g.strokeStyle='rgba(214,190,160,.5)';g.lineWidth=1;g.beginPath();g.moveTo(x0,st.top);g.quadraticCurveTo(x0,(st.top+y)/2,x,y-26);g.stroke();
      g.strokeStyle='rgba(128,96,66,.9)';g.lineWidth=1.4;g.beginPath();g.moveTo(x,y-26);g.lineTo(x,y-4);g.stroke();
      // 火球：越後面越大、越亮；花蕾的時候微微顫動
      const bs=(.78+.42*hot)*(1+.1*bud*Math.sin(st.t*9)),bx=x+(Math.random()-.5)*1.3*bud,by=y+(Math.random()-.5)*1.3*bud;
      axBlob(g,bx,by,11*bs,'rgba(255,'+skMix(196,220,hot)+','+skMix(120,150,hot)+',1)','rgba(255,170,70,0)');g.fillStyle='rgb(255,'+skMix(232,248,hot)+','+skMix(196,226,hot)+')';g.beginPath();g.arc(bx,by,4.2*bs,0,6.2832);g.fill();}}},
  // 營火：火星從下方火光冒出，一直往上飄、一邊閃一邊淡掉，速度和數量固定
  sparks: {
    init(st, W, H) { st.p = []; st.acc = 0; for (let i = 0; i < 200; i++) this.move(st, .05, W, H); },
    move(st, dt, W, H) {
      st.acc += Math.min(110, 32 * W / 360) * dt;
      while (st.acc >= 1) {
        st.acc -= 1;
        st.p.push({ x: W / 2 + (Math.random() + Math.random() - 1) * W * .55, y: H - 10 - Math.random() * Math.min(180, H * .2),
          vx: (Math.random() - .5) * 8, vy: -(16 + Math.random() * 30), r: 3 + Math.random() ** 3 * 7,
          age: 0, life: 5 + Math.random() * 6, ph: Math.random() * 6.28, fl: 2 + Math.random() * 5 });
      }
      st.p = st.p.filter(s => {
        s.age += dt; if (s.age > s.life || s.y < -20) return false;
        s.ph += dt * s.fl; s.x += (s.vx + Math.sin(s.ph * .7) * 6) * dt; s.y += s.vy * dt; return true;
      });
    },
    draw(st, g) {
      const img = sparkImg(); g.globalCompositeOperation = 'lighter';
      for (const s of st.p) {
        const u = s.age / s.life, a = Math.max(0, (1 - u) * (u < .08 ? u / .08 : 1) * (.6 + .4 * Math.sin(s.ph)));
        const len = 1 + Math.min(2.2, Math.abs(s.vy) / 30);   // 往上飄時拉成一小條光
        g.globalAlpha = a; g.drawImage(img, s.x - s.r, s.y - s.r * len, s.r * 2, s.r * 2 * len);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
  },
  // 螢火蟲：慢慢飛、各自一閃一閃；練習時一起跟著呼吸亮暗（吸飽最亮、吐完最暗）
  fireflies: {
    init(st, W, H) {
      st.p = []; st.lv = 1; const n = Math.min(60, Math.round(30 * W * H / 259200));
      for (let i = 0; i < n; i++) st.p.push({ x: Math.random() * W, y: H * (.2 + .76 * Math.pow(Math.random(), .7)), a: Math.random() * 6.28, turn: 0,
        v: 5 + Math.random() * 9, P: 2.6 + Math.random() * 3.2, ph: Math.random(), G: 12 + Math.random() * 10 });
    },
    move(st, dt, W, H, t, br) {
      st.lv += ((br == null ? 1 : .1 + .9 * br) - st.lv) * Math.min(1, dt * 3);
      for (const f of st.p) {
        f.turn += (Math.random() - .5) * dt * 3; f.turn *= Math.pow(.3, dt); f.a = wrapA(f.a + f.turn * dt);
        if (f.y < H * .18) f.a += wrapA(Math.PI / 2 - f.a) * dt; if (f.y > H - 30) f.a += wrapA(-Math.PI / 2 - f.a) * dt;
        f.x += Math.cos(f.a) * f.v * dt; f.y += Math.sin(f.a) * f.v * dt * .7 + Math.sin(t * 1.3 + f.ph * 6) * 3 * dt;
        if (f.x < -30) f.x = W + 30; else if (f.x > W + 30) f.x = -30;
      }
    },
    draw(st, g, W, H, t, br) {
      const img = fireflyImg(); g.globalCompositeOperation = 'lighter';
      for (const f of st.p) {
        const u = (t / f.P + f.ph) % 1, blink = u < .4 ? Math.pow(Math.sin(Math.PI * u / .4), 2) : 0;
        const b = br == null ? (.06 + .94 * blink) * st.lv : st.lv * (.5 + .5 * blink); if (b < .02) continue;
        const G = f.G * (.6 + .4 * b); g.globalAlpha = Math.min(1, b); g.drawImage(img, f.x - G, f.y - G, G * 2, G * 2);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
  },
  // 櫻花：花瓣一邊翻轉、一邊左右擺著往下飄
  sakura: {
    init(st, W, H) { st.p = []; const n = Math.min(50, Math.round(22 * W * H / 259200)); for (let i = 0; i < n; i++) st.p.push(this.petal(W, Math.random() * H)); },
    petal(W, y) {
      const R = Math.random, im = petalImgs();
      return { x: R() * (W + 80) - 80, y, vy: 24 + R() * 20, vx: 6 + R() * 10, rot: R() * 6.28, vr: (R() - .5) * 2.4, fl: R() * 6.28, vf: 1.5 + R() * 2.5,
        sw: R() * 6.28, fs: .6 + R() * .8, amp: 8 + R() * 16, sz: 12 + R() * 9, img: im[(R() * 3) | 0], a: .8 + R() * .2 };
    },
    move(st, dt, W, H) {
      for (const p of st.p) {
        p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt; p.fl += p.vf * dt; p.sw += p.fs * dt;
        if (p.y > H + 24 || p.x > W + 40) Object.assign(p, this.petal(W, -24 - Math.random() * 40));
      }
    },
    draw(st, g) {
      for (const p of st.p) {
        g.save(); g.translate(p.x + Math.sin(p.sw) * p.amp, p.y); g.rotate(p.rot); g.scale(1, .2 + .8 * Math.abs(Math.cos(p.fl)));
        g.globalAlpha = p.a; g.drawImage(p.img, -p.sz / 2, -p.sz / 2, p.sz, p.sz); g.restore();
      }
      g.globalAlpha = 1;
    }
  },
  // 夜空：流星雨。平常什麼都沒有，每隔 15～26 秒來一陣，一次三到六顆；另外有幾顆星星輪流閃，偶爾飛過一台飛碟
  meteors: {
    init(st) { st.p = []; st.q = []; st.next = 4 + Math.random() * 8; st.u = null; st.uNext = 25 + Math.random() * 30; st.tw = null; },
    move(st, dt, W, H) {
      st.next -= dt;
      if (st.next <= 0) {
        const n = 3 + ((Math.random() * 4) | 0);
        for (let i = 0; i < n; i++) st.q.push(i * (.12 + Math.random() * .35));
        st.next = 15 + Math.random() * 11;
      }
      st.q = st.q.map(v => v - dt).filter(v => { if (v <= 0) { st.p.push(newMet(W, H)); return false; } return true; });
      const keep = [];
      for (const m of st.p) { m.age += dt; const d = m.v * dt; m.trav += d; m.x += m.dx * d; m.y += m.dy * d; if (m.age < m.life) keep.push(m); }
      st.p = keep;
      if (!st.tw) { st.tw = []; for (let i = 0; i < 11; i++) st.tw.push(newTw(W, H)); }
      for (const w of st.tw) { w.t += dt; if (w.t > w.up + w.hold + w.dn) { const n = newTw(W, H); n.t = -Math.random() * w.gap; Object.assign(w, n); } }
      if (!st.u) { st.uNext -= dt; if (st.uNext <= 0) { st.u = newUfo(W, H); st.uNext = 70 + Math.random() * 70; } }
      else {
        const u = st.u; u.t += dt;
        if (!u.out && u.t > u.cruise) { u.out = true; u.outT = u.t; }
        const k = u.out ? u.t - u.outT : 0, sp = u.v * (1 + k * k * 34); u.sp = sp;
        u.x += u.dir * sp * dt; if (u.out) u.y0 -= sp * .35 * dt;
        u.y = u.y0 + Math.sin(u.t * 1.1) * 3.5;
        u.a = Math.min(1, u.t / 1.2) * (u.out ? Math.max(0, 1 - k / 1.1) : 1);
        if (u.a <= 0 || u.x < -120 || u.x > W + 120 || u.y < -120) st.u = null;
      }
    },
    draw(st, g, W, H, t) {
      const img = metImg();
      if (st.u) drawUfo(g, st.u, t);
      g.globalCompositeOperation = 'lighter';
      if (st.tw) for (const w of st.tw) {
        const a = twA(w); if (a <= .02) continue;
        const r = w.r * 3.2; g.globalAlpha = a * .95; g.drawImage(img, w.x - r, w.y - r, r * 2, r * 2);
        if (w.r > 2.4) {
          const L = w.r * 3.4; g.strokeStyle = 'rgba(255,255,255,' + (a * .45).toFixed(3) + ')'; g.lineWidth = .8;
          g.beginPath(); g.moveTo(w.x - L, w.y); g.lineTo(w.x + L, w.y); g.moveTo(w.x, w.y - L); g.lineTo(w.x, w.y + L); g.stroke();
        }
        g.globalAlpha = 1;
      }
      for (const m of st.p) {
        const u = m.age / m.life, a = (u < .08 ? u / .08 : 1) * (u > .62 ? Math.max(0, (1 - u) / .38) : 1) * .9;
        if (a <= .01) continue;
        const L = Math.min(m.len, m.trav), tx = m.x - m.dx * L, ty = m.y - m.dy * L, gr = g.createLinearGradient(m.x, m.y, tx, ty);
        gr.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(3) + ')'); gr.addColorStop(.18, 'rgba(214,232,255,' + (a * .55).toFixed(3) + ')');
        gr.addColorStop(.55, 'rgba(150,190,255,' + (a * .18).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(120,160,255,0)');
        g.strokeStyle = gr; g.lineWidth = m.w; g.lineCap = 'round';
        g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(tx, ty); g.stroke();
        const r = m.w * 3.4; g.globalAlpha = a; g.drawImage(img, m.x - r, m.y - r, r * 2, r * 2); g.globalAlpha = 1;
      }
      g.globalCompositeOperation = 'source-over';
    }
  },
 // 脈輪：七個脈輪沿著中脈，每 8 秒一道光從海底輪走到頂輪，到頂上散成一圈光；小光點沿著中脈往上飄
 chakra:{lay:true,init(st){st.stars=[];for(let i=0;i<64;i++)st.stars.push({x:Math.random(),y:Math.random(),r:.5+Math.random()*.9,ph:Math.random()*6.28,f:.3+Math.random()*.7});st.p=[];st.acc=0;},
  move(st,dt,W,H){const L=chLay(st,W,H);st.acc+=5*dt;while(st.acc>=1){st.acc-=1;st.p.push({y:L.bot-Math.random()*30,v:30+Math.random()*30,ph:Math.random()*6.28,r:1.2+Math.random()*1.2,life:0});}
    st.p=st.p.filter(q=>{q.y-=q.v*dt;q.ph+=dt*3;q.life+=dt;return q.y>L.top&&q.y<H+40;});},
  draw(st,g,W,H,t){const L=chLay(st,W,H),x=L.x,top=L.top,bot=L.bot,K=L.k;
    g.globalCompositeOperation='lighter';g.fillStyle='#d8d2ff';
    for(const s of st.stars){g.globalAlpha=.18+.22*Math.pow(Math.sin(t*s.f+s.ph),2);g.beginPath();g.arc(s.x*W,s.y*H,s.r,0,6.2832);g.fill();}
    g.globalAlpha=1;if(K<=0){g.globalCompositeOperation='source-over';return;}g.globalAlpha=K;
    const c=t%8,pulse=c<2.6?bot+(top-bot)*ezC(c/2.6):null,bloom=c>=2.4&&c<5?(c-2.4)/2.6:0;
    const dim=g.createLinearGradient(0,bot,0,top);C7S.forEach((cc,i)=>dim.addColorStop(i/6,'rgba('+cc+',.2)'));g.fillStyle=dim;g.beginPath();g.roundRect(x-5,top,10,bot-top,5);g.fill();
    g.save();g.shadowColor='rgba(190,176,250,.6)';g.shadowBlur=20;const lit=g.createLinearGradient(0,bot,0,top);C7S.forEach((cc,i)=>lit.addColorStop(i/6,'rgba('+cc+','+(L.run?.6:.56)+')'));
    g.fillStyle=lit;g.beginPath();g.roundRect(x-5,top,10,bot-top,5);g.fill();g.restore();
    g.fillStyle='rgba(255,255,255,'+(L.run?.26:.22)+')';g.fillRect(x-1.2,top+5,2.4,bot-top-10);
    L.ys.forEach((y,i)=>{const k=.66+(pulse===null?0:Math.exp(-Math.pow((y-pulse)/30,2)));glowC(g,x,y,32+12*Math.min(1,k),C7S[i],.38*k);glowC(g,x,y,12,'255,255,255',.45*Math.min(1.2,k),.5);});
    if(pulse!==null)glowC(g,x,pulse,30,'255,255,255',.5);
    if(bloom>0){const r=10+(L.run?26:54)*ezC(Math.min(1,bloom)),a=(1-bloom)*(L.run?.4:.5);glowC(g,x,top+10,26+30*bloom,'220,190,255',a);g.strokeStyle='rgba(230,210,255,'+(a*.8).toFixed(3)+')';g.lineWidth=1.2;g.beginPath();g.arc(x,top+10,r,0,6.2832);g.stroke();}
    const img=chDot();for(const q of st.p){g.globalAlpha=Math.min(1,q.life*2)*.7*K;g.drawImage(img,x-q.r*2+Math.sin(q.ph)*6,q.y-q.r*2,q.r*4,q.r*4);}
    g.globalAlpha=1;g.globalCompositeOperation='source-over';if(L.run)fxClear(g,L.clear);}},
 // 中脈：一道金色光柱從底下貫通到頭頂，小光點一直用同樣的速度往上流，頭頂一團柔和的光
 goldbeam:{lay:true,init(st,W,H){st.p=[];for(let i=0;i<40;i++)st.p.push(this.mote(H,true));},
  mote(H,any){return {y:any?Math.random()*H:H+Math.random()*20,dx:(Math.random()*2-1)*(4+Math.random()*20),v:40+Math.random()*55,ph:Math.random()*6.28,f:1+Math.random()*2,r:1+Math.random()*1.6};},
  move(st,dt,W,H){const L=chLay(st,W,H,true);for(let i=0;i<st.p.length;i++){const q=st.p[i];q.y-=q.v*dt;q.ph+=q.f*dt;if(q.y<L.top+6){st.p[i]=this.mote(H,false);st.p[i].y=L.bot+Math.random()*20;}}},
  draw(st,g,W,H,t){const L=chLay(st,W,H,true),x=L.x,top=L.top,bot=L.bot,K=L.k*.75,sh=.9+.1*Math.sin(t*1.7)*Math.sin(t*.63),beam=gbBeam();if(K<=0)return;
    g.globalCompositeOperation='lighter';glowC(g,x,bot-20,90,'255,150,60',.22*K);
    g.globalAlpha=.6*K*sh;g.drawImage(beam,x-115,top,230,bot-top);g.globalAlpha=.95*K*sh;g.drawImage(beam,x-42,top,84,bot-top);g.globalAlpha=1;
    g.fillStyle='rgba(255,240,205,'+(.6*K).toFixed(3)+')';g.fillRect(x-5,top+6,10,bot-top-12);
    glowC(g,x,top+4,80,'255,196,110',.34*K);glowC(g,x,top+4,26,'255,240,210',.7*K,.5);
    const img=gbDot();for(const q of st.p){const e=Math.max(0,Math.min(1,(q.y-top)/60,(bot-q.y)/60));if(e<=0)continue;g.globalAlpha=e*(.45+.55*Math.pow(Math.sin(q.ph),2))*K;g.drawImage(img,x+q.dx+Math.sin(q.ph*.7)*2-q.r*2,q.y-q.r*2,q.r*4,q.r*4);}
    g.globalAlpha=1;g.globalCompositeOperation='source-over';if(L.run)fxClear(g,L.clear);}},
 // 脈輪2（七彩脈輪）：七個符號照傳統的顏色，由下往上紅橙黃綠藍靛紫，花瓣慢慢地轉（相鄰的兩個方向相反）。
 // 一顆白光從下往上走，走到哪一個，那一個就開大一點、亮一下、送出一圈光；七個都開過以後一起亮一會兒，28 秒一輪（不跟著呼吸）
 chakra7:{lay:true,
  init(st,W,H){st.md=[];for(let i=0;i<14;i++)st.md.push({x:Math.random()*W,y:Math.random()*H,v:5+Math.random()*9,ph:Math.random()*6.28,f:.6+Math.random()*.9,a:.3+Math.random()*.4,c:CHK_C7[i%7]});},
  move(st,dt,W,H){for(const q of st.md){q.y-=q.v*dt;q.ph+=q.f*dt;q.x+=Math.sin(q.ph)*5*dt;if(q.y<60){q.y=H-20;q.x=Math.random()*W;}}},
  draw(st,g,W,H,t){const L=chkLay(st,W,H),d=Math.min(2,window.devicePixelRatio||1),tt=reducedMotion()?12.6:t,c=tt%28,K=L.k,x=L.x,ys=L.ys,Rr=L.R,tb=k=>1.5+k*3.4,all=c>24?Math.sin(Math.PI*(c-24)/4):0;
    chkBase(st,g,W,H,'s',(x2,R)=>chkStars(x2,W,H,R,Math.round(W*H/2600),'220,214,255'));
    g.globalCompositeOperation='lighter';
    for(const q of st.md){const e=Math.max(0,Math.min(1,(q.y-60)/60,(H-20-q.y)/40));chkGlow(g,q.x,q.y,6,q.c,q.a*e*.55);}
    if(K<=0){g.globalCompositeOperation='source-over';return;}
    // 中脈：一條很細的彩色線
    const lg=g.createLinearGradient(0,ys[0],0,ys[6]);for(let i=0;i<7;i++)lg.addColorStop(i/6,'rgba('+CHK_C7[i]+','+chkA((.22+.25*all)*K)+')');g.fillStyle=lg;g.fillRect(x-1,ys[6],2,ys[0]-ys[6]);
    let k=-1;for(let i=0;i<6;i++)if(c>=tb(i)&&c<tb(i+1))k=i;
    if(k>=0){const u=ezC(Math.max(0,Math.min(1,(c-tb(k)-.9)/2.3))),py=ys[k]+(ys[k+1]-ys[k])*u;chkGlow(g,x,py,14,'255,255,255',.5*Math.sin(Math.PI*u)*K);}
    for(let i=0;i<7;i++){const u=(c-tb(i))/.95,e=Math.exp(-u*u),col=CHK_C7[i],o={c:col,hi:chkMix(col,.55),lw:1.15,gl:L.run?7:9};
      chkGlow(g,x,ys[i],Rr*(2.4+1.8*e+all),col,(.2+.55*e+.25*all)*K);
      chkPut(g,x,ys[i],i,Rr,o,d,(.66+.4*e+.3*all+.08*Math.sin(tt*1.3+i))*K,tt*(i%2?.14:-.14)*(.7+i*.06),1+.16*e);
      const rc=c-tb(i);if(rc>0&&rc<2.6){g.strokeStyle='rgba('+col+','+chkA((1-rc/2.6)*.5*K)+')';g.lineWidth=1.1;g.beginPath();g.arc(x,ys[i],Rr*(1.05+rc*1.1),0,6.2832);g.stroke();}}
    if(all>0)chkGlow(g,x,ys[6]-Rr*.6,Rr*5*all,'210,170,255',.35*all*K);
    g.globalCompositeOperation='source-over';if(L.run)fxClear(g,L.clear);}},
 oil:OIL_FX,
 vscrim:{lay:true,init(){},move(){},draw(st,g,W,H){oilScrim(g,W,H,st.lay||{});}},
 fscrim:{lay:true,init(){},move(){},draw(st,g,W,H){g.save();g.globalAlpha=.45;oilScrim(g,W,H,st.lay||{});g.restore();}},   // 瀑布：和營火3一樣只畫字後面的暗影，但淡一半多，瀑布才亮
   // 營火3：影片在畫布底下，畫布只負責字後面的暗影
 // 海洋：閃光很亮，暗影深一點，練習中整片再壓暗；寬螢幕的首頁鋪滿整個畫面，字在中間，暗影從中間往左右淡掉（手機橫放字排得很開，整片一樣暗）
 wscrim:{lay:true,init(){},move(){},draw(st,g,W,H){const L=st.lay||{};
  if(L.home&&deskLand()){g.fillStyle='rgba(4,12,20,.3)';g.fillRect(0,0,W,H);return;}
  if(L.home&&landscape()){g.fillStyle='rgba(4,12,20,.36)';g.fillRect(0,0,W,H);return;}
  if(L.home&&W>600){const c=W/2,w=Math.min(W/2,420),gr=g.createLinearGradient(c-w,0,c+w,0);[[0,0],[.25,.3],[.5,.36],[.75,.3],[1,0]].forEach(([p,a])=>gr.addColorStop(p,'rgba(4,12,20,'+a+')'));g.fillStyle=gr;g.fillRect(c-w,0,w*2,H);return;}
  if(L.vis){g.fillStyle='rgba(4,12,20,.34)';g.fillRect(0,0,W,H);}
  g.save();g.globalAlpha=L.home||L.vis?.6:.85;oilScrim(g,W,H,L);g.restore();}},
 // 夜景、太陽：亮的地方多，先整片壓暗一點，再畫和海洋一樣的暗影
 sscrim:{lay:true,init(){},move(){},draw(st,g,W,H){g.fillStyle='rgba(8,4,2,.24)';g.fillRect(0,0,W,H);FXS.wscrim.draw(st,g,W,H);}},
 // 晨光、樹蔭：影片比較亮，先整片壓暗一點（偏綠），再畫和海洋一樣的暗影
 gscrim:{lay:true,init(){},move(){},draw(st,g,W,H){g.fillStyle='rgba(4,14,9,.26)';g.fillRect(0,0,W,H);FXS.wscrim.draw(st,g,W,H);}},
 // 海光、水母、海龜：影片比較亮，先整片壓暗一點（偏藍），再畫和海洋一樣的暗影
 dscrim:{lay:true,init(){},move(){},draw(st,g,W,H){g.fillStyle='rgba(2,12,24,.26)';g.fillRect(0,0,W,H);FXS.wscrim.draw(st,g,W,H);}},
 // 光洞：直的畫面洞口很亮，正好在標題後面，上面三成多先壓暗，再畫和海洋一樣的暗影
 cscrim:{lay:true,init(){},move(){},draw(st,g,W,H){if(H>W){const gr=g.createLinearGradient(0,0,0,H*.36);gr.addColorStop(0,'rgba(2,8,20,.5)');gr.addColorStop(.6,'rgba(2,8,20,.42)');gr.addColorStop(1,'rgba(2,8,20,0)');g.fillStyle=gr;g.fillRect(0,0,W,H*.36);}FXS.wscrim.draw(st,g,W,H);}},
 bone1:bnFx('moon'),bone2:bnFx('ink'),bone3:bnFx('candle')
};
// 脈輪、中脈：量出呼吸圖形和「吸氣／數字」在畫面上的位置（看不見的不算），中脈的光才知道要放哪、避開哪裡
function fxLay(host, c) {
  const cr = c.getBoundingClientRect(), R = e => { const r = e.getBoundingClientRect(); return r.width ? { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height } : null; };
  const all = sel => [...host.querySelectorAll(sel)].map(R).filter(Boolean);
  return { home: host.classList.contains('home'), vis: all('[data-fxvis]')[0] || null, clear: all('[data-fxclear]') };
}
// 要畫在哪個畫面：目前打開的練習畫面，沒有的話就是首頁（冰人呼吸的閉氣畫面、觀想的全螢幕動畫不畫）
function fxHost() {
  const open = Object.values(screens).find(s => !s.hidden);
  return open ? (open.classList.contains('wh-hold') || open.classList.contains('vz-full') ? null : open) : document.querySelector('.home');
}
function drawFx(now) {
  fx.raf = requestAnimationFrame(drawFx);
  const host = fxHost(), c = fx.c, bnT = bnEl();
  if (!host) { c.hidden = true; fx.last = null; return; }
  if (c.parentNode !== host) host.prepend(c);
  const ve = fx.vw || fx.v;   // 燭光的影片裝在一層框裡，搬的是那層框
  if (ve && (ve.parentNode !== host || ve.nextSibling !== c)) { host.insertBefore(ve, c); vidGo(fx.v); }   // 影片跟著畫布換到現在的畫面
  c.hidden = false;
  const W = c.clientWidth, H = c.clientHeight; if (!W || !H) return;
  const still = reducedMotion();
  if (!fx.st || Math.abs(W - fx.w) > 40) { fx.st = {}; FXS[fx.kind].init(fx.st, W, H); fx.drawn = null; }
  if (still && fx.drawn === host && W === fx.w && H === fx.h && !(FXS[fx.kind].relay && now - (fx.layT || 0) > 400)) return;   // 減少動態效果：畫面沒換就不重畫（燭光要跟著動畫的位置，每 0.4 秒補畫一次）
  fx.w = W; fx.h = H;
  const k = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(W * k), ch = Math.round(H * k);
  if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  const dt = still || fx.last == null ? 0 : Math.min(.05, Math.max(0, now - fx.last) / 1000); fx.last = now;
  const t = now / 1000, br = breathNow(), F = FXS[fx.kind];
  if (F.lay && (fx.layHost !== host || now - (fx.layT || 0) > (F.layMs || 300))) { fx.layHost = host; fx.layT = now; fx.st.lay = fxLay(host, c); }
  fx.st.el = bnT; fx.st.ls = !!(ls && !screens.lsRun.hidden);
  fx.st.run = /Run$|^run$/.test(host.id || ''); fx.st.ex = host === screens.run && cur != null && EX[cur] ? EX[cur].id : null;   // 燭光：是不是練習中、是哪個練習
  F.move(fx.st, dt, W, H, t, br);
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); F.draw(fx.st, g, W, H, t, br);
  fx.drawn = host;
}
// ---------- 影片主題（營火3）：<video> 跟著畫布放在同一個畫面裡、畫布底下 ----------
// 一定要靜音＋playsinline 手機才會自動播；減少動態效果時不播；播不了（例如 iPhone 省電模式）就藏起來，露出底下同一格的靜止圖
// 燭光（box）：影片不鋪滿，裝在可以搬動的框裡，位置由 CD_FX 算
const VIDEO = { vfire: { src: 'assets/video/fire3.mp4', poster: 'assets/video/fire3-poster.jpg' }, falls: { src: 'assets/falls/falls.mp4', poster: 'assets/falls/falls-poster.jpg' }, stream: { src: 'assets/stream/stream.mp4', poster: 'assets/stream/stream-poster.jpg' }, candle: { src: 'assets/candle/candle.mp4', poster: 'assets/candle/candle-poster.jpg', box: true } };
function vidGo(v) {
  if (!v || !v.isConnected) return;
  if (reducedMotion()) { try { v.pause(); } catch (err) {} return; }
  if (v.error || (v.readyState === 0 && v.networkState === 3)) v.load();   // 在背景太久、影片資料被手機丟掉了：重新載入
  const p = v.play(); if (p && p.then) p.then(() => { v.style.visibility = ''; }, () => { v.style.visibility = 'hidden'; vidWait(); });
}
// 不能自動播（省電模式、剛從背景回來還不讓播）：等使用者下一次碰畫面再播
let vidWaiting = false;
function vidWait() {
  if (vidWaiting) return; vidWaiting = true;
  const E = ['pointerdown', 'touchend', 'keydown'], go = () => { vidWaiting = false; E.forEach(e => document.removeEventListener(e, go, true)); vidGo(fx.v); };
  E.forEach(e => document.addEventListener(e, go, true));
}
function syncVideo() {
  const V = WIDE_VID[state.theme] ? { src: wideFile(state.theme) + '.mp4', poster: wideFile(state.theme) + '-poster.jpg' } : VIDEO[state.theme];
  if (!V) { if (fx.v) { (fx.vw || fx.v).remove(); fx.v = null; fx.vw = null; } return; }
  if (fx.v && fx.v.dataset.k === state.theme && fx.v.dataset.s === V.src) { if (fx.v.isConnected) vidGo(fx.v); return; }
  if (fx.v) (fx.vw || fx.v).remove();
  fx.vw = null;
  const v = fx.v = document.createElement('video'); v.className = V.box ? 'cdvid' : 'vidbg'; v.dataset.k = state.theme; v.dataset.s = V.src;
  v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
  ['muted', 'playsinline', 'webkit-playsinline', 'loop', 'disablepictureinpicture'].forEach(a => v.setAttribute(a, ''));
  v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.poster = V.poster; v.preload = reducedMotion() ? 'none' : 'auto'; v.src = V.src;
  if (V.box) { const w = fx.vw = document.createElement('div'), b = document.createElement('div'); w.className = 'cdwrap'; w.setAttribute('aria-hidden', 'true'); b.className = 'cdbox'; b.dataset.cdbox = '1'; b.appendChild(v); w.appendChild(b); }
}
// 海洋、外太空：手機轉方向、電腦視窗變寬變窄時，換成直式或橫式的影片和背景圖
function syncWide() { if (WIDE_VID[state.theme]) applyTheme(); }
if (WIDE_MQ) { if (WIDE_MQ.addEventListener) WIDE_MQ.addEventListener('change', syncWide); else if (WIDE_MQ.addListener) WIDE_MQ.addListener(syncWide); }
// 從別的 App 或分頁回來：馬上叫影片繼續播，過一下再叫一次（有的手機剛回來時還不讓播）
const vidBack = () => { if (document.hidden || !fx.v) return; vidGo(fx.v); setTimeout(() => vidGo(fx.v), 500); setTimeout(() => vidGo(fx.v), 1500); };
document.addEventListener('visibilitychange', vidBack); window.addEventListener('pageshow', vidBack); window.addEventListener('focus', vidBack);
// 看門狗：畫面看得到、影片卻停著，就叫它繼續播；卡在同一格超過 3 秒、又不是正在下載，就重新載入再播
setInterval(() => {
  const v = fx.v; if (!v || !v.isConnected || document.hidden || reducedMotion()) return;
  const ct = v.currentTime;
  if (v.paused) { v._stuck = 0; vidGo(v); }
  else if (ct === v._ct && v.networkState !== 2) { v._stuck = (v._stuck || 0) + 1; if (v._stuck >= 2) { v._stuck = 0; v.load(); vidGo(v); } }
  else v._stuck = 0;
  v._ct = ct;
}, 1500);
function syncSparks() {
  syncVideo();
  const kind = FX_OF[state.theme], on = !!kind && !((kind === 'sparks' || kind === 'meteors') && reducedMotion());
  if (on) {
    if (!fx.c) { fx.c = document.createElement('canvas'); fx.c.className = 'sparks'; fx.c.setAttribute('aria-hidden', 'true'); }
    if (fx.kind !== kind) { fx.kind = kind; fx.st = null; fx.last = null; }
    if (!fx.raf) { fx.last = null; fx.raf = requestAnimationFrame(drawFx); }
  } else {
    if (fx.raf) cancelAnimationFrame(fx.raf);
    fx.raf = 0; fx.st = null; fx.kind = null;
    if (fx.c) fx.c.remove();
  }
}

// ---------- 首頁右上角選單 ----------
function setMenu(open) {
  $('menuPop').hidden = !open;
  $('menuBtn').setAttribute('aria-expanded', open);
}
// ---------- 字體大小（首頁「設定」裡：標準、大、特大；記在這台裝置，不跟著雲端同步，每台裝置的螢幕不一樣） ----------
// 一般的字乘 --fs；26px 以上的大字、大數字乘 --fsl（只放大一半，免得撐破版面）。styles.css 和說明、感謝、隱私權頁都用這兩個變數
const FSZ = [['標準', 1], ['大', 1.15], ['特大', 1.3]];
function fszK() { return FSZ[+state.fsz] ? +state.fsz : 0; }
function upLabel() { return fszK() > 1 ? '＋ 上傳' : '＋ 上傳錄音'; }   // 特大時「＋ 上傳錄音」放不進三欄的按鈕
function applyFsz() {
  const k = fszK(), f = FSZ[k][1], st = document.documentElement.style;
  if (f === 1) { st.removeProperty('--fs'); st.removeProperty('--fsl'); } else { st.setProperty('--fs', String(f)); st.setProperty('--fsl', String(1 + (f - 1) / 2)); }
  document.querySelectorAll('[data-fsz-pick]').forEach(b => b.classList.toggle('on', +b.dataset.fszPick === k));
  $('fszCur').textContent = FSZ[k][0];
}
function setFszOpen(open) { $('fszOpts').hidden = !open; $('fszItem').setAttribute('aria-expanded', open); }
$('fszItem').addEventListener('click', () => setFszOpen($('fszOpts').hidden));
document.querySelectorAll('[data-fsz-pick]').forEach(b => b.addEventListener('click', () => { state.fsz = +b.dataset.fszPick; save(); applyFsz(); remindMeasure(); }));
applyFsz();
// 「設定」裡的「主題」：點了才展開所有主題
function setThemeOpen(open) { $('themeOpts').hidden = !open; $('themeItem').setAttribute('aria-expanded', open); }
$('themeItem').addEventListener('click', () => setThemeOpen($('themeOpts').hidden));
$('menuBtn').addEventListener('click', () => setMenu($('menuPop').hidden));
document.addEventListener('click', e => { if (!e.target.closest('#menu')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ---------- 雲端同步：練習紀錄、勳章、冰人呼吸紀錄和設定，存在每個人自己的 Google 雲端硬碟 ----------
// 放在雲端硬碟裡「應用程式專用」的隱藏資料夾：只有這個網站讀得到，別人（包括做網站的人）都看不到。
// 在 Google Cloud 建好「網頁應用程式」用戶端後，把用戶端 ID 填在這裡；空的就完全不顯示同步。
var GOOGLE_CLIENT_ID = '1015820070001-lsv79hbhorgdjl31s4nbltm3drict1r6.apps.googleusercontent.com';
var SYNC_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
var SYNC_FILE = 'haohao-breath.json';
var LS_SYNC = 'haohao-breath-sync';   // 這台裝置的登入狀態 { email, token, exp, fileId, at }
var DRIVE = 'https://www.googleapis.com/drive/v3', UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
var syncOn = !!GOOGLE_CLIENT_ID;
// 會同步的設定（音量每台裝置不一樣，不同步）
var SET_KEYS = ['custom', 'minutes', 'music', 'theme', 'wh', 'whAck', 'nMode', 'rMode', 'cueSet', 'bellyCue', 'bellyNoEnd', 'bellySlow', 'bellyFrom', 'bellyRamp', 'fMode', 'rbAck', 'rbSnd', 'lsSel', 'lsMin', 'lsFade', 'lsDim', 'lsMode', 'lsSeq', 'lqS', 'lqSId', 'lsXf', 'bnOpen', 'bnMin', 'bnAck', 'bnSkin', 'rcWhat', 'rcDbN', 'remind', 'remindMode', 'remindOff', 'decks', 'videos', 'reads', 'recipes', 'relisten', 'relistenS', 'relistenN'];
// state.sy（跟著設定一起存）：dev 這台裝置的代號、others 其他裝置的紀錄、stamps 每項設定最後修改的時間、dirty 最後一次有變更的時間
var sync = null, lastSnap = null, applying = false;
var syncTimer = 0, syncBusy = false, syncAgain = false, syncErr = '', tokenClient = null, gisP = null;
// 比較兩份資料：先把物件的欄位排好順序，順序不同但內容一樣也算一樣
const syCanon = v => Array.isArray(v) ? v.map(syCanon) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { o[k] = syCanon(v[k]); return o; }, {}) : v;
const sySame = (a, b) => JSON.stringify(syCanon(a)) === JSON.stringify(syCanon(b));
const r1 = x => Math.round(x * 10) / 10;   // 秒數留一位小數，免得加加減減出現很長的小數

// 設定攤平成一項一項：custom.box、wh.rounds… 各自比修改時間
function setFlat(st) {
  const f = {};
  const put = (k, v) => {
    if (v === undefined || v === null) return;
    if (typeof v === 'string' && v.startsWith('mine:')) v = 'mine';   // 自己上傳的錄音只在那台裝置上
    f[k] = v;
  };
  SET_KEYS.forEach(k => {
    const v = st[k];
    if (k === 'custom' || k === 'wh') Object.keys(v || {}).forEach(j => put(k + '.' + j, v[j]));
    // 聆聽選的聲音：自己上傳的錄音只在那台裝置上，不同步
    else if (k === 'lsSel') put(k, (Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && !x.startsWith('mine:')));
    // 句子：一句一項（remind.代號），兩台裝置各自新增的合起來都在，不會互相蓋掉；刪掉的也有時間，不會被另一台加回來。
    // 句子屬於哪一副牌另外記一項（remindDeck.句子的代號）：還沒更新的裝置不認得這一項，改句子的內容時不會動到它，所以不會把句子弄回第一副
    else if (k === 'remind') (Array.isArray(v) ? v : []).forEach(x => {
      if (!(x && /^[a-z0-9]+$/i.test(x.id) && typeof x.t === 'string' && x.t.trim())) return;
      put(k + '.' + x.id, { t: x.t, c: +x.c || 0 });
      if (typeof x.d === 'string' && DECK_ID.test(x.d)) put('remindDeck.' + x.id, x.d);
    });
    // 牌：一副一項（decks.代號），兩台裝置各自加的牌合起來都在；刪掉的牌也有時間，不會被另一台加回來。
    // 清單是空的（只有原本那一副、還沒改過）也照原本那一副記一項：這樣之後只是加第二副牌，不會被當成「改了第一副」，
    // 把另一台裝置幫第一副取的名字、選的顏色蓋掉
    else if (k === 'decks') {
      const K = (Array.isArray(v) ? v : []).filter(x => x && typeof x.id === 'string' && DECK_ID.test(x.id));
      (K.length ? K : [DECK0]).forEach(x => put(k + '.' + x.id, { n: String(x.n == null ? '' : x.n), col: deckColOf(x), home: !!x.home, c: +x.c || 0 }));
    }
    // 影片：一支一項（videos.代號），和句子一樣，兩台裝置各自加的合起來都在；刪掉的也有時間，不會被另一台加回來
    // 朗讀的文字：一份一項（reads.代號），和影片一樣
    else if (k === 'reads') (Array.isArray(v) ? v : []).forEach(x => { if (x && RD_KEY.test(x.id) && typeof x.t === 'string' && x.t.trim()) put(k + '.' + x.id, { n: String(x.n || ''), t: x.t, c: +x.c || 0 }); });
    // 食譜：一道一項（recipes.代號），和影片一樣。照片只在放照片的那台裝置，這裡只有照片的代號
    else if (k === 'recipes') (Array.isArray(v) ? v : []).forEach(x => { const y = rpClean(x && x.id, x); if (y) { const { id, ...r } = y; put(k + '.' + id, r); } });
    // 存起來的「接著播」清單：一份一項（lqS.代號），和影片一樣
    else if (k === 'lqS') lqSAll(v).forEach(x => { const { id, ...y } = x; put(k + '.' + id, y); });
    // 共修重聽：一天一項（relisten.2026-12），兩台裝置各自打的勾合起來都在；取消的也有時間，不會被另一台加回來
    // 每段的想再聽一天一項（relistenS.2026-12），心得一則一項（relistenN.2026-12e）；還沒更新的裝置不認得，會照原樣留在雲端
    else if (k === 'relisten' || k === 'relistenS' || k === 'relistenN') { const c = (k === 'relisten' ? rlClean : k === 'relistenS' ? rlCleanS : rlCleanN)(v); Object.keys(c).forEach(j => put(k + '.' + j, c[j])); }
    else if (k === 'videos') (Array.isArray(v) ? v : []).forEach(x => { if (x && VD_KEY.test(x.id) && VD_ID.test(x.y)) put(k + '.' + x.id, { y: x.y, n: String(x.n || ''), m: +x.m || 0, c: +x.c || 0 }); });
    else put(k, v);
  });
  return f;
}
function applySet(f) {
  const o = { custom: {}, wh: {}, remind: {}, remindDeck: {}, decks: {}, videos: {}, reads: {}, recipes: {}, relisten: {}, relistenS: {}, relistenN: {}, lqS: {} };
  Object.keys(f).forEach(k => {
    const i = k.indexOf('.');
    if (i > 0) { const a = k.slice(0, i); if (o[a]) o[a][k.slice(i + 1)] = f[k]; } else o[k] = f[k];
  });
  // 別台裝置選的是自己上傳的錄音（這台沒有那個檔案），或這個版本還沒有的音樂：維持這台原本的選擇
  const ok = m => m === 'none' || MUSIC.some(([k]) => k === m);
  const pick = (v, was) => (v === 'mine' || !ok(v) ? was : v);
  state.custom = o.custom;
  const w = { ...o.wh };
  if (w.music !== undefined) w.music = pick(w.music, state.wh && state.wh.music);
  if (w.music === undefined) delete w.music;
  state.wh = w;
  SET_KEYS.forEach(k => {
    if (k === 'custom' || k === 'wh' || k === 'remind' || k === 'decks' || k === 'videos' || k === 'reads' || k === 'recipes' || k === 'relisten' || k === 'relistenS' || k === 'relistenN' || k === 'lqS' || !(k in o)) return;
    // 聆聽：別台裝置選的聲音，加上這台自己上傳、正在選的錄音（最多 3 種）
    if (k === 'lsSel') { const own = (Array.isArray(state.lsSel) ? state.lsSel : []).filter(x => typeof x === 'string' && x.startsWith('mine:')); state.lsSel = [...(Array.isArray(o[k]) ? o[k] : []), ...own].slice(0, 3); return; }
    state[k] = k === 'music' ? pick(o[k], state.music) : o[k];
  });
  // 句子：把一句一項的排回清單，照新增的先後；屬於哪一副牌從 remindDeck 那一項拿
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), rm = obj(o.remind), rd = obj(o.remindDeck), dk = obj(o.decks);
  state.remind = Object.keys(rm).filter(id => rm[id] && typeof rm[id].t === 'string' && rm[id].t.trim()).map(id => {
    const x = { id, t: remindCut(rm[id].t), c: +rm[id].c || 0 };
    if (typeof rd[id] === 'string' && DECK_ID.test(rd[id])) x.d = rd[id];
    return x;
  }).sort((x, y) => x.c - y.c || (x.id < y.id ? -1 : 1));
  // 牌：把一副一項的排回清單，照建立的先後
  state.decks = Object.keys(dk).filter(id => DECK_ID.test(id) && dk[id] && typeof dk[id] === 'object').map(id => ({ id, n: deckCutName(dk[id].n == null ? '' : dk[id].n), col: deckColOf(dk[id]), home: !!dk[id].home, c: +dk[id].c || 0 })).sort((x, y) => x.c - y.c || (x.id < y.id ? -1 : 1));
  // 影片：把一支一項的排回清單，照加入的先後
  const vd = obj(o.videos);
  state.videos = Object.keys(vd).filter(id => VD_KEY.test(id) && vd[id] && VD_ID.test(vd[id].y)).map(id => ({ id, y: vd[id].y, n: vdCut(String(vd[id].n || '')), m: Math.max(0, Math.round(+vd[id].m || 0)), c: +vd[id].c || 0 })).sort((x, y) => x.c - y.c || (x.id < y.id ? -1 : 1));
  // 朗讀的文字：把一份一項的排回清單，照加入的先後
  const rt = obj(o.reads);
  state.reads = Object.keys(rt).filter(id => RD_KEY.test(id) && rt[id] && typeof rt[id].t === 'string' && rt[id].t.trim()).map(id => ({ id, n: rdCut(String(rt[id].n || ''), RD_NMAX) || '未命名', t: String(rt[id].t).slice(0, RD_LEN), c: +rt[id].c || 0 })).sort((x, y) => x.c - y.c || (x.id < y.id ? -1 : 1));
  // 食譜：把一道一項的排回清單，新的在最前面
  const rc = obj(o.recipes);
  state.recipes = Object.keys(rc).map(id => rpClean(id, rc[id])).filter(Boolean).sort((x, y) => y.c - x.c || (x.id < y.id ? -1 : 1));
  const lq = obj(o.lqS);
  state.lqS = lqSAll(Object.keys(lq).map(id => ({ ...obj(lq[id]), id })));
  state.relisten = rlClean(o.relisten); state.relistenS = rlCleanS(o.relistenS); state.relistenN = rlCleanN(o.relistenN);
  if (state.remindMode !== 'one') state.remindMode = 'all';
  bnMigrate();   // 別台裝置（舊版）選的是白骨主題：一樣改成深色／淺色
}
// 每一項各自比修改時間，新的贏；被刪掉的（例如恢復預設）也有時間，所以不會被另一台裝置加回來
function mergeFlat(lf, ls, rf, rs) {
  const out = {}, outS = {};
  new Set([...Object.keys(lf), ...Object.keys(ls), ...Object.keys(rf), ...Object.keys(rs)]).forEach(k => {
    const a = ls[k] || 0, b = rs[k] || 0, useR = b > a || (b === a && k in rf);
    const v = useR ? rf[k] : lf[k];
    if (v !== undefined) out[k] = v;
    if (a || b) outS[k] = Math.max(a, b);
  });
  return { f: out, s: outS };
}
function syncSnap() { return { f: setFlat(state), rec: JSON.stringify([state.bdg, state.log, state.whHist]) }; }
// save() 每次都會叫這裡：記下改了什麼，登入中就幾秒後存上去
function syncMark() {
  if (!syncOn || applying || !lastSnap || !state.sy) return;
  const s = syncSnap(), now = Date.now();
  let changed = s.rec !== lastSnap.rec;
  new Set([...Object.keys(s.f), ...Object.keys(lastSnap.f)]).forEach(k => {
    if (!sySame(s.f[k], lastSnap.f[k])) { state.sy.stamps[k] = now; changed = true; }
  });
  lastSnap = s;
  if (!changed) return;
  state.sy.dirty = now;
  if (sync && tokenOk()) { clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 1500); }
  setTimeout(paintSync, 0);
}
const syncDirty = () => !!(state.sy && state.sy.dirty > ((sync && sync.at) || 0));
const tokenOk = () => !!(sync && sync.token && sync.exp > Date.now() + 60000);

// 練習紀錄：每台裝置各記各的，合起來就是全部。這台的部分 = 現在的總數 − 其他裝置的
function myRec(others) {
  const b = bdg(), o = Object.values(others || {}), n = { ...b.n };
  let total = b.total, sec = b.sec;
  o.forEach(d => {
    const x = d.b || {};
    total -= x.total || 0; sec -= x.sec || 0;
    Object.keys(x.n || {}).forEach(k => { n[k] = (n[k] || 0) - x.n[k]; });
  });
  Object.keys(n).forEach(k => { if (n[k] > 0) return; delete n[k]; });
  let log = null;
  const l = state.log;
  if (l && l.items) {
    const items = {};
    Object.keys(l.items).forEach(k => { items[k] = { n: l.items[k].n, sec: l.items[k].sec }; });
    o.forEach(d => {
      if (!d.log || d.log.date !== l.date) return;
      Object.keys(d.log.items || {}).forEach(k => { if (items[k]) { items[k].n -= d.log.items[k].n; items[k].sec -= d.log.items[k].sec; } });
    });
    Object.keys(items).forEach(k => { if (items[k].n <= 0) delete items[k]; else items[k].sec = Math.max(0, r1(items[k].sec)); });
    log = { date: l.date, items };
  }
  // 天數、最長閉氣、早晚、印章日期：合併時取聯集或最大，重複算也不會多
  return { b: { days: b.days, n, total: Math.max(0, total), sec: Math.max(0, r1(sec)), hold: b.hold, early: b.early, late: b.late, best: b.best, got: b.got, bz: b.bz, bzBest: b.bzBest, db: b.db, dbBest: b.dbBest }, log };
}
function combine(parts) {
  const t = today(), b = { days: {}, n: {}, total: 0, sec: 0, hold: 0, early: false, late: false, best: 0, got: {}, bz: {}, bzBest: 0, db: {}, dbBest: 0 }, items = {};
  parts.forEach(p => {
    const x = p.b || {};
    Object.assign(b.days, x.days || {});
    Object.keys(x.n || {}).forEach(k => { b.n[k] = (b.n[k] || 0) + x.n[k]; });
    b.total += x.total || 0; b.sec += x.sec || 0;
    b.hold = Math.max(b.hold, x.hold || 0); b.early = b.early || !!x.early; b.late = b.late || !!x.late; b.best = Math.max(b.best, x.best || 0);
    Object.assign(b.bz, x.bz || {}); b.bzBest = Math.max(b.bzBest, x.bzBest || 0);
    Object.assign(b.db, x.db || {}); b.dbBest = Math.max(b.dbBest, x.dbBest || 0);
    Object.keys(x.got || {}).forEach(k => { if (!b.got[k] || x.got[k] < b.got[k]) b.got[k] = x.got[k]; });
    if (p.log && p.log.date === t) Object.keys(p.log.items || {}).forEach(k => {
      const c = items[k] || { n: 0, sec: 0 }, y = p.log.items[k];
      items[k] = { n: c.n + y.n, sec: r1(c.sec + y.sec) };
    });
  });
  b.sec = r1(b.sec);
  b.best = Math.max(b.best, streak(b.days));
  b.bzBest = Math.max(b.bzBest, streak(b.bz));
  b.dbBest = Math.max(b.dbBest, streak(b.db));
  earned(b).forEach(k => { if (!b.got[k]) b.got[k] = t; });   // 合起來才達到的印章（例如兩台加起來滿 100 分鐘）
  return { bdg: b, log: Object.keys(items).length ? { date: t, items } : null };
}
function mergeWh(a, b) {
  const m = {};
  [...(a || []), ...(b || [])].forEach(x => { if (x && x.d) m[x.d] = x; });
  return Object.values(m).sort((x, y) => x.d - y.d).slice(-50);
}
function devName() { const p = platform(); return p === 'ios' ? 'iPhone／iPad' : p === 'android' ? 'Android' : p === 'desktop' ? '電腦' : '手機'; }

// 雲端硬碟：應用程式專用資料夾裡的一個檔案
function gfetch(url, opt) {
  opt = opt || {};
  opt.headers = Object.assign({}, opt.headers, { Authorization: 'Bearer ' + sync.token });
  return fetch(url, opt).then(r => {
    if (r.status === 401) { sync.token = null; sync.exp = 0; saveLogin(); throw { code: 'auth' }; }
    if (!r.ok) throw { code: 'http', status: r.status };
    return r;
  });
}
function findFile() {
  if (sync.fileId) return Promise.resolve(sync.fileId);
  const q = encodeURIComponent("name='" + SYNC_FILE + "' and trashed=false");
  return gfetch(DRIVE + '/files?spaces=appDataFolder&orderBy=modifiedTime%20desc&fields=files(id)&q=' + q)
    .then(r => r.json()).then(j => (j.files && j.files[0] ? j.files[0].id : null));
}
function readRemote(id) {
  if (!id) return Promise.resolve(null);
  return gfetch(DRIVE + '/files/' + id + '?alt=media').then(r => r.json()).catch(e => {
    if (e && e.status === 404) { sync.fileId = null; return findFile().then(id2 => (id2 && id2 !== id ? readRemote(id2) : null)); }
    throw e;
  });
}
function writeRemote(id, body) {
  const data = JSON.stringify(body);
  if (id) return gfetch(UPLOAD + '/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: data }).then(() => id);
  const b = 'hhb' + Date.now();
  const multi = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: SYNC_FILE, parents: ['appDataFolder'] }) +
    '\r\n--' + b + '\r\nContent-Type: application/json\r\n\r\n' + data + '\r\n--' + b + '--';
  return gfetch(UPLOAD + '?uploadType=multipart&fields=id', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: multi })
    .then(r => r.json()).then(j => j.id);
}
function saveLogin() { try { if (sync) localStorage.setItem(LS_SYNC, JSON.stringify(sync)); else localStorage.removeItem(LS_SYNC); } catch (e) {} }
function refreshSynced() {
  applyTheme();
  renderToday();
  if (!screens.badges.hidden) renderBadges();
  if (!screens.setup.hidden && cur != null) renderSetup();
  if (!screens.whSetup.hidden) whRenderSetup();
  if (!screens.lsSetup.hidden) lsRenderSetup();
  remindRender();
  drawRender();
  if (!screens.remind.hidden && remindUi.mode === 'list') remindRenderPage();   // 正在打字的時候不動它
  if (!screens.recipe.hidden && rpUi.scr !== 'form') rpRender();   // 食譜：清單和食譜頁重畫，正在寫的時候不動它
  rlRender();   // 共修重聽：開著才會重畫
  if (!screens.video.hidden && vdUi.scr === 'list') vdRender();   // 影片：清單才重畫，正在加入、播放的時候不動它
}
function syncNow() {
  if (!syncOn || !sync || !tokenOk()) { paintSync(); return Promise.resolve(); }
  if (syncBusy || practicing() || ls || vz.run) { syncAgain = true; return Promise.resolve(); }   // 練習中不動資料，練完再同步
  syncBusy = true; syncErr = ''; paintSync();
  const t0 = Date.now();
  let id = null;
  return findFile().then(fid => { id = fid; return readRemote(fid); }).then(remote => {
    if (practicing() || ls || vz.run) throw { code: 'later' };
    if (remote && remote.app !== 'haohao-breath') remote = null;
    const sy = state.sy, me = sy.dev, others = {};
    Object.keys((remote && remote.dev) || {}).forEach(k => { if (k !== me) others[k] = remote.dev[k]; });
    const mine = Object.assign({ at: t0, ua: devName() }, myRec(sy.others));
    const all = combine([mine, ...Object.values(others)]);
    const rset = (remote && remote.set) || {};
    const m = mergeFlat(setFlat(state), sy.stamps || {}, rset.f || {}, rset.s || {});
    const wh = mergeWh(state.whHist, remote && remote.wh);
    // 放進這台裝置（這一步不算新的變更），重畫畫面
    applying = true;
    try {
      state.bdg = all.bdg; state.log = all.log; state.whHist = wh;
      applySet(m.f);
      sy.others = others; sy.stamps = m.s;
      save();
    } finally { applying = false; }
    lastSnap = syncSnap();
    refreshSynced();
    const noAt = d => d && Object.assign({}, d, { at: 0 });
    if (remote && sySame(remote.set, { f: m.f, s: m.s }) && sySame(remote.wh, wh) && sySame(noAt(remote.dev && remote.dev[me]), noAt(mine))) return id;   // 雲端已經是最新的
    return writeRemote(id, { app: 'haohao-breath', v: 1, at: Date.now(), set: { f: m.f, s: m.s }, dev: Object.assign({}, others, { [me]: mine }), wh });
  }).then(fid => {
    if (!sync) return;
    sync.fileId = fid || sync.fileId;
    sync.at = t0;
    saveLogin();
  }).catch(e => {
    if (e && e.code === 'later') { syncAgain = true; return; }
    syncErr = e && e.code === 'auth' ? 'auth' : 'fail';
  }).then(() => {
    syncBusy = false;
    paintSync();
    if (syncAgain && !practicing() && !ls && !vz.run) { syncAgain = false; syncNow(); }
  });
}
function syncResume() { if (syncAgain && !syncBusy) { syncAgain = false; syncNow(); } }

// Google 登入：拿一張一小時有效的通行證，只能讀寫這個網站自己的資料夾
function loadGis() {
  if (gisP) return gisP;
  gisP = new Promise((res, rej) => {
    if (gisReady()) { res(); return; }
    const sc = document.createElement('script');
    sc.src = 'https://accounts.google.com/gsi/client';
    sc.async = true;
    sc.onload = () => res();
    sc.onerror = () => { gisP = null; rej({ code: 'gis' }); };
    document.head.appendChild(sc);
  });
  return gisP;
}
function gisReady() { return !!(window.google && google.accounts && google.accounts.oauth2); }
// 一定要在按按鈕的當下呼叫，不然 Google 的視窗會被瀏覽器擋掉
function askToken(done) {
  if (!gisReady()) { loadGis().catch(() => {}); syncErr = 'loading'; paintSync(); return; }
  if (!tokenClient) tokenClient = google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: SYNC_SCOPE, callback: () => {} });
  tokenClient.callback = r => {
    if (r && r.access_token && google.accounts.oauth2.hasGrantedAllScopes(r, SYNC_SCOPE)) done(r);
    else { syncErr = 'denied'; paintSync(); }
  };
  tokenClient.error_callback = () => { syncErr = 'closed'; paintSync(); };
  const opt = { prompt: '' };
  if (sync && sync.email) opt.login_hint = sync.email;
  tokenClient.requestAccessToken(opt);
}
function takeToken(r) {
  sync = sync || {};
  sync.token = r.access_token;
  sync.exp = Date.now() + (Number(r.expires_in) || 3600) * 1000;
  syncErr = '';
  saveLogin();
  paintSync();
}
const inApp = () => platform() === 'inapp';
function signIn() {
  if (inApp()) { paintSync(); return; }
  askToken(r => {
    takeToken(r);
    gfetch(DRIVE + '/about?fields=user(emailAddress)').then(x => x.json()).then(j => {
      if (sync && j.user && j.user.emailAddress) { sync.email = j.user.emailAddress; saveLogin(); }
    }).catch(() => {}).then(() => syncNow());
  });
}
// 登出：這台裝置上的紀錄留著（包括從其他裝置合併過來的），只是不再同步
function signOut() {
  sync = null; syncErr = '';
  saveLogin();
  paintSync();
}
function tapSync() {   // 沒登入就登入；登入了就馬上同步，通行證過期就重新拿一張
  if (!sync) { signIn(); return; }
  if (tokenOk()) { syncNow(); return; }
  if (inApp()) { $('syncSheet').hidden = false; paintSync(); return; }
  askToken(r => { takeToken(r); syncNow(); });
}
function syncAction(a, b, e) {
  if (a === 'open') { setMenu(false); loadGis().catch(() => {}); paintSync(); $('syncSheet').hidden = false; }
  else if (a === 'close') { if (b.id === 'syncSheet' && e.target.closest('.sheet')) return; $('syncSheet').hidden = true; }
  else if (a === 'go') tapSync();
  else if (a === 'out') signOut();
}

const SYNC_MARK = { ok: 'M9.6 13.9l1.8 1.8 3.2-3.4', tap: 'M12 16v-4.6M10 13.4l2-2 2 2', fail: 'M12 11.3v2.6M12 16.2h.01' };
function agoLabel(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return '剛剛';
  if (s < 3600) return Math.floor(s / 60) + ' 分鐘前';
  if (s < 86400) return Math.floor(s / 3600) + ' 小時前';
  const d = new Date(t);
  return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ';
}
function paintSync() {
  if (!syncOn) return;
  const st = !sync ? 'off' : syncBusy ? 'busy' : syncErr === 'fail' ? 'fail' : (!tokenOk() || !sync.at || syncDirty()) ? 'tap' : 'ok';
  // 「設定」裡的「雲端同步」：雲朵裡的小記號和右邊的狀態
  const sst = $('syncSt');
  sst.hidden = !sync;
  sst.className = 'sync-st ' + st;
  sst.textContent = { off: '', busy: '同步中', fail: '同步失敗', tap: '還沒同步', ok: '已同步' }[st];
  $('syncMark').setAttribute('d', SYNC_MARK[st] || '');
  // 雲端同步的視窗
  const txt = $('syncText');
  txt.textContent = '';
  if (!sync) {
    txt.textContent = syncErr === 'loading' ? '正在載入 Google 登入，請再按一次。'
      : syncErr === 'denied' ? '沒有拿到存取雲端硬碟的允許，所以還沒開始同步。可以再按一次登入。'
      : syncErr === 'closed' ? 'Google 登入的視窗沒有打開，或被關掉了。請再按一次；如果一直沒出現，請確認瀏覽器沒有封鎖彈出式視窗。'
      : '用 Google 帳號登入後，這台裝置的紀錄會和你其他裝置的合在一起，換手機、用電腦都看得到同一份。';
  } else {
    const b = document.createElement('b');
    b.textContent = sync.email || '你的 Google 帳號';
    txt.append('用 ', b, ' 同步中', document.createElement('br'),
      st === 'busy' ? '同步中…'
      : st === 'fail' ? '這次沒有同步成功，可能是網路不穩，按「立即同步」再試一次。'
      : syncErr === 'loading' ? '正在載入 Google 登入，請再按一次。'
      : syncErr === 'closed' && !tokenOk() ? 'Google 登入的視窗沒有打開，或被關掉了。請再按一次；如果一直沒出現，請確認瀏覽器沒有封鎖彈出式視窗。'
      : !tokenOk() ? '登入已經過了一段時間，按「立即同步」重新連上（不用再輸入密碼）。'
      : syncDirty() ? '有新的紀錄，幾秒後會自動存上去。'
      : sync.at ? agoLabel(sync.at) + '存好' : '準備中…');
  }
  $('syncOut').hidden = !sync;
  const go = $('syncGo');
  go.textContent = !sync ? '用 Google 登入同步' : syncBusy ? '同步中…' : '立即同步';
  go.disabled = syncBusy;
  // LINE、Facebook 這類 App 裡的瀏覽器，Google 不讓登入
  const ia = inApp() && (!sync || !tokenOk()), line = /Line\//i.test(navigator.userAgent || '');
  $('syncInapp').hidden = !ia;
  go.hidden = ia;
  if (ia) {
    $('syncInappMsg').textContent = line
      ? '請點右上角的「⋮」，選「用預設瀏覽器開啟」，或按下面的按鈕，改用 Chrome 或 Safari 打開就可以登入。'
      : '請點右上角的選單，選「用瀏覽器開啟」，改用 Chrome 或 Safari 打開就可以登入。';
    $('syncInappGo').hidden = !line;
    if (line) $('syncInappGo').href = location.href.split('#')[0] + (location.search ? '&' : '?') + 'openExternalBrowser=1&sync=1';
  }
  const nd = state.sy ? Object.keys(state.sy.others || {}).length + 1 : 1;
  $('syncNote').textContent = (sync && nd > 1 ? '這個帳號裡有 ' + nd + ' 台裝置的紀錄，已經合在一起。' : '') +
    '同步的有練習紀錄、勳章、冰人呼吸的閉氣紀錄、練習設定，還有抽牌的牌和句子；音量和自己上傳的錄音只留在這台裝置。資料存在你自己的 Google 雲端硬碟裡一個隱藏的專用資料夾，只有好好呼吸讀得到，別人（包括做這個網站的人）都看不到。';
  // 勳章頁的說明
  $('bStore').textContent = sync ? '紀錄會同步到你的 Google 雲端硬碟（' + (sync.email || '已登入') + '），換手機、用電腦登入同一個帳號就看得到。'
    : '紀錄只存在這支手機，換手機或清除瀏覽器資料會不見。';
  $('bSyncLink').hidden = !!sync;
}
function startSync() {
  if (!syncOn) return;
  $('syncItem').hidden = false;
  try { sync = JSON.parse(localStorage.getItem(LS_SYNC) || 'null'); } catch (e) { sync = null; }
  if (!state.sy) {
    // 第一次：同步之前就改過的設定記為很早以前改的（比預設值新、比之後任何一次修改舊）
    const def = setFlat(DEFAULTS()), now = setFlat(state), stamps = {};
    Object.keys(now).forEach(k => { if (!sySame(now[k], def[k])) stamps[k] = 1; });
    state.sy = { dev: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), others: {}, stamps, dirty: 0 };
    applying = true; try { save(); } finally { applying = false; }
  }
  state.sy.stamps = state.sy.stamps || {};
  lastSnap = syncSnap();
  if (sync) loadGis().catch(() => {});      // 先載入，按「點我同步」時才能馬上跳出 Google 的視窗
  paintSync();
  if (tokenOk()) syncNow();
  setInterval(paintSync, 30000);
  // 從 LINE 改用瀏覽器打開時，直接打開同步的視窗
  if (/[?&]sync=1/.test(location.search)) {
    try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&](sync|openExternalBrowser)=1/g, '').replace(/^&/, '?') + location.hash); } catch (e) {}
    syncAction('open');
  }
}
document.addEventListener('visibilitychange', () => {
  if (!syncOn) return;
  if (document.visibilityState === 'visible' && sync && tokenOk()) syncNow();   // 切回來時抓最新的
  else paintSync();
});

applyTheme();
renderHome();
renderToday();
remindBack();
remindRender();
loadMine();
startSync();

// ---------- 手機的「返回」（從螢幕邊邊滑、返回鍵）：回到網站裡的上一層，在首頁才離開網站 ----------
// 所有畫面都在同一個網址，所以自己留瀏覽紀錄：現在打開幾層，紀錄就有幾筆。按網站裡的按鈕往回走時，多的紀錄也一起收掉。
// backLayers()：現在打開的每一層要怎麼關，最上面的一層排最後。新增一個畫面或小視窗時要加在這裡
const BACK_RUN = { run: 'gPauseBtn', whRun: 'whPauseBtn', rbRun: 'rbPauseBtn', bpRun: 'bpPauseBtn', rcRun: 'rcPauseBtn', lsRun: 'lsPauseBtn' };   // 練習中、播放中：先暫停，再返回一次才停止
const BACK_FORMS = ['rdForm', 'rpForm', 'vdForm', 'remindForm', 'remindBulk', 'deckNew'];   // 要按「儲存」才會留下來的表單
let backN = 0, backWait = 0, backBusy = false, backForm = null, backWas = '';
const backHit = q => () => { const b = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); if (b) b.click(); };
const backFormVal = id => [...$(id).querySelectorAll('input:not([type=file]),textarea')].map(x => x.value).join('\n') + (id === 'rpForm' && rpUi.f ? rpUi.f.k + rpUi.f.ph.join() : '');
function backLayers() {
  const at = Object.keys(screens).find(k => !screens[k].hidden), L = [], up = n => { while (n--) L.push(backHit('#' + screens[at].id + ' .back')); };
  if (at in BACK_RUN || at === 'whHold') {
    L.push(closeEx, backHit('#' + screens[at].id + ' [data-action$="stop"]'));
    if (at === 'whHold') L.push(whHoldPause); else if (!$(BACK_RUN[at]).hidden) L.push(() => { $(BACK_RUN[at]).click(); });
  }
  else if (/(Setup|setup|Done|done)$/.test(at)) L.push(closeEx);
  else if (at === 'vizFull') L.push(() => show(null), () => vzAction('back'));
  else if (at === 'video') { up(1); if (vdUi.scr !== 'list') L.push(() => vdAction(vdUi.scr === 'form' ? 'back' : 'stop')); }
  else if (at === 'reader') up(rdUi.scr === 'list' ? 1 : 2);
  else if (at === 'recipe') { up(rpUi.scr === 'list' ? 1 : rpUi.scr === 'form' && rpUi.f && rpUi.f.from === 'view' ? 3 : 2); if (!$('rpZoom').hidden) L.push(() => rpAction('zoom-off', $('rpZoom'))); }
  else if (at === 'relisten') up(1 + !!rlUi.y + !!rlUi.note);
  else if (at === 'draw') up(1 + (deckAll().length > 1 && drawUi.scr === 'deck'));
  else if (at === 'remind') {
    const U = remindUi, base = U.from === 'home' ? 0 : U.from === 'shelf' ? 1 : 1 + (deckAll().length > 1);
    up(base + (U.mode === 'list' || U.mode === 'new' ? 1 : 2));
  }
  else if (at) up(1);
  // 表單寫到一半：先問要不要離開
  const form = BACK_FORMS.find(id => $(id).getClientRects().length) || null;
  if (form !== backForm) { backForm = form; backWas = form === 'deckNew' || !form ? '' : backFormVal(form); }
  if (!form && !$('leaveAsk').hidden) $('leaveAsk').hidden = true;   // 已經藏著就不要再設，不然下面的 MutationObserver 會一直跑
  if (!$('leaveAsk').hidden) L.push(() => { $('leaveAsk').hidden = true; });
  else if (form && backFormVal(form) !== backWas) L.push(() => { if (document.activeElement) document.activeElement.blur(); $('leaveAsk').hidden = false; });
  // 小視窗
  if (!$('vzSheet').hidden) L.push(() => vzAction('music-close'));
  if (at === 'lsSetup' && !$('lqSheet').hidden) L.push(() => lsAction('sheet-close'));
  if (at === 'lsSetup' && !$('lqOvBg').hidden) L.push(() => lsAction('list-close'));
  for (const k of ['wh', 'rb', 'bp']) if (!$(k + 'Safety').hidden) L.push($(k + 'SafetyClose').hidden ? closeEx : () => { $(k + 'Safety').hidden = true; });
  if (!$('menuPop').hidden) L.push(() => setMenu(false));
  for (const k of ['offSheet', 'syncSheet', 'installSheet']) if (!$(k).hidden) L.push(() => { $(k).hidden = true; });
  if (!$('award').hidden) L.push(() => { awards.shift(); showAward(); });
  return L;
}
// 冰人呼吸閉氣中：記下這一次的閉氣時間，停在「深吸一口氣」之前；按「繼續」從那裡接著練
function whHoldPause() {
  if (wh.phase !== 'hold') return;
  wh.holds.push((performance.now() - wh.t0) / 1000);
  wh.phase = 'recover';
  show('whRun'); whPause();
}
// 讓瀏覽紀錄的筆數和打開的層數一樣
function backSync() {
  if (backBusy || backWait) return;
  const n = backLayers().length;
  if (n < backN) {
    backWait = setTimeout(() => { backWait = 0; backN = (history.state && history.state.hh) || 0; backSync(); }, 1000);   // 正常會收到 popstate；沒收到就照現在的位置重算
    const d = n - backN; backN = n; history.go(d);
    return;
  }
  const page = ['set', 'viz'].find(k => !screens[k].hidden) || '';
  try { while (backN < n) { history.pushState({ hh: backN + 1, page }, ''); backN++; } } catch (e) {}
}
window.addEventListener('popstate', e => {
  const n = (e.state && e.state.hh) || 0, mine = !!backWait;
  clearTimeout(backWait); backWait = 0;
  if (!(mine && n === backN)) {
    const back = n < backN; backN = n;
    if (back) {
      backBusy = true;
      try {
        for (let L = backLayers(); L.length > n;) { L[L.length - 1](); const M = backLayers(); if (M.length >= L.length) break; L = M; }
      } finally { backBusy = false; }
    }
  }
  backSync();
});
$('leaveStay').addEventListener('click', () => { $('leaveAsk').hidden = true; });
$('leaveGo').addEventListener('click', () => { $('leaveAsk').hidden = true; backHit('#' + backForm + ' .back')(); });
document.addEventListener('click', backSync);
document.addEventListener('input', backSync);
new MutationObserver(backSync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
// 從使用說明、感謝、隱私權返回，而這一頁被手機重新載入：回到原本打開的「設定」或「觀想」
backN = (history.state && history.state.hh) || 0;
try {
  const t = performance.getEntriesByType('navigation')[0], page = history.state && history.state.page;
  if (t && t.type === 'back_forward' && page) (page === 'set' ? backHit('.row-set') : backHit('.row-viz'))();
} catch (e) {}
backSync();
