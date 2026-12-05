import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRequestSiteId, loadAllItems, loadPageContent } from '@/lib/content';
import { buildFaqSchema } from '@/lib/structured-data';
import { buildPageMetadata } from '@/lib/seo';
import { ServicesPage, Locale } from '@/lib/types';
import { Badge, Card, CardHeader, CardTitle, CardDescription, CardContent, Icon, Accordion } from '@/components/ui';
import CTASection from '@/components/sections/CTASection';
import ServicesSection from '@/components/sections/ServicesSection';
import ServiceCatalog, { catalogLabels, isCatalogVariant } from '@/components/sections/ServiceCatalog';
import HeroSection from '@/components/sections/Hero';
import { HeroVariant } from '@/lib/section-variants';
import { Award, Users, Shield } from 'lucide-react';
import { isSignature } from '@/lib/signature/skin';
import { signatureMetadata, loadSignaturePage, loadSignatureContext } from '@/lib/signature/data';
import { SignatureStandard } from '@/components/signature/Pages';
import { PageBlocks } from '@/components/sections/PageBlocks';

interface ServicesPageProps {
  params: {
    locale: Locale;
  };
}

interface BlogListItem {
  slug: string;
  title: string;
  excerpt?: string;
  image?: string;
  category?: string;
  publishDate?: string;
}

interface PageLayoutConfig {
  sections: Array<{ id: string }>;
}


const trustIconMap = {
  Award,
  Users,
  Shield,
} as const;

export async function generateMetadata({ params }: ServicesPageProps): Promise<Metadata> {
  const { locale } = params;
  const siteId = await getRequestSiteId();
  if (await isSignature(siteId)) return signatureMetadata({ siteId, locale: (params.locale as Locale), slug: 'services', path: '/services', seo: (await loadSignaturePage(siteId, (params.locale as Locale), 'services'))?.seo });
  const content = await loadPageContent<ServicesPage>('services', locale, siteId);

  return buildPageMetadata({
    siteId,
    locale,
    slug: 'services',
    title: content?.hero?.title,
    description: content?.hero?.subtitle || content?.overview?.introduction,
  });
}

export default async function ServicesPageComponent({ params }: ServicesPageProps) {
  const { locale } = params;
  
  // Load page content
  const siteId = await getRequestSiteId();
  if (await isSignature(siteId)) return <SignatureStandard siteId={siteId} locale={(params.locale as Locale)} page="services" />;
  const content = await loadPageContent<ServicesPage>('services', locale, siteId);
  const layout = await loadPageContent<PageLayoutConfig>('services.layout', locale, siteId);
  const blogPosts = await loadAllItems<BlogListItem>(siteId, locale, 'blog');

  if (!content) {
    notFound();
  }

  const { hero, overview, servicesList, faq, cta } = content;
  const serviceDetailFiles = await loadAllItems<{
    slug: string;
    benefits?: string[];
    whatToExpect?: string;
    sections?: Array<{
      type: string;
      items?: Array<{ title?: string; description?: string } | string>;
      content?: string;
      steps?: Array<{ title?: string; description?: string }>;
    }>;
  }>(siteId, locale, 'services');
  const serviceDetailMap = new Map(
    serviceDetailFiles.map((d) => [d.slug, d])
  );
  const rawServices = servicesList?.items || [];
  const services = rawServices.map((s: any) => {
    const detail = s.id ? serviceDetailMap.get(s.id) : null;
    if (!detail) return s;

    // Extract benefits from sections[type=advantages].items
    let benefits = s.benefits || detail.benefits;
    if (!benefits && detail.sections) {
      const advSection = detail.sections.find((sec) => sec.type === 'advantages');
      if (advSection?.items) {
        benefits = advSection.items
          .map((item) => (typeof item === 'string' ? item : item.title))
          .filter(Boolean)
          .slice(0, 4);
      }
    }

    // Extract whatToExpect from sections[type=intro].content
    let whatToExpect = s.whatToExpect || detail.whatToExpect;
    if (!whatToExpect && detail.sections) {
      const introSection = detail.sections.find((sec) => sec.type === 'intro');
      if (introSection?.content) {
        whatToExpect = introSection.content.slice(0, 200);
      }
    }

    return {
      ...s,
      benefits,
      whatToExpect,
    };
  });
  const categories = (content as any).categories || [];
  const sortedCategories = [...categories].sort((a: any, b: any) => {
    const aOrder = Number.isFinite(Number(a.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
    const bOrder = Number.isFinite(Number(b.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
    return aOrder - bOrder;
  });
  const blogBySlug = new Map(blogPosts.map((post) => [post.slug, post]));
  const preferredSlugs = content.relatedReading?.preferredSlugs || [];
  const preferredPosts = preferredSlugs
    .map((slug) => blogBySlug.get(slug))
    .filter((post): post is BlogListItem => Boolean(post));
  const relatedPosts = preferredPosts.length
    ? preferredPosts
    : [...blogPosts]
        .sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''))
        .slice(0, 3);
  const trustItemsDefault = [
    {
      icon: 'Award',
      title: locale === 'en' ? 'Proven Expertise' : '专业团队',
      description: locale === 'en' ? 'Proven, standards-based service quality' : '基于标准与经验的高质量服务',
    },
    {
      icon: 'Users',
      title: locale === 'en' ? 'Personalized Plans' : '个性化方案',
      description: locale === 'en' ? 'Tailored to your goals and preferences' : '根据您的目标与偏好定制',
    },
    {
      icon: 'Shield',
      title: locale === 'en' ? 'Reliable & Trusted' : '可靠可信',
      description: locale === 'en' ? 'Professional quality and clear process' : '高质量服务与清晰流程',
    },
  ];
  const trustItems = (content.trustBar?.items && content.trustBar.items.length > 0
    ? content.trustBar.items
    : trustItemsDefault
  ).map((item) => ({
    ...item,
    icon: trustIconMap[item.icon as keyof typeof trustIconMap] || Shield,
  }));
  const heroPlaceholder = content.heroPlaceholder || {
    emoji: '🧘',
    title: locale === 'en' ? 'Professional Services' : '专业服务',
    subtitle: locale === 'en' ? 'Customized plans tailored to your goals' : '根据您的目标定制方案',
  };
  const overviewTitle = overview.title || (locale === 'en' ? 'Benefits of Our Care Model' : '我们的服务优势');
  const servicesBadge = content.servicesList?.badge || (locale === 'en' ? 'OUR SERVICES' : '服务项目');
  const servicesTitleFallback = locale === 'en' ? 'Our Services' : '服务项目';
  const legacyLabels = content.legacyLabels || {};
  const faqSubtitle =
    faq.subtitle ||
    (locale === 'en'
      ? 'Common questions about services, safety, and expected outcomes'
      : '关于服务、安全与预期结果的常见问题');
  const relatedReading = content.relatedReading || {};
  const layoutOrder = new Map<string, number>(
    layout?.sections?.map((section, index) => [section.id, index]) || []
  );
  const useLayout = layoutOrder.size > 0;
  const isEnabled = (sectionId: string) => !useLayout || layoutOrder.has(sectionId);
  const sectionStyle = (sectionId: string) =>
    useLayout ? { order: layoutOrder.get(sectionId) ?? 0 } : undefined;

  // The FAQ block on this page is already written for patients; this exposes
  // the same Q&A to search and AI answer engines.
  const faqSchema = isEnabled('faq') ? buildFaqSchema(faq?.faqs) : null;

  return (
    <main className="min-h-screen flex flex-col">
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Hero Section */}
      {isEnabled('hero') && (
        <HeroSection
          locale={locale}
          variant={(hero.variant as HeroVariant) || 'split-photo-right'}
          tagline={hero.title}
          description={hero.subtitle}
          image={hero.backgroundImage || undefined}
          gallery={Array.isArray((hero as any).gallery) ? (hero as any).gallery : undefined}
          photoOverlayOpacity={
            typeof (hero as any).photoOverlayOpacity === 'number'
              ? (hero as any).photoOverlayOpacity
              : 0.2
          }
          photoContentPosition={
            (hero as any).photoContentPosition === 'center' ||
            (hero as any).photoContentPosition === 'center-below' ||
            (hero as any).photoContentPosition === 'left' ||
            (hero as any).photoContentPosition === 'left-below' ||
            (hero as any).photoContentPosition === 'lower'
              ? (hero as any).photoContentPosition
              : 'left-below'
          }
        />
      )}

      {/* Overview Section */}
      {isEnabled('overview') && (
        <section className="py-16 lg:py-24 bg-white" style={sectionStyle('overview')} data-section="overview">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <p className="text-lg text-gray-700 leading-relaxed mb-12">
              {overview.introduction}
            </p>

            <div className="bg-gradient-to-br from-primary/5 to-backdrop-primary rounded-2xl p-8 lg:p-12">
              <h2 className="text-heading font-bold text-gray-900 mb-6">
                {overviewTitle}
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {overview.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Icon name="Check" className="text-primary mt-1 flex-shrink-0" size="sm" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </section>
      )}

      {/* Services by Category */}
      {isEnabled('services') && services.length > 0 && (
        <div style={sectionStyle('services')} data-section="services">
          {/* Section Header */}
          <section className="pt-16 lg:pt-24 pb-8 bg-white">
            <div className="container mx-auto px-4">
              <div className="max-w-6xl mx-auto text-center">
                <Badge variant="primary" className="mb-4">
                  {servicesBadge}
                </Badge>
                <h2 className="text-heading font-bold text-gray-900 mb-4">
                  {content.servicesList?.title || servicesTitleFallback}
                </h2>
                {content.servicesList?.subtitle && (
                  <p className="text-gray-600 max-w-2xl mx-auto">{content.servicesList.subtitle}</p>
                )}
              </div>
            </div>
          </section>

          <section className="pb-16 lg:pb-24 bg-white">
            <div className="container mx-auto px-4">
              <div className="max-w-6xl mx-auto">
                <ServiceCatalog
                  variant={isCatalogVariant(servicesList?.variant) ? servicesList.variant : 'category-detail'}
                  labels={catalogLabels(locale)}
                  categories={sortedCategories.map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    subtitle: c.subtitle,
                    description: c.description ? String(c.description) : undefined,
                    image: c.image,
                    icon: c.icon ? <Icon name={c.icon as any} size="sm" /> : undefined,
                  }))}
                  items={services
                    .filter((sv: any) => !categories.length || categories.some((c: any) => c.id === sv.category))
                    .map((sv: any) => ({
                      key: sv.id || sv.title,
                      title: sv.title,
                      href: `/${locale}${sv.link}`,
                      icon: sv.icon ? <Icon name={sv.icon as any} size="sm" /> : undefined,
                      image: sv.image,
                      description: sv.shortDescription,
                      bullets: Array.isArray(sv.benefits) ? sv.benefits.slice(0, 4) : undefined,
                      detail: typeof sv.whatToExpect === 'string' ? sv.whatToExpect : undefined,
                      tag: sv.tag,
                      featured: Boolean(sv.featured),
                      category: sv.category,
                    }))}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* FAQ Section */}
      {isEnabled('faq') && (
        <section className="py-16 lg:py-24 bg-white" style={sectionStyle('faq')} data-section="faq">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-heading font-bold text-gray-900 mb-4">
                {faq.title}
              </h2>
              <p className="text-gray-600">
                {faqSubtitle}
              </p>
            </div>

            <Accordion
              items={faq.faqs.map((item, index) => ({
                id: `faq-${index}`,
                title: item.question,
                content: item.answer,
              }))}
              allowMultiple
            />
          </div>
        </div>
        </section>
      )}

      {isEnabled('relatedReading') && relatedPosts.length > 0 && (
        <section
          className="py-16 lg:py-24 bg-gradient-to-br from-backdrop-secondary to-white"
          style={sectionStyle('relatedReading')} data-section="relatedReading"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between gap-4 mb-10">
                <div>
                  <h2 className="text-heading font-bold text-gray-900">
                    {relatedReading.title || (locale === 'en' ? 'Related Reading' : '相关阅读')}
                  </h2>
                  <p className="text-gray-600">
                    {relatedReading.subtitle ||
                      (locale === 'en'
                        ? 'Explore practical guides related to these services.'
                        : '了解与本页服务相关的实用内容。')}
                  </p>
                </div>
                <Link
                  href={`/${locale}/blog`}
                  className="text-primary font-semibold hover:text-primary-dark"
                >
                  {relatedReading.viewAllText || (locale === 'en' ? 'View all' : '查看全部')}
                </Link>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((post) => (
                  <Link key={post.slug} href={`/${locale}/blog/${post.slug}`}>
                    <Card className="h-full hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <Badge variant="secondary" size="sm">
                          {post.category || relatedReading.defaultCategory || (locale === 'en' ? 'Guide' : '指南')}
                        </Badge>
                        <CardTitle className="text-base mt-3 line-clamp-2">
                          {post.title}
                        </CardTitle>
                        {post.excerpt && (
                          <CardDescription className="line-clamp-2">
                            {post.excerpt}
                          </CardDescription>
                        )}
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      {isEnabled('cta') && (
        <div style={sectionStyle('cta')} data-section="cta">
          <CTASection
            title={cta.title}
            subtitle={cta.subtitle}
            primaryCta={cta.primaryCta}
            secondaryCta={cta.secondaryCta}
            variant={cta.variant || 'centered'}
            className="py-16 lg:py-24"
          />
        </div>
      )}
      <PageBlocks siteId={siteId} locale={locale} content={content} layout={layout} />
    </main>
  );
}
