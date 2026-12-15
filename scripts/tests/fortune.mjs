import assert from 'node:assert/strict';
import {validateBirthday, getBirthdayReading, FORTUNES} from '../../lib/fortune.ts';

const today = new Date(2026, 11, 15, 0, 5);
const invalid = (d, m, y, error = 'invalid') => assert.deepEqual(validateBirthday(d, m, y, today), {ok: false, error});
invalid('', '1', '2000', 'required');
invalid('1', ' ', '2000', 'required');
for (const [d, m, y] of [['29','2','1900'],['29','2','2023'],['31','4','2000'],['0','1','2000'],['32','1','2000'],['1','0','2000'],['1','13','2000'],['1','1','1899'],['1.5','1','2000'],['1e1','1','2000'],['1','1','20'],['1','1','20000'],['１','1','2000'],['1','001','2000']]) invalid(d,m,y);
assert.deepEqual(validateBirthday('29', '02', '2000', today), {ok: true, date: {day: 29, month: 2, year: 2000}});
assert.deepEqual(validateBirthday(' 01 ', '1', '1900', today), {ok: true, date: {day: 1, month: 1, year: 1900}});
assert.equal(validateBirthday('29','2','2024',today).ok, true);
assert.equal(validateBirthday('15','12','2026',today).ok, true);
invalid('16','12','2026','future');
invalid('1','1','2027','future');
assert.deepEqual(validateBirthday('1','1','2000',new Date(NaN)), {ok:false,error:'invalid'});

const boundaries = [
  [1,19,'capricorn'],[1,20,'aquarius'],[2,18,'aquarius'],[2,19,'pisces'],
  [3,20,'pisces'],[3,21,'aries'],[4,19,'aries'],[4,20,'taurus'],
  [5,20,'taurus'],[5,21,'gemini'],[6,20,'gemini'],[6,21,'cancer'],
  [7,22,'cancer'],[7,23,'leo'],[8,22,'leo'],[8,23,'virgo'],
  [9,22,'virgo'],[9,23,'libra'],[10,22,'libra'],[10,23,'scorpio'],
  [11,21,'scorpio'],[11,22,'sagittarius'],[12,21,'sagittarius'],[12,22,'capricorn'],
  [1,1,'capricorn'],[12,31,'capricorn'],[2,29,'pisces'],
];
for(const [month,day,id] of boundaries) assert.equal(getBirthdayReading({day,month,year:2000}).zodiac.id,id);

const reading = (day, month, year) => getBirthdayReading({day,month,year});
assert.equal(reading(23,8,1990).number.value,5);
assert.equal(reading(23,8,1990).calculation,'2 + 3 + 0 + 8 + 1 + 9 + 9 + 0 = 32 → 3 + 2 = 5');
assert.equal(reading(8,1,2000).number.value,11);
assert.equal(reading(29,9,2000).number.value,22);
assert.equal(reading(4,1,1999).number.value,6);
assert.equal(reading(4,1,1999).calculation,'0 + 4 + 0 + 1 + 1 + 9 + 9 + 9 = 33 → 3 + 3 = 6');
assert.equal(reading(9,1,1999).number.value,11);
assert.equal(reading(12,8,1979).number.value,10);
assert.equal(reading(15,7,1995).number.value,10);
assert.equal(reading(10,3,1980).number.value,22);
assert.equal(reading(10,3,1980).number.label,'22/4');
assert.equal(reading(15,2,2001).number.value,11);
assert.equal(reading(3,1,2002).number.value,8);
assert.equal(reading(28,5,2001).number.value,9);
assert.throws(()=>reading(30,2,2000),RangeError);
assert.throws(()=>reading(1,13,2000),RangeError);
assert.throws(()=>reading(1,1,NaN),RangeError);

const localized = value => {
  for(const locale of ['vi','en','ja']) assert.ok(typeof value[locale]==='string'&&value[locale].trim().length>0, `Missing ${locale} copy`);
};
const allNumbers = new Set();
const allSigns = new Set();
for(let year=1900;year<=2026;year++) for(let month=1;month<=12;month++) {
  const result=reading(1,month,year);
  assert.ok([2,3,4,5,6,7,8,9,10,11,22].includes(result.number.value));
  allNumbers.add(result.number.value);allSigns.add(result.zodiac.id);
  localized(result.zodiac.name);localized(result.zodiac.trait);for(const k of ['title','keywords','description','advice','item'])localized(result.number[k]);localized(result.number.color.name);assert.match(result.number.color.hex,/^#[0-9a-f]{6}$/);
  assert.equal(result.number.luckyNumbers.length,3);for(const n of result.number.luckyNumbers){let r=n;while(r>11&&r!==22)r=String(r).split('').reduce((a,b)=>a+ +b,0);const root=v=>{while(v>9)v=String(v).split('').reduce((a,b)=>a+ +b,0);return v};assert.equal(root(n),root(result.number.value),`${n} vs ${result.number.value}`)}
}
assert.equal(allNumbers.size,11);assert.equal(allSigns.size,12);
assert.ok(FORTUNES.length>=12);assert.equal(new Set(FORTUNES.map(item=>item.id)).size,FORTUNES.length);
for(const item of FORTUNES){assert.ok(item.icon);localized(item.title);localized(item.message);localized(item.mission);}
console.log('Birthday fortune: calendar/leap-day validation, local-date future checks, all zodiac boundaries, master-number reduction and three-language content passed.');

const {drawOmikuji,OMIKUJI_LEVELS,OMIKUJI_TWIST_WEIGHT,OMIKUJI_CATEGORIES,OMIKUJI_TWIST_MESSAGE,LUCKY_DIRECTIONS,getCoupleMatch}=await import('../../lib/fortune.ts');
assert.equal(OMIKUJI_TWIST_WEIGHT+OMIKUJI_LEVELS.reduce((s,l)=>s+l.weight,0),100);
const seeded=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
assert.deepEqual(drawOmikuji(seeded(7)),drawOmikuji(seeded(7)));
assert.equal(drawOmikuji(()=>0).twist,true);
assert.equal(drawOmikuji(()=>0).level.id,'daikichi');
assert.equal(drawOmikuji(()=>0.999999).level.id,'suekichi');
assert.equal(drawOmikuji(()=>0.999999).number,100);
assert.equal(drawOmikuji(()=>0).number,1);
const seenLevels=new Set();let twists=0;const rand=seeded(42);
for(let i=0;i<5000;i++){const d=drawOmikuji(rand);seenLevels.add(d.level.id);if(d.twist)twists++;
 assert.ok(d.number>=1&&d.number<=100);assert.equal(d.lines.length,OMIKUJI_CATEGORIES.length);
 for(const line of d.lines)assert.ok(line.category.lines.includes(line.text));}
assert.equal(seenLevels.size,OMIKUJI_LEVELS.length);
assert.ok(twists>150&&twists<500,`twist rate looks wrong: ${twists}`);
localized(OMIKUJI_TWIST_MESSAGE);
for(const l of OMIKUJI_LEVELS){assert.ok(l.kanji);localized(l.name);localized(l.message);}
for(const c of OMIKUJI_CATEGORIES){assert.ok(c.kanji);localized(c.name);assert.ok(c.lines.length>=3);c.lines.forEach(localized);}
LUCKY_DIRECTIONS.forEach(localized);
for(let year=1900;year<=2026;year+=7)for(let month=1;month<=12;month++){const m=getCoupleMatch({day:month*2,month,year});assert.ok(m.percent>=88&&m.percent<=99);localized(m.title);}
console.log('Omikuji: weighted levels, twist rate, seeded determinism and three-language copy passed.');

const {isCoupleName,COUPLE_LEVEL,SHAKE_LINES,streakMessage,shareCaption}=await import('../../lib/fortune.ts');
for(const n of ['Tiến','Minh Tiến','Ngọc Hân','HÂN','tien']) assert.equal(isCoupleName(n),true,n);
for(const n of ['','Tiên Tri','Hằng','Thân','Khánh']) assert.equal(isCoupleName(n),n==='Tiên Tri',n);
localized(COUPLE_LEVEL.name);localized(COUPLE_LEVEL.message);SHAKE_LINES.forEach(localized);
assert.equal(streakMessage(2),null);for(const n of [3,5,7,20])localized(streakMessage(n));
for(const locale of ['vi','en','ja'])for(let stick=1;stick<=6;stick++)for(const extra of [{},{twist:true},{couple:true}]){
 const c=shareCaption({locale,stick,kanji:'大吉',levelName:'Đại Cát',levelId:'daikichi',zodiacSymbol:'♌',zodiacName:'Sư Tử',lifeNumber:5,mission:'Chào một người bạn chưa trò chuyện hôm nay.',match:97,url:'https://e.x/#funnygame',name:'An',loveLine:'Tim bạn đang mở cửa.',luckyNumbers:[5,14,23],luckyColor:'Xanh da trời',...extra});
 assert.ok(c.includes('5 · 14 · 23'),c);
 assert.ok(c.includes('https://e.x/#funnygame'),c);assert.ok(c.includes('#TienHanWedding')&&c.includes('#LoiHen'),c);
 assert.ok(!/undefined|null|\.\./.test(c),c);assert.ok(c.split('\n').length>=3&&c.length<520,c);}
assert.notEqual(shareCaption({locale:'vi',stick:1,kanji:'吉',levelName:'Cát',levelId:'kichi',zodiacSymbol:'♈',zodiacName:'Bạch Dương',lifeNumber:1,mission:'M.',match:90,url:'u'}),shareCaption({locale:'vi',stick:2,kanji:'吉',levelName:'Cát',levelId:'kichi',zodiacSymbol:'♈',zodiacName:'Bạch Dương',lifeNumber:1,mission:'M.',match:90,url:'u'}));
console.log('Fortune extras: couple easter egg, shake lines, streaks and share captions passed.');
