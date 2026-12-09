'use client';

/**
 * Generic field form — used for signature-skin content and by the page builder
 * (components/admin/page-builder) for every site.
 *
 * Signature pages are built from flexible blocks, so instead of one panel per
 * page this walks the JSON and renders every value as a labelled field:
 * text, long text, photos (with the media picker), colours, numbers, on/off
 * switches, and lists with add / duplicate / move / delete. Technical keys
 * (type, icon, slug…) sit under "Advanced" so editors don't trip over them.
 */
import { RotationSecondsField } from './RotationSecondsField';

type Path = string[];

interface Props {
  data: Record<string, any>;
  onChange: (path: Path, value: any) => void;
  openImagePicker: (path: Path) => void;
  /** page builder: no intro banner */
  compact?: boolean;
  /** keys the caller edits itself (left out of this form) */
  omitKeys?: string[];
}

/** `interval` (ms) is the rotation speed: edited in seconds, shown with the main fields. */
const isRotation = (key: string, v: unknown) => key === 'interval' && typeof v === 'number';
const isTech = (key: string, v: unknown) => TECH_KEYS.has(key) && !isRotation(key, v);

const LABELS: Record<string, string> = {
  seo: 'SEO', head: '页面顶部 Page header', blocks: '内容区块 Content blocks', hero: '首屏轮播 Hero',
  slides: '轮播页 Slides', title: '标题 Title', titleAccent: '标题第二行（强调色）Accent line',
  titleTail: '标题第三行 Last line', kicker: '小标题 Kicker', lead: '导语 Lead', text: '文字 Text',
  description: '描述 Description', tab: '切换标签 Tab label', image: '图片 Image', imageAlt: '图片说明 Alt text',
  alt: '图片说明 Alt text', caption: '图片角标 Caption', primary: '主按钮 Primary button',
  secondary: '次按钮 Secondary button', buttons: '按钮 Buttons', button: '按钮 Button', url: '链接 Link',
  creds: '资历数字 Credentials', value: '数值 Value', unit: '单位 Unit', label: '标签 Label',
  items: '项目 Items', q: '问题 Question', a: '回答 Answer', question: '问题 Question', answer: '回答 Answer',
  name: '名称 Name', note: '待确认标注 Note', paragraphs: '段落 Paragraphs', cv: '履历 CV', k: '左栏 Label',
  v: '内容 Value', cert: '证书 Certificate', quote: '引言 Quote', source: '来源 Source', card: '资历卡 Card',
  rows: '行 Rows', head_: '表头 Header', checks: '要点 Checklist', bold: '粗体开头 Bold lead', info: '信息列表 Info list',
  cards: '卡片 Cards', when: '就诊情况 When to visit', whenTitle: '就诊情况标题', steps: '步骤 Steps',
  stepsTitle: '流程标题', more: '链接文字 Link text', tag: '标签 Tag', href: '链接 Link', list: '服务列表 List',
  hubTitle: '服务总览标题 Hub title', article: '文章 Article', video: '视频 Video', poster: '视频封面 Poster',
  subtitle: '副标题 Subtitle', linkText: '链接文字 Link text', before: '术前图片 Before', after: '术后图片 After',
  photo: '照片 Photo', photoAlt: '照片说明 Photo alt', excerpt: '摘要 Excerpt', contentMarkdown: '正文（Markdown）Body',
  faq: '常见问题 FAQ', category: '分类 Category', author: '作者 Author', readTime: '阅读时间 Read time',
  publishDate: '发布日期 Publish date', tags: '标签 Tags', logo: 'Logo', nav: '导航菜单 Menu', util: '顶部电话栏 Top bar',
  phonePrefix: '电话前缀 Phone labels', mobileBar: '手机底栏 Mobile bar', about: '关于 About', quickLinks: '快速链接 Quick links',
  links: '链接 Links', legal: '版权行 Legal', reviews: '评价区 Reviews', cta: '预约栏 Call to action', placeholder: '占位文字',
  locations: '诊所 Clinics', address: '地址 Address', city: '城市 City', addressFull: '完整地址', phone: '电话 Phone',
  hours: '营业时间 Hours', hoursText: '营业时间（显示）', footerHours: '页脚营业时间', transit: '交通 Getting here',
  intro: '介绍 Intro', footerTitle: '页脚标题', footerNote: '页脚备注', gbpName: 'Google 商家名称', pageNote: '诊所页备注',
  languagesLabel: '语言 Languages', langOptionLabel: '预约表单语言标签', email: '邮箱 Email', brand: '英文品牌 Brand',
  area: '区域 Area', short: '简称 Short name', form: '预约表单 Booking form', clinicServices: '诊所服务标签',
  businessName: '名称 Business name', tagline: '标语 Tagline', sceneLabels: '插图标注 Illustration labels',
  crown: '牙冠', abutment: '基台', implant: '植体', gum: '牙龈', bone: '牙槽骨', relatedTitle: '相关服务标题',
  faqTitle: '问答标题', backText: '返回链接文字', disclaimer: '免责声明', colors: '颜色 Colors', typography: '字体 Typography',
  signature: '签名皮肤设置 Signature settings', fonts: '字体 Fonts',
  // classic-page fields
  link: '链接 Link',
  shortDescription: '简短描述 Short description',
  number: '数字 Number',
  backgroundImage: '背景图片 Background image',
  primaryCta: '主按钮 Primary button',
  secondaryCta: '次按钮 Secondary button',
  condition: '问题/项目 Condition',
  required: '必填 Required',
  badge: '徽标文字 Badge',
  summary: '摘要 Summary',
  afterImage: '术后图片 After',
  beforeImage: '术前图片 Before',
  day: '星期 Day',
  time: '时间 Time',
  isOpen: '营业 Open',
  introduction: '介绍 Introduction',
  importance: '重要性 Importance',
  sections: '段落 Sections',
  role: '职位 Role',
  item: '项目 Item',
  location: '地点 Location',
  categories: '分类 Categories',
  details: '详情 Details',
  duration: '时长 Duration',
  moreLink: '更多链接 More link',
  action: '操作 Action',
  year: '年份 Year',
  credential: '资历 Credential',
  institution: '机构 Institution',
  pages: '页面 Pages',
  fileUrl: '文件链接 File URL',
  directions: '路线 Directions',
  ctaUrl: '按钮链接 Button link',
  ctaText: '按钮文字 Button text',
  faqs: '常见问题 FAQ',
  stats: '数据 Stats',
  caseStudies: '案例 Case studies',
  message: '消息 Message',
  visible: '显示 Visible',
  features: '特点 Features',
  services: '服务 Services',
  benefit: '好处 Benefit',
  tips: '提示 Tips',
  whatToBring: '需携带 What to bring',
  images: '图片 Images',
  mapEmbedUrl: '地图嵌入链接 Map embed URL',
  testimonials: '评价 Testimonials',
  languages: '语言 Languages',
  overview: '概览 Overview',
  benefits: '好处 Benefits',
  trustBar: '信任栏 Trust bar',
  servicesList: '服务列表 Services list',
  insurance: '保险 Insurance',
  pricing: '价格 Pricing',
  highlight: '亮点 Highlight',
  whatToExpect: '就诊流程 What to expect',
  preparation: '准备事项 Preparation',
  downloadForms: '下载表格 Forms',
  forms: '表格 Forms',
  statistics: '数据统计 Statistics',
  map: '地图 Map',
  showMap: '显示地图 Show map',
  embedUrl: '嵌入链接 Embed URL',
  fields: '字段 Fields',
  options: '选项 Options',
  schedule: '时间表 Schedule',
  emergency: '急诊 Emergency',
  contactMethods: '联系方式 Contact methods',
  gallery: '图片轮播 Gallery',
  photoOverlayOpacity: '照片遮罩深浅 Overlay (0–1)',
  photoContentPosition: '文字位置 Text position',
  clinic: '诊所 Clinic',
  journey: '经历 Journey',
  story: '故事 Story',
  profile: '简介 Profile',
  bio: '简介 Bio',
  philosophy: '理念 Philosophy',
  principles: '原则 Principles',
  credentials: '资历 Credentials',
  affiliations: '协会 Affiliations',
  organizations: '机构 Organizations',
  specializations: '专长 Specializations',
  areas: '领域 Areas',
  blog: '文章 Blog',
  posts: '文章 Posts',
  trustBadges: '信任标志 Trust badges',
  floatingTags: '漂浮标签 Floating tags',
  topBar: '顶部徽标 Top badge',
  body: '正文 Body',
  badgeText: '徽标文字 Badge',
  seoHub: '本地专题链接 Local SEO links',
  whyChooseUs: '选择我们的理由 Why choose us',
  howItWorks: '就诊流程 How it works',
  values: '价值观 Values',
  continuingEducation: '进修 Continuing education',
  submitButton: '提交按钮 Submit button',
  successMessage: '成功提示 Success message',
  errorMessage: '错误提示 Error message',
  viewAllText: '查看全部文字 View-all text',
  viewAllLink: '查看全部链接 View-all link',
  quoteAuthor: '引言作者',
  metaTitle: 'SEO 标题 Meta title',
  metaDescription: 'SEO 描述 Meta description',
  ogImage: '分享图片 Share image',
  keywords: '关键词 Keywords',
};

const BLOCK_LABELS: Record<string, string> = {
  stats: '数据栏', programs: '特色项目', doctor: '医生介绍', 'services-grid': '服务网格', 'services-hub': '服务总览',
  'related-services': '其他服务', clinics: '诊所卡片', reviews: '患者评价', articles: '文章列表', faq: '常见问题',
  cards: '卡片', steps: '流程步骤', 'when-steps': '就诊情况与流程', split: '图文', table: '表格', timeline: '时间线',
  'case-slots': '病例', media: '媒体报道', team: '牙医团队', booking: '预约表单', cta: '预约栏',
};

const TECH_KEYS = new Set([
  'type', 'icon', 'tone', 'bg', 'media', 'track', 'variant', 'scene', 'id', 'slug', 'key', 'cols', 'win', 'order',
  'limit', 'interval', 'imagePosition', 'mapQuery', 'featured', 'check', 'hot', 'book', 'isPrimary', 'lat', 'lng',
  'phoneRaw', 'align', 'minHeight', 'kind', 'ghost', 'muted', 'tagSuffix', 'crumbLabel', 'skin', 'relatedServices',
  'reviewedBy', 'published', 'code', 'flag', 'enabled', 'scope',
]);

const IMAGE_KEYS = new Set(['image', 'photo', 'poster', 'before', 'after', 'ogImage', 'src', 'logoImageUrl', 'backgroundImage', 'beforeImage', 'afterImage', 'avatar', 'coverImage', 'featuredImage', 'thumbnail', 'heroImage']);
const LONG_KEYS = new Set(['lead', 'text', 'intro', 'a', 'answer', 'excerpt', 'description', 'contentMarkdown', 'v', 'pageNote', 'successText', 'emailIntro']);
const ITEM_TITLE_KEYS = ['title', 'name', 'q', 'question', 'label', 'tab', 'k', 'text', 'value', 'slug', 'id'];

export const labelFor = (key: string) =>
  LABELS[key] ?? key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function itemTitle(item: any, index: number, parentKey?: string) {
  if (item && typeof item === 'object' && !Array.isArray(item)) {
    if (parentKey === 'blocks' && item.type) {
      const sub = typeof item.title === 'string' && item.title ? ` · ${item.title}` : '';
      return `${index + 1}. ${BLOCK_LABELS[item.type] || item.type}${sub}`;
    }
    for (const k of ITEM_TITLE_KEYS) {
      if (typeof item[k] === 'string' && item[k].trim()) return `${index + 1}. ${item[k].split('\n')[0].slice(0, 60)}`;
    }
  }
  if (typeof item === 'string' && item) return `${index + 1}. ${item.slice(0, 60)}`;
  return `${index + 1}`;
}

function blankLike(value: any): any {
  if (typeof value === 'string') return '';
  if (Array.isArray(value)) return value.length ? [blankLike(value[0])] : [];
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, TECH_KEYS.has(k) ? v : blankLike(v)])
    );
  }
  return value;
}

const inputCls = 'w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none';
const btnCls = 'rounded border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40';

function Scalar({ k, value, path, onChange, openImagePicker }: { k: string; value: any; path: Path } & Omit<Props, 'data'>) {
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={value} onChange={(e) => onChange(path, e.target.checked)} />
        {labelFor(k)}
      </label>
    );
  }
  if (typeof value === 'number') {
    return (
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-gray-600">{labelFor(k)}</span>
        <input type="number" className={inputCls} value={value} onChange={(e) => onChange(path, e.target.value === '' ? 0 : Number(e.target.value))} />
      </label>
    );
  }
  const str = typeof value === 'string' ? value : value == null ? '' : String(value);
  const isImage = IMAGE_KEYS.has(k) || /^https?:\/\/\S+\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(str) || /images\.unsplash\.com/.test(str);
  if (isImage) {
    return (
      <div>
        <span className="mb-1 block text-xs font-medium text-gray-600">{labelFor(k)}</span>
        <div className="flex items-start gap-3">
          {str ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={str} alt="" className="h-16 w-24 flex-none rounded border border-gray-200 object-cover" />
          ) : (
            <div className="h-16 w-24 flex-none rounded border border-dashed border-gray-300" />
          )}
          <div className="flex-1 space-y-2">
            <input className={inputCls} value={str} onChange={(e) => onChange(path, e.target.value)} />
            <button type="button" className={btnCls} onClick={() => openImagePicker(path)}>
              选择图片 Choose image
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (/^#[0-9a-f]{3,8}$/i.test(str)) {
    return (
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-gray-600">{labelFor(k)}</span>
        <span className="flex items-center gap-2">
          <input type="color" value={str.length === 7 ? str : '#000000'} onChange={(e) => onChange(path, e.target.value)} />
          <input className={inputCls} value={str} onChange={(e) => onChange(path, e.target.value)} />
        </span>
      </label>
    );
  }
  const long = LONG_KEYS.has(k) || str.length > 70 || str.includes('\n');
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-600">{labelFor(k)}</span>
      {long ? (
        <textarea
          className={inputCls}
          rows={k === 'contentMarkdown' ? 22 : Math.min(8, Math.max(2, Math.ceil(str.length / 60) + (str.match(/\n/g)?.length || 0)))}
          value={str}
          onChange={(e) => onChange(path, e.target.value)}
        />
      ) : (
        <input className={inputCls} value={str} onChange={(e) => onChange(path, e.target.value)} />
      )}
    </label>
  );
}

function ArrayField({ k, value, path, depth, ...rest }: { k: string; value: any[]; path: Path; depth: number } & Omit<Props, 'data'>) {
  const { onChange } = rest;
  const set = (next: any[]) => onChange(path, next);
  const move = (i: number, d: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    set(next);
  };
  const scalarList = value.every((v) => typeof v !== 'object' || v === null);
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700">
          {labelFor(k)} <span className="font-normal text-gray-400">({value.length})</span>
        </span>
        <button
          type="button"
          className={btnCls}
          onClick={() => set([...value, value.length ? blankLike(value[value.length - 1]) : ''])}
        >
          + 添加 Add
        </button>
      </div>
      <div className="space-y-2">
        {value.map((item, i) => {
          const controls = (
            <span className="flex flex-none gap-1">
              <button type="button" className={btnCls} disabled={i === 0} onClick={() => move(i, -1)} title="上移">↑</button>
              <button type="button" className={btnCls} disabled={i === value.length - 1} onClick={() => move(i, 1)} title="下移">↓</button>
              <button type="button" className={btnCls} onClick={() => set([...value.slice(0, i + 1), JSON.parse(JSON.stringify(item)), ...value.slice(i + 1)])} title="复制">⧉</button>
              <button type="button" className={`${btnCls} text-red-600`} onClick={() => set(value.filter((_, j) => j !== i))} title="删除">✕</button>
            </span>
          );
          if (scalarList) {
            return (
              <div key={i} className="flex items-end gap-2">
                <div className="flex-1">
                  <Scalar k={k === 'rows' ? '' : String(k)} value={item} path={[...path, String(i)]} {...rest} />
                </div>
                {controls}
              </div>
            );
          }
          return (
            <details key={i} className="rounded-md border border-gray-200 bg-white" open={value.length <= 2 && depth > 1}>
              <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm font-medium text-gray-800">
                <span className="truncate">{itemTitle(item, i, k)}</span>
                <span onClick={(e) => e.preventDefault()}>{controls}</span>
              </summary>
              <div className="border-t border-gray-100 p-3">
                <Node k={String(i)} value={item} path={[...path, String(i)]} depth={depth + 1} {...rest} />
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function Node({ k, value, path, depth, ...rest }: { k: string; value: any; path: Path; depth: number } & Omit<Props, 'data'>) {
  if (Array.isArray(value)) return <ArrayField k={k} value={value} path={path} depth={depth} {...rest} />;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([key]) => !rest.omitKeys?.includes(key));
    const main = entries.filter(([key, v]) => !isTech(key, v));
    const tech = entries.filter(([key, v]) => isTech(key, v));
    return (
      <div className="space-y-3">
        {main.map(([key, v]) =>
          isRotation(key, v) ? (
            <RotationSecondsField key={key} ms={v} onChange={(ms) => rest.onChange([...path, key], ms)} />
          ) : v && typeof v === 'object' && !Array.isArray(v) ? (
            <fieldset key={key} className="rounded-lg border border-gray-200 p-3">
              <legend className="px-1 text-xs font-semibold text-gray-700">{labelFor(key)}</legend>
              <Node k={key} value={v} path={[...path, key]} depth={depth + 1} {...rest} />
            </fieldset>
          ) : (
            <Node key={key} k={key} value={v} path={[...path, key]} depth={depth + 1} {...rest} />
          )
        )}
        {tech.length > 0 && (
          <details className="rounded-md border border-dashed border-gray-200 px-3 py-2">
            <summary className="cursor-pointer text-xs text-gray-500">高级设置 Advanced ({tech.map(([key]) => key).join(', ')})</summary>
            <div className="mt-2 space-y-2">
              {tech.map(([key, v]) =>
                typeof v === 'object' && v !== null ? (
                  <Node key={key} k={key} value={v} path={[...path, key]} depth={depth + 1} {...rest} />
                ) : (
                  <Scalar key={key} k={key} value={v} path={[...path, key]} {...rest} />
                )
              )}
            </div>
          </details>
        )}
      </div>
    );
  }
  return <Scalar k={k} value={value} path={path} {...rest} />;
}

export function SignatureFieldsForm({ data: allData, onChange, openImagePicker, compact, omitKeys }: Props) {
  const data = omitKeys?.length ? Object.fromEntries(Object.entries(allData).filter(([key]) => !omitKeys.includes(key))) : allData;
  return (
    <div className="space-y-4">
      {!compact && <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
        签名皮肤内容编辑：修改下方任意文字、图片或列表后点击 Save。区块可展开、排序、复制或删除。
        Edit any text, photo or list below, then Save. Blocks can be expanded, reordered, duplicated or removed.
      </p>}
      {Object.entries(data).map(([key, v]) =>
        v && typeof v === 'object' ? (
          <details key={key} className="rounded-lg border border-gray-200 bg-white" open={key !== 'seo'}>
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-gray-900">{labelFor(key)}</summary>
            <div className="border-t border-gray-100 p-4">
              <Node k={key} value={v} path={[key]} depth={1} onChange={onChange} openImagePicker={openImagePicker} omitKeys={omitKeys} />
            </div>
          </details>
        ) : isRotation(key, v) ? (
          <div key={key} className="rounded-lg border border-gray-200 bg-white p-4">
            <RotationSecondsField ms={v} onChange={(ms) => onChange([key], ms)} />
          </div>
        ) : TECH_KEYS.has(key) ? null : (
          <div key={key} className="rounded-lg border border-gray-200 bg-white p-4">
            <Scalar k={key} value={v} path={[key]} onChange={onChange} openImagePicker={openImagePicker} />
          </div>
        )
      )}
      {Object.entries(data).some(([key, v]) => isTech(key, v) && (v === null || typeof v !== 'object')) && (
        <details className="rounded-lg border border-dashed border-gray-200 bg-white px-4 py-3">
          <summary className="cursor-pointer text-xs text-gray-500">高级设置 Advanced</summary>
          <div className="mt-3 space-y-2">
            {Object.entries(data)
              .filter(([key, v]) => isTech(key, v) && (v === null || typeof v !== 'object'))
              .map(([key, v]) => (
                <Scalar key={key} k={key} value={v} path={[key]} onChange={onChange} openImagePicker={openImagePicker} />
              ))}
          </div>
        </details>
      )}
    </div>
  );
}
