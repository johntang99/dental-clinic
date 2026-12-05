import { Card, Icon } from '@/components/ui';
import { isSgLayout } from '@/lib/section-layouts';
import { BlockView } from '@/components/signature/Blocks';
import { SgEmbed, embedCtx, localeFrom } from './bridge';

export interface StatisticsSectionProps {
  variant?: 'horizontal-row' | 'grid-2x2' | 'vertical-cards' | 'inline-badges' | 'dark-band';
  title?: string;
  stats: Array<{ number: string; label: string; icon?: string }>;
  locale?: string;
}

/** Number tiles (case studies page). "dark-band" is the signature skin's stats row. */
export default function StatisticsSection({ variant = 'grid-2x2', title, stats, locale }: StatisticsSectionProps) {
  if (isSgLayout('stats', variant)) {
    return (
      <SgEmbed>
        <BlockView
          block={{ type: 'stats', items: stats.map((s) => ({ value: s.number, label: s.label })) }}
          ctx={embedCtx(localeFrom(locale))}
        />
      </SgEmbed>
    );
  }
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {title && (
            <div className="text-center mb-12">
              <h2 className="text-heading font-bold text-gray-900">{title}</h2>
            </div>
          )}
          <div
            className={
              variant === 'horizontal-row'
                ? 'grid sm:grid-cols-2 lg:grid-cols-4 gap-6'
                : variant === 'vertical-cards'
                  ? 'grid gap-4'
                  : variant === 'inline-badges'
                    ? 'flex flex-wrap justify-center gap-4'
                    : 'grid sm:grid-cols-2 lg:grid-cols-4 gap-6'
            }
          >
            {stats.map((stat, idx) => (
              <Card key={idx} className={`text-center p-6 ${variant === 'inline-badges' ? 'min-w-[180px]' : ''}`}>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Icon name={(stat.icon || 'award') as any} className="text-primary" />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
