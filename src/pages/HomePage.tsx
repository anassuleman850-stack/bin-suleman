import {ChevronUp, Pencil} from 'lucide-react';
import {useState} from 'react';
import {GoldPriceTicker} from '../components/GoldPriceTicker';
import {BespokeSection} from '../components/home/BespokeSection';
import {BrandIntro} from '../components/home/BrandIntro';
import {BridalCampaign} from '../components/home/BridalCampaign';
import {Craftsmanship} from '../components/home/Craftsmanship';
import {FeaturedProducts} from '../components/home/FeaturedProducts';
import {Hero} from '../components/home/Hero';
import {Newsletter} from '../components/home/Newsletter';
import {ServicesSection} from '../components/home/ServicesSection';
import {SignatureCollections} from '../components/home/SignatureCollections';
import {SocialGallery} from '../components/home/SocialGallery';
import {StoreExperience} from '../components/home/StoreExperience';
import {useStore} from '../context/StoreContext';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onEditProduct: (productId: string) => void;
  onEditCollection: (collectionId: string) => void;
  onEditSection: (tab: 'rates' | 'collections' | 'editorial') => void;
}

export function HomePage({onNavigate, onEditCollection, onEditSection}: HomePageProps) {
  const {isAdmin} = useStore();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <>
      <Hero onNavigate={onNavigate} />
      <GoldPriceTicker />

      <BrandIntro />

      <SignatureCollections
        onSelectCollection={(slug) => onNavigate(`/collections/${slug}`)}
        onViewAll={() => onNavigate('/collections')}
        onEditCollection={isAdmin ? onEditCollection : undefined}
      />

      <FeaturedProducts onNavigate={onNavigate} />

      <BridalCampaign onNavigate={onNavigate} />

      <BespokeSection onNavigate={onNavigate} />

      <Craftsmanship onNavigate={onNavigate} />

      <ServicesSection onNavigate={onNavigate} />

      <StoreExperience />

      <SocialGallery />

      <Newsletter />

      {isAdmin && (
        <div className="fixed bottom-5 left-5 z-40">
          {editOpen && (
            <div className="mb-2 w-56 border border-hairline bg-pure p-2 shadow-[0_20px_45px_-25px_rgba(37,35,31,0.5)]">
              <p className="px-2.5 pb-2 pt-1 text-[9px] tracking-[0.22em] uppercase text-softgrey">
                Admin · this page
              </p>
              {[
                {label: 'Edit hero & images', action: () => onEditSection('editorial')},
                {label: 'Edit collections', action: () => onEditSection('collections')},
                {label: 'Gold rates & shipping', action: () => onEditSection('rates')},
                {label: 'Open dashboard', action: () => onNavigate('/admin')},
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setEditOpen(false);
                    item.action();
                  }}
                  className="block w-full px-2.5 py-2 text-left text-[11.5px] text-charcoal/80 transition-colors hover:bg-ivory hover:text-antique"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setEditOpen((prev) => !prev)}
            aria-expanded={editOpen}
            className="inline-flex h-10 items-center gap-2 border border-hairline bg-pure px-3.5 text-[10px] font-medium tracking-[0.16em] uppercase text-charcoal shadow-[0_14px_30px_-22px_rgba(37,35,31,0.6)] transition-colors hover:border-antique hover:text-antique"
          >
            <Pencil className="h-3 w-3" strokeWidth={1.6} />
            Edit page
            <ChevronUp
              className={`h-3 w-3 transition-transform ${editOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.6}
            />
          </button>
        </div>
      )}
    </>
  );
}
