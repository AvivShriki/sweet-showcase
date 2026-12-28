/**
 * Product data.
 *
 * Everything the page renders comes from here, so a second product — or more
 * colours for this one — is a data change, never a markup change.
 *
 * Nothing in this file states a specification, a capacity, a nicotine figure
 * or any performance or health claim. The photographs are the only factual
 * material available, so the copy stays descriptive of what can be seen.
 */

export const product = {
  id: 'sweet-device',

  // Placeholder until the real retail name is supplied.
  name: 'SWEET',
  tagline: 'Designed to be looked at',

  description:
    'A pocket-sized device with a metal mouthpiece, a lit display on one face ' +
    'and a woven panel on the other. Turn it over and it is a different ' +
    'object. Photographed as it is.',

  ageNotice: 'Adults 18+ only',

  /**
   * Hero configuration, consumed by the cinematic component.
   *
   * `silhouette` is the device outline traced from the alpha channel of
   * `texture`, normalised to two units tall and centred on x. The component
   * extrudes it into the body and maps the photograph onto the front face,
   * so outline and photograph must always come from the same source image.
   */
  cinematic: {
    texture: 'assets/img/midnight-front.webp',
    backTexture: 'assets/img/denim-front.webp',
    depth: 0.40,
    bodyColor: 0x0b0b0d,
    silhouette: [
      [0.0317, 2.0], [0.1901, 1.9928], [0.2045, 1.8056], [0.2261, 1.7322],
      [0.36, 1.7207], [0.4176, 1.7034], [0.4867, 1.6429], [0.5342, 1.5565],
      [0.5486, 1.4125], [0.514, 0.9777], [0.4968, 0.2736], [0.4608, 0.1497],
      [0.3916, 0.0576], [0.3585, 0.0403], [-0.2649, 0.0], [-0.3528, 0.0058],
      [-0.3902, 0.0274], [-0.442, 0.1022], [-0.4665, 0.2261], [-0.5313, 1.3679],
      [-0.5443, 1.3967], [-0.5486, 1.4903], [-0.504, 1.6184], [-0.4435, 1.6803],
      [-0.3816, 1.7106], [-0.2189, 1.7279], [-0.1958, 1.8301], [-0.1901, 1.9856],
      [0.0187, 2.0]
    ]
  },

  /**
   * The two faces of the one device — not two products and not two finishes
   * on sale. Labelling them as colours would be a claim the photographs do
   * not support.
   */
  sides: [
    {
      id: 'display',
      name: 'Display side',
      note: 'Gloss black, lit panel',
      image: 'assets/img/midnight-front@card.webp',
      full: 'assets/img/midnight-front.webp',
      swatch: '#101114'
    },
    {
      id: 'woven',
      name: 'Woven side',
      note: 'Blue fabric panel',
      image: 'assets/img/denim-front@card.webp',
      full: 'assets/img/denim-front.webp',
      swatch: '#7FA6BC'
    }
  ],

  /**
   * Real colour variants go here once photographed. The section renders
   * itself from this array and stays hidden while it is empty, so adding
   * colours is a data change and nothing else.
   */
  colors: [],

  /** Secondary angles, used by the identity section. */
  gallery: [
    { image: 'assets/img/denim-angle@card.webp', alt: 'The woven side seen from an angle' },
    { image: 'assets/img/midnight-angle@card.webp', alt: 'The display side seen from an angle' }
  ]
};
