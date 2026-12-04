// All site copy that is likely to change lives here.

export const CITY = 'Mumbai';

export const services = [
  {
    slug: 'wash-fold',
    icon: 'wash',
    name: 'Wash & Fold',
    line: 'Everyday clothes, machine washed, dried and folded.',
    detail:
      'Sorted by colour and fabric before washing, dried at the right heat, then folded and packed so they go straight into the cupboard.',
    items: ['T-shirts & shirts', 'Trousers & jeans', 'Innerwear & nightwear', 'Gym & sportswear', 'Kids’ clothes'],
  },
  {
    slug: 'wash-iron',
    icon: 'iron2',
    name: 'Wash & Iron',
    line: 'Washed, then steam pressed and ready to wear.',
    detail:
      'Everything from Wash & Fold, finished with a proper steam press. Shirts come back pressed and folded, or on hangers if you ask.',
    items: ['Office shirts', 'Kurtas', 'Formal trousers', 'School uniforms', 'Cotton dresses'],
  },
  {
    slug: 'steam-press',
    icon: 'iron3',
    name: 'Steam Press',
    line: 'Pressing only, for clothes that are already clean.',
    detail: 'For the pile that is washed but creased. We press, fold or hang, and bring it back.',
    items: ['Shirts & trousers', 'Sarees', 'Kurtas & dupattas', 'Bedsheets'],
  },
  {
    slug: 'dry-cleaning',
    icon: 'dryclean',
    name: 'Dry Cleaning',
    line: 'Solvent cleaning for fabrics that should not see water.',
    detail:
      'Checked piece by piece for stains, loose buttons and embellishments before cleaning. Returned on hangers with covers.',
    items: ['Suits & blazers', 'Sarees & lehengas', 'Silk & wool', 'Sherwanis', 'Coats & jackets'],
  },
  {
    slug: 'bedding',
    icon: 'tumble',
    name: 'Bedding & Home Linen',
    line: 'The big, heavy things a home machine struggles with.',
    detail: 'Washed in large-drum machines and dried fully through, so nothing comes back damp in the middle.',
    items: ['Bedsheets & pillow covers', 'Blankets & quilts', 'Comforters & duvets', 'Curtains', 'Sofa & cushion covers'],
  },
  {
    slug: 'delicates',
    icon: 'handwash',
    name: 'Delicates & Woollens',
    line: 'Gentle cycles, cool water, dried flat.',
    detail: 'Handled separately from the main wash, by the care label, with no high heat.',
    items: ['Sweaters & shawls', 'Lingerie', 'Chiffon & georgette', 'Embroidered pieces'],
  },
  {
    slug: 'stain-care',
    icon: 'bleach',
    name: 'Stain Treatment',
    line: 'Pre-treatment for marks that a normal wash will not lift.',
    detail: 'Tell us about the stain at pickup. We treat it before cleaning and tell you honestly if it will not come out.',
    items: ['Food & oil', 'Ink', 'Turmeric & curry', 'Collar & cuff marks'],
  },
  {
    slug: 'shoes',
    icon: 'shoe',
    name: 'Shoe & Bag Cleaning',
    line: 'Sneakers, canvas shoes and everyday bags, cleaned by hand.',
    detail: 'Cleaned by hand, inside and out, and dried naturally so the shape holds.',
    items: ['Sneakers', 'Canvas shoes', 'School bags', 'Backpacks'],
  },
];

export const steps = [
  { n: '01', title: 'Schedule a pickup', text: 'Choose a time that suits you. We come to your door.', status: 'Picked up · 14 pieces' },
  { n: '02', title: 'We tag and count', text: 'Every piece is counted and tagged in front of you, so nothing goes missing.', status: 'Tagged · No. 000114' },
  { n: '03', title: 'We clean with care', text: 'Sorted by fabric and colour, cleaned the way the label asks.', status: 'Washing · 40° cotton' },
  { n: '04', title: 'Back at your door', text: 'Folded, pressed or on hangers, usually within 24–48 hours.', status: 'Folded · 14 / 14 returned' },
];

// Answers only say what is already promised elsewhere on the site.
export const faqs = [
  {
    q: 'When is UrbanWash launching?',
    a: 'Soon, one Mumbai neighbourhood at a time. Everyone on the waitlist hears first, and the areas with the most sign-ups open first.',
  },
  {
    q: 'Which areas will you cover?',
    a: 'We are starting with a few neighbourhoods and growing from there. Tell us your area when you join the waitlist. It directly decides where we go next.',
  },
  {
    q: 'How does pickup work?',
    a: 'You choose a time and we collect from your door. Every piece is counted and tagged in front of you, and counted again when it comes back.',
  },
  {
    q: 'How long does it take?',
    a: 'Most orders are back at your door within 24–48 hours.',
  },
  {
    q: 'How much will it cost?',
    a: 'We will share our prices with everyone on the waitlist before we launch. Joining the waitlist is free and does not commit you to anything.',
  },
  {
    q: 'What if a stain will not come out?',
    a: 'We tell you before we start if a mark may not lift completely or a fabric is fragile, so there are no surprises.',
  },
  {
    q: 'What do you do with my details?',
    a: 'We only use them to tell you when UrbanWash launches near you. We never share them, and you can ask us to remove them at any time.',
  },
];

export const standards = [
  {
    title: 'Your clothes are never mixed with anyone else’s.',
    text: 'Each order is washed in its own load and tracked by tag from pickup to delivery.',
  },
  {
    title: 'We read the care label.',
    text: 'Water temperature, drying and pressing follow what the fabric needs, not what is quickest.',
  },
  {
    title: 'We count twice.',
    text: 'At pickup and again at delivery, with you, so you always know what came back.',
  },
  {
    title: 'We tell you before we try.',
    text: 'If a stain may not come out or a fabric is fragile, we say so before cleaning it.',
  },
];
