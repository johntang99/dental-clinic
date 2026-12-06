/**
 * Page-builder section library — shared by every site, no client data.
 *
 * Two page models exist today:
 *  - classic   : page JSON with one key per section + `pages/<slug>.layout.json`
 *                listing which sections show and in what order (absent = hidden).
 *  - signature : page JSON with a fixed top (`hero` or `head`), a free `blocks[]`
 *                list (each block has `type`, optional `hidden`), optional `cta`.
 *
 * The builder UI (components/admin/page-builder) reads this file to label
 * sections, offer variants (with thumbnails, see VariantThumb) and know which
 * content keys belong to which section.
 */

export interface L {
  zh: string;
  en: string;
}

export interface VariantDef {
  /** older style: listed only while a section still uses it */
  legacy?: boolean;
  id: string;
  label: L;
  desc?: L;
}

export interface SectionTypeDef {
  label: L;
  desc?: L;
  variants?: VariantDef[];
  /** Variant the page renders when none is set. */
  defaultVariant?: string;
}

const v = (id: string, zh: string, en: string, dzh?: string, den?: string): VariantDef => ({
  id,
  label: { zh, en },
  desc: dzh ? { zh: dzh, en: den || '' } : undefined,
});

const HERO_VARIANTS: VariantDef[] = [
  v('photo-rotate', '照片轮播', 'Photo slideshow', '整屏照片轮流切换，每张可配不同文字', 'Full-bleed photos that rotate, each with its own text'),
  v('centered', '居中大图', 'Centered', '文字居中，背景图片', 'Centered text over a background'),
  v('split-photo-right', '左文右图', 'Split · photo right', '左边文字，右边照片', 'Text left, photo right'),
  v('split-photo-left', '左图右文', 'Split · photo left', '左边照片，右边文字', 'Photo left, text right'),
  v('overlap', '图文叠加', 'Overlap', '文字卡片压在照片上', 'Text card overlaps the photo'),
  v('photo-background', '全屏背景图', 'Photo background', '整屏照片做背景', 'Full-bleed photo background'),
  v('photo-screenwide-top', '通栏大图在上', 'Wide photo on top', '顶部通栏照片，文字在下', 'Full-width photo, text below'),
  v('video-background', '视频背景', 'Video background', '整屏视频做背景', 'Full-bleed video background'),
  v('gallery-background', '轮播背景', 'Gallery background', '多张照片轮播做背景', 'Rotating photos as background'),
  v('gallery-screenwide-top', '通栏轮播在上', 'Wide gallery on top', '顶部通栏轮播，文字在下', 'Full-width gallery, text below'),
  v('smile-draw', '微笑动画', 'Smile animation', '微笑线条动画 + 漂浮元素', 'Animated smile line with floating shapes'),
];

// Inner-page top: the signature page header or any hero layout.
const PAGE_HERO_VARIANTS: VariantDef[] = [
  v('page-header', '页面标题区', 'Page header', '面包屑 + 标题 + 导语，右侧照片', 'Breadcrumb, title and lead, photo on the right'),
  ...HERO_VARIANTS,
];

// Shared sections (lib/section-layouts.ts): signature look first, then the classic layouts.
const TESTIMONIAL_VARIANTS = [
  v('side-carousel', '左文右轮播', 'Text + sliding reviews', '左边标题说明，右边评价自动轮播', 'Heading on the left, reviews slide on the right'),
  v('carousel', '横向轮播', 'Carousel', '评价横向滑动', 'Sliding row of reviews'),
  v('grid', '网格', 'Grid', '整齐排列的评价卡片', 'Even grid of review cards'),
  v('masonry', '瀑布流', 'Masonry', '高低错落的卡片', 'Staggered cards'),
  v('slider-vertical', '竖向滑动', 'Vertical slider', '一次一条，上下切换', 'One at a time, vertical'),
  v('featured-single', '单条大评价', 'Featured single', '一条大号评价', 'One large quote'),
];
const STEP_VARIANTS = [
  v('top-rule', '色条步骤', 'Steps with top rule', '每步顶部色条，横向排列', 'Coloured rule over each step, in a row'),
  v('horizontal', '横向步骤', 'Horizontal', '步骤从左到右', 'Steps left to right'),
  v('vertical', '竖向步骤', 'Vertical', '步骤从上到下', 'Steps top to bottom'),
  v('cards', '步骤卡片', 'Cards', '每步一张卡片', 'One card per step'),
  v('vertical-image-right', '竖向步骤 + 右图', 'Vertical + image', '左边步骤，右边照片', 'Steps left, photo right'),
];
const BLOG_VARIANTS = [
  v('card-row', '图文卡片', 'Photo cards', '三列文章卡片：图片、分类、标题、摘要', 'Three article cards: photo, category, title, excerpt'),
  v('cards-grid', '卡片网格', 'Card grid'),
  v('featured-side', '大图 + 列表', 'Featured + list'),
  v('list-detailed', '详细列表', 'Detailed list'),
  v('carousel', '横向轮播', 'Carousel'),
];
const FEATURE_VARIANTS = [
  v('icon-cards', '简洁图标卡片', 'Simple icon cards', '线条图标 + 标题 + 说明', 'Line icon, title and text'),
  v('cards', '卡片', 'Cards'),
  v('grid-icons', '图标网格', 'Icon grid'),
  v('list', '列表', 'List'),
];
const STAT_VARIANTS = [
  v('dark-band', '深色数据栏', 'Dark band', '深色底，一行大数字', 'Big numbers in a row on a dark band'),
  v('grid-2x2', '2×2 网格', '2×2 grid'),
  v('horizontal-row', '横排', 'Row'),
  v('vertical-cards', '竖排卡片', 'Vertical cards'),
];
const CTA_VARIANTS = [
  v('band', '深色通栏', 'Dark band', '深色通栏，左边文字，右边按钮', 'Dark band, text left, buttons right'),
  v('centered', '居中', 'Centered'),
  v('split', '图文分栏', 'Split'),
  v('banner', '通栏横幅', 'Banner'),
  v('card-elevated', '浮起卡片', 'Elevated card'),
];

// Service catalog ("all services" section) — components/sections/ServiceCatalog.tsx.
// Shared by classic services pages and the signature services-hub block.
const CATALOG_VARIANTS = [
  v('icon-cards', '图标卡片', 'Icon cards', '图标 + 名称 + 项目要点，三列', 'Icon, name and bullet points, 3 columns'),
  v('photo-cards', '照片卡片', 'Photo cards', '每项一张照片卡片', 'One photo card per service'),
  v('compact-list', '简洁列表', 'Compact list', '两列清单，适合项目很多', 'Two-column list, good for many services'),
  v('alternating', '图文交替', 'Alternating rows', '大图与文字左右交替', 'Large photo and text, alternating sides'),
  v('featured', '重点 + 其他', 'Featured + rest', '重点项目大卡片，其余小方块', 'Featured services large, the rest as tiles'),
  v('category-detail', '分类图文详情', 'Category detail', '按分类：分类介绍 + 每项详细说明', 'By category: intro + detailed rows'),
  v('category-tabs', '分类标签页', 'Category tabs', '按分类切换标签', 'Tabs by category'),
  v('accordion', '折叠列表', 'Accordion', '点击展开每项说明', 'Click a service to expand'),
];

export const SECTION_TYPES: Record<string, SectionTypeDef> = {
  // ── classic sections ────────────────────────────────────────────────
  hero: { label: { zh: '首屏大图', en: 'Hero' }, desc: { zh: '页面最上方的大标题和图片', en: 'Top of the page: headline and photo' }, variants: HERO_VARIANTS, defaultVariant: 'split-photo-right' },
  serviceHero: {
    label: { zh: '服务页首屏', en: 'Service page top' },
    desc: { zh: '服务名称、简介和图片', en: 'Service name, summary and photo' },
    variants: HERO_VARIANTS.filter((x) => ['centered', 'split-photo-right', 'split-photo-left', 'photo-background'].includes(x.id)),
    defaultVariant: 'centered',
  },
  serviceContent: { label: { zh: '服务内容', en: 'Service content' }, desc: { zh: '服务介绍、优势、流程与常见问题', en: 'Introduction, benefits, process and FAQ' } },
  pageHero: { label: { zh: '页面首屏', en: 'Page top' }, desc: { zh: '页面最上方：标题区或大图', en: 'Top of the page: header or hero' }, variants: PAGE_HERO_VARIANTS, defaultVariant: 'split-photo-right' },
  credentials: { label: { zh: '资历标志', en: 'Credentials' }, desc: { zh: '首屏下方的资历/认证标志', en: 'Badges under the hero' } },
  testimonials: { label: { zh: '患者评价', en: 'Testimonials' }, variants: TESTIMONIAL_VARIANTS, defaultVariant: 'carousel' },
  howItWorks: { label: { zh: '就诊流程', en: 'How it works' }, variants: STEP_VARIANTS, defaultVariant: 'horizontal' },
  conditions: {
    label: { zh: '症状/问题', en: 'Conditions' },
    variants: [
      v('grid-cards', '卡片网格', 'Card grid'),
      v('categories-tabs', '分类标签页', 'Category tabs'),
      v('list-detailed', '详细列表', 'Detailed list'),
      v('icon-grid', '图标网格', 'Icon grid'),
    ],
    defaultVariant: 'grid-cards',
  },
  services: {
    label: { zh: '服务项目', en: 'Services' },
    variants: [
      ...CATALOG_VARIANTS,
      ...[
        ['grid-cards-2x', '两列详情卡片', '2-column detail cards'],
        ['grid-cards-3x', '三列详情卡片', '3-column detail cards'],
        ['featured-large', '一大多小', 'Featured + small'],
        ['list-horizontal', '横向滑动', 'Horizontal list'],
        ['tabs', '标签页', 'Tabs'],
        ['detail-alternating', '图文交替（详情）', 'Alternating detail rows'],
        ['grid-cards', '图文交替（详情）', 'Alternating detail rows'],
        ['detail-image-right', '图片在右', 'Image right rows'],
      ].map(([id, zh, en]) => ({ ...v(id, `旧版 · ${zh}`, `Older · ${en}`), legacy: true })),
    ],
    defaultVariant: 'detail-alternating',
  },
  seoHub: { label: { zh: '本地专题链接', en: 'Local SEO links' }, desc: { zh: '指向本地 SEO 页面的链接块', en: 'Links to local SEO pages' } },
  blog: { label: { zh: '文章预览', en: 'Blog preview' }, variants: BLOG_VARIANTS, defaultVariant: 'cards-grid' },
  gallery: {
    label: { zh: '照片墙', en: 'Gallery' },
    variants: [v('grid-uniform', '整齐网格', 'Uniform grid'), v('grid-masonry', '瀑布流', 'Masonry'), v('carousel', '轮播', 'Carousel')],
    defaultVariant: 'grid-uniform',
  },
  caseStudies: { label: { zh: '案例预览', en: 'Case studies' } },
  firstVisit: { label: { zh: '首次就诊', en: 'First visit' } },
  whyChooseUs: { label: { zh: '选择我们的理由', en: 'Why choose us' }, variants: FEATURE_VARIANTS, defaultVariant: 'cards' },
  cta: { label: { zh: '预约栏', en: 'Booking bar' }, variants: CTA_VARIANTS, defaultVariant: 'centered' },
  intro: {
    label: { zh: '介绍', en: 'Introduction' },
    variants: [v('centered', '居中', 'Centered'), v('left', '左对齐', 'Left aligned')],
    defaultVariant: 'centered',
  },
  profile: { label: { zh: '医生简介', en: 'Profile' }, variants: [v('split', '左图右文', 'Split'), v('stacked', '上图下文', 'Stacked')], defaultVariant: 'split' },
  credentialsList: { label: { zh: '资历证书', en: 'Credentials' }, variants: [v('list', '列表', 'List'), v('grid', '两列网格', 'Grid')], defaultVariant: 'list' },
  specializations: {
    label: { zh: '专长领域', en: 'Specializations' },
    variants: [v('grid-2', '两列', '2 columns'), v('grid-3', '三列', '3 columns'), v('list', '列表', 'List')],
    defaultVariant: 'grid-2',
  },
  philosophy: { label: { zh: '理念', en: 'Philosophy' }, variants: [v('cards', '卡片', 'Cards'), v('timeline', '竖线列表', 'Timeline')], defaultVariant: 'cards' },
  journey: { label: { zh: '从业经历', en: 'Journey' }, variants: [v('prose', '文章', 'Prose'), v('card', '卡片', 'Card')], defaultVariant: 'prose' },
  affiliations: { label: { zh: '协会与进修', en: 'Affiliations & education' }, variants: [v('compact', '紧凑', 'Compact'), v('detailed', '详细', 'Detailed')], defaultVariant: 'compact' },
  clinic: { label: { zh: '诊所信息', en: 'Clinic' }, variants: [v('split', '分栏', 'Split'), v('cards', '卡片', 'Cards')], defaultVariant: 'split' },
  statistics: { label: { zh: '数据统计', en: 'Statistics' }, variants: STAT_VARIANTS, defaultVariant: 'grid-2x2' },
  categoriesLayout: {
    label: { zh: '分类展示', en: 'Categories' },
    variants: [v('categories-tabs', '分类标签页', 'Category tabs'), v('category-detail-alternating', '分类图文交替', 'Alternating categories')],
    defaultVariant: 'categories-tabs',
  },
  servicesList: {
    label: { zh: '服务列表', en: 'Services list' },
    desc: { zh: '全部服务项目，可选多种排版', en: 'All services, several layouts' },
    variants: CATALOG_VARIANTS,
    defaultVariant: 'category-detail',
  },
  faq: { label: { zh: '常见问题', en: 'FAQ' } },
  generic: { label: { zh: '内容', en: 'Content' } },
  seo: { label: { zh: 'SEO 搜索设置', en: 'SEO' }, desc: { zh: '搜索结果里显示的标题和描述', en: 'Title and description shown in search results' } },

  // ── signature blocks (DC-style pages; more variants arrive in Phase 3) ──
  'sg-head': { label: { zh: '页面首屏', en: 'Page top' }, desc: { zh: '页面最上方：标题区或大图', en: 'Top of the page: header or hero' }, variants: PAGE_HERO_VARIANTS, defaultVariant: 'page-header' },
  'sg-cta': { label: { zh: '预约栏', en: 'Booking bar' }, variants: CTA_VARIANTS, defaultVariant: 'band', desc: { zh: '页面底部预约号召（文字在网站设置-页脚，所有页面共用）', en: 'Booking call to action (text set once in footer settings)' } },
  stats: { label: { zh: '数据栏', en: 'Stats' }, variants: STAT_VARIANTS, defaultVariant: 'dark-band' },
  programs: { label: { zh: '特色项目', en: 'Featured programs' } },
  doctor: { label: { zh: '医生介绍', en: 'Doctor' } },
  'services-grid': {
    label: { zh: '服务网格', en: 'Services grid' },
    desc: { zh: '首页服务入口，可选多种排版', en: 'Home page service links, several layouts' },
    variants: CATALOG_VARIANTS,
    defaultVariant: 'icon-cards',
  },
  'services-hub': {
    label: { zh: '服务总览', en: 'Services hub' },
    desc: { zh: '全部服务项目（内容来自各服务页），可选多种排版', en: 'All services (from the service pages), several layouts' },
    variants: CATALOG_VARIANTS,
    defaultVariant: 'icon-cards',
  },
  'related-services': {
    label: { zh: '其他服务', en: 'Related services' },
    desc: { zh: '服务页底部的其他服务（自动选取）', en: 'Other services, picked automatically' },
    variants: CATALOG_VARIANTS,
    defaultVariant: 'icon-cards',
  },
  clinics: { label: { zh: '诊所卡片', en: 'Clinics' } },
  reviews: { label: { zh: '患者评价', en: 'Reviews' }, desc: { zh: '评价内容在网站设置-页脚', en: 'Review items live in footer settings' }, variants: TESTIMONIAL_VARIANTS, defaultVariant: 'side-carousel' },
  articles: { label: { zh: '文章列表', en: 'Articles' }, variants: BLOG_VARIANTS, defaultVariant: 'card-row' },
  cards: { label: { zh: '卡片', en: 'Cards' }, variants: FEATURE_VARIANTS, defaultVariant: 'icon-cards' },
  steps: { label: { zh: '流程步骤', en: 'Steps' }, variants: STEP_VARIANTS, defaultVariant: 'top-rule' },
  'when-steps': { label: { zh: '就诊情况与流程', en: 'When to visit + steps' } },
  split: { label: { zh: '图文', en: 'Text + image' } },
  table: { label: { zh: '表格', en: 'Table' } },
  timeline: { label: { zh: '时间线', en: 'Timeline' } },
  'case-slots': { label: { zh: '病例', en: 'Cases' } },
  media: { label: { zh: '媒体报道', en: 'Media' } },
  team: { label: { zh: '牙医团队', en: 'Team' } },
  booking: { label: { zh: '预约表单', en: 'Booking form' } },
};

export interface ClassicSectionDef {
  /** id used in pages/<slug>.layout.json */
  id: string;
  /** SECTION_TYPES key (labels + variants) */
  type: string;
  /** content paths this section edits, e.g. [['hero']] or [['hero','credentials']] */
  paths: string[][];
  /** where the variant is stored (all are written together) */
  variantPaths?: string[][];
}

export interface ClassicPageDef {
  label: L;
  /** page reads pages/<slug>.layout.json (order + show/hide) */
  layout: boolean;
  sections: ClassicSectionDef[];
}

const s = (id: string, type: string, keys: string[] | string[][], variantPaths?: string[][] | 'auto'): ClassicSectionDef => {
  const paths = (keys as any[]).map((k) => (Array.isArray(k) ? k : [k]));
  return {
    id,
    type,
    paths,
    variantPaths: variantPaths === 'auto' ? [[...paths[0], 'variant']] : variantPaths,
  };
};

export const CLASSIC_PAGES: Record<string, ClassicPageDef> = {
  home: {
    label: { zh: '首页', en: 'Home' },
    layout: true,
    sections: [
      s('hero', 'hero', ['hero', 'topBar'], 'auto'),
      s('credentials', 'credentials', [['hero', 'credentials']]),
      s('testimonials', 'testimonials', ['testimonials'], 'auto'),
      s('howItWorks', 'howItWorks', ['howItWorks'], 'auto'),
      s('conditions', 'conditions', ['conditions'], 'auto'),
      s('services', 'services', ['services'], 'auto'),
      s('seoHub', 'seoHub', ['seoHub']),
      s('blog', 'blog', ['blog'], 'auto'),
      s('gallery', 'gallery', ['gallery'], 'auto'),
      s('firstVisit', 'firstVisit', ['firstVisit']),
      s('whyChooseUs', 'whyChooseUs', ['whyChooseUs'], 'auto'),
      s('caseStudies', 'caseStudies', ['caseStudies']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  about: {
    label: { zh: '关于我们', en: 'About' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('profile', 'profile', ['profile'], 'auto'),
      s('credentials', 'credentialsList', ['credentials'], 'auto'),
      s('specializations', 'specializations', ['specializations'], 'auto'),
      s('philosophy', 'philosophy', ['philosophy'], 'auto'),
      s('journey', 'journey', ['journey'], 'auto'),
      s('affiliationsEducation', 'affiliations', ['affiliations', 'continuingEducation'], [
        ['affiliations', 'variant'],
        ['continuingEducation', 'variant'],
      ]),
      s('clinic', 'clinic', ['clinic'], 'auto'),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  services: {
    label: { zh: '服务', en: 'Services' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('overview', 'intro', ['overview'], 'auto'),
      s('services', 'servicesList', ['servicesList', 'categories', 'trustBar'], [['servicesList', 'variant']]),
      s('faq', 'faq', ['faq']),
      s('relatedReading', 'generic', ['relatedReading']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  'case-studies': {
    label: { zh: '案例', en: 'Case studies' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('introduction', 'intro', ['introduction'], 'auto'),
      s('studies', 'generic', ['caseStudies', 'categories']),
      s('statistics', 'statistics', ['statistics'], 'auto'),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  contact: {
    label: { zh: '联系我们', en: 'Contact' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('introduction', 'intro', ['introduction'], 'auto'),
      s('emergency', 'generic', ['emergency']),
      s('contactMethods', 'generic', ['contactMethods']),
      s('formMap', 'generic', ['form', 'map', 'hours', 'faq']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  gallery: {
    label: { zh: '照片', en: 'Gallery' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('galleryGrid', 'generic', ['introduction', 'categories', 'images']),
      s('visitInfo', 'generic', ['visitInfo']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  conditions: {
    label: { zh: '症状', en: 'Conditions' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('introduction', 'intro', ['introduction'], 'auto'),
      s('featured', 'generic', ['featured']),
      s('categories', 'categoriesLayout', ['categories'], [['layoutVariant']]),
      s('relatedReading', 'generic', ['relatedReading']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  'new-patients': {
    label: { zh: '新患者须知', en: 'New patients' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('introduction', 'intro', ['introduction'], 'auto'),
      s('whatToExpect', 'generic', ['whatToExpect']),
      s('preparation', 'generic', ['preparation']),
      s('whatToBring', 'generic', ['whatToBring']),
      s('forms', 'generic', ['downloadForms']),
      s('insurance', 'generic', ['insurance']),
      s('faq', 'faq', ['faq']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
  pricing: {
    label: { zh: '价格', en: 'Pricing' },
    layout: true,
    sections: [
      s('hero', 'pageHero', ['hero'], 'auto'),
      s('individualTreatments', 'generic', ['individualTreatments']),
      s('packages', 'generic', ['packages']),
      s('insurance', 'generic', ['insurance']),
      s('policies', 'generic', ['policies']),
      s('faq', 'faq', ['faq']),
      s('cta', 'cta', ['cta'], 'auto'),
    ],
  },
};

/** Friendly names for pages (both models). Unknown slugs fall back to the slug. */
export const PAGE_LABELS: Record<string, L> = {
  home: { zh: '首页', en: 'Home' },
  about: { zh: '关于我们', en: 'About' },
  services: { zh: '服务', en: 'Services' },
  'case-studies': { zh: '案例', en: 'Case studies' },
  blog: { zh: '文章', en: 'Blog' },
  contact: { zh: '联系我们', en: 'Contact' },
  gallery: { zh: '照片', en: 'Gallery' },
  conditions: { zh: '症状', en: 'Conditions' },
  'new-patients': { zh: '新患者须知', en: 'New patients' },
  pricing: { zh: '价格', en: 'Pricing' },
  insurance: { zh: '保险', en: 'Insurance' },
  team: { zh: '团队', en: 'Team' },
  book: { zh: '预约', en: 'Book' },
  technology: { zh: '技术设备', en: 'Technology' },
  emergency: { zh: '急诊', en: 'Emergency' },
};

/** Top-level keys that are page settings, not sections. */
export const PAGE_SETTING_KEYS = new Set(['seo', 'layoutVariant']);

/** Public URL path of a page (without locale). */
export function pagePath(slug: string): string {
  return slug === 'home' ? '' : `/${slug}`;
}

export function sectionLabel(type: string, lang: 'zh' | 'en' = 'zh'): string {
  return SECTION_TYPES[type]?.label[lang] || type;
}
