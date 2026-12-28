// i18n.js -- part of Muse Furball Room.
// Interface words in the viewer's language. The English text is the key; a
// word without a translation stays English. To add a language, add a column.

const CODES = ['zh-Hant', 'zh-Hans', 'ja', 'ko', 'es'];
const WORDS = {
  'Watch TV': ['看電視', '看电视', 'テレビ', 'TV 보기', 'Ver la tele'],
  Work: ['工作', '工作', '仕事', '일하기', 'Trabajar'],
  Cook: ['煮飯', '做饭', '料理', '요리', 'Cocinar'],
  Sleep: ['睡覺', '睡觉', '寝る', '잠자기', 'Dormir'],
  Read: ['看書', '看书', '読書', '책 읽기', 'Leer'],
  'Music & sound': ['音樂與音效', '音乐与音效', '音楽と効果音', '음악과 소리', 'Música y sonido'],
  'Music & sound on': ['音樂：開', '音乐：开', '音楽：オン', '음악 켜짐', 'Música activada'],
  'Music & sound off': ['音樂：關', '音乐：关', '音楽：オフ', '음악 꺼짐', 'Música apagada'],
  'Say hello': ['打招呼', '打招呼', 'あいさつ', '인사하기', 'Saludar'],
  'Auto routine': ['自動作息', '自动作息', '自動で過ごす', '자동 일과', 'Rutina automática'],
  Volume: ['音量', '音量', '音量', '음량', 'Volumen'],
  'Reset view': ['重設視角', '重置视角', '視点を戻す', '시점 초기화', 'Restablecer vista'],
  'Close-up': ['靠近看', '靠近看', '近くで見る', '가까이 보기', 'De cerca'],
  'Back to panorama': ['看全景', '看全景', '全体を見る', '전체 보기', 'Ver todo'],
  'Tidying the room…': ['正在整理房間…', '正在整理房间…', 'お部屋を準備中…', '방을 정리하는 중…', 'Ordenando la habitación…'],
  'Background music': ['背景音樂', '背景音乐', 'BGM', '배경 음악', 'Música de fondo'],
  Daytime: ['白天', '白天', '昼', '낮', 'Día'], Dusk: ['傍晚', '傍晚', '夕方', '해 질 녘', 'Atardecer'],
  Evening: ['晚上', '晚上', '夜', '저녁', 'Noche'], 'Early morning': ['清晨', '清晨', '早朝', '이른 아침', 'Amanecer'],
  'Late night': ['深夜', '深夜', '深夜', '늦은 밤', 'Madrugada'],
  Sunny: ['晴', '晴', '晴れ', '맑음', 'Soleado'], Cloudy: ['多雲', '多云', 'くもり', '흐림', 'Nublado'],
  Rain: ['雨', '雨', '雨', '비', 'Lluvia'], Snow: ['雪', '雪', '雪', '눈', 'Nieve'],
  'Play guitar': ['彈吉他', '弹吉他', 'ギター', '기타 치기', 'Tocar la guitarra'],
  Paint: ['畫畫', '画画', '絵を描く', '그림 그리기', 'Pintar'],
  Stargaze: ['看星星', '看星星', '星を見る', '별 보기', 'Ver estrellas'],
  'Explore the globe': ['看地球儀', '看地球仪', '地球儀', '지구본 보기', 'Mirar el globo'],
  'Feed the fish': ['餵魚', '喂鱼', '魚にえさ', '물고기 밥 주기', 'Alimentar los peces'],
  'Pet the cat': ['摸貓', '摸猫', '猫をなでる', '고양이 쓰다듬기', 'Acariciar al gato'],
  'Take photos': ['拍照', '拍照', '写真を撮る', '사진 찍기', 'Hacer fotos'],
  'Play records': ['放唱片', '放唱片', 'レコード', '레코드 듣기', 'Poner discos'],
  Dance: ['跳舞', '跳舞', 'ダンス', '춤추기', 'Bailar'], Stretch: ['伸展', '伸展', 'ストレッチ', '스트레칭', 'Estirarse'],
  Meditate: ['冥想', '冥想', '瞑想', '명상', 'Meditar'], Sing: ['唱歌', '唱歌', '歌う', '노래하기', 'Cantar'],
  Exercise: ['運動', '运动', '運動', '운동', 'Hacer ejercicio'],
  'Water the plants': ['澆花', '浇花', '水やり', '물 주기', 'Regar las plantas'],
  'Look outside': ['看窗外', '看窗外', '窓の外を見る', '창밖 보기', 'Mirar afuera'],
  Knit: ['織毛線', '织毛线', '編み物', '뜨개질', 'Tejer'], 'Play games': ['打電動', '打游戏', 'ゲーム', '게임하기', 'Jugar'],
  'Drink tea': ['喝茶', '喝茶', 'お茶', '차 마시기', 'Tomar té'], Draw: ['畫圖', '画图', 'お絵かき', '그리기', 'Dibujar'],
  'Make it mine': ['打造成我的', '打造成我的', '自分の部屋にする', '내 방으로 꾸미기', 'Hacerla mía'],
  'What do you like? Pick up to three.': ['你喜歡什麼？最多選三個。', '你喜欢什么？最多选三个。', '好きなものは？3つまで。', '무엇을 좋아하나요? 최대 3개.', '¿Qué te gusta? Elige hasta tres.'],
  Music: ['音樂', '音乐', '音楽', '음악', 'Música'], Art: ['藝術', '艺术', 'アート', '미술', 'Arte'],
  Stars: ['星空', '星空', '星空', '별', 'Estrellas'], Travel: ['旅行', '旅行', '旅行', '여행', 'Viajes'],
  Fish: ['魚', '鱼', '魚', '물고기', 'Peces'], Cats: ['貓', '猫', '猫', '고양이', 'Gatos'],
  Photography: ['攝影', '摄影', '写真', '사진', 'Fotografía'], Vinyl: ['黑膠唱片', '黑胶唱片', 'レコード', '레코드', 'Vinilos'],
  'Which colours feel right?': ['哪組顏色最像你？', '哪组颜色最像你？', 'どの色が合う？', '어떤 색이 마음에 드나요?', '¿Qué colores te van?'],
  'What is outside the window?': ['窗外是什麼？', '窗外是什么？', '窓の外は？', '창밖에는 무엇이 있나요?', '¿Qué hay tras la ventana?'],
  'My area': ['我所在的地方', '我所在的地方', '自分の地域', '내 지역', 'Mi zona'],
  City: ['城市', '城市', '街', '도시', 'Ciudad'], Town: ['小鎮', '小镇', '小さな町', '마을', 'Pueblo'], Sea: ['海', '海', '海', '바다', 'Mar'],
  Forest: ['森林', '森林', '森', '숲', 'Bosque'], Mountains: ['山', '山', '山', '산', 'Montañas'],
  Desert: ['沙漠', '沙漠', '砂漠', '사막', 'Desierto'], Fields: ['田野', '田野', '田園', '들판', 'Campos'],
  'When are you most awake?': ['你什麼時候最有精神？', '你什么时候最有精神？', 'いちばん元気な時間は？', '언제 가장 활기찬가요?', '¿Cuándo tienes más energía?'],
  Morning: ['早上', '早上', '朝', '아침', 'Por la mañana'], 'In between': ['都可以', '都可以', 'ふつう', '보통', 'Entre medias'], Night: ['晚上', '晚上', '夜', '밤', 'Por la noche'],
  'Surprise me': ['給我驚喜', '给我惊喜', 'おまかせ', '알아서 골라줘', 'Sorpréndeme'],
  'Make my room': ['打造我的房間', '打造我的房间', '部屋を作る', '내 방 만들기', 'Crear mi habitación'],
};
export const LANGUAGES = ['en', ...CODES];

export function pickLanguage(wanted) {
  if (LANGUAGES.includes(wanted)) return wanted;
  const list = typeof navigator === 'undefined' ? [] : navigator.languages || [navigator.language || 'en'];
  for (const l of list) {
    if (/^zh\b/i.test(l)) return /hans|cn|sg|my/i.test(l) && !/hant/i.test(l) ? 'zh-Hans' : 'zh-Hant';
    const short = l.slice(0, 2).toLowerCase();
    if (LANGUAGES.includes(short)) return short;
  }
  return 'en';
}

export const translator = (lang) => {
  const i = CODES.indexOf(lang);
  return (text) => (i >= 0 && Object.hasOwn(WORDS, text) && WORDS[text][i]) || text;
};

// Translates the words that are already in index.html.
export function translatePage(ctx) {
  document.documentElement.lang = ctx.style.language;
  for (const el of document.querySelectorAll('main button, main label, main input, #loading')) {
    const aria = el.getAttribute('aria-label');
    if (aria) el.setAttribute('aria-label', ctx.t(aria));
    for (const n of [el, ...el.querySelectorAll('span')]) for (const c of n.childNodes) {
      if (c.nodeType === 3 && c.data.trim()) c.data = ctx.t(c.data.trim());
    }
  }
}
