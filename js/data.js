// ===== バイトーク サンプルデータ =====
// 静的サイト版では、ここに書いたスレッドとレスを表示する。
// 発展5（Flask）・発展6（Table Storage）で本物の投稿データに置きかえる。

// 画像は Azure Blob Storage の images コンテナーから読み込む（発展3）
const BLOB_BASE = "https://1127keijiban.blob.core.windows.net/images";

const CATEGORIES = [
  { id: "conveni", name: "コンビニ", icon: "🏪" },
  { id: "food", name: "飲食店", icon: "🍔" },
  { id: "super", name: "スーパー", icon: "🛒" },
  { id: "juku", name: "塾・家庭教師", icon: "📚" },
  { id: "event", name: "イベント・短期", icon: "🎪" },
  { id: "question", name: "質問・相談", icon: "❓" },
];

const TAGS = ["テスト期間休める", "高校生多め", "初バイトOK", "髪色自由", "まかないあり"];

// 悪口になりやすい言葉（表示するときに「＊＊＊」に置きかえる）
const NG_WORDS = ["最悪", "クソ", "ブラック", "死ね", "うざい"];

const THREADS = [
  {
    id: 1,
    category: "conveni",
    title: "駅前のコンビニってテスト前休める？",
    tags: ["テスト期間休める", "高校生多め"],
    date: "11/20",
    body: "来月から応募しようか迷ってます。テスト前にシフト減らせるか知りたいです。",
    replies: [
      { name: "名無しの高校生", date: "11/21", good: "2週間前に言えばテスト期間は休めた", hard: "夕方のレジが混んでいて忙しい", star: 4 },
      { name: "高2・バイト歴半年", date: "11/22", good: "同じ高校の先輩がいて仕事を教えてもらえた", hard: "覚えることが多い（宅配便・公共料金など）", star: 4 },
      { name: "名無しの高校生", date: "11/25", good: "店長が学校行事に理解がある", hard: "土日の朝は人が足りなくて頼まれがち。正直うざいときもある", star: 3 },
    ],
  },
  {
    id: 2,
    category: "conveni",
    title: "夜のシフトは何時まで入れる？",
    tags: ["初バイトOK"],
    date: "11/18",
    body: "高校生って何時まで働けるんですか？22時までって本当？",
    replies: [
      { name: "高3", date: "11/19", good: "18歳未満は22時までと法律で決まってるので、店も守ってくれる", hard: "22時ギリギリだと帰りが遅くなるので注意", star: 3 },
    ],
  },
  {
    id: 3,
    category: "food",
    title: "ファミレスの面接で聞かれたこと",
    tags: ["初バイトOK", "まかないあり"],
    date: "11/15",
    body: "これから面接を受ける人向けに、聞かれたことを共有しませんか？",
    replies: [
      { name: "名無しの高校生", date: "11/16", good: "「週何日入れる？」「テスト期間は？」くらいで優しかった", hard: "学校の許可証を持ってくるように言われた", star: 5 },
      { name: "高1", date: "11/17", good: "まかないが半額で食べられる", hard: "ランチの時間はとにかく忙しい", star: 4 },
    ],
  },
  {
    id: 4,
    category: "food",
    title: "ハンバーガー屋のキッチンってどう？",
    tags: ["高校生多め", "髪色自由"],
    date: "11/10",
    body: "キッチンとカウンターで迷ってます。",
    replies: [
      { name: "高2", date: "11/11", good: "髪色は帽子に入れば自由だった", hard: "揚げ物の前は夏かなり暑い", star: 4 },
    ],
  },
  {
    id: 5,
    category: "super",
    title: "スーパーの品出しバイトどう？",
    tags: ["テスト期間休める", "まかないあり"],
    date: "11/12",
    body: "接客が苦手なので品出しを考えてます。",
    replies: [
      { name: "名無しの高校生", date: "11/13", good: "黙々とできるので接客が苦手でも大丈夫", hard: "重いダンボールを運ぶので体力がいる", star: 4 },
      { name: "高3", date: "11/14", good: "売れ残りのお惣菜をもらえることがある", hard: "冷凍食品コーナーは寒い", star: 3 },
    ],
  },
  {
    id: 6,
    category: "juku",
    title: "塾のチューター（質問対応）バイト",
    tags: ["テスト期間休める"],
    date: "11/08",
    body: "高校生でもできる塾バイトってありますか？",
    replies: [
      { name: "高3", date: "11/09", good: "自分の勉強の復習にもなる", hard: "高校生OKの塾は少ないので探すのが大変", star: 4 },
    ],
  },
  {
    id: 7,
    category: "event",
    title: "年末年始の年賀状仕分けバイト",
    tags: ["初バイトOK", "高校生多め"],
    date: "11/05",
    body: "冬休みだけ働きたい人向け。",
    replies: [
      { name: "名無しの高校生", date: "11/06", good: "短期なので初バイトにちょうどいい", hard: "立ちっぱなしで足が疲れる", star: 5 },
    ],
  },
  {
    id: 8,
    category: "question",
    title: "学校のバイト許可ってどうやって取った？",
    tags: [],
    date: "11/03",
    body: "うちの学校は許可制なんですが、みんなどうしてるか知りたいです。",
    replies: [
      { name: "高2", date: "11/04", good: "担任に申請書を出して、保護者のハンコをもらえばOKだった", hard: "成績が下がると取り消されるらしい", star: 3 },
    ],
  },
];

// ===== 共通の関数 =====

// HTMLとして解釈されないように文字を変換する
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// NGワードを「＊＊＊」に置きかえる
function maskNgWords(text) {
  let result = escapeHtml(text);
  NG_WORDS.forEach((word) => {
    result = result.split(escapeHtml(word)).join("＊＊＊");
  });
  return result;
}

// ★の表示（例：4 → ★★★★☆）
function starText(value) {
  const n = Math.round(value);
  return "★".repeat(n) + "☆".repeat(5 - n);
}

// スレッドのおすすめ度の平均
function averageStar(thread) {
  if (thread.replies.length === 0) return 0;
  const sum = thread.replies.reduce((total, r) => total + r.star, 0);
  return sum / thread.replies.length;
}

// カテゴリのアイコン画像（Blob Storage から表示）
// 画像が読み込めなかったときは、代わりに絵文字を表示する
function categoryIconHtml(cat, size) {
  return `<img class="cat-icon" src="${BLOB_BASE}/${cat.id}.png" alt="${cat.name}"
    width="${size}" height="${size}"
    onerror="this.replaceWith(document.createTextNode('${cat.icon}'))">`;
}

function findCategory(id) {
  return CATEGORIES.find((c) => c.id === id);
}

function tagHtml(tags) {
  return tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("");
}

// スレッド一覧の1件分のHTML
function threadItemHtml(thread) {
  const avg = averageStar(thread);
  const cat = findCategory(thread.category);
  return `
    <div class="card thread-item">
      <a class="title" href="thread.html?id=${thread.id}">${maskNgWords(thread.title)}</a>
      <div>${tagHtml(thread.tags)}</div>
      <div class="meta">
        ${categoryIconHtml(cat, 18)} ${cat.name}
        おすすめ度 <span class="stars">${starText(avg)}</span> ${avg.toFixed(1)}
        レス${thread.replies.length}　${thread.date}作成
      </div>
    </div>`;
}
