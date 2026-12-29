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

  /** The hero film and the still shown before it loads. */
  hero: {
    video: 'assets/video/hero.mp4',
    videoSmall: 'assets/video/hero-540.mp4',
    poster: 'assets/img/hero-poster.webp'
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
      image: 'assets/img/side-display@card.webp',
      full: 'assets/img/side-display.webp',
      swatch: '#101114'
    },
    {
      id: 'woven',
      name: 'Woven side',
      note: 'Blue fabric panel',
      image: 'assets/img/side-woven@card.webp',
      full: 'assets/img/side-woven.webp',
      swatch: '#7FA6BC'
    }
  ],

  /**
   * Real colour variants go here once photographed. The section renders
   * itself from this array and stays hidden while it is empty, so adding
   * colours is a data change and nothing else.
   */
  colors: []
};
