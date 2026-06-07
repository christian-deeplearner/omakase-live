export const storeContent = {
  brand: {
    name: 'Omakase',
    glyph: 'お任せ',
    tagline: 'Leave it to us.',
    secondary: 'The chef’s selection.',
  },

  hero: {
    headline: 'Chosen for you. Made to keep.',
    sub: 'Curated essentials, chosen for you. Considered and built to last.',
    cta: 'See the selection',
    note: 'お任せ — leave it to the house to choose.',
  },

  collectionsIndex: {
    eyebrow: 'The collections',
    title: 'Six lines, one hand.',
    description:
      'Each line is a way of working a cloth. Pick a line, or let us pick for you.',
  },

  position: {
    eyebrow: 'On the house',
    title: 'Leave it to us.',
    paragraphs: [
      'Omakase means you leave the choosing to the house. We read the room, we read the cloth, and we set the table.',
      'We keep the line short on purpose. Fewer pieces, each one decided, nothing here to pad a page.',
      'We say what a thing is and what it is made of. No claims it cannot keep, no words that mean nothing.',
      'The work is in the make. Honest cloth, true cuts, finished to the edge, built to be worn for years.',
      'When a piece is gone, it is gone. We would rather make it once and make it right.',
    ],
    signoff: 'お任せ',
  },

  pdp: {
    materialsLabel: 'Materials',
    detailsLabel: 'Details',
    ratingLabel: 'Rating',
    reviewsLabel: 'reviews',
    addToCart: 'Add to cart',
    limitedLabel: 'Limited',
    editionLabel: 'Edition',
    dropLabel: 'Drop',
    soldOut: 'Out',
    inStock: 'In stock',
    backToCollection: 'Back to the line',
  },

  cart: {
    title: 'Your selection',
    empty: 'Nothing chosen yet.',
    emptyCta: 'See the selection',
    subtotalLabel: 'Subtotal',
    totalLabel: 'Total',
    qtyLabel: 'Qty',
    removeLabel: 'Remove',
    checkoutCta: 'Checkout',
    note: 'Prices in USD. A fictional label — no charge is made.',
  },

  checkout: {
    title: 'Checkout',
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    summaryLabel: 'Summary',
    submitCta: 'Place order',
    note: 'A fictional label. No payment is taken and no goods ship.',
  },

  confirmation: {
    title: 'Order placed.',
    body: 'Thank you. Your selection is recorded below.',
    referenceLabel: 'Reference',
    totalLabel: 'Total',
    continueCta: 'Back to the selection',
  },

  footer: {
    listTitle: 'Join the list.',
    listBody: 'Word before a drop. Nothing else.',
    notifyCta: 'Notify me',
    emailPlaceholder: 'you@example.com',
    rights: '© Omakase. A fictional label. No real products, no real data.',
    links: [
      { label: 'Collections', href: '/collections' },
      { label: 'On the house', href: '/position' },
    ],
  },
} as const;
