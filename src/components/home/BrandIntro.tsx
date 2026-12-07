import {useStore} from '../../context/StoreContext';
import {BrandMark} from '../brand/BrandMark';
import {Reveal} from '../ui/Reveal';

export function BrandIntro() {
  const {settings} = useStore();

  return (
    <section id="brand-intro" className="bg-ivory py-20 sm:py-24 lg:py-28">
      <div className="container-narrow text-center">
        <Reveal>
          <p className="eyebrow text-antique">The maison · Lahore</p>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="display-lg mx-auto mt-5 max-w-[22ch] text-balance">
            Every piece begins as a drawing, and ends as an heirloom.
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <div className="mx-auto mt-7 flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-champagne/50" />
            <span className="h-1 w-1 rotate-45 bg-champagne" />
            <span className="h-px w-10 bg-champagne/50" />
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="lede mx-auto mt-7 max-w-[58ch] text-pretty">
            Ashraf Jewellers is a family atelier on Main Shadman Market, working in 22K gold,
            certified diamonds and bridal sets that are weighed, priced and finished in front of you.
          </p>
        </Reveal>

        <Reveal delay={0.26}>
          <p className="mx-auto mt-4 max-w-[52ch] text-[13.5px] leading-relaxed text-softgrey">
            We do not chase seasons. We make fewer pieces, more carefully — and we keep the workshop
            open long after the sale.
          </p>
        </Reveal>

        <Reveal delay={0.32}>
          <div className="mt-10 flex flex-col items-center gap-4">
            <BrandMark variant="monogram" className="h-14 sm:h-16" />
            <p className="font-serif text-xl italic text-charcoal/60">{settings.heroWordmark}</p>
            <p className="text-[9.5px] tracking-[0.28em] uppercase text-softgrey">
              Shadman Market · Lahore
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
