/**
 * Central configuration. Everything business-specific lives here so it can be
 * swapped for WordPress options / ACF fields later without touching components.
 * Source of every value: https://gflelectrical.com (checked 10 Dec 2026) unless marked PROTOTYPE.
 */
export const CONFIG = {
  business: {
    name: 'GFL Electrical Ltd',
    phoneDisplay: '07742 427864',
    phoneHref: 'tel:07742427864',
    phone2Display: '020 3774 5604',
    phone2Href: 'tel:02037745604',
    email: 'info@gflelectrical.com',
    address: '120 Skeltons Lane, London E10 5DF',
    hours: 'Open every day: 24 hours',
    companyNo: '14687845'
  },

  /** Services. (The prototype deliberately contains no links to the live site; add each service's production URL here when integrating.) */
  services: [
    { id: 'emergency', label: 'Electrical emergency', short: 'Emergency electrician', emergency: true },
    { id: 'eicr', label: 'EICR certificate', short: 'EICR testing' },
    { id: 'rewire', label: 'House rewiring', short: 'House rewiring' },
    { id: 'fusebox', label: 'Fuse box replacement', short: 'Fuse box replacement' },
    { id: 'ev', label: 'EV charger installation', short: 'EV charger installation' },
    { id: 'lighting', label: 'Lighting and sockets', short: 'Lighting & sockets' },
    { id: 'commercial', label: 'Commercial electrical work', short: 'Commercial electrical' },
    { id: 'other', label: 'Other electrical work', short: 'Other electrical work' }
  ],

  /** Postcode districts treated as "listed coverage". PROTOTYPE: derived from the ten area pages on the live site; confirm with the client. */
  coverage: {
    areas: [
      { name: 'Leyton', districts: ['E10', 'E11'] },
      { name: 'Walthamstow', districts: ['E17'] },
      { name: 'Hackney', districts: ['E5', 'E8', 'E9', 'N16'] },
      { name: 'Waltham Forest', districts: ['E4', 'E10', 'E11', 'E17', 'IG8'] },
      { name: 'Stratford', districts: ['E15', 'E20'] },
      { name: 'Ilford', districts: ['IG1', 'IG2', 'IG3', 'IG4', 'IG5', 'IG6'] },
      { name: 'Wanstead', districts: ['E11', 'E12'] },
      { name: 'Newham', districts: ['E6', 'E7', 'E12', 'E13', 'E15', 'E16'] },
      { name: 'Tower Hamlets', districts: ['E1', 'E2', 'E3', 'E14'] },
      { name: 'Haringey', districts: ['N4', 'N8', 'N15', 'N17', 'N22'] }
    ]
  },

  /**
   * Estimator pricing. All ranges are the editorial guide ranges published on the live site
   * (eicr-cost-uk, house-rewire-cost-uk, ev-charger-installation-cost, landlord-electrical-safety-certificate-cost).
   * They are NOT company quotations. Fuse box ranges are PROTOTYPE values: the live site publishes only "~£500+".
   * Set `approved:false` on a service to make the estimator show "contact us" instead of a number.
   */
  pricing: {
    eicr: {
      approved: true,
      source: 'Published EICR cost guide (2026)',
      bySize: { studio: [100, 180], two: [150, 250], three: [150, 250], four: [250, 350], five: [250, 350], commercial: null },
      circuitsNote: 'Larger numbers of circuits take longer to test.'
    },
    rewire: {
      approved: true,
      source: 'Published house rewire cost guide (2026)',
      full: { studio: [3200, 4800], two: [4000, 5500], three: [4500, 8000], four: [6000, 9500], five: [10000, 16000], commercial: null },
      partialFactor: [0.3, 0.6],
      occupiedUplift: [0, 0.1],
      excludes: 'Making good and redecorating are usually extra.'
    },
    fusebox: {
      approved: true,
      prototype: true,
      source: 'PROTOTYPE values. The live guides only state "~£500+" for a new consumer unit.',
      base: [500, 900],
      perCircuitAbove: 10, extraPerCircuit: [20, 40]
    },
    ev: {
      approved: true,
      source: 'Published EV charger installation cost guide (2026)',
      newInstall: [700, 1200],
      existingCharger: [350, 700],
      cableDistance: { short: [0, 0], medium: [100, 250], long: [250, 600], unsure: [0, 300] }
    }
  },

  disclaimer: "This estimate is indicative only and is not a formal quotation. Final costs depend on the property's condition, installation requirements and an assessment by a qualified electrician.",

  prototype: {
    demo: true,
    /** Future production endpoint. Leave empty in the prototype: nothing is ever transmitted. Never put secrets here. */
    submitEndpoint: '',
    storageKey: 'gfl-demo-quote'
  }
};
