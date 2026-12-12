import wellImg from '../../assets/ro-unit-farm.jpeg'
import soilImg from '../../assets/soil-before-after.jpg'
import palmsImg from '../../assets/BARHEE-DATE-PALM-UAE.webp'
import salicorniaImg from '../../assets/salicornia.png'
import shrimpImg from '../../assets/brine-shrimp.png'
import saltImg from '../../assets/salt-trays.png'

/**
 * What each stage is FOR, in pitch language.
 *
 * The simulator can show salinity rising, but a judge needs the "so what":
 * what comes out, why it matters, and what it earns. Keyed by zone id.
 *
 * `revenueKey` and `kgKey` read straight off the engine's revenue object, so
 * the money shown here is the same number the dashboard computes.
 */
export const STAGE_STORY = {
  well: {
    step: 1,
    product: 'Solar-powered desalination — already on the farm',
    benefit:
      'About 1,200 Abu Dhabi farms already run units like this. The fresh water goes to the crop; the brine is the problem nobody has solved. Here it becomes the feedstock.',
    image: wellImg,
    accent: '#0d9488'
  },
  palms: {
    step: 2,
    // Barhee is one of the salt-tolerant cultivars in the literature — 50%
    // yield loss only at 12 dS/m, where sensitive varieties fail at 10.
    product: 'Barhee dates — the existing crop, protected',
    benefit: 'Palms keep the freshest water. Salt that would burn the roots moves on instead of building up around them.',
    image: palmsImg,
    responseKey: 'palms',
    accent: '#10b981'
  },
  salicornia: {
    step: 3,
    product: 'Salicornia — food & feed',
    benefit: 'A halophyte that yields most at 13,000 ppm, exactly where the palms stop coping.',
    image: salicorniaImg,
    revenueKey: 'salicornia',
    kgKey: 'salicorniaKg',
    responseKey: 'salicornia',
    accent: '#4d7c0f'
  },
  shrimp: {
    step: 4,
    product: 'Artemia — aquaculture feed',
    benefit: 'Brine too salty for any crop still grows protein. Nothing else uses water this saline.',
    image: shrimpImg,
    revenueKey: 'shrimp',
    kgKey: 'shrimpKg',
    responseKey: 'shrimp',
    accent: '#e36b2c'
  },
  salt: {
    step: 5,
    product: 'Solar salt — harvested',
    benefit: 'The last of the water evaporates under the panels. What is left is a product, not waste.',
    image: saltImg,
    revenueKey: 'salt',
    kgKey: 'saltKg',
    responseKey: 'salt',
    accent: '#b45309'
  },
  soil: {
    step: 6,
    product: 'Soil kept farmable — the result, not a dumping ground',
    benefit:
      'Nothing flows here. The cascade ends at the salt pans, so every gram of salt leaves as product. The only water that touches the root zone is the night flush, and it is the freshest on the site.',
    image: soilImg,
    // A wide before/after comparison: shown full-width across the card rather
    // than cropped into the narrow side slot, which would lose the comparison.
    wideImage: true,
    terminal: true,
    accent: '#a16207'
  }
}
