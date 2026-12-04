import {IMG_BRIDAL, IMG_CRAFT, IMG_DIAMOND, IMG_GOLD, IMG_HERO, IMG_LIFESTYLE} from './seedData';

export const BUSINESS_PROFILE = {
  brandName: 'ASHRAF JEWELLERS',
  shortMark: 'ashraf.',
  tagline: 'A Legacy of Elegance. A Symbol of Excellence.',
  storyLine: 'Ashraf Jewellers — Where Every Creation Tells a Story.',
  cityLabel: 'LAHORE · PAKISTAN',
  address: '55 Main Shadman Market, Lahore, Pakistan',
  phoneDisplay: '0322 5071111',
  phoneTel: '+923225071111',
  whatsappDigits: '923225071111',
  whatsappUrl: 'https://wa.me/923225071111',
  facebookUrl: 'https://www.facebook.com/AshrafJewellers/',
  mapsUrl: 'https://share.google/sRYmVTj7s82OZs7jo',
  aboutLead:
    'Ashraf Jewellers is a destination for timeless beauty, refined elegance, and exceptional jewellery craftsmanship.',
  aboutParagraphs: [
    'We bring together the beauty of traditional jewellery artistry and the sophistication of contemporary designs. From exquisite gold creations and breathtaking bridal collections to elegant diamond jewellery, every piece represents our appreciation for beauty, detail, and timeless style.',
    "Our collections include gold rings, bangles, necklaces, earrings, bridal jewellery, and diamond creations, thoughtfully selected to complement life's most precious occasions.",
    'Beyond jewellery, we offer custom jewellery design, jewellery sales, gold buying and selling, and jewellery repair services, providing customers with a complete jewellery experience.',
    'At Ashraf Jewellers, we believe jewellery is more than an ornament — it is a reflection of memories, emotions, individuality, and timeless elegance.',
  ],
  mission:
    'To offer beautiful jewellery, personalized services, and a memorable customer experience through attention to design, detail, and craftsmanship.',
  vision:
    'To establish Ashraf Jewellers as a distinguished jewellery destination, recognized for timeless designs, customer relationships, and a lasting commitment to excellence.',
  whyChooseUs: [
    'A diverse range of jewellery collections.',
    'Traditional and contemporary designs.',
    'Custom jewellery design services.',
    'Gold buying and selling.',
    'Jewellery repair services.',
    'Personalized customer assistance.',
  ],
  services: [
    {
      id: 'custom-design',
      title: 'Custom Jewellery Design',
      description: 'Personalized jewellery designs created around your preferences and ideas.',
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'jewellery-sales',
      title: 'Jewellery Sales',
      description: 'Explore our selection of gold, bridal and diamond jewellery.',
      imageUrl: IMG_GOLD,
    },
    {
      id: 'gold-buying-selling',
      title: 'Gold Buying & Selling',
      description:
        'Gold buying and selling services with pricing confirmed at the time of transaction.',
      imageUrl: IMG_HERO,
    },
    {
      id: 'jewellery-repair',
      title: 'Jewellery Repair',
      description: 'Jewellery repair services to help restore and maintain your treasured pieces.',
      imageUrl: IMG_LIFESTYLE,
    },
  ],
  collectionHighlights: [
    {
      id: 'gold-jewellery',
      title: 'Gold Jewellery',
      description: 'Timeless gold creations for every occasion.',
      path: '/collections/gold',
      imageUrl: IMG_GOLD,
    },
    {
      id: 'bridal-jewellery',
      title: 'Bridal Jewellery',
      description: 'Elegant designs for unforgettable celebrations.',
      path: '/collections/bridal',
      imageUrl: IMG_BRIDAL,
    },
    {
      id: 'gold-rings',
      title: 'Gold Rings',
      description: 'Beautiful details with timeless appeal.',
      path: '/collections/gold?category=rings',
      imageUrl: IMG_GOLD,
    },
    {
      id: 'gold-bangles',
      title: 'Gold Bangles',
      description: 'Classic elegance with distinctive designs.',
      path: '/collections/gold?category=bangles',
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'necklaces',
      title: 'Necklaces',
      description: 'Statement pieces that define sophistication.',
      path: '/collections/gold?category=necklaces',
      imageUrl: IMG_HERO,
    },
    {
      id: 'earrings',
      title: 'Earrings',
      description: 'Refined finishing touches for every look.',
      path: '/collections/diamond?category=earrings',
      imageUrl: IMG_LIFESTYLE,
    },
    {
      id: 'diamond-jewellery',
      title: 'Diamond Jewellery',
      description: 'Brilliance and elegance in every detail.',
      path: '/collections/diamond',
      imageUrl: IMG_DIAMOND,
    },
  ],
};
