// Single source of truth for business details shown across the site.
// NOTE: update CONTACT with the real phone / WhatsApp / email before going live.
export const CONTACT = {
  phone: '+91 98765 43210',
  phoneHref: 'tel:+919876543210',
  whatsappHref: 'https://wa.me/919876543210?text=Hi%20UrbanWash%2C%20I%20want%20to%20book%20a%20pickup',
  email: 'info@urbanwash.com',
  area: 'Nallasopara, Palghar',
  serviceRadius: '3 km',
};

// Fallback per-kg rates; live rates come from GET /api/pricing (admin-editable).
export const KG_SERVICES = [
  {
    id: 'wash-dry',
    name: 'Wash & Fold',
    short: 'Wash + Dry',
    price: 99,
    blurb: 'Everyday clothes machine-washed, tumble-dried and neatly folded.',
    features: ['Premium detergent & softener', 'Hygienic tumble dry', 'Neatly folded & packed'],
  },
  {
    id: 'wash-iron',
    name: 'Wash & Iron',
    short: 'Wash + Iron',
    price: 149,
    blurb: 'Washed, dried and steam-ironed — ready to wear straight from the bag.',
    features: ['Everything in Wash & Fold', 'Steam ironed, crisp finish', 'Hanger or fold, your choice'],
    popular: true,
  },
];

export const PIECE_CATALOG = [
  {
    id: 'clothing',
    label: 'Clothing',
    items: [
      { name: 'Shirt (Ironed)', price: 29 },
      { name: 'T-Shirt (Ironed)', price: 25 },
      { name: 'Pant/Trousers', price: 49 },
      { name: 'Jeans', price: 59 },
      { name: 'Kurta/Kurti', price: 49 },
      { name: 'Formal Blazer', price: 149 },
      { name: 'Saree - Normal', price: 99 },
      { name: 'Saree - Premium', price: 149 },
    ],
  },
  {
    id: 'household',
    label: 'Household',
    items: [
      { name: 'Bedsheet (Any size)', price: 99 },
      { name: 'Blanket (Single)', price: 149 },
      { name: 'Blanket (Double)', price: 199 },
      { name: 'Comforter / Quilt', price: 199 },
      { name: 'Pillow Cover', price: 19 },
      { name: 'Curtains', price: 149, unit: 'kg' },
    ],
  },
  {
    id: 'shoes',
    label: 'Shoe care',
    items: [
      { name: 'Normal Cleaning', price: 249, unit: 'pair' },
      { name: 'Premium Deep Clean', price: 349, unit: 'pair' },
      { name: 'White Sneaker Special', price: 399, unit: 'pair' },
    ],
  },
];

export const ORDER_STATUSES = [
  { key: 'pending', label: 'Order placed', short: 'Placed', desc: 'We have your request and will confirm the pickup.' },
  { key: 'picked-up', label: 'Picked up', short: 'Picked up', desc: 'Your laundry is on its way to our facility.' },
  { key: 'processing', label: 'Cleaning', short: 'Cleaning', desc: 'Being washed, dried and finished with care.' },
  { key: 'ready', label: 'Ready for delivery', short: 'Ready', desc: 'Cleaned, packed and ready to come back to you.' },
  { key: 'delivered', label: 'Delivered', short: 'Delivered', desc: 'Delivered. Pay by cash or UPI.' },
];

export const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  'picked-up': 'bg-sky-50 text-sky-800 ring-sky-200',
  processing: 'bg-violet-50 text-violet-800 ring-violet-200',
  ready: 'bg-teal-50 text-teal-800 ring-teal-200',
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

export const statusLabel = (s) =>
  s === 'cancelled' ? 'Cancelled' : ORDER_STATUSES.find((x) => x.key === s)?.label || s;

export const serviceLabel = (order) => {
  if (!order) return '';
  if (order.pricingMode === 'per-piece' || order.serviceType === 'per-piece') return 'Per piece';
  return KG_SERVICES.find((s) => s.id === order.serviceType)?.name || order.serviceType;
};

export const isActiveOrder = (o) => !['delivered', 'cancelled'].includes(o.status);

// Pickup windows offered in the booking flow (24h clock start hours).
export const PICKUP_SLOTS = [
  { start: 8, end: 10 },
  { start: 10, end: 12 },
  { start: 12, end: 14 },
  { start: 14, end: 16 },
  { start: 16, end: 18 },
  { start: 18, end: 20 },
];
