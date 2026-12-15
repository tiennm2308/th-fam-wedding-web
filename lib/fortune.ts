export type Locale = 'vi' | 'en' | 'ja';
export type Localized = {vi: string; en: string; ja: string};
export type Birthday = {day: number; month: number; year: number};
export type BirthdayValidation = {ok: true; date: Birthday} | {ok: false; error: 'required' | 'invalid' | 'future'};
type Zodiac = {id: string; symbol: string; name: Localized; trait: Localized};
type NumberReading = NumerologyProfile & {value: LifePathNumber; label: string};
export type Fortune = {id: string; icon: string; title: Localized; message: Localized; mission: Localized};
const text = (vi: string, en: string, ja: string): Localized => ({vi, en, ja});

export type LifePathNumber = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 22;
export type NumerologyProfile = {
  title: Localized;
  keywords: Localized;
  description: Localized;
  advice: Localized;
  luckyNumbers: number[];
  color: {hex: string; name: Localized};
  item: Localized;
};

export const NUMEROLOGY: Record<LifePathNumber, NumerologyProfile> = {
  2: {
    title: text('Người hòa giải giàu trực giác', 'The intuitive peacemaker', '直感豊かな調停役'),
    keywords: text('Trực giác · Tinh tế · Hợp tác', 'Intuition · Sensitivity · Cooperation', '直感 · 繊細さ · 協調'),
    description: text('Số 2 sống bằng cảm nhận: bạn đọc được không khí trong phòng trước khi ai lên tiếng, giỏi kết nối và giữ hòa khí. Điều cần học là đừng chỉ lo cảm xúc của người khác mà quên mất mình.', 'Number 2 lives by feel: you sense the mood of a room before anyone speaks, and you are great at connecting people and keeping the peace. The lesson is to care for your own feelings too, not only everyone else’s.', '2の人は感覚で生きるタイプ。誰かが話す前に場の空気を読み取り、人をつなぎ、和を保つのが得意です。他人の気持ちだけでなく、自分の気持ちも大切にするのが課題。'),
    advice: text('Hôm nay hãy là người kéo hai bàn tiệc lại gần nhau một chút.', 'Today, be the one who brings two tables a little closer together.', '今日は、ふたつのテーブルを少し近づける役になって。'),
    luckyNumbers: [2, 11, 20],
    color: {hex: '#f4a261', name: text('Cam đào', 'Peach orange', 'ピーチオレンジ')},
    item: text('Một đôi ly cụng nhau', 'A pair of clinking glasses', '乾杯するペアグラス'),
  },
  3: {
    title: text('Người sáng tạo có óc hài hước', 'The witty creator', 'ユーモアあふれるクリエイター'),
    keywords: text('Trí tuệ · Sáng tạo · Lạc quan', 'Intellect · Creativity · Optimism', '知性 · 創造性 · 楽観'),
    description: text('Số 3 thiên về tư duy: nhanh nhạy, nhiều ý tưởng và có duyên kể chuyện. Bạn dễ chán khi mọi thứ lặp lại và đôi khi suy nghĩ hơi nhiều, nên cần biết lúc nào thì dừng lại để tận hưởng.', 'Number 3 leads with the mind: quick, full of ideas and a natural storyteller. Repetition bores you and you can overthink, so learn when to stop and simply enjoy.', '3の人は頭で動くタイプ。頭の回転が速く、アイデア豊富で話し上手。繰り返しに飽きやすく考えすぎることもあるので、立ち止まって楽しむ時間も大切に。'),
    advice: text('Kể một chuyện vui về cô dâu chú rể, loại kể trước đám đông được nha.', 'Tell a funny story about the couple, the kind that is safe for a crowd.', '新郎新婦の楽しいエピソードをひとつ。みんなの前で話せるものをね。'),
    luckyNumbers: [3, 12, 21],
    color: {hex: '#f2c94c', name: text('Vàng nắng', 'Sunshine yellow', 'サンシャインイエロー')},
    item: text('Chiếc micro chúc mừng', 'The toast microphone', 'スピーチのマイク'),
  },
  4: {
    title: text('Người xây nền vững chãi', 'The steady builder', '堅実な土台づくりの人'),
    keywords: text('Thực tế · Kỷ luật · Đáng tin', 'Practical · Disciplined · Reliable', '現実的 · 規律 · 信頼'),
    description: text('Số 4 thích mọi thứ rõ ràng và có kế hoạch; làm gì cũng chắc tay nên rất được tin cậy. Đôi lúc bạn hơi cứng nhắc và ngại thay đổi, thử để chỗ cho một chút bất ngờ nhé.', 'Number 4 likes clarity and a plan; you do things properly, so people trust you. You can be a little rigid and wary of change, so leave some room for surprises.', '4の人は明確さと計画を好み、何事も丁寧なので信頼されます。少し頑固で変化が苦手なところも。ちょっとした驚きを受け入れる余白を。'),
    advice: text('Giúp một vị khách tìm đúng bàn của họ.', 'Help a guest find the right table.', 'ゲストが自分の席を見つけるお手伝いを。'),
    luckyNumbers: [4, 13, 22],
    color: {hex: '#7fb069', name: text('Xanh lá non', 'Fresh green', 'フレッシュグリーン')},
    item: text('Sơ đồ bàn tiệc', 'The seating chart', '席次表'),
  },
  5: {
    title: text('Người yêu tự do và trải nghiệm', 'The free-spirited explorer', '自由を愛する冒険家'),
    keywords: text('Tự do · Cảm xúc · Trải nghiệm', 'Freedom · Feeling · Experience', '自由 · 感情 · 経験'),
    description: text('Số 5 học bằng trải nghiệm: thích cái mới, ghét bị gò bó và có nguồn cảm xúc dồi dào, dễ lan năng lượng cho người khác. Bài học của bạn là kiên nhẫn và đi đến cùng với điều mình chọn.', 'Number 5 learns by doing: you love the new, dislike being boxed in and carry lots of feeling that rubs off on others. Your lesson is patience and seeing your choices through.', '5の人は体験から学ぶタイプ。新しいことが好きで縛られるのが苦手、豊かな感情で周りを元気にします。忍耐強く、選んだことを最後までやり抜くのが課題。'),
    advice: text('Thử món lạ nhất trên bàn tiệc hôm nay.', 'Try the most unusual dish on the table today.', '今日はテーブルで一番珍しい料理に挑戦して。'),
    luckyNumbers: [5, 14, 23],
    color: {hex: '#5b9bd5', name: text('Xanh da trời', 'Sky blue', '空色')},
    item: text('Tấm vé cho chuyến đi tiếp theo', 'A ticket for the next trip', '次の旅のチケット'),
  },
  6: {
    title: text('Người của yêu thương và trách nhiệm', 'The caring heart', '愛と責任の人'),
    keywords: text('Yêu thương · Trách nhiệm · Thẩm mỹ', 'Love · Responsibility · Taste', '愛情 · 責任感 · 美的センス'),
    description: text('Số 6 có trái tim ấm, hay chăm lo cho người xung quanh và có gu thẩm mỹ riêng. Bạn dễ ôm việc vào mình và lo thay cho người khác, nên nhớ rằng nhận lại sự quan tâm cũng là điều tốt.', 'Number 6 has a warm heart, looks after everyone and has a good eye for beauty. You tend to take on too much and worry for others, so remember that receiving care is good too.', '6の人は温かい心の持ち主で、周りの世話を焼き、美しいものを見る目があります。抱え込みすぎて人の分まで心配しがちなので、優しさを受け取ることも忘れずに。'),
    advice: text('Hỏi han một vị khách lớn tuổi trong bàn của bạn.', 'Check in on an older guest at your table.', '同じテーブルの年配のゲストに声をかけて。'),
    luckyNumbers: [6, 15, 24],
    color: {hex: '#4b5d9b', name: text('Xanh chàm', 'Indigo', '藍色')},
    item: text('Bó hoa cưới', 'The bridal bouquet', 'ブーケ'),
  },
  7: {
    title: text('Người học từ trải nghiệm', 'The thoughtful seeker', '経験から学ぶ探求者'),
    keywords: text('Chiêm nghiệm · Độc lập · Sâu sắc', 'Reflection · Independence · Depth', '内省 · 自立 · 深さ'),
    description: text('Số 7 trưởng thành qua chính những gì mình đi qua: thích tìm hiểu tận gốc và có góc nhìn rất riêng. Bạn hay giữ chuyện trong lòng, nên thỉnh thoảng hãy cho người thân cùng chia sẻ.', 'Number 7 grows through what life puts you through: you dig to the root of things and see the world your own way. You keep a lot inside, so let the people close to you share the load now and then.', '7の人は自分の経験を通して成長します。物事を根本まで探り、独自の視点を持っています。心にしまい込みがちなので、ときには身近な人に打ち明けて。'),
    advice: text('Chia sẻ một bài học về tình yêu mà bạn thấy đáng nhớ, nếu bạn muốn.', 'Share one lesson about love you have found worth keeping, if you like.', 'よかったら、心に残っている恋愛の教訓をひとつ。'),
    luckyNumbers: [7, 16, 25],
    color: {hex: '#9b7fc8', name: text('Tím oải hương', 'Lavender violet', 'ラベンダーバイオレット')},
    item: text('Cuốn sổ lưu bút', 'The guestbook', 'ゲストブック'),
  },
  8: {
    title: text('Người độc lập, bản lĩnh', 'The independent achiever', '自立した実力者'),
    keywords: text('Tự chủ · Bản lĩnh · Tổ chức', 'Self-reliance · Strength · Organisation', '自立 · 強さ · 統率力'),
    description: text('Số 8 mạnh mẽ, có óc tổ chức và kinh doanh, thích tự quyết định cuộc đời mình. Đôi khi bạn ngại mở lòng hoặc ngại nhờ giúp đỡ; để người khác đồng hành cũng là một kiểu bản lĩnh.', 'Number 8 is strong, organised and business-minded, and likes to steer their own life. You can find it hard to open up or ask for help; letting others walk with you is strength too.', '8の人は力強く、組織力とビジネス感覚があり、自分の人生を自分で決めたいタイプ。心を開いたり頼ったりするのが苦手なことも。誰かと一緒に歩むのも強さです。'),
    advice: text('Nâng ly chúc cho “dự án” chung đầu tiên của cô dâu chú rể.', 'Raise a glass to the couple’s first joint “project”.', '新郎新婦の初めての共同「プロジェクト」に乾杯を。'),
    luckyNumbers: [8, 17, 26],
    color: {hex: '#e8879a', name: text('Hồng phấn', 'Rose pink', 'ローズピンク')},
    item: text('Phong bì đỏ', 'A red envelope', '赤いご祝儀袋'),
  },
  9: {
    title: text('Người lý tưởng, sống vì mọi người', 'The big-hearted idealist', 'みんなのために生きる理想家'),
    keywords: text('Nhân ái · Lý tưởng · Trách nhiệm', 'Compassion · Ideals · Responsibility', '博愛 · 理想 · 責任'),
    description: text('Số 9 có tầm nhìn rộng, muốn mọi người cùng tốt lên và hay đứng ra gánh vác. Bạn dễ ôm đồm và đặt kỳ vọng cao, nên hãy dành cho mình những phút nghỉ ngơi thật sự.', 'Number 9 sees the bigger picture, wants everyone to do well and often steps up to carry the load. You can take on too much and expect a lot, so give yourself real time to rest.', '9の人は視野が広く、みんなが良くなることを願い、率先して役目を引き受けます。抱え込みやすく期待も高いので、本当の休息を自分に。'),
    advice: text('Rủ cả bàn chụp chung một tấm ảnh.', 'Gather your whole table for one group photo.', 'テーブルのみんなで集合写真を一枚。'),
    luckyNumbers: [9, 18, 27],
    color: {hex: '#d4af37', name: text('Vàng champagne', 'Champagne gold', 'シャンパンゴールド')},
    item: text('Ly champagne', 'A champagne flute', 'シャンパングラス'),
  },
  10: {
    title: text('Người linh hoạt, dễ thích nghi', 'The adaptable all-rounder', '柔軟で適応力のある人'),
    keywords: text('Thích nghi · Tự tin · Cân bằng', 'Adaptability · Confidence · Balance', '適応力 · 自信 · バランス'),
    description: text('Số 10 xoay xở nhanh trước mọi thay đổi, hòa nhập tốt ở nơi mới và biết giữ cân bằng. Vì làm được nhiều thứ nên bạn dễ bị phân tán; chọn một hướng rõ ràng sẽ giúp bạn tỏa sáng hơn.', 'Number 10 adapts fast, fits in anywhere and keeps things balanced. Because you can do so much, you may scatter your energy; picking a clear direction helps you shine.', '10の人は変化への対応が早く、新しい場所にもすぐなじみ、バランス感覚に優れています。何でもできる分、気が散りやすいので、方向を一つに決めるともっと輝けます。'),
    advice: text('Bắt chuyện với một người bạn chưa quen trong bàn.', 'Start a conversation with someone at your table you haven’t met.', 'テーブルの初対面の人に話しかけてみて。'),
    luckyNumbers: [1, 10, 19],
    color: {hex: '#b23a48', name: text('Đỏ rượu vang', 'Wine red', 'ワインレッド')},
    item: text('Tấm thiệp mời', 'The invitation card', '招待状'),
  },
  11: {
    title: text('Người truyền cảm hứng bằng trực giác', 'The inspiring intuitive', '直感で人を励ます人'),
    keywords: text('Trực giác · Tâm linh · Truyền cảm hứng', 'Intuition · Spirit · Inspiration', '直感 · 精神性 · インスピレーション'),
    description: text('Số 11 là số Master, nhạy cảm và có trực giác rất mạnh; ở cạnh bạn, người khác thường thấy được an ủi và có thêm động lực. Năng lượng lớn đi kèm áp lực lớn, nên hãy học cách thả lỏng.', 'Number 11 is a Master Number: sensitive, with strong intuition; people often feel comforted and motivated around you. Big energy brings big pressure, so learn to let go a little.', '11はマスターナンバー。繊細で直感が鋭く、そばにいる人は励まされ、やる気をもらえます。大きなエネルギーには大きなプレッシャーも。力を抜くことを覚えて。'),
    advice: text('Viết một lời chúc thật lòng vào sổ lưu bút.', 'Write a heartfelt wish in the guestbook.', 'ゲストブックに心からのメッセージを。'),
    luckyNumbers: [2, 11, 29],
    color: {hex: '#b8c4d6', name: text('Bạc ánh trăng', 'Moonlight silver', 'ムーンシルバー')},
    item: text('Ngọn nến lung linh', 'A glowing candle', 'ゆらめくキャンドル'),
  },
  22: {
    title: text('Bậc thầy kiến tạo', 'The master builder', 'マスタービルダー'),
    keywords: text('Kiến tạo · Tầm nhìn · Kỷ luật', 'Building · Vision · Discipline', '創造 · ビジョン · 規律'),
    description: text('22/4 là số Master, kết hợp ước mơ lớn với sự thực tế của số 4: bạn biến ý tưởng thành điều làm được và có khả năng dẫn dắt người khác. Đừng tự đặt lên vai mình quá nhiều áp lực nhé.', '22/4 is a Master Number that pairs big dreams with the practicality of 4: you turn ideas into things that work and can lead others. Don’t put too much pressure on your own shoulders.', '22/4はマスターナンバー。大きな夢と4の現実性を兼ね備え、アイデアを形にし、人を導く力があります。自分に重圧をかけすぎないで。'),
    advice: text('Góp một ý tưởng cho chuyến trăng mật của cô dâu chú rể.', 'Pitch one idea for the couple’s honeymoon.', '新郎新婦のハネムーンにアイデアをひとつ。'),
    luckyNumbers: [4, 13, 22],
    color: {hex: '#e9967a', name: text('Hồng san hô', 'Coral', 'コーラル')},
    item: text('Chiếc bánh cưới nhiều tầng', 'The tiered wedding cake', '何段ものウエディングケーキ'),
  },
};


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


export function getBirthdayReading(date: Birthday): {zodiac: Zodiac; number: NumberReading; calculation: string} {
  if (!Number.isInteger(date.year) || date.year < 1900 || date.year > 9999 || !Number.isInteger(date.month) || date.month < 1 || date.month > 12 || !Number.isInteger(date.day) || date.day < 1 || date.day > daysInMonth(date.month, date.year)) throw new RangeError('Invalid birthday');
  const boundary = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22];
  const index = date.day < boundary[date.month - 1] ? date.month - 1 : date.month % 12;
  const digits = `${String(date.day).padStart(2, '0')}${String(date.month).padStart(2, '0')}${date.year}`.split('').map(Number);
  let value = digits.reduce((sum, digit) => sum + digit, 0);
  let calculation = `${digits.join(' + ')} = ${value}`;
  while (value > 11 && value !== 22) {
    const nextDigits = String(value).split('').map(Number);
    value = nextDigits.reduce((sum, digit) => sum + digit, 0);
    calculation += ` → ${nextDigits.join(' + ')} = ${value}`;
  }
  const lifePath = value as LifePathNumber;
  return {zodiac: ZODIAC[index], number: {value: lifePath, label: lifePath === 22 ? '22/4' : String(lifePath), ...NUMEROLOGY[lifePath]}, calculation};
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
export type OmikujiDraw = {
  number: number;
  level: OmikujiLevel;
  twist: boolean;
  lines: {category: OmikujiCategory; text: Localized}[];
  lucky: {direction: Localized};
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
    lucky: {direction: pick(LUCKY_DIRECTIONS, random)},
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
  zodiacSymbol: string; zodiacName: string; lifeNumber: number | string;
  luckyNumbers?: number[]; luckyColor?: string;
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
  const lucky = s.luckyNumbers?.length ? s.luckyNumbers.join(' · ') : '';
  const color = s.luckyColor ?? '';
  const luckyLine = !lucky ? '' : s.locale === 'ja'
    ? `\nラッキーナンバー：${lucky}${color ? `、ラッキーカラー：${color}` : ''} 🍀`
    : s.locale === 'en'
      ? `\nLucky numbers: ${lucky}${color ? `, lucky colour: ${color.toLowerCase()}` : ''} 🍀`
      : `\nSố may mắn: ${lucky}${color ? `, màu hợp vía: ${color.toLocaleLowerCase('vi')}` : ''} 🍀`;
  if (s.locale === 'ja') return pickFrom([
    `TiếnとHânの結婚式でおみくじを引いたら「${s.kanji}」でした。${reaction}\n${s.zodiacName}・運命数${s.lifeNumber}の今日のミッションは『${s.mission.replace(/。$/, '')}』だそうです。${luckyLine}\n新郎新婦との相性は${s.match}%！あなたも引いてみて👇\n${s.url}\n${tags}`,
    `${who ? who + 'の' : ''}おみくじ結果：第${s.stick}番「${s.kanji}」${s.zodiacSymbol}\n${love ? `恋愛運には「${love}」って。` : ''}${reaction}${luckyLine}\n誕生日を入れるだけで引けます👇\n${s.url}\n${tags}`,
  ]);
  if (s.locale === 'en') return pickFrom([
    `Drew a fortune at Tiến & Hân’s wedding and got ${s.kanji} (${s.levelName}), and honestly, ${reaction}\nAs a ${s.zodiacName} with life path number ${s.lifeNumber}, my mission today is to ${lowerFirst(s.mission)}.${luckyLine}\nApparently I’m a ${s.match}% vibe match with the couple. Try yours 👇\n${s.url}\n${tags}`,
    `${who ? who + '’s' : 'My'} wedding fortune: stick No. ${s.stick}, ${s.kanji} ${s.zodiacSymbol}\n${love ? `The love section says: “${love}.” ` : ''}Verdict: ${reaction}${luckyLine}\nIt takes ten seconds, just pop in your birthday 👇\n${s.url}\n${tags}`,
  ]);
  if (s.couple) return `Tự gieo quẻ ở đám cưới của chính mình và… ra ${s.kanji} ${s.levelName}, ${reaction}${luckyLine}\nCả nhà vào gieo thử một quẻ lấy hên với tụi mình nha 👇\n${s.url}\n${tags}`;
  return pickFrom([
    `Đi ăn cưới Tiến & Hân mà được ống quẻ phán ${s.kanji} ${s.levelName}, ${reaction}\nCung ${s.zodiacName}, số chủ đạo ${s.lifeNumber} theo thần số học như mình thì nhiệm vụ hôm nay là ${lowerFirst(s.mission)}.${luckyLine}\nAi chưa gieo thì vào thử đi, vui lắm 👇\n${s.url}\n${tags}`,
    `Ủa ai cho mình quẻ ${s.levelName} vậy trời 🤭 Ống quẻ nhà Tiến & Hân bảo mình hợp vía với cô dâu chú rể tới ${s.match}%${love ? `, còn dặn thêm: “${love}.”` : '.'}${luckyLine}\nNhập ngày sinh là gieo được liền nè 👇\n${s.url}\n${tags}`,
    `${who ? who + ' vừa' : 'Vừa'} lắc ra quẻ số ${s.stick}: ${s.kanji} ${s.levelName} ${s.zodiacSymbol} Nói chung là ${reaction}\nNhiệm vụ được giao: ${lowerFirst(s.mission)}. Chắc phải làm thật quá 😂${luckyLine}\nGieo một quẻ lấy hên cùng tụi mình nhé 👇\n${s.url}\n${tags}`,
  ]);
}
