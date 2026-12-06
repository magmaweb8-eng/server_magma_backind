const prohibitedWords = [
  'غبي', 'ساقط', 'اهبل', 'تافه', 'حقير', 'كلب', 'حمار', 'متخلف', 'حيوان', 'خنزير', 'قذر', 'منحط', 'حقيرة', 'ساقطة', 'غباء', 'قحبة', 'زفت', 'وسخ',
  'stupid', 'idiot', 'fool', 'dumb', 'trash', 'bastard', 'asshole', 'bitch', 'shit', 'fuck', 'moron', 'jerk', 'loser', 'scum', 'bullshit', 'douche',
  '바보', '멍청이', '개새끼', '씨발', '시발', '병신', '닥쳐', '꺼져', '쓰레기', '미친', '지랄', '존나', '좆', '놈', '새끼',
];

function normalizeText(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200B-\u200F\uFEFF]/gu, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/gu, '')
    .replace(/[أإآ]/gu, 'ا')
    .replace(/ى/gu, 'ي')
    .replace(/ة/gu, 'ه');
}

const normalizedProhibitedWords = new Set(prohibitedWords.map(normalizeText));
const koreanParticles = ['에게', '한테', '으로', '에서', '은', '는', '이', '가', '을', '를', '야', '아', '들'];

export function containsInsultingLanguage(value: string): boolean {
  const tokens = normalizeText(value).match(/[\p{L}\p{N}]+/gu) || [];
  return tokens.some((token) => {
    if (normalizedProhibitedWords.has(token)) return true;
    if (token.startsWith('يا') && normalizedProhibitedWords.has(token.slice(2))) return true;
    if (token.startsWith('ال') && normalizedProhibitedWords.has(token.slice(2))) return true;
    if (token.startsWith('وال') && normalizedProhibitedWords.has(token.slice(3))) return true;
    if (token.endsWith('s') && normalizedProhibitedWords.has(token.slice(0, -1))) return true;
    return koreanParticles.some((particle) =>
      token.endsWith(particle) && normalizedProhibitedWords.has(token.slice(0, -particle.length))
    );
  });
}
