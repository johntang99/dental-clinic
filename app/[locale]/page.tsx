import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import { type Locale } from '@/lib/i18n';
import { getRequestSiteId, loadPageContent, loadSiteInfo, loadContent, loadAllItems } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import type { SiteInfo, BlogPost } from '@/lib/types';
import { CredentialsSection } from '@/components/sections/HeroSection';
import Hero from '@/components/sections/Hero';
import { PageBlock } from '@/components/sections/PageBlocks';
import { BLOCK_PREFIX } from '@/lib/blocks/starters';
import TestimonialsSection from '@/components/sections/TestimonialsSection';
import HowItWorksSection from '@/components/sections/HowItWorksSection';
import ConditionsSection from '@/components/sections/ConditionsSection';
import ServicesSection from '@/components/sections/ServicesSection';
import BlogPreviewSection from '@/components/sections/BlogPreviewSection';
import GalleryPreviewSection from '@/components/sections/GalleryPreviewSection';
import FirstVisitSection from '@/components/sections/FirstVisitSection';
import WhyChooseUsSection from '@/components/sections/WhyChooseUsSection';
import CTASection from '@/components/sections/CTASection';
import CaseStudiesPreviewSection from '@/components/sections/CaseStudiesPreviewSection';
import SeoHubLinksSection from '@/components/sections/SeoHubLinksSection';
import { getSiteDisplayName } from '@/lib/siteInfo';
import { isSignature } from '@/lib/signature/skin';
import { signatureMetadata, loadSignaturePage, loadSignatureContext } from '@/lib/signature/data';
import { SignatureHome } from '@/components/signature/Pages';

interface PageProps {
  params: {
    locale: Locale;
  };
}

interface HomePageContent {
  topBar?: {
    badge?: {
      text: string;
      visible?: boolean;
    };
  };
  hero: {
    variant:
      | 'centered'
      | 'split-photo-right'
      | 'split-photo-left'
      | 'overlap'
      | 'photo-background'
      | 'photo-screenwide-top'
      | 'video-background'
      | 'gallery-background'
      | 'gallery-screenwide-top'
      | 'smile-draw';
    businessName?: string;
    clinicName?: string;
    tagline: string;
    description: string;
    primaryCta?: { text: string; link: string };
    secondaryCta?: { text: string; link: string };
    image?: string;
    video?: string;
    gallery?: string[];
    floatingTags?: string[];
    photoOverlayOpacity?: number;
    photoContentPosition?: 'center' | 'center-below' | 'left' | 'left-below' | 'lower';
    screenwideHeightDesktop?: number;
    interval?: number;
    stats?: Array<{
      icon?: string;
      number: string;
      label: string;
    }>;
    credentials?: Array<{
      icon: string;
      text: string;
    }>;
  };
  testimonials?: any;
  howItWorks?: any;
  conditions?: any;
  services?: any;
  blog?: any;
  gallery?: any;
  firstVisit?: any;
  whyChooseUs?: any;
  caseStudies?: any;
  seoHub?: {
    badge?: string;
    title: string;
    subtitle?: string;
    links: Array<{ text: string; url: string }>;
  };
  cta?: any;
}

interface PageLayoutConfig {
  sections: Array<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = params;
  const siteId = await getRequestSiteId();
  if (await isSignature(siteId)) return signatureMetadata({ siteId, locale: (params.locale as Locale), slug: 'home', path: '/', seo: (await loadSignaturePage(siteId, (params.locale as Locale), 'home'))?.seo, absoluteTitle: true });
  const [content, siteInfo] = await Promise.all([
    loadPageContent<HomePageContent>('home', locale, siteId),
    loadSiteInfo(siteId, locale as Locale) as Promise<SiteInfo | null>,
  ]);

  const businessName = getSiteDisplayName(siteInfo, 'Business');
  const location = siteInfo?.city && siteInfo?.state
    ? `${siteInfo.city}, ${siteInfo.state}`
    : '';
  const heroTagline = content?.hero?.tagline || '';
  const title = [heroTagline, location, businessName]
    .filter(Boolean)
    .join(' | ')
    .trim();

  const description =
    content?.hero?.description ||
    siteInfo?.description ||
    'Professional services tailored to your needs and goals.';

  return buildPageMetadata({
    siteId,
    locale,
    slug: 'home',
    title: title || businessName,
    description,
  });
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = params;
  const getLocalizedUrl = (url?: string) => {
    if (!url || !url.startsWith('/')) return url;
    if (url === `/${locale}` || url.startsWith(`/${locale}/`)) return url;
    return `/${locale}${url}`;
  };
  const localizeCta = <T extends { text: string; link: string },>(cta?: T) =>
    cta ? { ...cta, link: getLocalizedUrl(cta.link) || cta.link } : undefined;
  
  // Load homepage content
  const siteId = await getRequestSiteId();
  if (await isSignature(siteId)) return <SignatureHome siteId={siteId} locale={(params.locale as Locale)} />;
  const content = await loadPageContent<HomePageContent>('home', locale, siteId);
  const layout = await loadPageContent<PageLayoutConfig>('home.layout', locale, siteId);
  const servicesPageData = await loadPageContent<{ categories?: Array<{ id: string; image?: string }> }>('services', locale, siteId);
  const blogPosts = await loadAllItems<BlogPost>(siteId, locale, 'blog');
  const caseStudiesPage = await loadPageContent<{ caseStudies?: any[] }>('case-studies', locale, siteId);
  const testimonialsData = await loadContent<any[]>(siteId, locale as Locale, 'testimonials.json') || [];

  if (!content) {
    notFound();
  }

  // Auto-populate blog posts on homepage from blog directory
  if (content.blog) {
    const publishedPosts = blogPosts
      .filter((p) => p.published !== false)
      .sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''));
    const homePosts =
      content.blog.posts && content.blog.posts.length > 0
        ? content.blog.posts
        : publishedPosts.slice(0, 3);
    content.blog = { ...content.blog, posts: homePosts };
  }

  // Merge category images from services.json into home services.
  if (content.services?.services) {
    const categoryImageMap = new Map(
      (servicesPageData?.categories || [])
        .filter((c) => c.image)
        .map((c) => [c.id, c.image])
    );
    content.services.services = content.services.services.map((service: any) => {
      if (!service.image && service.id && categoryImageMap.has(service.id)) {
        return { ...service, image: categoryImageMap.get(service.id) };
      }
      return service;
    });
  }

  const { hero } = content;
  const heroBusinessName = hero.businessName || hero.clinicName || 'Business';
  const localizedHeroPrimaryCta = localizeCta(hero.primaryCta);
  const localizedHeroSecondaryCta = localizeCta(hero.secondaryCta);
  const localizedSectionCtaPrimary = localizeCta(content.cta?.primaryCta);
  const localizedSectionCtaSecondary = localizeCta(content.cta?.secondaryCta);
  const defaultSections = [
    'hero',
    'credentials',
    'testimonials',
    'howItWorks',
    'conditions',
    'services',
    'seoHub',
    'blog',
    'gallery',
    'firstVisit',
    'whyChooseUs',
    'caseStudies',
    'cta',
  ];
  const layoutSections =
    layout?.sections?.map((section) => section.id).filter(Boolean) || defaultSections;
  if (!layout?.sections?.length && content.seoHub && !layoutSections.includes('seoHub')) {
    const servicesIndex = layoutSections.indexOf('services');
    if (servicesIndex >= 0) {
      layoutSections.splice(servicesIndex + 1, 0, 'seoHub');
    } else {
      layoutSections.push('seoHub');
    }
  }

  const renderSection = (sectionId: string) => {
    if (sectionId.startsWith(BLOCK_PREFIX)) {
      return <PageBlock siteId={siteId} locale={locale} id={sectionId} blocks={(content as any).blocks} />;
    }
    switch (sectionId) {
      case 'hero':
        return (
          <Hero
            variant={hero.variant}
            businessName={heroBusinessName}
            tagline={hero.tagline}
            description={hero.description}
            badgeText={content.topBar?.badge?.visible ? content.topBar.badge.text : undefined}
            primaryCta={localizedHeroPrimaryCta}
            secondaryCta={localizedHeroSecondaryCta}
            image={hero.image}
            video={hero.video}
            gallery={Array.isArray(hero.gallery) ? hero.gallery : undefined}
            interval={typeof hero.interval === 'number' ? hero.interval : undefined}
            floatingTags={hero.floatingTags}
            stats={hero.stats}
            photoOverlayOpacity={
              typeof hero.photoOverlayOpacity === 'number' ? hero.photoOverlayOpacity : 0.2
            }
            photoContentPosition={
              hero.photoContentPosition === 'center' ||
              hero.photoContentPosition === 'center-below' ||
              hero.photoContentPosition === 'left' ||
              hero.photoContentPosition === 'left-below' ||
              hero.photoContentPosition === 'lower'
                ? hero.photoContentPosition
                : 'left-below'
            }
            screenwideHeightDesktop={
              typeof hero.screenwideHeightDesktop === 'number'
                ? hero.screenwideHeightDesktop
                : undefined
            }
            priority
          />
        );
      case 'credentials':
        return hero.credentials && hero.credentials.length > 0 ? (
          <CredentialsSection credentials={hero.credentials} />
        ) : null;
      case 'testimonials': {
        if (!content.testimonials) return null;
        // Auto-populate testimonials from testimonials.json if not inline
        const rawTestimonials = Array.isArray(testimonialsData) ? testimonialsData : (testimonialsData as any)?.testimonials || [];
        const testimonialsList = content.testimonials.testimonials?.length > 0
          ? content.testimonials.testimonials
          : rawTestimonials
              .filter((t: any) => t.language === locale || !t.language)
              .map((t: any) => ({ quote: t.text, name: t.patientName, condition: t.serviceCategory }));
        return (
          <TestimonialsSection
            locale={locale}
            {...content.testimonials}
            testimonials={testimonialsList}
          />
        );
      }
      case 'howItWorks':
        return content.howItWorks ? <HowItWorksSection locale={locale} {...content.howItWorks} /> : null;
      case 'conditions':
        return content.conditions ? <ConditionsSection {...content.conditions} /> : null;
      case 'services':
        return content.services ? <ServicesSection pageLocale={locale} {...content.services} /> : null;
      case 'seoHub':
        return content.seoHub ? <SeoHubLinksSection {...content.seoHub} /> : null;
      case 'blog':
        return content.blog ? <BlogPreviewSection locale={locale} {...content.blog} /> : null;
      case 'gallery':
        return content.gallery ? <GalleryPreviewSection {...content.gallery} /> : null;
      case 'caseStudies':
        return content.caseStudies ? (
          <CaseStudiesPreviewSection
            locale={locale}
            {...content.caseStudies}
            cases={caseStudiesPage?.caseStudies?.filter((c: any) => c.image).slice(0, 3) || []}
          />
        ) : null;
      case 'firstVisit':
        return content.firstVisit ? <FirstVisitSection {...content.firstVisit} /> : null;
      case 'whyChooseUs':
        return content.whyChooseUs ? <WhyChooseUsSection locale={locale} {...content.whyChooseUs} /> : null;
      case 'cta':
        return content.cta ? (
          <CTASection
            locale={locale}
            {...content.cta}
            primaryCta={localizedSectionCtaPrimary}
            secondaryCta={localizedSectionCtaSecondary}
          />
        ) : null;
      default:
        return null;
    }
  };
  
  return (
    <main>
      {layoutSections.map((sectionId, index) => (
        // display:contents wrapper = no layout effect; lets the admin preview find the section.
        <div key={`${sectionId}-${index}`} data-section={sectionId} style={{ display: 'contents' }}>
          {renderSection(sectionId)}
        </div>
      ))}
    </main>
  );
}
