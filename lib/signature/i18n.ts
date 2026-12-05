// Interface wording for the signature skin. Page copy lives in content JSON;
// these are the small fixed labels (breadcrumbs, captions, form states) that
// every signature site shares. Add a locale here and every page picks it up.
import type { Locale } from '@/lib/types';

export interface SignatureUi {
  htmlLang: string;
  home: string;
  services: string;
  knowledge: string;
  clinics: string;
  more: string;
  allServices: string;
  step: (n: number) => string;
  before: string;
  after: string;
  carousel: string;
  language: string;
  menu: string;
  address: string;
  phone: string;
  hours: string;
  transit: string;
  clinicDetails: string;
  navigate: string;
  mapNavigate: string;
  openInMaps: string;
  mapLabel: string;
  bookClinic: (short: string) => string;
  clinicServices: string;
  gbpName: string;
  photoPending: string;
  reviewedBy: string;
  readArticle: string;
  updated: string;
  featuredSuffix: string;
  play: string;
}

const zh: SignatureUi = {
  htmlLang: 'zh-Hans',
  home: '首页',
  services: '牙科服务',
  knowledge: '口腔知识',
  clinics: '诊所',
  more: '详细了解 →',
  allServices: '全部服务',
  step: (n) => `第 ${n} 步`,
  before: '术前',
  after: '术后',
  carousel: '首屏轮播',
  language: '语言',
  menu: '菜单',
  address: '地址',
  phone: '电话',
  hours: '营业时间',
  transit: '交通',
  clinicDetails: '诊所介绍与预约',
  navigate: '导航',
  mapNavigate: 'Google 地图导航',
  openInMaps: '在 Google 地图中打开',
  mapLabel: '地图示意',
  bookClinic: (s) => `预约${s}诊所`,
  clinicServices: '本诊所服务',
  gbpName: 'Google 地图商家名称：',
  photoPending: '诊所实景照片待提供',
  reviewedBy: '审阅',
  readArticle: '阅读全文 →',
  updated: '更新',
  featuredSuffix: '项目',
  play: '播放视频',
};

const en: SignatureUi = {
  htmlLang: 'en',
  home: 'Home',
  services: 'Services',
  knowledge: 'Dental Health',
  clinics: 'Clinics',
  more: 'Learn more →',
  allServices: 'All services',
  step: (n) => `Step ${n}`,
  before: 'Before',
  after: 'After',
  carousel: 'Hero slideshow',
  language: 'Language',
  menu: 'Menu',
  address: 'Address',
  phone: 'Phone',
  hours: 'Hours',
  transit: 'Getting here',
  clinicDetails: 'Clinic details & booking',
  navigate: 'Directions',
  mapNavigate: 'Directions in Google Maps',
  openInMaps: 'Open in Google Maps',
  mapLabel: 'Map illustration',
  bookClinic: (s) => `Book at ${s}`,
  clinicServices: 'Services at this clinic',
  gbpName: 'Google Maps listing: ',
  photoPending: 'Clinic photo to be provided',
  reviewedBy: 'Reviewed',
  readArticle: 'Read article →',
  updated: 'Updated',
  featuredSuffix: '',
  play: 'Play video',
};

const ko: SignatureUi = {
  htmlLang: 'ko',
  home: '홈',
  services: '진료 안내',
  knowledge: '구강 상식',
  clinics: '병원',
  more: '자세히 보기 →',
  allServices: '전체 진료',
  step: (n) => `${n}단계`,
  before: '치료 전',
  after: '치료 후',
  carousel: '메인 슬라이드',
  language: '언어',
  menu: '메뉴',
  address: '주소',
  phone: '전화',
  hours: '진료 시간',
  transit: '오시는 길',
  clinicDetails: '병원 안내 및 예약',
  navigate: '길찾기',
  mapNavigate: 'Google 지도 길찾기',
  openInMaps: 'Google 지도에서 열기',
  mapLabel: '지도 안내',
  bookClinic: (s) => `${s} 예약`,
  clinicServices: '진료 항목',
  gbpName: 'Google 지도 업체명: ',
  photoPending: '병원 실제 사진 추후 제공',
  reviewedBy: '감수',
  readArticle: '전체 읽기 →',
  updated: '업데이트',
  featuredSuffix: '',
  play: '동영상 재생',
};

const es: SignatureUi = {
  ...en,
  htmlLang: 'es',
  home: 'Inicio',
  services: 'Servicios',
  knowledge: 'Salud dental',
  clinics: 'Clínicas',
  more: 'Más información →',
  allServices: 'Todos los servicios',
  step: (n) => `Paso ${n}`,
  before: 'Antes',
  after: 'Después',
  language: 'Idioma',
  menu: 'Menú',
  address: 'Dirección',
  phone: 'Teléfono',
  hours: 'Horario',
  transit: 'Cómo llegar',
  bookClinic: (s) => `Reservar en ${s}`,
};

const dictionaries: Record<Locale, SignatureUi> = { zh, en, ko, es };

export function getUi(locale: Locale): SignatureUi {
  return dictionaries[locale] || en;
}

export const languageLabels: Record<Locale, string> = {
  zh: '中文',
  en: 'EN',
  ko: '한국어',
  es: 'ES',
};
