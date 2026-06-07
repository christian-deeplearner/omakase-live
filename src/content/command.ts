export const commandContent = {
  brand: {
    name: 'Omakase',
    glyph: 'お任せ',
    label: 'Command',
    subtitle: 'The house, from the back.',
  },

  honestyBadge: 'LIVE · FAKE DATA',

  login: {
    title: 'Command',
    subtitle: 'For the house only.',
    emailLabel: 'Email',
    emailPlaceholder: 'operator@omakase.jp',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    submitCta: 'Enter',
    hint: 'Demo · operator@omakase.jp / omakase',
  },

  nav: [
    { label: 'Overview', href: '/command' },
    { label: 'Orders', href: '/command/orders' },
    { label: 'Products', href: '/command/products' },
    { label: 'Customers', href: '/command/customers' },
  ],

  signOut: 'Sign out',

  kpi: {
    revenue: 'Revenue',
    orderCount: 'Orders',
    avgOrderValue: 'Average order',
    unitsSold: 'Units sold',
    activeCustomers: 'Customers',
    lowStockCount: 'Low stock',
    revenueByDay: 'Revenue, last 14 days',
    ordersByCollection: 'Orders by line',
  },

  table: {
    searchPlaceholder: 'Find an order',
    empty: 'No orders to show.',
    columns: {
      reference: 'Reference',
      customer: 'Customer',
      status: 'Status',
      items: 'Items',
      total: 'Total',
      placedAt: 'Placed',
      channel: 'Channel',
    },
    rowsLabel: 'orders',
  },

  status: {
    placed: 'Placed',
    paid: 'Paid',
    fulfilled: 'Fulfilled',
    shipped: 'Shipped',
    cancelled: 'Cancelled',
  },

  agents: {
    title: 'On the floor',
    description:
      'Standing notes the house keeps. Read-only, for the operator.',
    items: [
      {
        name: 'Stock watch',
        note: 'Flags any line under ten on hand so a reorder can be set.',
      },
      {
        name: 'Drop ledger',
        note: 'Tracks the numbered Kuro runs and what remains of each edition.',
      },
      {
        name: 'Order desk',
        note: 'Reads new orders as they land and sorts them newest first.',
      },
    ],
  },
} as const;
