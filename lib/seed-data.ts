import type {
  Address,
  Brand,
  Category,
  Coupon,
  Order,
  Review,
} from './types';

export { INITIAL_PRODUCTS } from './catalog-products';

export const CATEGORIES: Category[] = [
  {
    id: 'cat-stuffed',
    name: 'Stuffed Toys',
    slug: 'stuffed-toys',
    image: '/assets/vardora/cat-stuffed-toys.png',
    description: 'Ultra-soft plush companions made for bedtime cuddles and imaginative adventures.',
  },
  {
    id: 'cat-blocks',
    name: 'Building Blocks',
    slug: 'building-blocks',
    image: '/assets/vardora/cat-building-blocks.png',
    description: 'Colorful interlocking and solid wood sets that build spatial skills and creativity.',
  },
  {
    id: 'cat-rc',
    name: 'Remote Control',
    slug: 'remote-control',
    image: '/assets/vardora/cat-remote-control.png',
    description: 'All-terrain monster trucks, drift racers, and smart programmable robots.',
  },
  {
    id: 'cat-wooden',
    name: 'Wooden Toys',
    slug: 'wooden-toys',
    image: '/assets/vardora/cat-wooden-toys.png',
    description: 'Heirloom-quality Montessori toys finished with child-safe non-toxic paints.',
  },
  {
    id: 'cat-arts',
    name: 'Arts & Crafts',
    slug: 'arts-crafts',
    image: '/assets/vardora/cat-arts-crafts.png',
    description: 'Complete drawing, painting, and sculpting kits for budding young artists.',
  },
  {
    id: 'cat-baby',
    name: 'Baby Toys',
    slug: 'baby-toys',
    image: '/assets/vardora/cat-baby-toys.png',
    description: 'Gentle sensory rattles, teethers, and discovery toys for little hands.',
  },
  {
    id: 'cat-puzzles',
    name: 'Puzzles & Games',
    slug: 'puzzles-games',
    image: '/assets/vardora/cat-puzzles-games.png',
    description: 'Family board games and richly illustrated jigsaw puzzles for every skill level.',
  },
  {
    id: 'cat-action',
    name: 'Action Figures',
    slug: 'action-figures',
    image: '/assets/vardora/cat-action-figures.png',
    description: 'Roaring dinosaurs, heroic figures, and adventure playsets ready for storytelling.',
  },
];

export const BRANDS: Brand[] = [
  {
    id: 'brand-lego',
    name: 'LEGO',
    slug: 'lego',
    logo: '/assets/vardora/brand-lego.png',
    tagline: 'Endless brick building adventures.',
  },
  {
    id: 'brand-fisher-price',
    name: 'Fisher-Price',
    slug: 'fisher-price',
    logo: '/assets/vardora/brand-fisher-price.png',
    tagline: 'Trusted early learning favorites.',
  },
  {
    id: 'brand-hot-wheels',
    name: 'Hot Wheels',
    slug: 'hot-wheels',
    logo: '/assets/vardora/brand-hot-wheels.png',
    tagline: 'High-speed racing thrills.',
  },
  {
    id: 'brand-nerf',
    name: 'Nerf',
    slug: 'nerf',
    logo: '/assets/vardora/brand-nerf.png',
    tagline: 'Active outdoor foam play.',
  },
  {
    id: 'brand-barbie',
    name: 'Barbie',
    slug: 'barbie',
    logo: '/assets/vardora/brand-barbie.png',
    tagline: 'Inspiring boundless storytelling.',
  },
  {
    id: 'brand-play-doh',
    name: 'Play-Doh',
    slug: 'play-doh',
    logo: '/assets/vardora/brand-play-doh.png',
    tagline: 'Shape, squish, and imagine.',
  },
  {
    id: 'brand-vtech',
    name: 'VTech',
    slug: 'vtech',
    logo: '/assets/vardora/brand-vtech.png',
    tagline: 'Smart interactive learning tech.',
  },
  {
    id: 'brand-little-people',
    name: 'Little People',
    slug: 'little-people',
    logo: '/assets/vardora/brand-little-people.png',
    tagline: 'Big discoveries for tiny hands.',
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'TOYS',
    type: 'percent',
    value: 10,
    minOrder: 0,
    description: '10% off your first order',
    active: true,
  },
  {
    code: 'VARDORA20',
    type: 'percent',
    value: 20,
    minOrder: 2999,
    description: '20% off orders over ₹2,999',
    active: true,
  },
  {
    code: 'SAVE500',
    type: 'fixed',
    value: 500,
    minOrder: 4999,
    description: '₹500 off orders over ₹4,999',
    active: true,
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-cute-teddy-bear',
    author: 'Priya S.',
    rating: 5,
    title: 'Softest bear we have ever owned',
    comment: 'Bought this for my daughter’s 2nd birthday and she carries it everywhere. Stitching is super durable even after washing.',
    date: '2026-11-18',
    verified: true,
  },
  {
    id: 'rev-2',
    productId: 'prod-cute-teddy-bear',
    author: 'Daniel M.',
    rating: 5,
    title: 'Fast shipping and gorgeous packaging',
    comment: 'Arrived in two days looking like a boutique gift straight out of the box. Worth every rupee.',
    date: '2026-11-04',
    verified: true,
  },
  {
    id: 'rev-3',
    productId: 'prod-rc-car',
    author: 'Arjun K.',
    rating: 5,
    title: 'Handles grass and gravel effortlessly',
    comment: 'My 7-year-old has barely put the controller down since Saturday. USB-C charging is a huge bonus.',
    date: '2026-11-22',
    verified: true,
  },
  {
    id: 'rev-4',
    productId: 'prod-building-blocks',
    author: 'Hannah L.',
    rating: 5,
    title: 'Zero splinters and bright cheerful colors',
    comment: 'The wooden castle pieces feel substantial and warm in hand. Keeps both kids busy every afternoon.',
    date: '2026-10-29',
    verified: true,
  },
  {
    id: 'rev-5',
    productId: 'prod-kids-art-set',
    author: 'Mei T.',
    rating: 5,
    title: 'Everything stays organized',
    comment: 'Finally an art kit where markers and pastels actually snap back into their spots for travel.',
    date: '2026-12-01',
    verified: true,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'VRD-1042',
    userId: 'demo-customer',
    customerName: 'Maya Patel',
    customerEmail: 'maya@example.com',
    items: [
      {
        productId: 'prod-cute-teddy-bear',
        name: 'Cute Teddy Bear',
        image: '/assets/vardora/prod-teddy-bear.png',
        price: 1299,
        quantity: 1,
      },
      {
        productId: 'prod-building-blocks',
        name: 'Building Blocks',
        image: '/assets/vardora/prod-building-blocks.png',
        price: 1199,
        quantity: 1,
      },
    ],
    shippingAddress: {
      label: 'Home',
      fullName: 'Maya Patel',
      phone: '+91 98201 55148',
      street: '42 Linking Road, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400050',
      country: 'India',
    },
    subtotal: 2498,
    discount: 250,
    couponCode: 'TOYS',
    shippingFee: 0,
    total: 2248,
    paymentMethod: 'card',
    paymentStatus: 'Paid',
    status: 'Shipped',
    createdAt: '2026-12-16T10:25:00.000Z',
    estimatedDelivery: 'Dec 23, 2026',
    trackingNumber: 'TRK-8820419-VRD',
  },
  {
    id: 'VRD-1038',
    userId: 'demo-customer',
    customerName: 'Maya Patel',
    customerEmail: 'maya@example.com',
    items: [
      {
        productId: 'prod-rc-car',
        name: 'Remote Control Car',
        image: '/assets/vardora/prod-rc-car.png',
        price: 1599,
        quantity: 1,
      },
    ],
    shippingAddress: {
      label: 'Home',
      fullName: 'Maya Patel',
      phone: '+91 98201 55148',
      street: '42 Linking Road, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400050',
      country: 'India',
    },
    subtotal: 1599,
    discount: 0,
    shippingFee: 99,
    total: 1698,
    paymentMethod: 'paypal',
    paymentStatus: 'Paid',
    status: 'Delivered',
    createdAt: '2026-12-08T15:40:00.000Z',
    estimatedDelivery: 'Dec 12, 2026',
    trackingNumber: 'TRK-8793310-VRD',
  },
  {
    id: 'VRD-1045',
    userId: 'guest-buyer-1',
    customerName: 'Arjun Sharma',
    customerEmail: 'arjun.s@example.com',
    items: [
      {
        productId: 'prod-smart-bot',
        name: 'Astro Smart Robot',
        image: '/assets/vardora/promo-robot.png',
        price: 1799,
        quantity: 1,
      },
      {
        productId: 'prod-trex-explorer',
        name: 'Rex Adventure Dinosaur',
        image: '/assets/vardora/promo-dinosaur.png',
        price: 1399,
        quantity: 1,
      },
    ],
    shippingAddress: {
      label: 'Home',
      fullName: 'Arjun Sharma',
      phone: '+91 98110 77290',
      street: '19 Indiranagar 100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India',
    },
    subtotal: 3198,
    discount: 0,
    shippingFee: 0,
    total: 3198,
    paymentMethod: 'card',
    paymentStatus: 'Paid',
    status: 'Processing',
    createdAt: '2026-12-20T09:12:00.000Z',
    estimatedDelivery: 'Dec 27, 2026',
    trackingNumber: 'TRK-8841205-VRD',
  },
];

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-demo-1',
    userId: 'demo-customer',
    label: 'Home',
    fullName: 'Maya Patel',
    phone: '+91 98201 55148',
    street: '42 Linking Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
    country: 'India',
    isDefault: true,
  },
];

export const POLICY_PAGES: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  about: {
    title: 'About VARDORA',
    subtitle: 'Play. Learn. Grow. Since day one, we have crafted a warmer, safer toy shop for curious kids and thoughtful parents.',
    sections: [
      {
        heading: 'Our Mission',
        body: 'Every toy inside VARDORA is hand-selected for durability, joyful aesthetics, and developmental value. We believe childhood memories deserve heirloom-grade materials rather than throwaway plastic.',
      },
      {
        heading: 'Safety First, Always',
        body: 'We partner exclusively with certified makers who meet or exceed ASTM F963, EN71, and CPSIA testing benchmarks — using water-based non-toxic finishes and child-safe fasteners across our collection.',
      },
      {
        heading: 'Designed for Families',
        body: 'Whether you are celebrating a first birthday or sparking a love for robotics, our age-guided catalog makes discovering the right gift effortless.',
      },
    ],
  },
  'shipping-policy': {
    title: 'Shipping Policy',
    subtitle: 'Fast, protective doorstep delivery across every milestone and birthday surprise.',
    sections: [
      {
        heading: 'Free Standard Shipping Over ₹1,999',
        body: 'Orders with a subtotal of ₹1,999 or more automatically unlock complimentary standard shipping (3–5 business days). Orders under ₹1,999 ship at a flat ₹99 rate.',
      },
      {
        heading: 'Dispatch & Gift-Ready Packaging',
        body: 'Orders placed before 2:00 PM ship the same business day inside reinforced, crush-resistant kraft cartons so gift boxes arrive spotless.',
      },
      {
        heading: 'Real-Time Order Tracking',
        body: 'Every shipment includes a VARDORA Order ID (for example, VRD-1042) you can check anytime on our Track Your Order page.',
      },
    ],
  },
  'return-policy': {
    title: 'Return & Refund Policy',
    subtitle: 'Simple, stress-free returns within 30 days of delivery.',
    sections: [
      {
        heading: '30-Day Easy Returns',
        body: 'If a toy is not the perfect fit, return it unused in its original packaging within 30 days for a full refund or instant store exchange.',
      },
      {
        heading: 'Damaged or Missing Pieces',
        body: 'Contact our care team within 7 days of arrival with your order number and we will dispatch a free replacement part or brand-new toy right away.',
      },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    subtitle: 'We respect your family’s privacy and keep your store preferences secure.',
    sections: [
      {
        heading: 'Local Demo Storage Notice',
        body: 'This storefront runs completely in your browser using local storage to save your cart, wishlist, shipping addresses, demo orders, and account sessions. No personal data or card numbers leave your device.',
      },
      {
        heading: 'No Unwanted Marketing',
        body: 'We never sell, rent, or trade family contact details with third-party advertisers.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Clear, parent-friendly terms governing purchases on VARDORA Kids Toy Shop.',
    sections: [
      {
        heading: 'Pricing & Promotions',
        body: 'All prices are listed in Indian Rupees (INR / ₹). Promotional coupons such as TOYS (10% off), VARDORA20 (20% off ₹2,999+), and SAVE500 (₹500 off ₹4,999+) apply before shipping fees and may not be stacked.',
      },
      {
        heading: 'Age Guidance & Supervision',
        body: 'Always observe recommended age labels printed on product pages and packaging before gifting toys to children under 3 years old.',
      },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    subtitle: 'Quick answers about shipping, coupons, safety, and returns.',
    sections: [
      {
        heading: 'What coupon code gives me 10% off my first order?',
        body: 'Use code TOYS at checkout or inside the shopping cart drawer to save 10% immediately. For orders over ₹2,999, code VARDORA20 saves 20%.',
      },
      {
        heading: 'How can I track my order?',
        body: 'Open Track Your Order from the footer and enter your Order ID (try VRD-1042, VRD-1038, or VRD-1045 to preview live tracking).',
      },
      {
        heading: 'Are your wooden toys safe for toddlers?',
        body: 'Yes — all VARDORA wooden toys use rounded splinter-free edges and certified water-based non-toxic stains.',
      },
    ],
  },
  help: {
    title: 'Help Center',
    subtitle: 'Our toy specialists are happy to guide your gift search or order question.',
    sections: [
      {
        heading: 'Choosing the Right Age Group',
        body: 'Browse by 0–2 Years for gentle sensory discovery, 3–5 Years for building & pretend play, 6–8 Years for RC vehicles & STEM robotics, and 9+ Years for complex puzzles and family games.',
      },
      {
        heading: 'Order Modifications',
        body: 'Orders in Processing status can be updated or cancelled directly by contacting our care team with your Order ID.',
      },
    ],
  },
  careers: {
    title: 'Careers at VARDORA',
    subtitle: 'Help us craft magical childhood moments.',
    sections: [
      {
        heading: 'Open Craft & Retail Roles',
        body: 'We welcome passionate product curators, toy safety engineers, illustrators, and customer care advocates who believe in thoughtful play.',
      },
    ],
  },
  blog: {
    title: 'The VARDORA Play Journal',
    subtitle: 'Guides on Montessori playrooms, screen-free weekends, and thoughtful gifting.',
    sections: [
      {
        heading: 'Why Wooden Blocks Never Go Out of Style',
        body: 'Unlike single-function flashing gadgets, open-ended blocks grow right alongside your child — becoming towering castles at age 3 and balanced physics bridges at age 7.',
      },
      {
        heading: 'Top 5 Screen-Free Travel Toys',
        body: 'A compact 128-piece art case, plush bedtime companion, and wooden latch cube transform long flights and road trips into calm, joyful journeys.',
      },
    ],
  },
  press: {
    title: 'Press & Media',
    subtitle: 'Brand assets and story inquiries for VARDORA Kids Toy Shop.',
    sections: [
      {
        heading: 'Media Kit Inquiries',
        body: 'Reach our press desk via the Contact Us page for high-resolution product photography, founder interviews, and seasonal gift guide features.',
      },
    ],
  },
  partner: {
    title: 'Partner With Us',
    subtitle: 'Independent toy makers and Montessori studios are welcome.',
    sections: [
      {
        heading: 'Curated Maker Program',
        body: 'If your studio crafts safe, heirloom-quality children’s toys, share your catalog and safety certifications through our contact form.',
      },
    ],
  },
  sustainability: {
    title: 'Sustainability',
    subtitle: 'Protecting the world our kids are growing up in.',
    sections: [
      {
        heading: 'Responsible Timber & Packaging',
        body: 'Over 80% of our wooden collection sources FSC-certified timber, and every parcel ships in 100% recyclable paper tape and kraft boxes.',
      },
    ],
  },
  'gift-cards': {
    title: 'VARDORA Gift Cards',
    subtitle: 'Let little explorers choose their very own dream toy.',
    sections: [
      {
        heading: 'Instant Promotional Savings',
        body: 'Use coupon codes TOYS (10% off), VARDORA20 (20% off ₹2,999+), or SAVE500 (₹500 off ₹4,999+) on any order right now in our cart and checkout.',
      },
    ],
  },
};

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;
