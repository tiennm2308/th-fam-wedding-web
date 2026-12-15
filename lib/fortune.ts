export type Locale = 'vi' | 'en' | 'ja';
export type Localized = {vi: string; en: string; ja: string};
export type Birthday = {day: number; month: number; year: number};
export type BirthdayValidation = {ok: true; date: Birthday} | {ok: false; error: 'required' | 'invalid' | 'future'};
type Zodiac = {id: string; symbol: string; name: Localized; trait: Localized};
type NumberReading = {value: number; title: Localized; description: Localized};
export type Fortune = {id: string; icon: string; title: Localized; message: Localized; mission: Localized};
const text = (vi: string, en: string, ja: string): Localized => ({vi, en, ja});

function daysInMonth(month: number, year: number): number {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}

export function validateBirthday(day: string, month: string, year: string, today = new Date()): BirthdayValidation {
  const parts = [day.trim(), month.trim(), year.trim()];
  if (parts.some(part => !part)) return {ok: false, error: 'required'};
  if (!/^\d{1,2}$/.test(parts[0]) || !/^\d{1,2}$/.test(parts[1]) || !/^\d{4}$/.test(parts[2])) return {ok: false, error: 'invalid'};
  const date = {day: Number(parts[0]), month: Number(parts[1]), year: Number(parts[2])};
  if (!Number.isFinite(today.getTime()) || date.year < 1900 || date.month < 1 || date.month > 12 || date.day < 1 || date.day > daysInMonth(date.month, date.year)) return {ok: false, error: 'invalid'};
  const key = (value: Birthday) => value.year * 10000 + value.month * 100 + value.day;
  if (key(date) > key({year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate()})) return {ok: false, error: 'future'};
  return {ok: true, date};
}

const ZODIAC: Zodiac[] = [
  {id: 'capricorn', symbol: '♑', name: text('Ma Kết', 'Capricorn', 'やぎ座'), trait: text('Vai vui hôm nay: người biến “hay là…” thành một kế hoạch đi chơi thật dễ thương.', 'Your playful role today: turn “what if…” into a lovely little outing.', '今日の楽しい役割は、「今度行こう」を小さなお出かけ計画にする人。')},
  {id: 'aquarius', symbol: '♒', name: text('Bảo Bình', 'Aquarius', 'みずがめ座'), trait: text('Vai vui hôm nay: đạo diễn một kiểu tạo dáng mà cả bàn chưa từng thử.', 'Your playful role today: direct a group pose nobody has tried before.', '今日の楽しい役割は、みんなが初めて挑戦する写真ポーズの監督さん。')},
  {id: 'pisces', symbol: '♓', name: text('Song Ngư', 'Pisces', 'うお座'), trait: text('Vai vui hôm nay: thêm một chút mơ mộng vào những chuyện rất bình thường.', 'Your playful role today: add a little daydream to an ordinary moment.', '今日の楽しい役割は、何気ないひとときに夢をひとさじ添える人。')},
  {id: 'aries', symbol: '♈', name: text('Bạch Dương', 'Aries', 'おひつじ座'), trait: text('Vai vui hôm nay: người đầu tiên rủ cả bàn thử một điều mới.', 'Your playful role today: be the first to invite the table to try something new.', '今日の楽しい役割は、テーブルのみんなを新しいことへ誘う先頭さん。')},
  {id: 'taurus', symbol: '♉', name: text('Kim Ngưu', 'Taurus', 'おうし座'), trait: text('Vai vui hôm nay: tìm niềm vui trong một món ngon và một cuộc trò chuyện chậm rãi.', 'Your playful role today: enjoy a delicious bite and an unhurried conversation.', '今日の楽しい役割は、おいしい一口とゆっくりしたおしゃべりを楽しむ人。')},
  {id: 'gemini', symbol: '♊', name: text('Song Tử', 'Gemini', 'ふたご座'), trait: text('Vai vui hôm nay: mở đầu câu chuyện bằng một câu hỏi vừa lạ vừa đáng yêu.', 'Your playful role today: start a conversation with a wonderfully unusual question.', '今日の楽しい役割は、ちょっと不思議で素敵な質問から会話を始める人。')},
  {id: 'cancer', symbol: '♋', name: text('Cự Giải', 'Cancer', 'かに座'), trait: text('Vai vui hôm nay: để ý xem ai cần một lời chào ấm áp bên cạnh mình.', 'Your playful role today: notice someone who might welcome a warm hello.', '今日の楽しい役割は、温かいひと言を待っていそうな人に気づく人。')},
  {id: 'leo', symbol: '♌', name: text('Sư Tử', 'Leo', 'しし座'), trait: text('Vai vui hôm nay: tỏa sáng một chút rồi nhớ kéo cả hội vào khung hình.', 'Your playful role today: shine a little, then bring everyone into the picture.', '今日の楽しい役割は、きらっと輝いたあと、みんなも写真に誘う人。')},
  {id: 'virgo', symbol: '♍', name: text('Xử Nữ', 'Virgo', 'おとめ座'), trait: text('Vai vui hôm nay: phát hiện một chi tiết nhỏ xinh mà mọi người vừa bỏ lỡ.', 'Your playful role today: spot a lovely little detail everyone else missed.', '今日の楽しい役割は、みんなが見逃した小さな素敵を見つける人。')},
  {id: 'libra', symbol: '♎', name: text('Thiên Bình', 'Libra', 'てんびん座'), trait: text('Vai vui hôm nay: tìm một điều cả bàn cùng thích để bắt đầu chuyện trò.', 'Your playful role today: find something the whole table enjoys and start there.', '今日の楽しい役割は、テーブルのみんなの「好き」をつなぐ人。')},
  {id: 'scorpio', symbol: '♏', name: text('Bọ Cạp', 'Scorpio', 'さそり座'), trait: text('Vai vui hôm nay: dành một câu hỏi thật lòng cho người đang ngồi cạnh.', 'Your playful role today: ask the person beside you one thoughtful question.', '今日の楽しい役割は、隣の人に心のこもった質問をひとつする人。')},
  {id: 'sagittarius', symbol: '♐', name: text('Nhân Mã', 'Sagittarius', 'いて座'), trait: text('Vai vui hôm nay: sưu tầm một ý tưởng cho chuyến đi chung tiếp theo.', 'Your playful role today: collect one idea for your next shared adventure.', '今日の楽しい役割は、次の一緒の旅に向けてアイデアを集める人。')},
];

const NUMBER_COPY: Record<number, {title: Localized; description: Localized}> = {
  1: {title: text('Người mở lối', 'The first step', 'はじめの一歩'), description: text('Thử chủ động mở lời trước nhé. Một lời chào nhỏ cũng có thể mở ra một câu chuyện vui.', 'Try saying hello first. A tiny greeting can open a lovely conversation.', '今日は自分から「こんにちは」。小さなあいさつが、楽しい会話の入口に。')},
  2: {title: text('Bạn đồng hành', 'The companion', 'すてきな相棒'), description: text('Rủ một người cùng làm điều gì đó nho nhỏ. Niềm vui chia đôi thường lại thành gấp đôi.', 'Invite someone to share a small moment. Joy has a way of growing when shared.', '小さな楽しみに誰かを誘ってみて。分け合う喜びは、いつの間にか大きくなる。')},
  3: {title: text('Người thắp tiếng cười', 'The smile maker', '笑顔を咲かせる人'), description: text('Cho phép mình hơi ngố một chút. Một kiểu tạo dáng vui cũng đủ để lưu một kỷ niệm.', 'Let yourself be a little silly. A playful pose is already a memory worth keeping.', '少しおちゃめになってみよう。楽しいポーズひとつで、残したい思い出になる。')},
  4: {title: text('Người xây tổ ấm', 'The cozy builder', 'ぬくもりをつくる人'), description: text('Gom những điều nhỏ mà bạn trân trọng. Sự quan tâm được xây nên từ những việc rất đời thường.', 'Collect the little things you cherish. Care is built from ordinary, thoughtful gestures.', '大切にしたい小さなことを集めて。思いやりは、日々のささやかな行動から。')},
  5: {title: text('Người rủ rê khám phá', 'The adventure buddy', '冒険のおとも'), description: text('Thử một món mới, một góc chụp mới, một câu chuyện mới. Cùng đi là có thêm điều để nhớ.', 'Try a new bite, a new photo angle, or a new conversation. Exploring together makes memories.', '新しい味、写真の角度、おしゃべりに挑戦。一緒に試すと、思い出も増えていく。')},
  6: {title: text('Người chăm chút', 'The thoughtful friend', '気づかいの名人'), description: text('Gửi một lời cảm ơn thật cụ thể. Đôi khi được nhìn thấy sự cố gắng của mình là điều ấm áp nhất.', 'Offer a specific thank-you. Having a small effort noticed can feel wonderfully warm.', '「何がうれしかったか」を添えてありがとう。気づいてもらえるだけで、心が温まる。')},
  7: {title: text('Người lắng nghe', 'The gentle listener', 'やさしい聞き手'), description: text('Để một câu chuyện được kể hết trước khi đáp lời. Lắng nghe cũng là một cách cùng lớn lên.', 'Let someone finish their story before you reply. Listening is one way to grow together.', '返事をする前に、話を最後まで聞いてみて。耳を傾けることも、一緒に育つ一歩。')},
  8: {title: text('Người biến ý tưởng thành việc', 'The idea starter', 'アイデアを形に'), description: text('Chọn một việc nhỏ có thể làm ngay cho người bạn quý. Không cần hoành tráng để trở nên đáng nhớ.', 'Choose one small thing you can do for someone you appreciate. Memorable need not mean grand.', '大切な人のために、今できる小さなことをひとつ。特別な思い出に、大げさな準備はいらない。')},
  9: {title: text('Người trao điều tốt', 'The kindness sharer', 'やさしさのおすそ分け'), description: text('Chia sẻ một lời khen không cần dịp đặc biệt. Những điều tốt lành cũng thích được chuyền tay.', 'Share a compliment without waiting for an occasion. Good things enjoy being passed along.', '特別な日でなくても、素敵だと思ったことを伝えて。やさしさは、おすそ分けできる。')},
  11: {title: text('Đốm sáng truyền cảm hứng', 'A little spark', 'ひらめきの光'), description: text('Viết lại một ý tưởng khiến bạn mỉm cười. Biết đâu đó là khởi đầu cho một hoạt động chung thật vui.', 'Write down an idea that makes you smile. It could become a lovely shared activity.', '思わず笑顔になるアイデアをメモしてみて。一緒に楽しむきっかけになるかも。')},
  22: {title: text('Người dệt giấc mơ', 'The dream weaver', '夢を編む人'), description: text('Một mong muốn chung, một bước nhỏ đầu tiên. Rủ người thương cùng thử và cùng điều chỉnh nhé.', 'Take one small step toward a shared wish. Invite someone you love to try and learn with you.', '一緒の願いへ、小さな一歩。大切な人を誘って、試しながら育てていこう。')},
  33: {title: text('Người gieo dịu dàng', 'The gentleness grower', 'やさしさを育てる人'), description: text('Dành một khoảng nghỉ dễ chịu cho mình và một lời động viên cho ai đó. Dịu dàng với nhau là đủ đẹp.', 'Give yourself a gentle pause and someone else a kind word. Tenderness is already something beautiful.', '自分にはほっとする時間を、誰かには励ましを。お互いへのやさしさだけで、十分すてき。')},
};

export function getBirthdayReading(date: Birthday): {zodiac: Zodiac; number: NumberReading; calculation: string} {
  if (!Number.isInteger(date.year) || date.year < 1900 || date.year > 9999 || !Number.isInteger(date.month) || date.month < 1 || date.month > 12 || !Number.isInteger(date.day) || date.day < 1 || date.day > daysInMonth(date.month, date.year)) throw new RangeError('Invalid birthday');
  const boundary = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22];
  const index = date.day < boundary[date.month - 1] ? date.month - 1 : date.month % 12;
  const digits = `${date.year}${String(date.month).padStart(2, '0')}${String(date.day).padStart(2, '0')}`.split('').map(Number);
  let value = digits.reduce((sum, digit) => sum + digit, 0);
  let calculation = `${digits.join(' + ')} = ${value}`;
  while (value > 9 && ![11, 22, 33].includes(value)) {
    const nextDigits = String(value).split('').map(Number);
    value = nextDigits.reduce((sum, digit) => sum + digit, 0);
    calculation += ` → ${nextDigits.join(' + ')} = ${value}`;
  }
  return {zodiac: ZODIAC[index], number: {value, ...NUMBER_COPY[value]}, calculation};
}

export const FORTUNES: Fortune[] = [
  {id: 'hello', icon: '🌼', title: text('Quẻ mở lời', 'A little hello', 'こんにちはの札'), message: text('Vũ trụ nháy mắt: câu chuyện dễ thương có thể bắt đầu từ “Bạn quen Tiến & Hân thế nào?”.', 'A wink from the universe: a lovely story can begin with “How do you know Tiến & Hân?”', '宇宙がウインク。「TiếnとHânとはどう知り合ったの？」から、素敵なお話が始まるかも。'), mission: text('Chào một người bạn chưa trò chuyện hôm nay.', 'Say hello to someone you have not chatted with today.', '今日まだ話していない人に、あいさつしてみよう。')},
  {id: 'photo', icon: '📸', title: text('Quẻ giữ khoảnh khắc', 'Keep this moment', '思い出の札'), message: text('Không cần tạo dáng hoàn hảo. Một nụ cười thật là tấm ảnh có duyên nhất rồi.', 'No perfect pose needed. A real smile is already picture-perfect.', '完璧なポーズはいらない。自然な笑顔が、いちばん素敵な一枚。'), mission: text('Rủ một người chụp tấm ảnh vui, nếu họ thích nhé.', 'Invite someone to take a playful photo, if they feel like it.', 'よかったら、と声をかけて楽しい写真を一枚。')},
  {id: 'compliment', icon: '✨', title: text('Quẻ lời khen có cánh', 'A compliment takes flight', 'ほめ言葉の札'), message: text('Có một chút lấp lánh đang chờ được bạn gọi tên. Có thể là chiếc áo đẹp, cũng có thể là sự tử tế.', 'A little sparkle is waiting to be noticed: a lovely outfit, perhaps, or a thoughtful gesture.', '見つけてもらうのを待つ、ちいさなきらめき。素敵な服かもしれないし、やさしい行動かもしれない。'), mission: text('Gửi một lời khen thật lòng và thật cụ thể.', 'Give one sincere, specific compliment.', '心からの「素敵」を、具体的にひとつ伝えよう。')},
  {id: 'adventure', icon: '🧭', title: text('Quẻ cùng nhau đi', 'A shared adventure', '一緒に歩く札'), message: text('Một chuyến đi hay đôi khi bắt đầu bằng câu hỏi: “Cuối tuần mình đi đâu nhỉ?”.', 'A good adventure sometimes begins with “Where shall we go this weekend?”', '楽しい旅のはじまりは、「週末、どこへ行こう？」のひと言だったりする。'), mission: text('Hỏi người bên cạnh một nơi họ muốn ghé thăm.', 'Ask someone beside you about a place they would love to visit.', '隣の人に、行ってみたい場所を聞いてみよう。')},
  {id: 'grow', icon: '🌱', title: text('Quẻ cùng nhau lớn', 'Grow a little together', '一緒に育つ札'), message: text('Mầm cây không vội, tình thân cũng vậy. Một lần lắng nghe là một lần tưới chút yêu thương.', 'Little shoots take their time, and so do close bonds. Listening adds a little care.', '芽はゆっくり育つもの。人とのつながりも同じ。耳を傾けて、やさしさをひとしずく。'), mission: text('Lắng nghe trọn vẹn một câu chuyện nhỏ.', 'Listen to one little story all the way through.', '小さなお話を、最後までゆっくり聞こう。')},
  {id: 'dance', icon: '🪩', title: text('Quẻ nhịp tim vui', 'A happy little rhythm', 'うきうきリズムの札'), message: text('Hội đồng những vì sao cho phép bạn nhún nhảy hơi sai nhịp. Vui là được!', 'The council of stars permits a slightly off-beat wiggle. Having fun is the point!', '星たちの会議で、少しリズムがずれてもOKと決まりました。楽しければ大成功！'), mission: text('Gật gù theo một đoạn nhạc bạn thích.', 'Give a little nod along to a tune you enjoy.', '好きな音楽に合わせて、ちょっとリズムを取ろう。')},
  {id: 'gratitude', icon: '💌', title: text('Quẻ cảm ơn nhỏ xíu', 'A tiny thank-you', 'ありがとうの札'), message: text('Lời cảm ơn không cần gói quà. Chỉ cần được gửi đi, nó đã đủ ấm rồi.', 'A thank-you needs no wrapping paper. Sending it is enough to make it warm.', 'ありがとうに、ラッピングはいらない。届けるだけで、もう温かい。'), mission: text('Nói cảm ơn một người đã làm hôm nay dễ chịu hơn.', 'Thank someone who made today a little nicer.', '今日を少し心地よくしてくれた人に、お礼を伝えよう。')},
  {id: 'laughter', icon: '🍊', title: text('Quẻ vitamin cười', 'A dose of giggles', '笑顔ビタミンの札'), message: text('Một chuyện ngố vừa đủ có thể khiến cả bàn bớt ngại. Nhân vật chính hoàn toàn có thể là bạn!', 'A tiny silly story can help everyone relax. You are welcome to be its star!', 'ちょっとおかしな話で、みんなの緊張がほぐれるかも。主役はあなたでも大歓迎！'), mission: text('Kể một kỷ niệm vui mà bạn muốn chia sẻ.', 'Share a happy little memory you feel like telling.', '話してみたい、楽しい思い出をひとつ。')},
  {id: 'kindness', icon: '🫶', title: text('Quẻ dịu dàng vừa đủ', 'A little kindness', 'やさしさの札'), message: text('Phép màu hôm nay có kích thước bằng một hành động nhỏ. Không cần làm gì thật lớn lao.', 'Today’s little magic is the size of a kind gesture. Nothing grand required.', '今日の魔法は、小さな親切サイズ。大きなことをしなくても大丈夫。'), mission: text('Hỏi xem người ngồi cạnh có cần bạn giúp điều gì không.', 'Ask whether the person beside you could use a little help.', '隣の人に、何かお手伝いできることがあるか聞いてみよう。')},
  {id: 'wish', icon: '🌠', title: text('Quẻ gửi một lời thương', 'Send a little love', '想いを届ける札'), message: text('Có lời chúc chỉ người quen mới nghĩ ra. Tiến & Hân rất mong được giữ một câu của bạn.', 'Some wishes could only come from a friend. Tiến & Hân would love to keep one of yours.', '知っている人だからこそ書ける言葉があります。TiếnとHânへ、あなたらしいひと言を。'), mission: text('Ghé sổ lời chúc và viết điều bạn thật lòng muốn gửi.', 'Visit the guestbook and leave a heartfelt little note.', 'ゲストブックに、心からのメッセージを残そう。')},
  {id: 'pause', icon: '☁️', title: text('Quẻ thảnh thơi', 'A soft little pause', 'ひと休みの札'), message: text('Không cần tham gia mọi cuộc vui cùng lúc. Một khoảng nghỉ nhỏ cũng thuộc về ngày đẹp này.', 'You need not join every activity at once. A quiet pause belongs in this lovely day too.', '全部の楽しみに参加しなくても大丈夫。静かなひと休みも、今日の素敵な一部分。'), mission: text('Chọn một góc dễ chịu và ngắm một chi tiết bạn thích.', 'Find a comfortable spot and notice one detail you like.', '心地よい場所で、好きな景色や飾りをひとつ見つけよう。')},
  {id: 'together', icon: '🎀', title: text('Quẻ thêm một người bạn', 'One more friendly face', '友だちの輪の札'), message: text('Hôm nay, “người quen của người quen” cũng có thể thành người cùng bạn cười thật to.', 'Today, a friend of a friend can simply become someone to share a good laugh with.', '今日は、友だちの友だちが、一緒に笑い合う仲間になるかも。'), mission: text('Giới thiệu hai người bạn nghĩ sẽ có chuyện hay để kể nhau.', 'Introduce two people you think would enjoy a conversation.', 'おしゃべりが合いそうなふたりを紹介してみよう。')},
];

export type OmikujiLevelId = 'super' | 'daikichi' | 'chukichi' | 'shokichi' | 'kichi' | 'suekichi';
export type OmikujiLevel = {id: OmikujiLevelId; kanji: string; name: Localized; message: Localized; weight: number};
export type OmikujiCategory = {id: string; kanji: string; name: Localized; lines: Localized[]};
export type LuckyColor = {hex: string; name: Localized};
export type OmikujiDraw = {
  number: number;
  level: OmikujiLevel;
  twist: boolean;
  lines: {category: OmikujiCategory; text: Localized}[];
  lucky: {color: LuckyColor; item: Localized; direction: Localized};
  quest: Fortune;
};

export const OMIKUJI_LEVELS: OmikujiLevel[] = [
  {id: 'super', kanji: '超大吉', weight: 4, name: text('Siêu Đại Cát', 'Super Great Blessing', '超大吉（ちょうだいきち）'), message: text('Hiếm lắm mới gặp! Vận may hôm nay to bằng chiếc bánh cưới năm tầng.', 'A rare find! Today’s luck is the size of a five-tier wedding cake.', 'めったに出ない！今日の運は五段のウエディングケーキ級です。')},
  {id: 'daikichi', kanji: '大吉', weight: 24, name: text('Đại Cát', 'Great Blessing', '大吉（だいきち）'), message: text('Mọi điều tốt lành đang xếp hàng chờ bạn, ngay sau hàng lấy món tráng miệng.', 'Good things are queuing up for you, right behind the dessert line.', 'いいことが行列中。デザートの列のすぐ後ろで、あなたを待っています。')},
  {id: 'chukichi', kanji: '中吉', weight: 22, name: text('Trung Cát', 'Middle Blessing', '中吉（ちゅうきち）'), message: text('Vận may vừa vặn như đôi giày êm chân suốt cả buổi tiệc.', 'Luck that fits like shoes that stay comfy all party long.', 'パーティーの間ずっと足が痛くならない靴のように、ちょうどいい運です。')},
  {id: 'shokichi', kanji: '小吉', weight: 17, name: text('Tiểu Cát', 'Small Blessing', '小吉（しょうきち）'), message: text('Niềm vui nhỏ mà chắc: một miếng ngon, một tấm ảnh đẹp, một người bạn mới.', 'Small but certain joys: a tasty bite, a lovely photo, a new friend.', '小さくても確かな幸せ。おいしい一口、いい写真、新しい友だち。')},
  {id: 'kichi', kanji: '吉', weight: 16, name: text('Cát', 'Blessing', '吉（きち）'), message: text('Một ngày ổn áp, nhiều tiếng cười, rất đáng để nâng ly.', 'A solid day full of laughter, well worth a toast.', '笑いがたくさんの、乾杯したくなる安定の一日。')},
  {id: 'suekichi', kanji: '末吉', weight: 11, name: text('Mạt Cát', 'Future Blessing', '末吉（すえきち）'), message: text('May mắn đến muộn mà ngọt, giống món chè cuối tiệc.', 'Luck that arrives late but sweet, like dessert at the end of the feast.', '幸運は少し遅れて、宴の最後のデザートのように甘くやってきます。')},
];
export const OMIKUJI_TWIST_WEIGHT = 6;
export const OMIKUJI_TWIST_MESSAGE = text(
  'Ơ… quẻ Hung? Không được! Hôm nay là ngày cưới, mọi quẻ xấu đều được cô dâu chú rể đổi ngay thành Đại Cát.',
  'Wait… Bad Luck? Not allowed! On a wedding day, the couple swaps every bad fortune for a Great Blessing.',
  'あれ…凶？いいえ！結婚式の日は、新郎新婦がすべての凶を大吉に取り替えてくれます。',
);

export const OMIKUJI_CATEGORIES: OmikujiCategory[] = [
  {id: 'love', kanji: '恋愛', name: text('Tình duyên', 'Love', '恋愛'), lines: [
    text('Người thương (hiện tại hay tương lai) đang nghĩ về bạn nhiều hơn bạn tưởng.', 'Your someone special, now or future, thinks of you more than you would guess.', '大切な人（今の人も、これからの人も）は、思っている以上にあなたのことを考えています。'),
    text('Để ý ánh mắt lúc nâng ly. Có thể là tia lửa, cũng có thể chỉ là đèn sân khấu.', 'Watch for eye contact during the toast. Could be a spark, could be stage lights.', '乾杯のときの目線に注目。恋の火花か、ただの照明かもしれません。'),
    text('Tình yêu nở hoa nhờ lời khen thật lòng. Tập trước với người ngồi cạnh nhé.', 'Love blooms with sincere compliments. Practise on the person next to you.', '心からのほめ言葉で愛が咲きます。まずは隣の人で練習を。'),
    text('Duyên lành ưu ái người dám bước ra sàn nhảy. Đứng gần sàn nhảy cũng được tính.', 'Good fortune in love favours the brave on the dance floor. Standing nearby counts too.', '良縁はダンスフロアの勇者に味方します。近くに立つだけでもOK。'),
  ]},
  {id: 'awaited', kanji: '待ち人', name: text('Người đang đợi', 'Awaited person', '待ち人'), lines: [
    text('Sẽ đến, ngay sau tấm ảnh nhóm thứ bảy.', 'Will arrive right after the seventh group photo.', '来ます。七枚目の集合写真のあとで。'),
    text('Đang ở rất gần, có khi đang đứng ở quầy bánh.', 'Very close by, possibly at the cake table.', 'すぐ近く。ケーキのテーブルにいるかも。'),
    text('Đến hơi muộn, nhưng mang theo tin vui.', 'A little late, but bringing good news.', '少し遅れますが、うれしい知らせを持ってきます。'),
  ]},
  {id: 'money', kanji: '金運', name: text('Tài lộc', 'Fortune', '金運'), lines: [
    text('Phong bì mừng cưới hôm nay sẽ quay về, vào một dịp vui của chính bạn.', 'Today’s wedding envelope will find its way back, at a happy occasion of your own.', '今日のご祝儀は、いつかあなたのうれしい日に戻ってきます。'),
    text('Ví hơi mỏng nhưng tim rất dày. Hôm nay vẫn được tính là giàu.', 'Wallet a bit thin, heart very full. Today still counts as rich.', '財布は少し薄くても、心はぱんぱん。今日はお金持ち判定です。'),
    text('Có lộc ăn! Món tiếp theo được bưng ra là dành cho bạn.', 'Food fortune! The next dish served has your name on it.', '食運あり！次に運ばれてくる料理は、あなたのためのものです。'),
  ]},
  {id: 'health', kanji: '健康', name: text('Sức khỏe', 'Health', '健康'), lines: [
    text('Cười đủ mười lần trong tiệc là đạt chỉ tiêu thể dục hôm nay.', 'Laughing ten times at the party meets today’s workout goal.', 'パーティーで10回笑えば、今日の運動目標は達成です。'),
    text('Uống thêm một ly nước lọc. Vũ trụ và lá gan của bạn cùng cảm ơn.', 'Have one more glass of water. The universe and your liver both say thanks.', 'お水をもう一杯。宇宙とあなたの肝臓がお礼を言っています。'),
    text('Nhảy hai bài là khỏe, nhảy ba bài là thành huyền thoại.', 'Two dances keep you fit; three make you a legend.', '2曲踊れば健康、3曲踊れば伝説です。'),
  ]},
  {id: 'lost', kanji: '失せ物', name: text('Đồ thất lạc', 'Lost things', '失せ物'), lines: [
    text('Chiếc đũa còn lại đang trốn dưới khăn trải bàn.', 'Your missing chopstick is hiding under the tablecloth.', 'なくした箸は、テーブルクロスの下に隠れています。'),
    text('Thứ bạn tìm nằm trong chiếc túi bạn định kiểm tra thứ hai. Vậy kiểm tra túi đó trước nhé.', 'What you seek is in the pocket you would check second. So check that one first.', '探し物は、二番目に探すつもりのポケットに。だから、そこから探しましょう。'),
    text('Không mất gì đâu, chỉ tạm quên thôi. Hỏi người ngồi cạnh thử xem.', 'Nothing is lost, just briefly forgotten. Ask your neighbour.', 'なくしたのではなく、少し忘れただけ。隣の人に聞いてみて。'),
  ]},
];

export const LUCKY_COLORS: LuckyColor[] = [
  {hex: '#efb8c2', name: text('Hồng phấn', 'Blush pink', '桜色')},
  {hex: '#a8c4a2', name: text('Xanh xô thơm', 'Sage green', '若草色')},
  {hex: '#e2c68f', name: text('Vàng champagne', 'Champagne gold', 'シャンパンゴールド')},
  {hex: '#9c4f50', name: text('Đỏ rượu vang', 'Wine red', 'ワインレッド')},
  {hex: '#b4a4d6', name: text('Tím oải hương', 'Lavender', 'ラベンダー')},
  {hex: '#f6efdf', name: text('Trắng ngà', 'Ivory', 'アイボリー')},
  {hex: '#f4b48f', name: text('Cam đào', 'Peach', 'ピーチ')},
  {hex: '#9fc7e3', name: text('Xanh da trời', 'Sky blue', '空色')},
];
export const LUCKY_ITEMS: Localized[] = [
  text('Một ly nước có đá leng keng', 'A drink with clinking ice', '氷がカランと鳴る飲み物'),
  text('Tấm thiệp mời của Tiến & Hân', 'Tiến & Hân’s invitation card', 'TiếnとHânの招待状'),
  text('Chiếc khăn ăn gấp hình thiên nga', 'A swan-folded napkin', '白鳥の形に折ったナプキン'),
  text('Điện thoại còn đầy pin', 'A fully charged phone', '充電満タンのスマホ'),
  text('Một viên kẹo cưới', 'A wedding sweet', 'ウェディングキャンディ'),
  text('Nụ cười lộ răng khểnh', 'A big, toothy smile', '歯を見せた満面の笑み'),
];
export const LUCKY_DIRECTIONS: Localized[] = [
  text('Hướng sân khấu', 'Towards the stage', 'ステージの方角'),
  text('Hướng bàn tráng miệng', 'Towards the dessert table', 'デザートテーブルの方角'),
  text('Hướng góc chụp ảnh', 'Towards the photo corner', 'フォトコーナーの方角'),
  text('Hướng cô dâu chú rể', 'Towards the happy couple', '新郎新婦の方角'),
  text('Hướng sàn nhảy', 'Towards the dance floor', 'ダンスフロアの方角'),
];

const pick = <T,>(items: readonly T[], random: () => number): T => items[Math.min(items.length - 1, Math.floor(random() * items.length))];

export function drawOmikuji(random: () => number = Math.random): OmikujiDraw {
  const total = OMIKUJI_TWIST_WEIGHT + OMIKUJI_LEVELS.reduce((sum, level) => sum + level.weight, 0);
  let roll = random() * total;
  let twist = false;
  let level = OMIKUJI_LEVELS[OMIKUJI_LEVELS.length - 1];
  if (roll < OMIKUJI_TWIST_WEIGHT) {
    twist = true;
    level = OMIKUJI_LEVELS.find(item => item.id === 'daikichi')!;
  } else {
    roll -= OMIKUJI_TWIST_WEIGHT;
    for (const item of OMIKUJI_LEVELS) {
      if (roll < item.weight) { level = item; break; }
      roll -= item.weight;
    }
  }
  return {
    number: 1 + Math.min(99, Math.floor(random() * 100)),
    level,
    twist,
    lines: OMIKUJI_CATEGORIES.map(category => ({category, text: pick(category.lines, random)})),
    lucky: {color: pick(LUCKY_COLORS, random), item: pick(LUCKY_ITEMS, random), direction: pick(LUCKY_DIRECTIONS, random)},
    quest: pick(FORTUNES, random),
  };
}

export function getCoupleMatch(date: Birthday): {percent: number; title: Localized} {
  const percent = 88 + ((date.day * 7 + date.month * 13 + date.year) % 12);
  const title = percent >= 98
    ? text('Tri kỷ được vũ trụ xác nhận', 'Cosmically certified soulmate-friend', '宇宙公認の心の友')
    : percent >= 94
      ? text('Bạn thân cấp độ “ngồi bàn đầu”', 'Front-table level friend', '最前列テーブル級の仲よし')
      : text('Hợp vía ăn ý, cụng ly là vui', 'Easy chemistry, every toast is fun', '乾杯するたび楽しい、いい相性');
  return {percent, title};
}

export const COUPLE_LEVEL: OmikujiLevel = {
  id: 'super',
  kanji: '囍',
  weight: 0,
  name: text('Song Hỷ', 'Double Happiness', '双喜（そうき）'),
  message: text('Ống quẻ nhận ra chủ nhà! Quẻ Song Hỷ chỉ dành cho cô dâu chú rể: hạnh phúc nhân đôi, tiếng cười nhân ba.', 'The fortune box recognises the hosts! Double Happiness is reserved for the couple: twice the joy, three times the laughter.', 'おみくじ箱が主役に気づきました！双喜は新郎新婦だけの特別なおみくじ。幸せは二倍、笑いは三倍。'),
};

export function isCoupleName(name: string): boolean {
  const plain = name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  return /\b(tien|han)\b/.test(plain);
}

export const SHAKE_LINES: Localized[] = [
  text('Đang hỏi ý kiến ông Tơ bà Nguyệt…', 'Consulting the matchmaker of the moon…', '縁結びの神さまに相談中…'),
  text('Đang đợi vũ trụ trả lời tin nhắn…', 'Waiting for the universe to text back…', '宇宙からの返信を待っています…'),
  text('Đang tra bản đồ của số phận…', 'Checking the map of destiny…', '運命の地図を確認中…'),
  text('Các vì sao đang họp khẩn…', 'The stars are holding an emergency meeting…', '星たちが緊急会議中…'),
  text('Đang xin chữ ký của thần may mắn…', 'Getting the luck god’s autograph…', '福の神のサインをもらっています…'),
  text('Lắc nhẹ thôi, quẻ dễ say xe lắm…', 'Gently now, fortunes get carsick…', 'やさしく振ってね、おみくじは酔いやすいの…'),
];

export function streakMessage(draws: number): Localized | null {
  if (draws >= 7) return text('🏆 Thánh lắc quẻ! Ống quẻ xin phép đi nghỉ giải lao.', '🏆 Fortune-shaking legend! The box requests a coffee break.', '🏆 おみくじ振りの達人！箱が休憩を希望しています。');
  if (draws >= 5) return text('😵‍💫 Lắc nhiều quá, ống quẻ bắt đầu chóng mặt rồi đó!', '😵‍💫 So much shaking, the box is getting dizzy!', '😵‍💫 振りすぎて、おみくじ箱が目を回しています！');
  if (draws >= 3) return text('👀 Vẫn chưa ưng quẻ à? Vũ trụ đang ghi chú lại đó nha.', '👀 Still not happy? The universe is taking notes.', '👀 まだ納得できない？宇宙がメモしていますよ。');
  return null;
}

export type ShareSummary = {
  locale: Locale; stick: number; kanji: string; levelName: string; levelId: OmikujiLevelId;
  twist?: boolean; couple?: boolean; loveLine?: string;
  zodiacSymbol: string; zodiacName: string; lifeNumber: number;
  mission: string; match: number; url: string; name?: string;
};

export const SHARE_HASHTAGS: Record<Locale, string> = {
  vi: '#TienHanWedding #LoiHen #GieoQueCuoi #DamCuoiTienHan',
  en: '#TienHanWedding #LoiHen #WeddingFortune #Omikuji',
  ja: '#TienHanWedding #LoiHen #おみくじ #結婚式',
};

const REACTIONS: Record<Locale, Record<OmikujiLevelId | 'twist' | 'couple', string>> = {
  vi: {
    super: 'hiếm cỡ này chắc phải đi mua vé số liền 🤩',
    daikichi: 'nay tới số thật rồi 😆',
    chukichi: 'không quá đỉnh mà vừa đủ xinh, mình thích 😌',
    shokichi: 'nhỏ mà có võ nha 😎',
    kichi: 'ổn áp, cứ thế mà quẩy thôi 🥂',
    suekichi: 'chậm mà chắc, đúng chất mình luôn 🐢',
    twist: 'suýt nữa dính quẻ Hung, may mà cô dâu chú rể đổi lại kịp 😅',
    couple: 'ống quẻ nhận ra chủ nhà nên phát luôn quẻ Song Hỷ, biết điều ghê 🥰',
  },
  en: {
    super: 'this rare, I should probably buy a lottery ticket 🤩',
    daikichi: 'today is officially my day 😆',
    chukichi: 'not over the top, just right, and I love it 😌',
    shokichi: 'small but mighty 😎',
    kichi: 'solid luck, let’s party 🥂',
    suekichi: 'slow and steady, very on brand for me 🐢',
    twist: 'I almost got Bad Luck, but the couple swapped it just in time 😅',
    couple: 'the box recognised the hosts and handed out Double Happiness 🥰',
  },
  ja: {
    super: 'こんなレア、宝くじ買いに行くべき？🤩',
    daikichi: '今日はツイてる日確定 😆',
    chukichi: 'ちょうどいい感じで、うれしい 😌',
    shokichi: '小さくても実力派 😎',
    kichi: '安定の運、このまま楽しむ 🥂',
    suekichi: 'ゆっくり来る幸運、私らしい 🐢',
    twist: '凶が出かけたけど、新郎新婦が大吉に替えてくれた 😅',
    couple: '主役だとバレて双喜が出た、空気読めるおみくじ 🥰',
  },
};

const lowerFirst = (value: string) => value ? value[0].toLocaleLowerCase('vi') + value.slice(1).replace(/[.!。]$/, '') : value;

export function shareCaption(s: ShareSummary): string {
  const reaction = REACTIONS[s.locale][s.couple ? 'couple' : s.twist ? 'twist' : s.levelId];
  const tags = SHARE_HASHTAGS[s.locale];
  const who = s.name?.trim();
  const love = s.loveLine?.split(/(?<=[.!?。！？])\s*/)[0]?.replace(/[.。]$/, '');
  const pickFrom = <T,>(list: T[]) => list[s.stick % list.length];
  if (s.locale === 'ja') return pickFrom([
    `TiếnとHânの結婚式でおみくじを引いたら「${s.kanji}」でした。${reaction}\n${s.zodiacName}の今日のミッションは『${s.mission.replace(/。$/, '')}』だそうです。\n新郎新婦との相性は${s.match}%！あなたも引いてみて👇\n${s.url}\n${tags}`,
    `${who ? who + 'の' : ''}おみくじ結果：第${s.stick}番「${s.kanji}」${s.zodiacSymbol}\n${love ? `恋愛運には「${love}」って。` : ''}${reaction}\n誕生日を入れるだけで引けます👇\n${s.url}\n${tags}`,
  ]);
  if (s.locale === 'en') return pickFrom([
    `Drew a fortune at Tiến & Hân’s wedding and got ${s.kanji} (${s.levelName}), and honestly, ${reaction}\nAs a ${s.zodiacName}, my mission today is to ${lowerFirst(s.mission)}.\nApparently I’m a ${s.match}% vibe match with the couple. Try yours 👇\n${s.url}\n${tags}`,
    `${who ? who + '’s' : 'My'} wedding fortune: stick No. ${s.stick}, ${s.kanji} ${s.zodiacSymbol}\n${love ? `The love section says: “${love}.” ` : ''}Verdict: ${reaction}\nIt takes ten seconds, just pop in your birthday 👇\n${s.url}\n${tags}`,
  ]);
  if (s.couple) return `Tự gieo quẻ ở đám cưới của chính mình và… ra ${s.kanji} ${s.levelName}, ${reaction}\nCả nhà vào gieo thử một quẻ lấy hên với tụi mình nha 👇\n${s.url}\n${tags}`;
  return pickFrom([
    `Đi ăn cưới Tiến & Hân mà được ống quẻ phán ${s.kanji} ${s.levelName}, ${reaction}\nCung ${s.zodiacName} như mình thì nhiệm vụ hôm nay là ${lowerFirst(s.mission)}.\nAi chưa gieo thì vào thử đi, vui lắm 👇\n${s.url}\n${tags}`,
    `Ủa ai cho mình quẻ ${s.levelName} vậy trời 🤭 Ống quẻ nhà Tiến & Hân bảo mình hợp vía với cô dâu chú rể tới ${s.match}%${love ? `, còn dặn thêm: “${love}.”` : '.'}\nNhập ngày sinh là gieo được liền nè 👇\n${s.url}\n${tags}`,
    `${who ? who + ' vừa' : 'Vừa'} lắc ra quẻ số ${s.stick}: ${s.kanji} ${s.levelName} ${s.zodiacSymbol} Nói chung là ${reaction}\nNhiệm vụ được giao: ${lowerFirst(s.mission)}. Chắc phải làm thật quá 😂\nGieo một quẻ lấy hên cùng tụi mình nhé 👇\n${s.url}\n${tags}`,
  ]);
}
