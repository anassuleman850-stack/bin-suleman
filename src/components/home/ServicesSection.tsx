import {ArrowRight, Gem, PenTool, Scale, Wrench} from 'lucide-react';
import {BUSINESS_PROFILE} from '../../lib/businessProfile';
import {Reveal} from '../ui/Reveal';

interface ServicesSectionProps {
  onNavigate: (path: string) => void;
}

const ICONS: Record<string, typeof Gem> = {
  'custom-design': PenTool,
  'jewellery-sales': Gem,
  'gold-buying-selling': Scale,
  'jewellery-repair': Wrench,
};

const ORDER = ['jewellery-sales', 'custom-design', 'gold-buying-selling', 'jewellery-repair'];

export function ServicesSection({onNavigate}: ServicesSectionProps) {
  const services = [...BUSINESS_PROFILE.services].sort(
    (a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)
  );

  return (
    <section className="bg-ivory py-20 sm:py-24" aria-labelledby="services-heading">
      <div className="container-editorial">
        <div className="flex flex-col gap-5 border-t border-hairline pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-antique">Our services</p>
            <h2 id="services-heading" className="display-md mt-2">
              Beyond the counter
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="link-line self-start text-charcoal sm:self-auto"
          >
            All services &amp; gold rates
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = ICONS[service.id] ?? Gem;
            return (
              <Reveal key={service.id} delay={index * 0.07}>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="group flex h-full w-full flex-col items-start border-t border-charcoal/15 pt-5 text-left"
                >
                  <Icon className="h-5 w-5 text-antique" strokeWidth={1.2} />
                  <h3 className="mt-4 font-serif text-xl leading-snug text-charcoal">{service.title}</h3>
                  <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-softgrey">
                    {service.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[9.5px] font-medium tracking-[0.2em] uppercase text-charcoal/70 transition-colors group-hover:text-antique">
                    Explore
                    <ArrowRight className="h-3 w-3 transition-transform duration-500 ease-editorial group-hover:translate-x-1" strokeWidth={1.5} />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
