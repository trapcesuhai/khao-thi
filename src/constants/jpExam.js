export const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
export const JFT_LEVELS = ['A1', 'A2.1', 'A2.2'];
export const NAT_TEST_LEVELS = ['1Q', '2Q', '3Q', '4Q', '5Q'];
export const STAGES = ['1-15', '1-30', '31-45', '46-60'];
export const DURATIONS = [30, 45, 60, 90, 110, 120];

export const QUESTION_FORMS = [
  { value: 'single', label: 'Câu hỏi đơn' },
  { value: 'cluster', label: 'Câu hỏi chùm' },
];

export const QUESTION_TYPES = [
  { value: 'Trắc nghiệm', label: 'Trắc nghiệm chọn 1' },
  { value: 'Trắc nghiệm chọn nhiều', label: 'Trắc nghiệm chọn nhiều' },
  { value: 'Tự luận', label: 'Tự luận' },
];

export const QUESTION_DIFFICULTIES = ['Dễ', 'Trung Bình', 'Khó'];

export const QUESTION_CATEGORIES = [
  { value: 'nghe', label: 'Nghe' },
  { value: 'viet', label: 'Viết' },
  { value: 'doc', label: 'Đọc hiểu' },
  { value: 'tv', label: 'Từ vựng' },
  { value: 'np', label: 'Ngữ pháp' },
  { value: 'hoi_thoai', label: 'Hội thoại' },
];

const sub = (value, label) => ({ value, label });

export const QUESTION_SUBCATEGORY_GROUPS = [
  {
    id: 'jlpt',
    label: 'JLPT',
    parents: {
      'Từ vựng': [
        sub('jlpt_tv_kanji_yomi', '漢字読み'),
        sub('jlpt_tv_hyoki', '表記'),
        sub('jlpt_tv_gokeisei', '語形成'),
        sub('jlpt_tv_bunmyaku', '文脈規定'),
        sub('jlpt_tv_iikae', '言い換え類義'),
        sub('jlpt_tv_yoho', '用法'),
      ],
      'Ngữ pháp': [
        sub('jlpt_np_keishiki', '文法1（文法形式の判断）'),
        sub('jlpt_np_kumitate', '文法2（文の組み立て）'),
        sub('jlpt_np_bunsho', '文章の文法'),
      ],
      'Đọc hiểu': [
        sub('jlpt_doc_tanbun', '内容理解（短文）'),
        sub('jlpt_doc_chubun', '内容理解（中文）'),
        sub('jlpt_doc_chobun', '内容理解（長文）'),
        sub('jlpt_doc_togo', '統合理解'),
        sub('jlpt_doc_shucho', '主張理解（長文）'),
        sub('jlpt_doc_joho', '情報検索'),
      ],
      'Nghe hiểu': [
        sub('jlpt_nghe_kadai', '課題理解'),
        sub('jlpt_nghe_point', 'ポイント理解'),
        sub('jlpt_nghe_gaiyo', '概要理解'),
        sub('jlpt_nghe_hatsuwa', '発話表現'),
        sub('jlpt_nghe_sokuji', '即時応答'),
        sub('jlpt_nghe_togo', '統合理解'),
      ],
    },
  },
  {
    id: 'jft',
    label: 'JFT Basic',
    parents: {
      'Chữ và Từ vựng': [
        sub('jft_tv_imi', '語の意味'),
        sub('jft_tv_yoho', '語の用法'),
        sub('jft_tv_kanji_yomi', '漢字の読み'),
        sub('jft_tv_kanji_imi', '漢字の意味と用法'),
        sub('extra_tv_picture', 'Từ vựng (có tranh)'),
        sub('extra_tv_grammar', 'Từ vựng (ngữ pháp)'),
        sub('extra_kanji_hira', 'Hán tự sang Hiragana'),
        sub('extra_kanji_blank', 'Điền Hán tự vào chỗ trống'),
      ],
      'Hội thoại và Diễn đạt': [
        sub('jft_ht_bunpo', '文法'),
        sub('jft_ht_hyogen', '表現'),
        sub('extra_ht_grammar', 'Hội thoại (ngữ pháp)'),
        sub('extra_ht_expression', 'Hội thoại (diễn đạt)'),
      ],
      'Nghe hiểu': [
        sub('jft_nghe_shako', '内容理解（社交的なやりとり）'),
        sub('jft_nghe_mise', '内容理解（店や公共機関でのやりとり）'),
        sub('jft_nghe_shiji', '内容理解（指示、アナウンス）'),
      ],
      'Đọc hiểu': [
        sub('jft_doc_naiyo', '内容理解'),
        sub('jft_doc_joho', '情報検索'),
      ],
    },
  },
];

const QUESTION_SUBCATEGORY_LABELS = new Map(
  QUESTION_SUBCATEGORY_GROUPS
    .flatMap((group) => Object.values(group.parents).flat())
    .map((item) => [item.value, item.label]),
);

export const EXAM_STATUS_LABEL = {
  draft: 'Nháp',
  active: 'Đang hoạt động',
  inactive: 'Ngừng hoạt động',
};

export const COMMON_EXAM_TYPE_NAME = 'Đề thi chung';
export const isCommonExamType = (item) => String(item?.name || item || '').trim() === COMMON_EXAM_TYPE_NAME;
export const withoutCommonExamTypes = (rows = []) => rows.filter((item) => !isCommonExamType(item));

export const SECTION_TEMPLATES = {
  JFT: ['Chữ và Từ vựng', 'Hội thoại và Diễn đạt', 'Nghe hiểu', 'Đọc hiểu'],
  JLPT: ['Từ vựng', 'Ngữ pháp', 'Đọc hiểu', 'Nghe hiểu'],
  NAT_TEST: ['Từ vựng', 'Ngữ pháp & đọc hiểu', 'Nghe hiểu'],
  CHUNG: ['Từ vựng', 'Đọc hiểu', 'Nghe'],
  KAIGO: ['Ngữ pháp', 'Conversation and expression', 'Kanji and vocabulary', 'Đọc hiểu'],
  NONG_NGHIEP: ['Chuyên môn'],
  NHA_HANG: ['Chuyên môn'],
  XUAT_CANH: ['Mana'],
};

export const TEST_TONG_POINT_TYPE = 'diem_qua_trinh';

export const TEST_TONG_SKILLS = [
  { code: 'tv', name: 'Từ vựng' },
  { code: 'np', name: 'Ngữ pháp' },
  { code: 'tv_np', name: 'Từ vựng - Ngữ pháp' },
  { code: 'doc', name: 'Đọc hiểu' },
  { code: 'nghe', name: 'Nghe' },
  { code: 'viet', name: 'Viết' },
  { code: 'hoi_thoai', name: 'Hội thoại' },
];

export function testTongSkillCodes(levelCode) {
  const level = String(levelCode || '').toLowerCase();
  if (['trung_cap', 'trung_cap_n2', 'n3', 'n2', 'n1'].includes(level)) return ['tv_np', 'doc', 'nghe'];
  return ['tv', 'np', 'doc', 'nghe'];
}

export function pyLevelCode(level) {
  const text = `${level?.code || ''} ${level?.name || ''}`;
  const match = text.match(/\bN\s*([1-5])\b/i);
  return match ? `N${match[1]}` : String(level?.code || level?.name || '').trim();
}

const testTongSections = [
  { name: 'Test viết', skill_code: 'viet', max_score: 100, pass_score: null },
  { name: 'Test nghe', skill_code: 'nghe', max_score: 100, pass_score: null },
];

const jlptSections = [
  { name: 'Từ vựng', skill_code: 'tv', max_score: null, pass_score: null },
  { name: 'Ngữ pháp', skill_code: 'np', max_score: null, pass_score: null },
  { name: 'Đọc hiểu', skill_code: 'doc', max_score: null, pass_score: null },
  { name: 'Nghe hiểu', skill_code: 'nghe', max_score: null, pass_score: null },
];

const natHighSections = [
  { name: 'Từ vựng - Ngữ Pháp', skill_code: 'tv_np', max_score: 60, pass_score: 19 },
  { name: 'Đọc hiểu', skill_code: 'doc', max_score: 60, pass_score: 19 },
  { name: 'Nghe hiểu', skill_code: 'nghe', max_score: 60, pass_score: 19 },
];

const natLowSections = [
  { name: 'Từ vựng', skill_code: 'tv', max_score: 120, pass_score: 38 },
  { name: 'Ngữ pháp & đọc hiểu', skill_code: 'doc', max_score: null, pass_score: 38 },
  { name: 'Nghe hiểu', skill_code: 'nghe', max_score: 60, pass_score: 19 },
];

const jftSections = [
  { name: 'Chữ và Từ vựng', skill_code: 'tv', max_score: null, pass_score: null },
  { name: 'Hội thoại và Diễn đạt', skill_code: 'hoi_thoai', max_score: null, pass_score: null },
  { name: 'Nghe hiểu', skill_code: 'nghe', max_score: null, pass_score: null },
  { name: 'Đọc hiểu', skill_code: 'doc', max_score: null, pass_score: null },
];

function profileRow(group, fields, sections) {
  return { group, variant: '', variantLabel: '', ...fields, sections };
}

function testTongRows(trinhDo, capDo, stages) {
  return stages.map((giaiDoan) => profileRow('test_tong', {
    trinhDo, capDo, giaiDoan, duration: 90, total: 200, scoreMode: 'cumulative',
  }, testTongSections));
}

export const EXAM_PROFILES = [
  ...testTongRows('Sơ cấp', 'N5', ['1-5', '1-10', '1-15', '1-20', '1-25']),
  ...testTongRows('Sơ cấp', 'N4', ['1-30', '1-35', '1-40', '1-45', '1-50']),
  ...testTongRows('Trung cấp', '-', ['1-2', '3-4', '5-6', '7-8', '9-10', '11-12', '13-14', '15-16', '17-18', '19-20', '21-22', '23-24', '1-7', '8-14', '26-33', '34-40']),
  ...[
    ['N1', 170, 100, 'weight'],
    ['N2', 155, 90, 'weight'],
    ['N3', 140, 95, 'weight'],
  ].map(([capDo, duration, passTotal, scoreMode]) => profileRow('jlpt', {
    trinhDo: '-', capDo, giaiDoan: '-', duration, total: 180, scoreMode, passTotal,
  }, jlptSections)),
  ...['N4', 'N5'].map((capDo, index) => profileRow('jlpt', {
    trinhDo: '-', capDo, giaiDoan: '-', duration: index === 0 ? 115 : 90, total: 180, scoreMode: 'cumulative', passTotal: index === 0 ? 90 : 80,
  }, jlptSections)),
  ...[
    ['1Q', 170, 100, 'weight'],
    ['2Q', 155, 90, 'weight'],
    ['3Q', 140, 95, 'weight'],
  ].map(([capDo, duration, passTotal, scoreMode]) => profileRow('nat_test', {
    trinhDo: '-', capDo, giaiDoan: '-', duration, total: 180, scoreMode, passTotal,
  }, natHighSections)),
  ...['4Q', '5Q'].map((capDo, index) => profileRow('nat_test', {
    trinhDo: '-', capDo, giaiDoan: '-', duration: index === 0 ? 115 : 90, total: 180, scoreMode: 'cumulative', passTotal: index === 0 ? 90 : 80,
  }, natLowSections)),
  profileRow('jft', {
    trinhDo: '-', capDo: '-', giaiDoan: '-', duration: 60, total: 250, scoreMode: 'cumulative', passTotal: null,
  }, jftSections),
  profileRow('xuat_canh', {
    variant: 'xc-mana', variantLabel: 'Xuất cảnh - Mana', trinhDo: '-', capDo: 'Số 1', giaiDoan: '-', duration: 30, total: 100, scoreMode: 'cumulative', passTotal: 75,
  }, [{ name: 'Mana', skill_code: 'mana', max_score: null, pass_score: null }]),
  profileRow('xuat_canh', {
    variant: 'xc-jp', variantLabel: 'Xuất cảnh - Tiếng Nhật', trinhDo: '-', capDo: 'Số 1', giaiDoan: '-', duration: 30, total: 100, scoreMode: 'cumulative', passTotal: 80,
  }, [{ name: 'Tiếng Nhật', skill_code: null, max_score: null, pass_score: null }]),
  profileRow('kaigo', {
    variant: 'kaigo-jp', variantLabel: 'Tiếng Nhật chuyên môn', trinhDo: '-', capDo: '1', giaiDoan: '-', duration: 30, total: 100, scoreMode: 'cumulative',
  }, [
    { name: 'Đọc hiểu', skill_code: 'doc', max_score: null, pass_score: null },
    { name: 'Conversation and Expression', skill_code: 'hoi_thoai', max_score: null, pass_score: null },
    { name: 'Script and Vocabulary', skill_code: 'tv', max_score: null, pass_score: null },
    { name: 'Nghe hiểu', skill_code: 'nghe', max_score: null, pass_score: null },
  ]),
  profileRow('kaigo', {
    variant: 'kaigo-skill', variantLabel: 'Kĩ năng', trinhDo: '-', capDo: '1', giaiDoan: '-', duration: 60, total: 100, scoreMode: 'cumulative',
  }, [
    { name: 'Giao tiếp', skill_code: null, max_score: null, pass_score: null },
    { name: 'Từ ngữ chuyên ngành', skill_code: null, max_score: null, pass_score: null },
    { name: 'Tài liệu chuyên ngành', skill_code: null, max_score: null, pass_score: null },
  ]),
  profileRow('nha_hang', {
    trinhDo: '-', capDo: '1', giaiDoan: '-', duration: 60, total: 100, scoreMode: 'cumulative',
  }, [{ name: 'Chuyên môn (thi bằng tiếng Nhật)', skill_code: null, max_score: null, pass_score: null }]),
  profileRow('nong_nghiep', {
    trinhDo: '-', capDo: '1', giaiDoan: '-', duration: 60, total: 100, scoreMode: 'cumulative',
  }, [{ name: 'Chuyên môn (thi bằng tiếng Nhật)', skill_code: null, max_score: null, pass_score: null }]),
];

export const JFT_LEVEL_BANDS = [
  { level: 'A2.2', min: 200 },
  { level: 'A2.1', min: 175 },
  { level: 'A1', min: 145 },
];
export const JFT_SCALE_MIN = 0;
export const JFT_SCALE_MAX = 250;
export const JFT_SCALE_MARKS = [
  { level: 'A1', min: 145 },
  { level: 'A2.1', min: 175 },
  { level: 'A2.2', min: 200 },
];

export function jftScalePercent(score, max = JFT_SCALE_MAX) {
  const top = Math.max(Number(max) || 0, JFT_SCALE_MAX);
  const span = top - JFT_SCALE_MIN;
  const num = Number(score);
  if (!Number.isFinite(num) || span <= 0) return 0;
  return Math.min(100, Math.max(0, ((num - JFT_SCALE_MIN) / span) * 100));
}

export function jftLevelFromScore(score) {
  const num = Number(score);
  if (!Number.isFinite(num)) return '';
  const found = JFT_LEVEL_BANDS.find((band) => num >= band.min);
  return found?.level || '';
}

export function examProfilesFor(type) {
  const name = String(type?.name || '');
  let group = '';
  if (/test\s*t[oổ]ng/i.test(name)) group = 'test_tong';
  else if (/đ[aầ]u\s*v[aà]o|dau\s*vao/i.test(name)) group = 'jlpt';
  else if (/jlpt/i.test(name)) group = 'jlpt';
  else if (/nat[\s-]*test|\bnat\b/i.test(name)) group = 'nat_test';
  else if (/jft/i.test(name)) group = 'jft';
  else if (/xu[aấ]t c[aả]nh/i.test(name)) group = 'xuat_canh';
  else if (/kaigo/i.test(name)) group = 'kaigo';
  else if (/nh[aà] h[aà]ng/i.test(name)) group = 'nha_hang';
  else if (/n[oô]ng nghi[eệ]p/i.test(name)) group = 'nong_nghiep';
  return EXAM_PROFILES.filter((item) => item.group === group);
}

export function levelsForType(type, fallbackLevels = LEVELS) {
  const name = String(type?.name || type || '').trim();
  if (!name) return fallbackLevels;
  if (isTokuteiType(type)) return ['1'];
  if (/jft/i.test(name)) return JFT_LEVELS;
  if (/nat[\s-]*test|\bnat\b/i.test(name)) return NAT_TEST_LEVELS;
  const profiles = examProfilesFor(type);
  if (profiles.length && !profiles.some((item) => item.group === 'test_tong' || item.group === 'jlpt')) {
    const distinct = [...new Set(profiles.map((item) => profileLevel(item)).filter(Boolean))];
    if (distinct.length) return distinct;
  }
  return fallbackLevels;
}

const TOKUTEI_GROUPS = new Set(['kaigo', 'nha_hang', 'nong_nghiep']);

export function isTokuteiType(type) {
  const text = String(type?.name || type || '').trim();
  return /tokutei|kaigo|nh[aà] h[aà]ng|n[oô]ng nghi[eệ]p|k[yỹ]\s*n[aă]ng\s*đ[aặ]c\s*đ[iị]nh/i.test(text);
}

const LEVEL_DISPLAY_NAMES = {
  so_cap: 'Sơ cấp',
  trung_cap: 'Trung cấp',
  trung_cap_n3: 'Trung cấp N3',
  trung_cap_n2: 'Trung cấp N2',
  'kaigo-jp': 'Tiếng Nhật chuyên môn',
  'kaigo-skill': 'Kĩ năng',
  'xc-mana': 'Xuất cảnh - Mana',
  'xc-jp': 'Xuất cảnh - Tiếng Nhật',
};

export function levelLabel(level) {
  const value = String(level || '').trim();
  if (!value) return '';
  if (LEVEL_DISPLAY_NAMES[value]) return LEVEL_DISPLAY_NAMES[value];
  if (LEVEL_DISPLAY_NAMES[value.toLowerCase()]) return LEVEL_DISPLAY_NAMES[value.toLowerCase()];
  if (/^cấp\s*độ\s*(\d+)$/i.test(value)) {
    const match = value.match(/^cấp\s*độ\s*(\d+)$/i);
    return `Số ${match[1]}`;
  }
  if (/^\d+$/.test(value)) return `Số ${value}`;
  return value;
}

export function stageLabel(stage) {
  const value = String(stage || '').trim();
  if (!value || value === '-') return '';
  const gdMatch = value.match(/^gd\s*([0-9]+(?:-[0-9]+)?)$/i);
  if (gdMatch) {
    return `Giai đoạn ${gdMatch[1]}`;
  }
  if (/^[0-9]+-[0-9]+$/.test(value)) {
    return `Giai đoạn ${value}`;
  }
  return value;
}

export function normalizeTokuteiLevel(level) {
  const value = String(level || '').trim();
  const variant = {
    'kaigo-jp': 'kaigo-jp',
    'kaigo-skill': 'kaigo-skill',
  }[value] || '';
  if (variant || value === 'Số 1' || value === '1' || /^cấp\s*độ\s*1$/i.test(value) || value === 'nn-cm' || value === 'nn-jp') return { level: '1', variant };
  return { level: value, variant: '' };
}

export function profileLevel(row) {
  if (!row) return '';
  if (TOKUTEI_GROUPS.has(row.group) && row.capDo && row.capDo !== '-') return row.capDo;
  if (row.variant) return row.variant;
  if (row.capDo && row.capDo !== '-') return row.capDo;
  return row.trinhDo && row.trinhDo !== '-' ? row.trinhDo : '';
}

export function profileStage(row) {
  return row?.giaiDoan && row.giaiDoan !== '-' ? row.giaiDoan : '';
}

export function normalizeSectionKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const sectionLetterCount = (value) => String(value || '').replace(/[^\p{L}\p{N}]/gu, '').length;

export function matchSectionChoice(section, choices) {
  const list = choices || [];
  if (!list.length) return null;
  if (section?.skill_code) {
    const byCode = list.find((item) => item.skill_code && item.skill_code === section.skill_code);
    if (byCode) return byCode;
  }
  const key = normalizeSectionKey(section?.name);
  if (!key) return null;
  const keyLetters = key.replace(/ /g, '').length;
  if (sectionLetterCount(section?.name) > keyLetters + 1) return null;
  const exact = list.filter((item) => normalizeSectionKey(item.name) === key);
  if (exact.length === 1) return exact[0];
  const words = key.split(' ').filter(Boolean);
  const prefixed = list.filter((item) => {
    const choiceWords = normalizeSectionKey(item.name).split(' ').filter(Boolean);
    return words.length < choiceWords.length && words.every((word, index) => choiceWords[index] === word);
  });
  return prefixed.length === 1 ? prefixed[0] : null;
}

export function sectionsForType(type, level) {
  const profiles = examProfilesFor(type);
  const profile = profiles.find((item) => profileLevel(item) === level) || profiles[0];
  if (profile?.sections?.length) return profile.sections;
  return sectionTemplateFor(type).map((name) => ({ name, skill_code: null, max_score: null, pass_score: null }));
}

export function sectionTemplateFor(type) {
  const profiles = examProfilesFor(type);
  if (profiles.length) return profiles[0].sections.map((item) => item.name);
  const name = String(type?.name || '');
  if (/jlpt/i.test(name) || /đ[aầ]u\s*v[aà]o|dau\s*vao/i.test(name)) return SECTION_TEMPLATES.JLPT;
  if (/nat[\s-]*test|\bnat\b/i.test(name)) return SECTION_TEMPLATES.NAT_TEST;
  if (/jft/i.test(name)) return SECTION_TEMPLATES.JFT;
  if (/kaigo/i.test(name)) return SECTION_TEMPLATES.KAIGO;
  if (/n[oô]ng nghi[eệ]p/i.test(name)) return SECTION_TEMPLATES.NONG_NGHIEP;
  if (/nh[aà] h[aà]ng/i.test(name)) return SECTION_TEMPLATES.NHA_HANG;
  if (/xu[aấ]t c[aả]nh/i.test(name)) return SECTION_TEMPLATES.XUAT_CANH;
  return SECTION_TEMPLATES.CHUNG;
}

export function uniqueSectionNames(names) {
  const seen = new Set();
  const rows = [];
  (names || []).forEach((name) => {
    const label = String(name || '').trim();
    const key = normalizeSectionKey(label);
    if (!key || seen.has(key)) return;
    seen.add(key);
    rows.push(label);
  });
  return rows;
}

export function sectionNamesForType(type) {
  const profiles = examProfilesFor(type);
  if (profiles.length) {
    return uniqueSectionNames(profiles.flatMap((item) => (item.sections || []).map((section) => section.name)));
  }
  return uniqueSectionNames(sectionTemplateFor(type));
}

export const quillToolbar = [
  [{ header: [false, 1, 2] }],
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link', 'image'],
  [{ color: [] }, { size: ['small', false, 'large'] }],
];

export function plainText(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hasQuestionMedia(item) {
  if (!item) return false;
  const html = String(item.content || '');
  if (/<img\b/i.test(html) || /<audio\b/i.test(html)) return true;
  if (item.has_image && String(item.image_url || '').trim()) return true;
  if (item.has_audio && String(item.audio_url || '').trim()) return true;
  return false;
}

export function fileName(url) {
  if (!url) return '';
  try {
    const str = String(url);
    if (str.includes('filename=')) {
      const match = str.match(/[?&]filename=([^&#]+)/i);
      if (match && match[1]) {
        return decodeURIComponent(match[1]);
      }
    }
    const raw = decodeURIComponent(str.split('/').pop().split('?')[0]);
    return raw.replace(/_[a-f0-9]{8}(\.[a-z0-9]+)$/i, '$1');
  } catch {
    return String(url).split('/').pop().split('?')[0];
  }
}

export function formatScore(value) {
  if (value === null || value === undefined || value === '') return '-';
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return Number.isInteger(num) ? String(num) : String(Math.round(num * 100) / 100);
}

export function questionPoints(question) {
  const kids = question?.children || [];
  if (question?.form_type === 'cluster' && kids.length) {
    return kids.reduce((sum, child) => sum + questionPoints(child), 0);
  }
  const raw = question?.link_score ?? question?.score;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

export function roundScore(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

export function splitTotal(total, count, integer = false) {
  const size = Number(count) || 0;
  if (!size) return [];
  if (total === null || total === undefined || total === '') return Array(size).fill(null);
  const num = Number(total);
  if (!Number.isFinite(num)) return Array(size).fill(null);
  if (integer) {
    const base = Math.floor(num / size);
    const remainder = num - base * size;
    return Array.from({ length: size }, (_, index) => base + (index === size - 1 ? remainder : 0));
  }
  const base = Math.floor((num / size) * 100) / 100;
  const values = Array(size).fill(base);
  values[size - 1] = Math.round((num - base * (size - 1)) * 100) / 100;
  return values;
}

export function blankOptions() {
  const stamp = Date.now();
  return [
    { content: '', image_url: '', is_correct: true, _key: `blank-${stamp}-a` },
    { content: '', image_url: '', is_correct: false, _key: `blank-${stamp}-b` },
  ];
}

export function blankChild() {
  return {
    question_type: 'Trắc nghiệm',
    content: '',
    has_image: false,
    has_audio: false,
    image_url: '',
    audio_url: '',
    audio_name: '',
    audio_replay_limit: 1,
    shuffle_answers: true,
    score: 1,
    options: blankOptions(),
  };
}

function matchedExamType(name) {
  const text = String(name || '');
  if (/jft/i.test(text)) return 'JFT';
  if (/jlpt/i.test(text)) return 'JLPT';
  if (/nat[\s-]*test|\bnat\b/i.test(text)) return 'NAT-TEST';
  if (/kaigo/i.test(text)) return 'KG';
  if (/nông|nong/i.test(text)) return 'NN';
  if (/nhà hàng|nha hang/i.test(text)) return 'NH';
  if (/xuất|xuat/i.test(text)) return 'TXC';
  if (/tổng|tong/i.test(text)) return 'TT';
  return '';
}

export function examTypeLabel(name) {
  return String(name || '');
}

export function examTypeShort(name) {
  const text = String(name || '');
  if (!text) return '';
  if (/nat[\s-]*test|\bnat\b/i.test(text)) return 'NAT';
  return matchedExamType(text) || 'CH';
}

export function questionCode(row, typeName = () => '') {
  const name = row?.exam_type_names?.[0] || typeName(row?.exam_type_ids?.[0]);
  const prefix = examTypeShort(name);
  const seq = `CH${String(row?.id || 0).padStart(4, '0')}`;
  return prefix ? `${prefix}-${seq}` : seq;
}

export function questionTypeLabel(value) {
  return QUESTION_TYPES.find((item) => item.value === value)?.label || value || '';
}

export function questionFormLabel(value) {
  return QUESTION_FORMS.find((item) => item.value === value)?.label || value || '';
}

export function questionCategoryLabel(value) {
  return QUESTION_CATEGORIES.find((item) => item.value === value)?.label || value || '';
}

function subcategoryGroupsForTypes(types) {
  const groups = new Set();
  (types || []).forEach((type) => {
    const source = type && typeof type === 'object' ? type : { name: type };
    examProfilesFor(source).forEach((row) => {
      if (row.group === 'jlpt' || row.group === 'jft') groups.add(row.group);
    });
  });
  return groups;
}

export function questionSubcategoryOptions({ categories = [], examTypes = [], requireParent = false } = {}) {
  const selectedParents = new Set((categories || []).map((name) => String(name || '').trim()).filter(Boolean));
  const groups = subcategoryGroupsForTypes(examTypes);
  const restrictGroup = groups.size > 0;
  const result = [];
  QUESTION_SUBCATEGORY_GROUPS.forEach((group) => {
    if (restrictGroup && !groups.has(group.id)) return;
    Object.entries(group.parents).forEach(([parent, items]) => {
      if (selectedParents.size && !selectedParents.has(parent)) return;
      if (!selectedParents.size && requireParent) return;
      result.push({
        id: `${group.id}:${parent}`,
        label: `${group.label} · ${parent}`,
        options: items,
      });
    });
  });
  return result;
}

export function questionSubcategoryLabel(value) {
  return QUESTION_SUBCATEGORY_LABELS.get(value) || value || '';
}

export const QUESTION_TOPICS = [
  'Bản thân, mối quan hệ',
  'Nhà ở, ký túc xá',
  'Sinh hoạt, sở thích, ngày nghỉ',
  'Ăn uống, quán ăn',
  'Mua sắm',
  'Phố xá, giao thông',
  'Du lịch',
  'Sự kiện, lễ hội, phép lịch sự, tác phong',
  'Cơ quan, dịch vụ',
  'Sức khỏe, bệnh viện',
  'Nơi làm việc',
  'Thời tiết, thiên tai',
  'Học tiếng Nhật, tương lai',
  'Trợ từ',
  'Phó từ',
  'Liên từ',
  'Từ chỉ định',
  'Nghi vấn từ',
  'Hình thức ngữ pháp',
  'Chia động từ, tính từ',
  'Biểu hiện cuối câu',
  'Trợ động từ, động từ bổ trợ',
  'Kính ngữ',
].map((label, index) => ({ value: `topic_${String(index + 1).padStart(2, '0')}`, label }));

const TOPIC_LABELS = new Map(QUESTION_TOPICS.map((item) => [item.value, item.label]));

export function questionTopicLabel(value) {
  return TOPIC_LABELS.get(value) || value || '';
}

export function optionItemLabel(items, code, fallback) {
  const found = (items || []).find((item) => item.code === code);
  return found?.label || fallback(code);
}

export function subcategoryOptionsFromItems(items, filters = {}) {
  const rows = (items || []).filter((item) => item.kind === 'subcategory');
  if (!rows.length) return questionSubcategoryOptions(filters);
  const selectedParents = new Set((filters.categories || []).map((name) => String(name || '').trim()).filter(Boolean));
  const groups = subcategoryGroupsForTypes(filters.examTypes);
  const restrictGroup = groups.size > 0;
  const buckets = new Map();
  rows.forEach((item) => {
    const groupName = item.group_name || '';
    const groupKey = /jft/i.test(groupName) ? 'jft' : (/jlpt/i.test(groupName) ? 'jlpt' : '');
    if (restrictGroup && groupKey && !groups.has(groupKey)) return;
    const parent = item.parent_name || '';
    if (parent && selectedParents.size && !selectedParents.has(parent)) return;
    if (parent && !selectedParents.size && filters.requireParent) return;
    const label = parent ? `${groupName || 'Khác'} · ${parent}` : (groupName || 'Khác');
    if (!buckets.has(label)) buckets.set(label, []);
    buckets.get(label).push({ value: item.code, label: item.label });
  });
  return [...buckets.entries()].map(([label, options]) => ({ id: label, label, options }));
}

export function topicOptionsFromItems(items) {
  const rows = (items || []).filter((item) => item.kind === 'topic');
  return (rows.length ? rows.map((item) => ({ value: item.code, label: item.label })) : QUESTION_TOPICS);
}
