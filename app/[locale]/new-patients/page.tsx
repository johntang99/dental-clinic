import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRequestSiteId, loadPageContent } from '@/lib/content';
import { buildFaqSchema } from '@/lib/structured-data';
import { buildPageMetadata } from '@/lib/seo';
import { Locale } from '@/lib/types';
import { Button, Badge, Card, CardHeader, CardTitle, CardDescription, CardContent, Icon, Accordion } from '@/components/ui';
import CTASection from '@/components/sections/CTASection';
import HeroSection from '@/components/sections/Hero';
import { HeroVariant } from '@/lib/section-variants';
import { isSignature } from '@/lib/signature/skin';
import { PageBlocks } from '@/components/sections/PageBlocks';

interface NewPatientsPageData {
  hero: {
    variant?: 'centered' | 'split-photo-right' | 'split-photo-left' | 'photo-background';
    title: string;
    subtitle: string;
    backgroundImage?: string;
  };
  introduction: {
    text: string;
    highlight: string;
  };
  whatToExpect: {
    title: string;
    subtitle: string;
    steps: Array<{
      number: number;
      icon: string;
      title: string;
      duration: string;
      description: string;
      details: string[];
    }>;
    totalDuration: string;
    note: string;
  };
  preparation: {
    title: string;
    subtitle: string;
    tips: Array<{
      icon: string;
      title: string;
      description: string;
      importance: string;
    }>;
  };
  whatToBring: {
    title: string;
    items: Array<{
      icon: string;
      item: string;
      description: string;
    }>;
  };
  downloadForms: {
    title: string;
    subtitle: string;
    forms: Array<{
      name: string;
      description: string;
      pages: string;
      fileUrl: string;
      required: boolean;
    }>;
    note: string;
  };
  insurance: {
    title: string;
    text: string;
    pricing: {
      initial: string;
      followUp: string;
      description: string;
    };
    link: {
      text: string;
      url: string;
    };
  };
  faq: {
    title: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  cta: {
    variant?: 'centered' | 'split' | 'banner' | 'card-elevated';
    title: string;
    description: string;
    primaryCta: {
      text: string;
      link: string;
    };
    secondaryCta: {
      text: string;
      link: string;
    };
    note: string;
  };
}

interface NewPatientsPageProps {
  params: {
    locale: Locale;
  };
}

interface PageLayoutConfig {
  sections: Array<{ id: string }>;
}


export async function generateMetadata({ params }: NewPatientsPageProps): Promise<Metadata> {
  const { locale } = params;
  const siteId = await getRequestSiteId();
  const content = await loadPageContent<NewPatientsPageData>('new-patients', locale, siteId);
  const layout = await loadPageContent<PageLayoutConfig>('new-patients.layout', locale, siteId);

  return buildPageMetadata({
    siteId,
    locale,
    slug: 'new-patients',
    title: content?.hero?.title,
    description: content?.hero?.subtitle || content?.introduction?.text,
  });
}

export default async function NewPatientsPage({ params }: NewPatientsPageProps) {
  const { locale } = params;
  
  // Load page content
  const siteId = await getRequestSiteId();
  if (await isSignature(siteId)) notFound(); // not part of the signature skin
  const content = await loadPageContent<NewPatientsPageData>('new-patients', locale, siteId);
  const layout = await loadPageContent<PageLayoutConfig>('new-patients.layout', locale, siteId);

  if (!content) {
    notFound();
  }

  const { hero, introduction, whatToExpect, preparation, whatToBring, downloadForms, insurance, faq, cta } = content;
  const layoutOrder = new Map<string, number>(
    layout?.sections?.map((section, index) => [section.id, index]) || []
  );
  const useLayout = layoutOrder.size > 0;
  const isEnabled = (sectionId: string) => !useLayout || layoutOrder.has(sectionId);
  const sectionStyle = (sectionId: string) =>
    useLayout ? { order: layoutOrder.get(sectionId) ?? 0 } : undefined;

  // Same Q&A patients read, exposed to search and AI answer engines.
  const faqSchema = buildFaqSchema(faq?.items);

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
          badgeText={locale === 'en' ? 'New Visit' : '首次就诊'}
          image={hero.backgroundImage || undefined}
        />
      )}

      {/* Introduction */}
      {isEnabled('introduction') && (
        <section className="py-12 lg:py-16 bg-white" style={sectionStyle('introduction')} data-section="introduction">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <p className="text-lg text-gray-700 leading-relaxed mb-6 text-center">
              {introduction.text}
            </p>
            <div className="bg-gradient-to-br from-primary/10 to-backdrop-primary border-l-4 border-primary rounded-r-lg p-6">
              <p className="text-gray-800 font-medium flex items-start gap-3">
                <Icon name="Info" className="text-primary mt-0.5 flex-shrink-0" />
                {introduction.highlight}
              </p>
            </div>
          </div>
        </div>
        </section>
      )}

      {/* What to Expect Timeline */}
      {isEnabled('whatToExpect') && (
        <section
          className="py-16 lg:py-24 bg-gradient-to-br from-backdrop-secondary to-white"
          style={sectionStyle('whatToExpect')} data-section="whatToExpect"
        >
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-heading font-bold text-gray-900 mb-4">
                {whatToExpect.title}
              </h2>
              <p className="text-gray-600">
                {whatToExpect.subtitle}
              </p>
            </div>

            <div className="space-y-8">
              {whatToExpect.steps.map((step, index) => (
                <Card key={step.number} className="overflow-hidden">
                  <div className="flex items-start gap-6 p-6 lg:p-8">
                    {/* Step Number Circle */}
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark text-white flex items-center justify-center text-2xl font-bold">
                        {step.number}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Icon name={step.icon as any} className="text-primary" />
                          <h3 className="text-xl font-bold text-gray-900">
                            {step.title}
                          </h3>
                        </div>
                        <Badge variant="secondary" size="sm">{step.duration}</Badge>
                      </div>

                      <p className="text-gray-700 mb-4">
                        {step.description}
                      </p>

                      <ul className="space-y-2">
                        {step.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                            <Icon name="Check" className="text-primary mt-0.5 flex-shrink-0" size="sm" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-8 text-center">
              <div className="inline-block bg-primary/10 rounded-full px-6 py-3">
                <p className="font-semibold text-primary">{whatToExpect.totalDuration}</p>
              </div>
              <p className="text-sm text-gray-600 mt-4">{whatToExpect.note}</p>
            </div>
          </div>
        </div>
        </section>
      )}

      {/* How to Prepare */}
      {isEnabled('preparation') && (
        <section className="py-16 lg:py-24 bg-white" style={sectionStyle('preparation')} data-section="preparation">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-heading font-bold text-gray-900 mb-4">
                {preparation.title}
              </h2>
              <p className="text-gray-600">
                {preparation.subtitle}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {preparation.tips.map((tip, index) => (
                <Card 
                  key={index}
                  className={
                    tip.importance === 'important' 
                      ? 'ring-2 ring-primary/20 bg-gradient-to-br from-primary/5 to-transparent' 
                      : ''
                  }
                >
                  <CardHeader>
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Icon name={tip.icon as any} className="text-primary" />
                    </div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {tip.title}
                      {tip.importance === 'important' && (
                        <Badge variant="primary" size="sm">Important</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>{tip.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
        </section>
      )}

      {/* What to Bring */}
      {isEnabled('whatToBring') && (
        <section
          className="py-16 lg:py-24 bg-gradient-to-br from-primary/5 to-backdrop-primary"
          style={sectionStyle('whatToBring')} data-section="whatToBring"
        >
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-heading font-bold text-gray-900 mb-8 text-center">
              {whatToBring.title}
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              {whatToBring.items.map((item, index) => (
                <div 
                  key={index}
                  className="bg-white rounded-lg p-4 flex items-start gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon name={item.icon as any} className="text-primary" size="sm" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">{item.item}</h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </section>
      )}

      {/* Download Forms */}
      {isEnabled('forms') && (
        <section className="py-16 lg:py-24 bg-white" style={sectionStyle('forms')} data-section="forms">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-heading font-bold text-gray-900 mb-4">
                {downloadForms.title}
              </h2>
              <p className="text-gray-600 mb-2">
                {downloadForms.subtitle}
              </p>
              <p className="text-sm text-gray-500">{downloadForms.note}</p>
            </div>

            <div className="space-y-4">
              {downloadForms.forms.map((form, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between p-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon name="FileText" className="text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900">{form.name}</h4>
                          {form.required && (
                            <Badge variant="primary" size="sm">Required</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{form.description}</p>
                        <p className="text-xs text-gray-500">{form.pages}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="flex-shrink-0">
                      <Icon name="Download" size="sm" className="mr-2" />
                      Download
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
        </section>
      )}

      {/* Insurance & Payment */}
      {isEnabled('insurance') && (
        <section
          className="py-16 lg:py-24 bg-gradient-to-br from-backdrop-secondary to-white"
          style={sectionStyle('insurance')} data-section="insurance"
        >
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon name="CreditCard" className="text-primary" />
                  </div>
                  <CardTitle className="text-2xl">{insurance.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed mb-6">
                  {insurance.text}
                </p>

                <div className="bg-gradient-to-br from-primary/5 to-transparent rounded-xl p-6 mb-6">
                  <h4 className="font-semibold text-gray-900 mb-4">New Patient Pricing</h4>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700">Initial Visit (90 min)</span>
                    <span className="text-2xl font-bold text-primary">{insurance.pricing.initial}</span>
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-700">Follow-up Visits (60 min)</span>
                    <span className="text-xl font-semibold text-gray-900">{insurance.pricing.followUp}</span>
                  </div>
                  <p className="text-sm text-gray-600 border-t border-gray-200 pt-4">
                    {insurance.pricing.description}
                  </p>
                </div>

                <Button asChild variant="outline" className="w-full">
                  <Link href={insurance.link.url}>
                    {insurance.link.text}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        </section>
      )}

      {/* FAQ */}
      {isEnabled('faq') && (
        <section className="py-16 lg:py-24 bg-white" style={sectionStyle('faq')} data-section="faq">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-heading font-bold text-gray-900">
                {faq.title}
              </h2>
            </div>

            <Accordion
              items={faq.items.map((item, index) => ({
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

      {/* CTA Section */}
      {isEnabled('cta') && (
        <div style={sectionStyle('cta')} data-section="cta">
          <CTASection
            title={cta.title}
            subtitle={cta.description}
            primaryCta={cta.primaryCta}
            secondaryCta={cta.secondaryCta}
            variant={cta.variant || 'centered'}
            className="py-16"
          />
        </div>
      )}
      <PageBlocks siteId={siteId} locale={locale} content={content} layout={layout} />
    </main>
  );
}
