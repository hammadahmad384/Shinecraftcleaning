export const HERO_INTERIOR_IMAGE =
  '/src/assets/images/hero_melbourne_interior_1795539583510.jpg';
export const CARPET_UPHOLSTERY_IMAGE =
  '/src/assets/images/service_carpet_upholstery_1795539583090.jpg';
export const CARPET_EXTRACTION_IMAGE =
  '/src/assets/images/real_carpet_extraction_1796042795548.jpg';
export const SOFA_UPHOLSTERY_EXTRACTION_IMAGE =
  '/src/assets/images/real_sofa_upholstery_1796042796978.jpg';
export const MATTRESS_CLEANING_IMAGE =
  '/src/assets/images/real_mattress_sanitise_1796042797611.jpg';
export const VACATE_KITCHEN_IMAGE =
  '/src/assets/images/real_vacate_kitchen_1796042797266.jpg';
export const WINDOW_SQUEEGEE_IMAGE =
  '/src/assets/images/real_window_squeegee_1796042798116.jpg';
export const COMMERCIAL_OFFICE_IMAGE =
  '/src/assets/images/service_commercial_office_1795539584482.jpg';
export const RESIDENTIAL_KITCHEN_IMAGE =
  '/src/assets/images/melbourne_residential_kitchen_1795610637292.jpg';
export const WINDOW_GLASS_LOFT_IMAGE =
  '/src/assets/images/melbourne_window_glass_loft_1795610637410.jpg';
export const BEFORE_DEMO_IMAGE =
  '/src/assets/images/real_before_living_1796042795086.jpg';
export const AFTER_DEMO_IMAGE =
  '/src/assets/images/after_clean_living_1795539585728.jpg';

export interface SeedService {
  slug: string;
  title: string;
  shortTitle: string;
  category: 'residential' | 'commercial' | 'specialist';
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
      'Deep hot-water extraction and fibre-safe stain treatment for residential carpets, rugs, and commercial floor coverings across Melbourne.',
    fullDescription:
      'ShineCraft provides tailored carpet cleaning across Melbourne homes, apartments, and offices. Every visit begins with fibre and traffic-lane assessment, pre-treatment for targeted spots, and balanced hot-water extraction designed to lift embedded dust and allergens without over-wetting.',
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
      'Professional carpet cleaning in Melbourne for homes, apartments, and rentals. Request a clear, tailored quotation from ShineCraft.',
  },
  {
    slug: 'sofa-cleaning-melbourne',
    title: 'Sofa Cleaning Melbourne',
    shortTitle: 'Sofa Cleaning',
    category: 'specialist',
    shortDescription:
      'Fabric-safe lounge, modular couch, and armchair deep cleaning that refreshes cushions and removes everyday build-up.',
    fullDescription:
      'Living room lounges collect body oils, dust, and spills deep within weave fibres. ShineCraft matches cleaning chemistry and suction strength to your sofa upholstery—whether linen, cotton blend, microfibre, or synthetics—leaving seating fresh and comfortable.',
    benefits: [
      'Fabric-tested approach tailored to linen, velvet, microfibre, and woven lounges',
      'Removes trapped dust and surface marks from seat cushions, armrests, and headrests',
      'Low-moisture tools protect internal foam and timber sofa frames',
      'Ideal to combine with carpet or rug cleaning in a single appointment',
    ],
    inclusions: [
      'Upholstery fabric check and discreet colourfastness test',
      'Detailed dry vacuuming of crevices, cushions, and piping',
      'Fabric-safe pre-treatment and gentle extraction rinse',
      'Air-flow finishing pass to encourage even drying',
    ],
    faqs: [
      {
        q: 'Do you clean modular sectionals and chaise lounges?',
        a: 'Yes. Specify the number of seats and whether there is a chaise or ottoman in your quotation request so we can prepare an accurate quote.',
      },
      {
        q: 'Is sofa cleaning safe for delicate linen covers?',
        a: 'We inspect care tags and fabric weave first, choosing low-moisture or gentle extraction methods tailored to delicate upholstery.',
      },
    ],
    imageUrl: SOFA_UPHOLSTERY_EXTRACTION_IMAGE,
    sortOrder: 2,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Sofa Cleaning Melbourne | Couch & Lounge Refresh | ShineCraft',
    seoDescription:
      'Gentle, thorough sofa and couch cleaning across Melbourne suburbs. Book a custom fabric inspection and quote with ShineCraft.',
  },
  {
    slug: 'upholstery-cleaning-melbourne',
    title: 'Upholstery Cleaning Melbourne',
    shortTitle: 'Upholstery Cleaning',
    category: 'specialist',
    shortDescription:
      'Detailed fabric restoration for dining chairs, ottomans, bedheads, and commercial soft seating across Melbourne.',
    fullDescription:
      'Beyond living room couches, upholstered dining chairs, upholstered bedheads, reception seating, and office partitions absorb dust and spills daily. ShineCraft provides careful fabric care for residential and commercial upholstery throughout Melbourne.',
    benefits: [
      'Extends the presentation and cleanliness of home and hospitality seating',
      'Careful moisture control around decorative stitching, piping, and timber legs',
      'Available for single residential pieces or commercial office chair batches',
    ],
    inclusions: [
      'Fabric assessment and dry particulate removal',
      'Targeted spot pre-conditioning on armrests and seat pads',
      'Controlled extraction or low-moisture encapsulation as suited',
    ],
    faqs: [
      {
        q: 'Can you quote for a set of dining chairs or office chairs?',
        a: 'Yes. Let us know the total number of chairs and fabric type in the quote form and we will provide an itemised quotation.',
      },
    ],
    imageUrl: CARPET_UPHOLSTERY_IMAGE,
    sortOrder: 3,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Upholstery Cleaning Melbourne | Dining & Soft Seating | ShineCraft',
    seoDescription:
      'Professional upholstery cleaning in Melbourne for dining chairs, bedheads, and commercial seating. Request a free quote from ShineCraft.',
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
    sortOrder: 4,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Mattress Cleaning Melbourne | Hygienic Deep Refresh | ShineCraft',
    seoDescription:
      'Deep mattress cleaning and allergen extraction in Melbourne for queen, king, and family bedrooms. Request a quote from ShineCraft.',
  },
  {
    slug: 'end-of-lease-cleaning-melbourne',
    title: 'End of Lease Cleaning Melbourne',
    shortTitle: 'End of Lease Cleaning',
    category: 'residential',
    shortDescription:
      'Comprehensive vacate cleaning aligned with Melbourne real estate inspection checklists for apartments, townhouses, and houses.',
    fullDescription:
      'Moving out of a Melbourne rental requires meticulous attention to kitchens, ovens, bathrooms, skirting boards, tracks, and internal glass. ShineCraft delivers structured vacate cleans tailored to your property size and agent checklist, with optional carpet steam cleaning bundled in one coordinated visit.',
    benefits: [
      'Checklist-driven clean covering kitchens, bathrooms, bedrooms, and living areas',
      'Optional add-ons for carpet steam cleaning, interior windows, and balconies',
      'Single clear quotation for tenants, landlords, and property managers',
    ],
    inclusions: [
      'Kitchen deep clean including benchtops, rangehood filters, splashback, and oven interior',
      'Bathrooms, showers, grout surfaces, mirrors, vanity drawers, and exhaust vents',
      'Wardrobes, shelving, light switches, power points, skirting boards, and window tracks',
      'Hard floors vacuumed and mopped; carpets thoroughly vacuumed (steam extraction optional)',
    ],
    faqs: [
      {
        q: 'Can carpet steam cleaning be included with an end of lease clean?',
        a: 'Yes. Select both End of Lease Cleaning and Carpet Cleaning in our quote request so we can schedule a coordinated visit and provide a combined quote.',
      },
      {
        q: 'Does the property need to be empty?',
        a: 'For an end of lease clean, furniture and personal belongings should be removed prior to arrival, with electricity and hot water connected.',
      },
    ],
    imageUrl: VACATE_KITCHEN_IMAGE,
    sortOrder: 5,
    isActive: true,
    isFeatured: true,
    seoTitle: 'End of Lease Cleaning Melbourne | Vacate Cleaning | ShineCraft',
    seoDescription:
      'Thorough end of lease and vacate cleaning across Melbourne suburbs for apartments and homes. Request a tailored quotation from ShineCraft.',
  },
  {
    slug: 'house-cleaning-melbourne',
    title: 'House Cleaning Melbourne',
    shortTitle: 'House Cleaning',
    category: 'residential',
    shortDescription:
      'Reliable one-off or recurring weekly and fortnightly residential cleaning for Melbourne houses, apartments, and townhouses.',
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
    sortOrder: 6,
    isActive: true,
    isFeatured: true,
    seoTitle: 'House Cleaning Melbourne | Regular & One-Off Home Cleaners | ShineCraft',
    seoDescription:
      'Trusted residential house and apartment cleaning across Melbourne. Flexible weekly, fortnightly, and one-off quotes from ShineCraft.',
  },
  {
    slug: 'deep-cleaning-melbourne',
    title: 'Deep Cleaning Melbourne',
    shortTitle: 'Deep Cleaning',
    category: 'residential',
    shortDescription:
      'Intensive top-to-bottom spring and reset cleaning targeting built-up grease, soap residue, skirting boards, and detail zones.',
    fullDescription:
      'When a property needs more than a routine tidy, ShineCraft Deep Cleaning restores overlooked corners—from kitchen rangehoods and tile grout lines to window tracks, cabinetry exteriors, and high shelving.',
    benefits: [
      'Ideal for seasonal resets, pre-sale preparation, or post-event restoration',
      'Extra dwell time on bathroom scale, kitchen grease, and high-touch trim',
      'Customisable checklist based on your home priorities',
    ],
    inclusions: [
      'Detailed skirting boards, door frames, architraves, and switch plates',
      'Intensive bathroom descaling, glass screen polishing, and tile scrubbing',
      'Kitchen degreasing including rangehood exterior, splashback, and appliance fronts',
      'Thorough edge vacuuming and hard floor detailing',
    ],
    faqs: [
      {
        q: 'What is the difference between regular house cleaning and deep cleaning?',
        a: 'Deep cleaning allows extra time for built-up areas such as skirting boards, bathroom descaling, window tracks, and heavy kitchen detailing that fall outside routine upkeep.',
      },
    ],
    imageUrl: HERO_INTERIOR_IMAGE,
    sortOrder: 7,
    isActive: true,
    isFeatured: false,
    seoTitle: 'Deep Cleaning Melbourne | Intensive Spring Home Clean | ShineCraft',
    seoDescription:
      'Comprehensive deep and spring cleaning for Melbourne homes and apartments. Request a clear tailored quote from ShineCraft.',
  },
  {
    slug: 'office-cleaning-melbourne',
    title: 'Office Cleaning Melbourne',
    shortTitle: 'Office Cleaning',
    category: 'commercial',
    shortDescription:
      'Consistent after-hours or daytime cleaning for Melbourne offices, studios, consulting suites, and co-working spaces.',
    fullDescription:
      'A clean workplace supports staff comfort and leaves a strong impression on visiting clients. ShineCraft partners with Melbourne offices to deliver scheduled workstation, boardroom, kitchen, and washroom maintenance with minimal disruption.',
    benefits: [
      'After-hours, early morning, or weekend scheduling to suit business operations',
      'Consistent checklists covering boardrooms, shared kitchens, and amenities',
      'Transparent commercial quotations with clear scope of works',
    ],
    inclusions: [
      'Reception, boardroom glass doors, and shared meeting table presentation',
      'Workstation surfaces, communal touchpoints, and bin emptying',
      'Staff kitchenettes, coffee stations, sinks, and breakroom tables',
      'Commercial washrooms, mirrors, floors, and consumable top-up checks where agreed',
    ],
    faqs: [
      {
        q: 'Do you provide recurring contracts for small and mid-sized Melbourne offices?',
        a: 'Yes. Submit your approximate square metre floor area and preferred weekly visit frequency for a tailored commercial proposal.',
      },
    ],
    imageUrl: COMMERCIAL_OFFICE_IMAGE,
    sortOrder: 8,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Office Cleaning Melbourne | Commercial Workplaces | ShineCraft',
    seoDescription:
      'Reliable Melbourne office cleaning for studios, corporate suites, and shared workspaces. Request a commercial quotation from ShineCraft.',
  },
  {
    slug: 'commercial-cleaning-melbourne',
    title: 'Commercial Cleaning Melbourne',
    shortTitle: 'Commercial Cleaning',
    category: 'commercial',
    shortDescription:
      'Tailored cleaning programs for retail showrooms, medical suites, strata common areas, and managed commercial buildings.',
    fullDescription:
      'ShineCraft works alongside Melbourne retail operators, strata committees, and commercial facility managers to maintain spotless front-of-house environments, lobbies, and shared corridors on reliable schedules.',
    benefits: [
      'Tailored scopes for retail storefronts, clinics, lobbies, and strata spaces',
      'Central account communication and flexible multi-site scheduling',
      'Itemised commercial billing options upon agreement',
    ],
    inclusions: [
      'Entry glass, reception counters, display fixtures, and hard floor polishing',
      'Strata foyers, lift lobbies, stairwell handrails, and mailroom zones',
      'Back-of-house staff amenities and waste room tidying',
    ],
    faqs: [
      {
        q: 'Can property managers request cleaning across multiple commercial sites?',
        a: 'Yes. Note your portfolio details in our quotation form or Contact page and we will coordinate an on-site walkthrough.',
      },
    ],
    imageUrl: WINDOW_GLASS_LOFT_IMAGE,
    sortOrder: 9,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Commercial Cleaning Melbourne | Retail & Strata Spaces | ShineCraft',
    seoDescription:
      'Professional commercial, retail, and strata common-area cleaning across Melbourne. Request a tailored commercial quote from ShineCraft.',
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
      'Suitable for residential homes, balconies, and ground-floor retail shopfronts',
    ],
    inclusions: [
      'Interior window glass and sliding glass door squeegee finish',
      'Accessible exterior panes and balcony glass balustrades (safety assessed)',
      'Sill, frame, and sliding track detailing',
    ],
    faqs: [
      {
        q: 'Do you clean high-rise exterior windows that require rope access?',
        a: 'We clean interior windows and safe, reachable exterior/balcony panes. High-rise abseiling or boom-lift glazing is outside standard residential scope.',
      },
    ],
    imageUrl: WINDOW_SQUEEGEE_IMAGE,
    sortOrder: 11,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Window Cleaning Melbourne | Interior & Accessible Glass | ShineCraft',
    seoDescription:
      'Streak-free residential and shopfront window cleaning across Melbourne. Request a free quotation from ShineCraft.',
  },
  {
    slug: 'move-in-cleaning-melbourne',
    title: 'Move-In Cleaning Melbourne',
    shortTitle: 'Move-In Cleaning',
    category: 'residential',
    shortDescription:
      'Fresh pre-occupancy sanitisation of kitchens, cupboards, bathrooms, and floors before your furniture arrives.',
    fullDescription:
      'Settling into a newly purchased or newly leased Melbourne home feels far better when every cupboard, drawer, bathroom surface, and floor has been freshly sanitised before unpacking. ShineCraft prepares empty properties for move-in day.',
    benefits: [
      'Clean inside empty kitchen pantries, wardrobes, and vanity drawers before unpacking',
      'Sanitise bathrooms, toilets, and high-touch handles prior to family arrival',
      'Can be combined with carpet steam cleaning or mattress refresh',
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
    sortOrder: 12,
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
      'ShineCraft provides residential apartment, end-of-lease, and commercial office cleaning across Melbourne CBD (3000), supporting high-rise residents and corporate suites.',
    propertyConsiderations:
      'CBD apartments and commercial towers often require lift-booking windows, concise parking coordination, and low-moisture carpet or floor care suitable for strata buildings.',
    recommendedServiceSlugs: [
      'office-cleaning-melbourne',
      'house-cleaning-melbourne',
      'end-of-lease-cleaning-melbourne',
      'carpet-cleaning-melbourne',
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
      'Apartment, office, carpet, and end-of-lease cleaning in Melbourne CBD 3000. Request a clear quotation from ShineCraft.',
    lat: '-37.813600',
    lng: '144.963100',
  },
  {
    slug: 'southbank',
    suburb: 'Southbank',
    postcode: '3006',
    region: 'Inner City',
    introText:
      'From riverfront apartments to boutique corporate studios along City Road and Sturt Street, ShineCraft delivers tailored home, glass, and carpet cleaning in Southbank (3006).',
    propertyConsiderations:
      'High-rise glazing and balcony sliding doors in Southbank collect urban dust quickly, while wool carpets in apartments benefit from balanced hot-water extraction.',
    recommendedServiceSlugs: [
      'end-of-lease-cleaning-melbourne',
      'window-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'house-cleaning-melbourne',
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
      'Professional apartment, end-of-lease, window, and carpet cleaning in Southbank 3006. Request a quote from ShineCraft.',
    lat: '-37.826600',
    lng: '144.964300',
  },
  {
    slug: 'docklands',
    suburb: 'Docklands',
    postcode: '3008',
    region: 'Inner City',
    introText:
      'ShineCraft serves Docklands (3008) apartments and waterfront offices with thorough residential, commercial, and upholstery cleaning.',
    propertyConsiderations:
      'Harbour breezes around Victoria Harbour and NewQuay bring fine salt and moisture onto balcony glass and window tracks, making periodic glass and track detailing essential.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'window-cleaning-melbourne',
      'office-cleaning-melbourne',
      'sofa-cleaning-melbourne',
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
      'Apartment, commercial office, window, and upholstery cleaning in Docklands 3008 by ShineCraft.',
    lat: '-37.814200',
    lng: '144.946000',
  },
  {
    slug: 'richmond',
    suburb: 'Richmond',
    postcode: '3121',
    region: 'Inner East',
    introText:
      'Supporting Richmond (3121) Victorian cottages, warehouse conversions, and Bridge Road / Swan Street offices with meticulous residential and commercial cleaning.',
    propertyConsiderations:
      'Richmond blends converted industrial lofts with timber floors, heritage terraces, and modern offices—requiring surface-safe care for oiled timber, concrete, and wool rugs.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'office-cleaning-melbourne',
      'deep-cleaning-melbourne',
      'carpet-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you clean converted warehouse offices in Richmond and Cremorne?',
        a: 'Yes, we provide tailored quotations for studios, showrooms, and commercial suites throughout 3121.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Richmond (3121) | ShineCraft',
    seoDescription:
      'House, office, deep, and carpet cleaning across Richmond and Cremorne 3121. Request a free quote from ShineCraft.',
    lat: '-37.818300',
    lng: '145.001800',
  },
  {
    slug: 'st-kilda',
    suburb: 'St Kilda',
    postcode: '3182',
    region: 'Inner South',
    introText:
      'ShineCraft delivers dependable apartment, end-of-lease, sofa, and house cleaning throughout St Kilda (3182) and nearby bayside pockets.',
    propertyConsiderations:
      'Bayside apartments and period Art Deco flats often feature timber trims, tiled bathrooms, and sandy entry rugs that benefit from deep extraction and careful detailing.',
    recommendedServiceSlugs: [
      'end-of-lease-cleaning-melbourne',
      'house-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'window-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you offer combined vacate and carpet cleaning in St Kilda?',
        a: 'Yes, you can select both End of Lease Cleaning and Carpet Cleaning in a single quotation request.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services St Kilda (3182) | ShineCraft',
    seoDescription:
      'End of lease, house, window, and upholstery cleaning in St Kilda 3182. Get a clear quote from ShineCraft.',
    lat: '-37.867900',
    lng: '144.980000',
  },
  {
    slug: 'south-yarra',
    suburb: 'South Yarra',
    postcode: '3141',
    region: 'Inner South',
    introText:
      'Serving South Yarra (3141) residences, Toorak Road retail boutiques, and apartment complexes with refined home, upholstery, and commercial cleaning.',
    propertyConsiderations:
      'Many South Yarra homes feature natural stone benchtops, custom linen lounges, and wool carpets that require pH-neutral products and careful fabric inspection.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'commercial-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Are your cleaning products safe for stone and marble benchtops?',
        a: 'Yes, we avoid harsh acidic cleaners on natural stone surfaces and use appropriate neutral solutions.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services South Yarra (3141) | ShineCraft',
    seoDescription:
      'Premium residential, sofa, carpet, and commercial cleaning in South Yarra 3141 by ShineCraft.',
    lat: '-37.838900',
    lng: '144.992300',
  },
  {
    slug: 'carlton',
    suburb: 'Carlton',
    postcode: '3053',
    region: 'Inner North',
    introText:
      'ShineCraft provides terrace house cleaning, student-lease vacate cleans, and consulting suite upkeep across Carlton (3053).',
    propertyConsiderations:
      'Carlton terraces and Lygon Street upper-level apartments combine compact layouts with high-traffic staircases and hallways.',
    recommendedServiceSlugs: [
      'end-of-lease-cleaning-melbourne',
      'deep-cleaning-melbourne',
      'mattress-cleaning-melbourne',
      'house-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you clean shared apartments and terraces at end of lease in Carlton?',
        a: 'Yes, we quote based on total bedrooms, bathrooms, and any carpet steam cleaning requirements.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Carlton (3053) | ShineCraft',
    seoDescription:
      'End of lease, deep, mattress, and home cleaning in Carlton 3053. Request a free quote from ShineCraft.',
    lat: '-37.800100',
    lng: '144.967200',
  },
  {
    slug: 'brunswick',
    suburb: 'Brunswick',
    postcode: '3056',
    region: 'Inner North',
    introText:
      'Covering Brunswick (3056) homes, townhouses, and Sydney Road studios with reliable regular cleaning, deep resets, and carpet care.',
    propertyConsiderations:
      'Brunswick residences range from older weatherboard cottages to modern multi-level townhouses where regular dust control and bathroom descaling keep living spaces bright.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'deep-cleaning-melbourne',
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
      'Residential house, deep, move-in, and carpet cleaning in Brunswick 3056 by ShineCraft.',
    lat: '-37.767600',
    lng: '144.961600',
  },
  {
    slug: 'footscray',
    suburb: 'Footscray',
    postcode: '3011',
    region: 'Inner West',
    introText:
      'ShineCraft supports Footscray (3011) homes, riverfront apartments, and local businesses with clear quotations and thorough cleaning.',
    propertyConsiderations:
      'Expanding apartment developments and established family homes in Footscray benefit from flexible move-in, vacate, and regular upkeep options.',
    recommendedServiceSlugs: [
      'end-of-lease-cleaning-melbourne',
      'move-in-cleaning-melbourne',
      'house-cleaning-melbourne',
      'commercial-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you cover Footscray and surrounding inner-west streets?',
        a: 'Yes, postcode 3011 is supported for both residential and commercial quotation enquiries.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Footscray (3011) | ShineCraft',
    seoDescription:
      'Professional home, end-of-lease, move-in, and commercial cleaning in Footscray 3011. Request a quote from ShineCraft.',
    lat: '-37.799000',
    lng: '144.900000',
  },
  {
    slug: 'preston',
    suburb: 'Preston',
    postcode: '3072',
    region: 'Inner North',
    introText:
      'Serving family homes, townhouses, and commercial workspaces across Preston (3072) with tailored house, carpet, and deep cleaning.',
    propertyConsiderations:
      'Larger family homes and backyard-connected living rooms in Preston often require durable carpet extraction and thorough floor care.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'upholstery-cleaning-melbourne',
      'deep-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Can you clean carpets and lounges in the same Preston visit?',
        a: 'Yes, select multiple services on Step 1 of our quote form for a combined quotation.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Preston (3072) | ShineCraft',
    seoDescription:
      'Family house cleaning, carpet extraction, and upholstery care in Preston 3072 by ShineCraft.',
    lat: '-37.743300',
    lng: '145.008200',
  },
  {
    slug: 'brighton',
    suburb: 'Brighton',
    postcode: '3186',
    region: 'Bayside',
    introText:
      'ShineCraft provides refined residential house cleaning, window care, and wool carpet maintenance for Brighton (3186) properties.',
    propertyConsiderations:
      'Coastal air in Brighton calls for frequent interior and accessible exterior glass care alongside gentle cleaning for fine timber, stone, and upholstery.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'window-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'carpet-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you offer weekly residential maintenance in Brighton?',
        a: 'Yes, submit your bedroom/bathroom count and preferred weekday to receive a recurring cleaning quote.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Brighton (3186) | ShineCraft',
    seoDescription:
      'Trusted house, window, sofa, and carpet cleaning in Brighton 3186. Request a tailored quote from ShineCraft.',
    lat: '-37.905600',
    lng: '144.996100',
  },
  {
    slug: 'fitzroy',
    suburb: 'Fitzroy',
    postcode: '3065',
    region: 'Inner North',
    introText:
      'Supporting Fitzroy (3065) terraces, creative studios, and retail spaces along Brunswick and Gertrude Streets with detail-oriented cleaning.',
    propertyConsiderations:
      'Heritage terraces and creative commercial spaces in Fitzroy benefit from careful dusting around timber joinery, skylights, and mixed flooring.',
    recommendedServiceSlugs: [
      'commercial-cleaning-melbourne',
      'house-cleaning-melbourne',
      'deep-cleaning-melbourne',
      'window-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you clean boutique retail stores and studios in Fitzroy?',
        a: 'Yes, choose Commercial Cleaning in our quote tool and specify your approximate floor area.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Fitzroy (3065) | ShineCraft',
    seoDescription:
      'Residential terrace, studio, retail, and deep cleaning in Fitzroy 3065 by ShineCraft.',
    lat: '-37.798400',
    lng: '144.978600',
  },
  {
    slug: 'hawthorn',
    suburb: 'Hawthorn',
    postcode: '3122',
    region: 'Inner East',
    introText:
      'ShineCraft serves Hawthorn (3122) family residences, apartments, and Glenferrie Road commercial suites with reliable, detail-led cleaning.',
    propertyConsiderations:
      'Period homes and multi-bedroom properties in Hawthorn often pair deep kitchen/bathroom resets with annual carpet and upholstery care.',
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
      'Covering Prahran (3181) apartments, townhouses, and Chapel Street retail/office spaces with responsive home and commercial cleaning.',
    propertyConsiderations:
      'Busy inner-south living means end-of-lease turnarounds, lounge refreshes, and flexible after-hours commercial schedules are frequently in demand.',
    recommendedServiceSlugs: [
      'end-of-lease-cleaning-melbourne',
      'sofa-cleaning-melbourne',
      'commercial-cleaning-melbourne',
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
      'End of lease, sofa, commercial, and office cleaning in Prahran 3181. Request a free quote from ShineCraft.',
    lat: '-37.850500',
    lng: '144.996300',
  },
  {
    slug: 'essendon',
    suburb: 'Essendon',
    postcode: '3040',
    region: 'North West',
    introText:
      'ShineCraft delivers thorough residential house cleaning, mattress sanitisation, and carpet cleaning across Essendon (3040).',
    propertyConsiderations:
      'Spacious family homes and multi-room residences in Essendon benefit from structured recurring cleans and seasonal deep cleaning packages.',
    recommendedServiceSlugs: [
      'house-cleaning-melbourne',
      'mattress-cleaning-melbourne',
      'carpet-cleaning-melbourne',
      'deep-cleaning-melbourne',
    ],
    faqs: [
      {
        q: 'Do you cover Essendon and nearby 3040 streets?',
        a: 'Yes, Essendon (3040) is covered for residential, carpet, upholstery, and move-in cleaning quotes.',
      },
    ],
    isPublished: true,
    seoTitle: 'Cleaning Services Essendon (3040) | ShineCraft',
    seoDescription:
      'Professional house, carpet, mattress, and deep cleaning in Essendon 3040 by ShineCraft.',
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
