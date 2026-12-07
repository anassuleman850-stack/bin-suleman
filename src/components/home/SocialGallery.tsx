import {Instagram} from 'lucide-react';
import {BRAND} from '../../lib/brand';
import {SOCIAL_TILES} from '../../lib/images';
import {Reveal} from '../ui/Reveal';

export function SocialGallery() {
  return (
    <section className="bg-ivory py-20 sm:py-24" aria-labelledby="social-heading">
      <div className="container-editorial">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="eyebrow text-antique">Instagram</p>
          <h2 id="social-heading" className="display-md">
            The world of Ashraf
          </h2>
          <a
            href={BRAND.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View the Ashraf Jewellers social gallery"
            className="link-line text-charcoal"
          >
            {BRAND.socialHandle}
            <Instagram className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-3 gap-1.5 sm:gap-2 lg:grid-cols-6">
          {SOCIAL_TILES.map((tile, index) => (
            <Reveal key={tile.src} delay={index * 0.04}>
              <a
                href={BRAND.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${tile.alt} — view on social`}
                className="group relative block aspect-square overflow-hidden bg-[#efece5]"
              >
                <img
                  src={tile.src}
                  alt={tile.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[1100ms] ease-editorial group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-charcoal/45 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <Instagram className="h-5 w-5 text-ivory" strokeWidth={1.3} />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
