import {
  AFTER_DEMO_IMAGE,
  BEFORE_DEMO_IMAGE,
  CARPET_EXTRACTION_IMAGE,
  CARPET_UPHOLSTERY_IMAGE,
  COMMERCIAL_OFFICE_IMAGE,
  COUCH_CLEANING_IMAGE,
  HERO_INTERIOR_IMAGE,
  MATTRESS_CLEANING_IMAGE,
  RESIDENTIAL_KITCHEN_IMAGE,
  RUG_CLEANING_IMAGE,
  SOFA_UPHOLSTERY_EXTRACTION_IMAGE,
  VACATE_KITCHEN_IMAGE,
  WINDOW_GLASS_LOFT_IMAGE,
  WINDOW_SQUEEGEE_IMAGE,
} from './imageAssets.ts';

export {
  AFTER_DEMO_IMAGE,
  BEFORE_DEMO_IMAGE,
  CARPET_EXTRACTION_IMAGE,
  CARPET_UPHOLSTERY_IMAGE,
  COMMERCIAL_OFFICE_IMAGE,
  COUCH_CLEANING_IMAGE,
  HERO_INTERIOR_IMAGE,
  MATTRESS_CLEANING_IMAGE,
  RESIDENTIAL_KITCHEN_IMAGE,
  RUG_CLEANING_IMAGE,
  SOFA_UPHOLSTERY_EXTRACTION_IMAGE,
  VACATE_KITCHEN_IMAGE,
  WINDOW_GLASS_LOFT_IMAGE,
  WINDOW_SQUEEGEE_IMAGE,
};

export interface SeedService {
  slug: string;
  title: string;
  shortTitle: string;
  category: 'specialist' | string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  inclusions: string[];
  faqs: Array<{ q: string; a: string }>;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
}

export const INITIAL_SERVICES: SeedService[] = [
  {
    slug: 'carpet-cleaning-melbourne',
    title: 'Carpet Cleaning Melbourne',
    shortTitle: 'Carpet Cleaning',
    category: 'specialist',
    shortDescription:
      'Deep hot-water extraction and fibre-safe stain treatment for wall-to-wall carpets, wool pile, and high-traffic hallways across Melbourne.',
    fullDescription:
      'ShineCraft provides tailored carpet cleaning across Melbourne homes, apartments, and studios. Every visit begins with fibre and traffic-lane assessment, pre-treatment for targeted spots, and balanced hot-water extraction designed to lift embedded dust and allergens without over-wetting.',
    benefits: [
      'Helps reduce trapped household dust, pollen, and pet dander in high-traffic rooms',
      'Fibre-conscious pre-conditioning suited to wool, nylon, and synthetic carpets',
      'Controlled moisture extraction for sensible drying times in Melbourne apartments and homes',
      'Clear written quotation before work begins based on room count and condition',
    ],
    inclusions: [
      'Pre-inspection of carpet fibres, seams, and traffic zones',
      'Targeted pre-spray treatment on walkways and visible spots',
      'Hot-water extraction rinse and pH-balanced neutralising finish',
      'Deodorising treatment and protective grooming where suitable',
    ],
    faqs: [
      {
        q: 'How long do carpets typically take to dry after cleaning?',
        a: 'Drying depends on fibre density, ventilation, and Melbourne humidity. Opening windows or running reverse-cycle air conditioning helps carpets dry comfortably within several hours.',
      },
      {
        q: 'Can you remove every stain completely?',
        a: 'Many everyday food, beverage, and traffic marks lift effectively, though permanent dye transfers or older bleach damage may remain partially visible. Our technicians advise honestly during inspection.',
      },
      {
        q: 'Do I need to move all furniture beforehand?',
        a: 'Clearing small items, toys, and fragile decor before arrival allows thorough access to open floor areas. Heavy items such as beds or entertainment units are usually cleaned around safely.',
      },
    ],
    imageUrl: CARPET_EXTRACTION_IMAGE,
    sortOrder: 1,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Carpet Cleaning Melbourne | Steam & Deep Extraction | ShineCraft',
    seoDescription:
      'Professional carpet cleaning in Melbourne for homes, apartments, and studios. Request a clear, tailored quotation from ShineCraft.',
  },
  {
    slug: 'couch-cleaning-melbourne',
    title: 'Couch Cleaning Melbourne',
    shortTitle: 'Couch Cleaning',
    category: 'specialist',
    shortDescription:
      'Targeted deep extraction and stain attention for fabric couches, modular sectionals, chaises, and family lounges across Melbourne.',
    fullDescription:
      'Everyday living leaves couches holding onto body oils, pet hair, food crumbs, and surface dust. ShineCraft performs gentle fabric-checked couch cleaning across Melbourne—lifting embedded grime from seat cushions, armrests, and backrests without saturating internal foam.',
    benefits: [
      'Tailored cleaning chemistry for linen, cotton, chenille, velvet, and microfibre couches',
      'Controlled low-moisture extraction protects timber frames and cushion fillings',
      'Targets pet hair, drink spills, and high-contact headrest and armrest marks',
      'Easy to pair with carpet or rug cleaning during the same Melbourne appointment',
    ],
    inclusions: [
      'Couch fabric identification and discreet colourfastness test',
      'Detailed crevice and cushion-seam dry vacuuming',
      'Targeted stain pre-conditioning and gentle warm extraction rinse',
      'Fibre grooming and odour-neutralising finish',
    ],
    faqs: [
      {
        q: 'Can you clean large L-shaped or modular couches?',
        a: 'Yes. Note the approximate seating count and any chaise or ottoman pieces in your quote request so we can prepare an accurate written AUD quote.',
      },
      {
        q: 'How soon can we sit on the couch after cleaning?',
        a: 'Thanks to balanced moisture recovery and natural room airflow, most fabric couches feel touch-dry within several hours.',
      },
    ],
    imageUrl: COUCH_CLEANING_IMAGE,
    sortOrder: 2,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Couch Cleaning Melbourne | Fabric & Modular Lounges | ShineCraft',
    seoDescription:
      'Thorough couch and sectional lounge cleaning across Melbourne suburbs. Request a tailored fabric cleaning quote from ShineCraft.',
  },
  {
    slug: 'rug-cleaning-melbourne',
    title: 'Rug Cleaning Melbourne',
    shortTitle: 'Rug Cleaning',
    category: 'specialist',
    shortDescription:
      'Fibre-safe deep-pile extraction for wool, synthetic, flatweave, and living-room area rugs to restore pile softness and colour clarity.',
    fullDescription:
      'Area rugs anchor living spaces and dining rooms while absorbing heavy foot traffic, pet fur, and fine grit. ShineCraft cleans wool, synthetic, and woven area rugs throughout Melbourne with pH-appropriate solutions that lift deep soil while protecting backing, fringes, and timber floors underneath.',
    benefits: [
      'Surface-safe cleaning tailored to wool, polypropylene, nylon, and blended weaves',
      'Floor-conscious moisture control to protect oak floorboards and stone surfaces beneath rugs',
      'Reduces trapped allergens, fine grit, and pet odours from dense rug pile',
      'Conveniently bundled with carpet, couch, or sofa cleaning visits',
    ],
    inclusions: [
      'Rug fibre, dye-stability, and backing inspection prior to treatment',
      'Thorough slow-pass vacuuming to lift dry grit from deep within the pile',
      'Balanced pre-spray conditioning, gentle extraction rinse, and neutralising finish',
      'Pile grooming for an even, refreshed finish',
    ],
    faqs: [
      {
        q: 'Do you clean area rugs on site without damaging hardwood floors?',
        a: 'Yes. We use protective floor barriers and controlled moisture recovery around timber, parquetry, and engineered oak flooring.',
      },
      {
        q: 'What types of rugs can ShineCraft assess?',
        a: 'We clean everyday wool, synthetic, tufted, and flatweave area rugs. Let us know the rug dimensions and material in your quote request—antique silk or delicate hand-knotted rugs are assessed carefully before any wet work.',
      },
    ],
    imageUrl: RUG_CLEANING_IMAGE,
    sortOrder: 3,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Rug Cleaning Melbourne | Wool & Area Rug Care | ShineCraft',
    seoDescription:
      'Careful wool and area rug cleaning across Melbourne homes and apartments. Request a clear tailored quote from ShineCraft.',
  },
  {
    slug: 'sofa-cleaning-melbourne',
    title: 'Sofa Cleaning Melbourne',
    shortTitle: 'Sofa Cleaning',
    category: 'specialist',
    shortDescription:
      'Fabric-safe sofa, daybed, and armchair extraction cleaning that refreshes cushions and removes everyday build-up.',
    fullDescription:
      'Living room sofas collect body oils, dust, and spills deep within weave fibres. ShineCraft matches cleaning chemistry and suction strength to your sofa upholstery—whether linen, cotton blend, microfibre, or synthetics—leaving seating fresh and comfortable.',
    benefits: [
      'Fabric-tested approach tailored to linen, velvet, microfibre, and woven sofas',
      'Removes trapped dust and surface marks from seat cushions, armrests, and headrests',
      'Low-moisture tools protect internal foam and timber sofa frames',
      'Ideal to combine with carpet, couch, or rug cleaning in a single appointment',
    ],
    inclusions: [
      'Upholstery fabric check and discreet colourfastness test',
      'Detailed dry vacuuming of crevices, cushions, and piping',
      'Fabric-safe pre-treatment and gentle extraction rinse',
      'Air-flow finishing pass to encourage even drying',
    ],
    faqs: [
      {
        q: 'Do you clean delicate two-seater and three-seater fabric sofas?',
        a: 'Yes. Specify the number of seats and fabric type in your quotation request so we can prepare an accurate quote.',
      },
      {
        q: 'Is sofa cleaning safe for delicate linen covers?',
        a: 'We inspect care tags and fabric weave first, choosing low-moisture or gentle extraction methods tailored to delicate upholstery.',
      },
    ],
    imageUrl: SOFA_UPHOLSTERY_EXTRACTION_IMAGE,
    sortOrder: 4,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Sofa Cleaning Melbourne | Fine Fabric Sofa Care | ShineCraft',
    seoDescription:
      'Gentle, thorough sofa cleaning across Melbourne suburbs. Book a custom fabric inspection and quote with ShineCraft.',
  },
  {
    slug: 'upholstery-cleaning-melbourne',
    title: 'Upholstery Cleaning Melbourne',
    shortTitle: 'Upholstery Cleaning',
    category: 'specialist',
    shortDescription:
      'Detailed fabric restoration for dining chairs, ottomans, bedheads, and soft seating across Melbourne.',
    fullDescription:
      'Beyond living room couches, upholstered dining chairs, upholstered bedheads, reception seating, and study armchairs absorb dust and spills daily. ShineCraft provides careful fabric care for upholstered pieces throughout Melbourne.',
    benefits: [
      'Extends the presentation and cleanliness of home and studio seating',
      'Careful moisture control around decorative stitching, piping, and timber legs',
      'Available for single pieces or full dining and studio chair sets',
    ],
    inclusions: [
      'Fabric assessment and dry particulate removal',
      'Targeted spot pre-conditioning on armrests and seat pads',
      'Controlled extraction or low-moisture encapsulation as suited',
    ],
    faqs: [
      {
        q: 'Can you quote for a set of dining chairs or upholstered bedheads?',
        a: 'Yes. Let us know the total number of chairs or pieces and fabric type in the quote form and we will provide an itemised quotation.',
      },
    ],
    imageUrl: CARPET_UPHOLSTERY_IMAGE,
    sortOrder: 5,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Upholstery Cleaning Melbourne | Dining & Soft Seating | ShineCraft',
    seoDescription:
      'Professional upholstery cleaning in Melbourne for dining chairs, bedheads, and ottomans. Request a free quote from ShineCraft.',
  },
  {
    slug: 'mattress-cleaning-melbourne',
    title: 'Mattress Cleaning Melbourne',
    shortTitle: 'Mattress Cleaning',
    category: 'specialist',
    shortDescription:
      'Hygienic deep extraction and allergen reduction for single, queen, and king mattresses across Melbourne homes.',
    fullDescription:
      'Mattresses accumulate perspiration, dead skin particles, and dust mites over years of daily use. ShineCraft offers thorough mattress sanitisation and low-moisture extraction to leave bedrooms feeling cleaner and fresher.',
    benefits: [
      'Deep surface and seam extraction to lift embedded dust and allergens',
      'Deodorising treatment to refresh sleeping surfaces',
      'Low-moisture process designed so mattresses dry within the same day',
    ],
    inclusions: [
      'High-filtration vacuuming across top, sides, and piping seams',
      'Targeted pre-treatment for light marks and perspiration areas',
      'Controlled hot-water extraction and hygienic deodorising finish',
    ],
    faqs: [
      {
        q: 'Should bedding be removed before ShineCraft arrives?',
        a: 'Yes, please strip sheets and mattress protectors before the appointment so the mattress can be treated straight away.',
      },
    ],
    imageUrl: MATTRESS_CLEANING_IMAGE,
    sortOrder: 6,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Mattress Cleaning Melbourne | Hygienic Deep Refresh | ShineCraft',
    seoDescription:
      'Deep mattress cleaning and allergen extraction in Melbourne for queen, king, and family bedrooms. Request a quote from ShineCraft.',
  },
  {
    slug: 'house-cleaning-melbourne',
    title: 'House Cleaning Melbourne',
    shortTitle: 'House Cleaning',
    category: 'specialist',
    shortDescription:
      'Reliable one-off or recurring weekly and fortnightly cleaning for Melbourne houses, apartments, and townhouses.',
    fullDescription:
      'Designed around busy Melbourne households, ShineCraft offers consistent general and recurring house cleaning. Choose one-time refreshes or weekly, fortnightly, and monthly schedules tailored to your rooms, surfaces, and household preferences.',
    benefits: [
      'Flexible one-off, weekly, fortnightly, or monthly cleaning schedules',
      'Consistent attention to kitchens, bathrooms, living spaces, and floor care',
      'Surface-appropriate products for timber, stone benchtops, and stainless steel',
    ],
    inclusions: [
      'Dusting and wiping of accessible benches, sills, shelving, and furnishings',
      'Kitchen sink, stovetop, splashback, exterior cabinetry, and benchtop sanitisation',
      'Bathroom toilets, vanities, showers, mirrors, and chrome fixtures',
      'Full vacuuming of carpets and rugs plus damp mopping of hard flooring',
    ],
    faqs: [
      {
        q: 'Can I book recurring weekly or fortnightly cleaning?',
        a: 'Yes. Choose Weekly, Fortnightly, or Monthly in Step 4 of our quotation form and our coordinator will confirm a regular time slot.',
      },
    ],
    imageUrl: AFTER_DEMO_IMAGE,
    sortOrder: 7,
    isActive: true,
    isFeatured: true,
    seoTitle: 'House Cleaning Melbourne | Regular & One-Off Home Cleaners | ShineCraft',
    seoDescription:
      'Trusted house and apartment cleaning across Melbourne. Flexible weekly, fortnightly, and one-off quotes from ShineCraft.',
  },
  {
    slug: 'office-cleaning-melbourne',
    title: 'Office Cleaning Melbourne',
    shortTitle: 'Office Cleaning',
    category: 'specialist',
    shortDescription:
      'Consistent after-hours or daytime cleaning for Melbourne offices, studios, consulting suites, and co-working spaces.',
    fullDescription:
      'A clean workplace supports staff comfort and leaves a strong impression on visiting clients. ShineCraft partners with Melbourne offices and studios to deliver scheduled workstation, boardroom, kitchen, and washroom maintenance with minimal disruption.',
    benefits: [
      'After-hours, early morning, or weekend scheduling to suit operations',
      'Consistent checklists covering boardrooms, shared kitchens, and amenities',
      'Transparent quotations with clear scope of works',
    ],
    inclusions: [
      'Reception, boardroom glass doors, and shared meeting table presentation',
      'Workstation surfaces, communal touchpoints, and bin emptying',
      'Staff kitchenettes, coffee stations, sinks, and breakroom tables',
      'Washrooms, mirrors, floors, and consumable top-up checks where agreed',
    ],
    faqs: [
      {
        q: 'Do you provide recurring schedules for small and mid-sized Melbourne offices?',
        a: 'Yes. Submit your approximate square metre floor area and preferred weekly visit frequency for a tailored proposal.',
      },
    ],
    imageUrl: COMMERCIAL_OFFICE_IMAGE,
    sortOrder: 8,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Office Cleaning Melbourne | Workplaces & Studios | ShineCraft',
    seoDescription:
      'Reliable Melbourne office cleaning for studios, consulting suites, and shared workspaces. Request a tailored quotation from ShineCraft.',
  },
  {
    slug: 'window-cleaning-melbourne',
    title: 'Window Cleaning Melbourne',
    shortTitle: 'Window Cleaning',
    category: 'specialist',
    shortDescription:
      'Streak-free interior and accessible exterior window, glass balustrade, and sliding door cleaning across Melbourne.',
    fullDescription:
      'Melbourne’s bay breezes and city traffic quickly leave film on glass doors and apartment windows. ShineCraft cleans interior glazing, reachable exterior panes, tracks, and flyscreens for brighter natural light.',
    benefits: [
      'Clears salt haze, urban dust, and fingerprints from glass doors and windows',
      'Includes frame wipe-down and sliding track vacuuming where requested',
      'Suitable for homes, balconies, and ground-floor storefronts',
    ],
    inclusions: [
      'Interior window glass and sliding glass door squeegee finish',
      'Accessible exterior panes and balcony glass balustrades (safety assessed)',
      'Sill, frame, and sliding track detailing',
    ],
    faqs: [
      {
        q: 'Do you clean high-rise exterior windows that require rope access?',
        a: 'We clean interior windows and safe, reachable exterior/balcony panes. High-rise abseiling or boom-lift glazing is outside our standard scope.',
      },
    ],
    imageUrl: WINDOW_SQUEEGEE_IMAGE,
    sortOrder: 9,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Window Cleaning Melbourne | Interior & Accessible Glass | ShineCraft',
    seoDescription:
      'Streak-free window and sliding glass cleaning across Melbourne. Request a free quotation from ShineCraft.',
  },
  {
    slug: 'move-in-cleaning-melbourne',
    title: 'Move-In Cleaning Melbourne',
    shortTitle: 'Move-In Cleaning',
    category: 'specialist',
    shortDescription:
      'Fresh pre-occupancy sanitisation of kitchens, cupboards, bathrooms, and floors before your furniture arrives.',
    fullDescription:
      'Settling into a newly purchased or newly leased Melbourne home feels far better when every cupboard, drawer, bathroom surface, and floor has been freshly sanitised before unpacking. ShineCraft prepares empty properties for move-in day.',
    benefits: [
      'Clean inside empty kitchen pantries, wardrobes, and vanity drawers before unpacking',
      'Sanitise bathrooms, toilets, and high-touch handles prior to family arrival',
      'Can be combined with carpet, couch, rug, or mattress cleaning',
    ],
    inclusions: [
      'Interior and exterior wipe of empty kitchen cupboards and drawers',
      'Full bathroom and laundry sanitisation',
      'Skirting boards, sills, wardrobes, and full floor vacuum and mop',
    ],
    faqs: [
      {
        q: 'When is the best time to schedule a move-in clean?',
        a: 'Ideally after settlement or key handover and one day before removalists deliver your furniture.',
      },
    ],
    imageUrl: RESIDENTIAL_KITCHEN_IMAGE,
    sortOrder: 10,
    isActive: true,
    isFeatured: false,
    seoTitle: 'Move-In Cleaning Melbourne | Pre-Occupancy Home Clean | ShineCraft',
    seoDescription:
      'Start fresh in your new Melbourne home with pre-occupancy move-in cleaning from ShineCraft. Request a tailored quote today.',
  },
];

export interface SeedLocation {
  slug: string;
  suburb: string;
  postcode: string;
  region: string;
  introText: string;
  propertyConsiderations: string;
  recommendedServiceSlugs: string[];
  faqs: Array<{ q: string; a: string }>;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  lat: string;
  lng: string;
}

export const INITIAL_LOCATIONS: SeedLocation[] = [
  {
    slug: 'melbourne-cbd',
    suburb: 'Melbourne CBD',
    postcode: '3000',
    region: 'Inner City',
    introText:
      'ShineCraft provides tailored apartment, carpet, couch, rug, and office cleaning across Melbourne CBD (3000), supporting city apartments and workspaces.',
    propertyConsiderations:
      'CBD apartments and towers often require lift-booking windows, concise parking coordination, and low-moisture carpet, couch, or rug care suitable for strata buildings.',
    recommendedServiceSlugs: [
      'carpet-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'rug-cleaning-melbourne',
      'office-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'How do you manage parking and building access in Melbourne CBD?',
        a: 'Share loading-bay, concierge, or visitor-parking details when submitting your quotation request so our team can coordinate smooth arrival.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Melbourne CBD (3000) | ShineCraft',
    seoDescription:
      'Carpet, couch, rug, apartment, and office cleaning in Melbourne CBD 3000. Request a clear quotation from ShineCraft.',
    lat: '-37.813600',
    lng: '144.963100',
  },
  {
    slug: 'southbank',
    suburb: 'Southbank',
    postcode: '3006',
    region: 'Inner City',
    introText:
      'From riverfront apartments to boutique studios along City Road and Sturt Street, ShineCraft delivers tailored carpet, couch, rug, and window cleaning in Southbank (3006).',
    propertyConsiderations:
      'High-rise glazing and balcony sliding doors in Southbank collect urban dust quickly, while wool carpets and area rugs benefit from balanced hot-water extraction.',
    recommendedServiceSlugs: [
      'carpet-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'window-cleaning-melbourne',
      'rug-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you service high-rise apartments in Southbank?',
        a: 'Yes. Let us know your building access instructions and preferred time window in the quote form.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Southbank (3006) | ShineCraft',
    seoDescription:
      'Professional carpet, couch, rug, and window cleaning in Southbank 3006. Request a quote from ShineCraft.',
    lat: '-37.826600',
    lng: '144.964300',
  },
  {
    slug: 'docklands',
    suburb: 'Docklands',
    postcode: '3008',
    region: 'Inner City',
    introText:
      'ShineCraft serves Docklands (3008) apartments and waterfront workspaces with thorough carpet, couch, rug, window, and upholstery cleaning.',
    propertyConsiderations:
      'Harbour breezes around Victoria Harbour and NewQuay bring fine salt and moisture onto balcony glass and window tracks, making periodic glass and upholstery detailing essential.',
    recommendedServiceSlugs: [
      'window-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'house-cleaning-melbourne',
      'office-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Can you schedule recurring apartment or office cleans in Docklands?',
        a: 'Yes, select your preferred frequency on our quote form to confirm regular weekly or fortnightly availability in Docklands.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Docklands (3008) | ShineCraft',
    seoDescription:
      'Apartment, window, couch, rug, and office cleaning in Docklands 3008 by ShineCraft.',
    lat: '-37.814200',
    lng: '144.946000',
  },
  {
    slug: 'richmond',
    suburb: 'Richmond',
    postcode: '3121',
    region: 'Inner East',
    introText:
      'Supporting Richmond (3121) Victorian cottages, warehouse conversions, and Bridge Road / Swan Street offices with meticulous carpet, couch, rug, and home cleaning.',
    propertyConsiderations:
      'Richmond blends converted industrial lofts with timber floors, heritage terraces, and modern studios—requiring surface-safe care for oiled timber, linen couches, and wool rugs.',
    recommendedServiceSlugs: [
      'rug-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'house-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you clean wool rugs and fabric couches in Richmond and Cremorne?',
        a: 'Yes, we provide tailored quotations for homes, apartments, and studios throughout 3121.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Richmond (3121) | ShineCraft',
    seoDescription:
      'Carpet, couch, rug, house, and office cleaning across Richmond and Cremorne 3121. Request a free quote from ShineCraft.',
    lat: '-37.818300',
    lng: '145.001800',
  },
  {
    slug: 'st-kilda',
    suburb: 'St Kilda',
    postcode: '3182',
    region: 'Inner South',
    introText:
      'ShineCraft delivers dependable couch, rug, carpet, sofa, and house cleaning throughout St Kilda (3182) and nearby bayside pockets.',
    propertyConsiderations:
      'Bayside apartments and period Art Deco flats often feature timber trims, tiled bathrooms, and sandy entry rugs that benefit from deep extraction and careful detailing.',
    recommendedServiceSlugs: [
      'couch-cleaning-melbourne',
      'rug-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'window-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you offer combined couch, rug, and carpet cleaning in St Kilda?',
        a: 'Yes, you can select Couch Cleaning, Rug Cleaning, and Carpet Cleaning in a single quotation request.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services St Kilda (3182) | ShineCraft',
    seoDescription:
      'Couch, rug, carpet, window, and upholstery cleaning in St Kilda 3182. Get a clear quote from ShineCraft.',
    lat: '-37.867900',
    lng: '144.980000',
  },
  {
    slug: 'south-yarra',
    suburb: 'South Yarra',
    postcode: '3141',
    region: 'Inner South',
    introText:
      'Serving South Yarra (3141) residences and apartment complexes with refined carpet, couch, rug, sofa, and interior cleaning.',
    propertyConsiderations:
      'Many South Yarra homes feature natural stone benchtops, custom linen couches, and wool rugs that require pH-neutral products and careful fabric inspection.',
    recommendedServiceSlugs: [
      'couch-cleaning-melbourne',
      'rug-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'carpet-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Are your cleaning products safe for wool rugs and linen couches?',
        a: 'Yes, we avoid harsh solutions on natural fibres and use appropriate pH-balanced products tailored to the material.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services South Yarra (3141) | ShineCraft',
    seoDescription:
      'Tailored couch, rug, sofa, and carpet cleaning in South Yarra 3141 by ShineCraft.',
    lat: '-37.838900',
    lng: '144.992300',
  },
  {
    slug: 'carlton',
    suburb: 'Carlton',
    postcode: '3053',
    region: 'Inner North',
    introText:
      'ShineCraft provides terrace house cleaning, couch and rug refreshes, and mattress sanitisation across Carlton (3053).',
    propertyConsiderations:
      'Carlton terraces and Lygon Street upper-level apartments combine compact layouts with high-traffic staircases, hallway carpets, and compact living room seating.',
    recommendedServiceSlugs: [
      'couch-cleaning-melbourne',
      'mattress-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'house-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Can you clean mattresses, rugs, and couches in terrace homes in Carlton?',
        a: 'Yes, we quote based on room count, piece size, and parking access notes provided in your request.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Carlton (3053) | ShineCraft',
    seoDescription:
      'Couch, mattress, carpet, and home cleaning in Carlton 3053. Request a free quote from ShineCraft.',
    lat: '-37.800100',
    lng: '144.967200',
  },
  {
    slug: 'brunswick',
    suburb: 'Brunswick',
    postcode: '3056',
    region: 'Inner North',
    introText:
      'Covering Brunswick (3056) homes, townhouses, and Sydney Road studios with reliable house cleaning, rug care, and carpet extraction.',
    propertyConsiderations:
      'Brunswick residences range from older weatherboard cottages to modern multi-level townhouses where regular dust control, area rug care, and couch refreshes keep living spaces bright.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'rug-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'move-in-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Can I book a fortnightly house clean in Brunswick?',
        a: 'Yes, choose Fortnightly in our quote request form and our team will confirm available days in 3056.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Brunswick (3056) | ShineCraft',
    seoDescription:
      'House, rug, move-in, and carpet cleaning in Brunswick 3056 by ShineCraft.',
    lat: '-37.767600',
    lng: '144.961600',
  },
  {
    slug: 'footscray',
    suburb: 'Footscray',
    postcode: '3011',
    region: 'Inner West',
    introText:
      'ShineCraft supports Footscray (3011) homes, riverfront apartments, and studios with clear quotations and thorough interior cleaning.',
    propertyConsiderations:
      'Expanding apartment developments and established family homes in Footscray benefit from flexible move-in, couch, rug, and regular upkeep options.',
    recommendedServiceSlugs: [
      'move-in-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'house-cleaning-melbourne',
      'carpet-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you cover Footscray and surrounding inner-west streets?',
        a: 'Yes, postcode 3011 is supported across all active ShineCraft cleaning services.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Footscray (3011) | ShineCraft',
    seoDescription:
      'Professional home, move-in, couch, and carpet cleaning in Footscray 3011. Request a quote from ShineCraft.',
    lat: '-37.799000',
    lng: '144.900000',
  },
  {
    slug: 'preston',
    suburb: 'Preston',
    postcode: '3072',
    region: 'Inner North',
    introText:
      'Serving family homes, townhouses, and studios across Preston (3072) with tailored carpet, couch, rug, and upholstery cleaning.',
    propertyConsiderations:
      'Larger family homes and backyard-connected living rooms in Preston often require durable carpet extraction, rug refreshing, and thorough floor care.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'rug-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Can you clean carpets, rugs, and couches in the same Preston visit?',
        a: 'Yes, select multiple services on Step 1 of our quote form for a combined quotation.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Preston (3072) | ShineCraft',
    seoDescription:
      'Family house cleaning, carpet extraction, couch, and rug care in Preston 3072 by ShineCraft.',
    lat: '-37.743300',
    lng: '145.008200',
  },
  {
    slug: 'brighton',
    suburb: 'Brighton',
    postcode: '3186',
    region: 'Bayside',
    introText:
      'ShineCraft provides refined house cleaning, window care, wool rug cleaning, and carpet maintenance for Brighton (3186) properties.',
    propertyConsiderations:
      'Coastal air in Brighton calls for frequent interior and accessible exterior glass care alongside gentle cleaning for fine timber, stone, and upholstery.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'window-cleaning-melbourne',
      'rug-cleaning-melbourne',
      'carpet-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you offer weekly upkeep and window cleaning in Brighton?',
        a: 'Yes, submit your bedroom/bathroom count and preferred weekday to receive a tailored cleaning quote.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Brighton (3186) | ShineCraft',
    seoDescription:
      'Trusted house, window, rug, sofa, and carpet cleaning in Brighton 3186. Request a tailored quote from ShineCraft.',
    lat: '-37.905600',
    lng: '144.996100',
  },
  {
    slug: 'fitzroy',
    suburb: 'Fitzroy',
    postcode: '3065',
    region: 'Inner North',
    introText:
      'Supporting Fitzroy (3065) terraces, apartments, and studios along Brunswick and Gertrude Streets with detail-oriented cleaning.',
    propertyConsiderations:
      'Heritage terraces and creative studio spaces in Fitzroy benefit from careful dusting around timber joinery, skylights, woven rugs, and mixed flooring.',
    recommendedServiceSlugs: [
      'rug-cleaning-melbourne',
      'couch-cleaning-melbourne',
      'house-cleaning-melbourne',
      'window-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you clean terraces, rugs, and couches in Fitzroy?',
        a: 'Yes, select your preferred services in our online quote tool and share access or parking details.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Fitzroy (3065) | ShineCraft',
    seoDescription:
      'Terrace, studio, rug, couch, and window cleaning in Fitzroy 3065 by ShineCraft.',
    lat: '-37.798400',
    lng: '144.978600',
  },
  {
    slug: 'hawthorn',
    suburb: 'Hawthorn',
    postcode: '3122',
    region: 'Inner East',
    introText:
      'ShineCraft serves Hawthorn (3122) family residences, apartments, and local consulting suites with reliable, detail-led cleaning.',
    propertyConsiderations:
      'Period homes and multi-bedroom properties in Hawthorn often pair move-in kitchen/bathroom preparations with annual carpet, rug, and upholstery care.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'office-cleaning-melbourne',
      'move-in-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Can I request a pre-settlement move-in clean in Hawthorn?',
        a: 'Yes, select Move-In Cleaning and your expected key handover date for a clear quote.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Hawthorn (3122) | ShineCraft',
    seoDescription:
      'House, carpet, move-in, and office cleaning across Hawthorn 3122 by ShineCraft.',
    lat: '-37.822600',
    lng: '145.035500',
  },
  {
    slug: 'prahran',
    suburb: 'Prahran',
    postcode: '3181',
    region: 'Inner South',
    introText:
      'Covering Prahran (3181) apartments, townhouses, and Chapel Street workspaces with responsive couch, rug, sofa, and office cleaning.',
    propertyConsiderations:
      'Busy inner-south living means couch refreshes, rug cleaning, sofa detailing, and flexible office schedules are frequently in demand.',
    recommendedServiceSlugs: [
      'couch-cleaning-melbourne',
      'rug-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'office-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'How quickly can I receive a quote for a Prahran property?',
        a: 'Submit your property details online and our Melbourne coordinator reviews and responds promptly with a written quote.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Prahran (3181) | ShineCraft',
    seoDescription:
      'Couch, rug, sofa, and office cleaning in Prahran 3181. Request a free quote from ShineCraft.',
    lat: '-37.850500',
    lng: '144.996300',
  },
  {
    slug: 'essendon',
    suburb: 'Essendon',
    postcode: '3040',
    region: 'North West',
    introText:
      'ShineCraft delivers thorough house cleaning, mattress sanitisation, rug cleaning, and carpet cleaning across Essendon (3040).',
    propertyConsiderations:
      'Spacious family homes and multi-room residences in Essendon benefit from structured recurring cleans alongside mattress, carpet, and area rug care.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'mattress-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'rug-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you cover Essendon and nearby 3040 streets?',
        a: 'Yes, Essendon (3040) is covered for house, carpet, rug, couch, upholstery, and move-in cleaning quotes.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Essendon (3040) | ShineCraft',
    seoDescription:
      'Professional house, carpet, rug, and mattress cleaning in Essendon 3040 by ShineCraft.',
    lat: '-37.752400',
    lng: '144.915400',
  },
];

export const INITIAL_INTEGRATIONS: Array<{
  providerKey: string;
  displayName: string;
  isEnabled: boolean;
  publicConfig: Record<string, string>;
}> = [
  {
    providerKey: 'whatsapp_cloud',
    displayName: 'WhatsApp Business Cloud API',
    isEnabled: false,
    publicConfig: {
      statusNote: 'Configure WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in server environment.',
    },
  },
  {
    providerKey: 'transactional_email',
    displayName: 'Transactional Email (Resend)',
    isEnabled: false,
    publicConfig: {
      statusNote: 'Configure RESEND_API_KEY and TRANSACTIONAL_EMAIL_FROM in server environment.',
    },
  },
  {
    providerKey: 'ga4',
    displayName: 'Google Analytics 4',
    isEnabled: false,
    publicConfig: {
      measurementId: '',
      statusNote: 'Enter GA4 Measurement ID in Admin Integrations (or set VITE_GA4_MEASUREMENT_ID) to enable event tracking.',
    },
  },
  {
    providerKey: 'google_ads',
    displayName: 'Google Ads Conversion Tracking',
    isEnabled: false,
    publicConfig: {
      conversionId: '',
      quoteLabel: '',
      bookingLabel: '',
    },
  },
  {
    providerKey: 'search_console',
    displayName: 'Google Search Console',
    isEnabled: false,
    publicConfig: {
      verificationMeta: '',
      sitemapPath: '/sitemap.xml',
    },
  },
  {
    providerKey: 'google_maps',
    displayName: 'Melbourne Coverage Map (SVG)',
    isEnabled: true,
    publicConfig: {
      statusNote: 'Built-in interactive SVG Melbourne suburb map and postcode checker are active (no Google Maps API key required).',
    },
  },
  {
    providerKey: 'theme_customizer',
    displayName: 'Brand Theme Customizer',
    isEnabled: false,
    publicConfig: {
      primaryColor: '#101D32',
      presetName: 'Original Deep Navy',
    },
  },
];
