/**
 * Section library: every block type a page can add, with starter content.
 * Pure data (used by the admin page builder). Starter text is instructional
 * placeholder copy for the editor to replace; it never invents reviews,
 * credentials or prices.
 *
 * Signature pages store blocks in `blocks[]`; classic pages store them in
 * `blocks[]` too (each with an `id`) and place them via the layout file
 * entry `{ id: 'block:<id>' }`.
 */

type Lang = 'zh' | 'en';
type Starter = Record<string, unknown>;

/** Order shown in the 添加 Add dialog. */
export const LIBRARY_TYPES = [
  'cards',
  'split',
  'steps',
  'stats',
  'reviews',
  'faq',
  'articles',
  'services-hub',
  'services-grid',
  'programs',
  'doctor',
  'team',
  'timeline',
  'table',
  'clinics',
  'media',
  'gallery',
  'conditions',
  'firstVisit',
  'caseStudies',
  'seoHub',
  'cta',
] as const;

/** Layout a new block gets on classic sites: the classic counterpart's default. */
export const CLASSIC_START_VARIANT: Record<string, string> = {
  reviews: 'carousel',
  articles: 'cards-grid',
  steps: 'horizontal',
  cards: 'cards',
  stats: 'grid-2x2',
  cta: 'centered',
};

const T = (zh: string, en: string) => ({ zh, en });
const S: Record<string, (l: Lang) => Starter> = {
  cards: (l) => ({
    title: T('标题：为什么选择我们', 'Heading: why choose us')[l],
    text: T('一句话说明这一部分。', 'One line introducing this section.')[l],
    items: [1, 2, 3].map((n) => ({
      icon: ['shield', 'clock', 'globe'][n - 1],
      title: T(`要点 ${n}`, `Point ${n}`)[l],
      text: T('用一两句话说明这一点。', 'Explain this point in a sentence or two.')[l],
    })),
  }),
  split: (l) => ({
    title: T('图文标题', 'Text and image heading')[l],
    paragraphs: [{ text: T('在这里写一段介绍文字，右侧放一张照片。', 'Write a paragraph here; a photo goes on the right.')[l] }],
    media: 'right',
  }),
  steps: (l) => ({
    title: T('就诊流程', 'How a visit works')[l],
    items: [1, 2, 3].map((n) => ({
      title: T(`第 ${n} 步标题`, `Step ${n} title`)[l],
      text: T('简要说明这一步。', 'Briefly describe this step.')[l],
    })),
  }),
  stats: (l) => ({
    items: [1, 2, 3].map((n) => ({ value: '—', label: T(`数字说明 ${n}`, `What number ${n} means`)[l] })),
  }),
  reviews: (l) => ({
    title: T('患者评价', 'Patient reviews')[l],
    text: T('评价内容来自网站的评价列表。', 'Reviews come from the site’s review list.')[l],
    placeholder: T('评价载入位', 'Reviews load here')[l],
  }),
  faq: (l) => ({
    title: T('常见问题', 'Frequently asked questions')[l],
    items: [1, 2].map((n) => ({
      q: T(`问题 ${n}：在这里填写问题`, `Question ${n}: write the question here`)[l],
      a: T('在这里填写回答。', 'Write the answer here.')[l],
    })),
  }),
  articles: (l) => ({
    title: T('最新文章', 'Latest articles')[l],
    limit: 3,
    button: { text: T('查看全部文章', 'All articles')[l], url: '/blog' },
  }),
  'services-hub': (l) => ({ title: T('全部服务', 'All services')[l] }),
  'services-grid': (l) => ({
    title: T('服务项目', 'Services')[l],
    button: { text: T('查看全部服务', 'All services')[l], url: '/services' },
    items: [1, 2, 3, 4].map((n) => ({ title: T(`服务 ${n}`, `Service ${n}`)[l], href: '/services', icon: 'tooth' })),
  }),
  programs: (l) => ({
    title: T('特色项目', 'Featured programs')[l],
    items: [1, 2].map((n) => ({
      title: T(`项目 ${n}`, `Program ${n}`)[l],
      text: T('一两句话介绍这个项目。', 'Introduce this program in a sentence or two.')[l],
      href: '/services',
      icon: 'tooth',
      more: T('了解更多', 'Learn more')[l],
    })),
  }),
  doctor: (l) => ({
    name: T('医生姓名', 'Doctor’s name')[l],
    lead: T('一句话介绍医生。', 'One line about the doctor.')[l],
    paragraphs: [{ text: T('在这里写医生的经历和专长。', 'Describe the doctor’s background and focus here.')[l] }],
  }),
  team: (l) => ({
    title: T('医疗团队', 'Our team')[l],
    items: [1, 2, 3].map((n) => ({ name: T(`成员 ${n}`, `Team member ${n}`)[l], text: T('职务与简介', 'Role and short bio')[l] })),
  }),
  timeline: (l) => ({
    title: T('发展历程', 'Our story')[l],
    items: [1, 2, 3].map((n) => ({ k: T(`年份 ${n}`, `Year ${n}`)[l], text: T('这一年发生了什么。', 'What happened that year.')[l] })),
  }),
  table: (l) => ({
    title: T('对比表', 'Comparison')[l],
    head: [T('项目', 'Item')[l], T('选项 A', 'Option A')[l], T('选项 B', 'Option B')[l]],
    rows: [1, 2].map((n) => [T(`第 ${n} 行`, `Row ${n}`)[l], '—', '—']),
  }),
  clinics: (l) => ({ title: T('诊所地址', 'Our clinics')[l] }),
  media: (l) => ({
    title: T('媒体报道', 'In the media')[l],
    article: { tag: T('报道', 'Article')[l], title: T('报道标题', 'Article title')[l], text: T('报道摘要。', 'Short summary.')[l] },
  }),
  gallery: (l) => ({
    title: T('诊所环境', 'Inside our clinic')[l],
    subtitle: T('在编辑器里添加照片。', 'Add photos in the editor.')[l],
    images: [],
  }),
  conditions: (l) => ({
    title: T('常见牙齿问题', 'Common dental problems')[l],
    conditions: [1, 2, 3].map((n) => ({
      id: `c${n}`,
      icon: ['smile', 'shield-check', 'activity'][n - 1],
      category: 'general',
      title: T(`问题 ${n}`, `Problem ${n}`)[l],
      description: T('简要说明这个问题。', 'Briefly describe this problem.')[l],
      symptoms: [T('症状示例', 'Example symptom')[l]],
    })),
  }),
  firstVisit: (l) => ({
    title: T('首次就诊', 'Your first visit')[l],
    steps: [1, 2, 3].map((n) => ({
      title: T(`第 ${n} 步标题`, `Step ${n} title`)[l],
      description: T('简要说明这一步。', 'Briefly describe this step.')[l],
    })),
  }),
  caseStudies: (l) => ({
    title: T('治疗案例', 'Treatment cases')[l],
    cases: [1, 2, 3].map((n) => ({
      id: `case-${n}`,
      category: T('类别', 'Category')[l],
      condition: T(`案例 ${n} 标题`, `Case ${n} title`)[l],
      summary: T('一两句话介绍这个案例。', 'Describe this case in a sentence or two.')[l],
    })),
    moreLink: { text: T('查看全部案例', 'All cases')[l], url: '/case-studies' },
  }),
  seoHub: (l) => ({
    title: T('相关链接', 'Related links')[l],
    links: [1, 2, 3].map((n) => ({ text: T(`链接 ${n}`, `Link ${n}`)[l], url: '/services' })),
  }),
  cta: (l) => ({
    title: T('预约您的初诊', 'Book your first visit')[l],
    text: T('一句话邀请患者预约。', 'One line inviting patients to book.')[l],
    buttons: [{ text: T('在线预约', 'Book online')[l], url: '/book' }],
  }),
};

/** A new block of `type` in the page's language (zh for Chinese, else English). */
export function starterBlock(type: string, locale: string, skin: 'signature' | 'classic'): Starter {
  const make = S[type];
  const block: Starter = { type, ...(make ? make(locale === 'zh' ? 'zh' : 'en') : {}) };
  if (skin === 'classic' && CLASSIC_START_VARIANT[type]) block.variant = CLASSIC_START_VARIANT[type];
  // the cta type's picker defaults to a classic layout; signature pages start with their own band
  if (skin === 'signature' && type === 'cta') block.variant = 'band';
  return block;
}

/** Short random id for classic page blocks (layout entry `block:<id>`). */
export const newBlockId = () => Math.random().toString(36).slice(2, 8);

export const BLOCK_PREFIX = 'block:';
