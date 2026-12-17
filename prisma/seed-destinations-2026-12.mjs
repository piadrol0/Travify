// December 2026 content update: 22 more destinations in 20 countries.
// New databases get them with the rest of the seed; existing databases get them once through
// `npm run db:seed` (see addContentUpdate in seed.mjs), so destinations edited or deleted later stay that way.

export const CONTENT_UPDATE_ID = "content-2026-12";

export const addedDestinations = [
  {
    slug: "zermatt-matterhorn-alpine-escape",
    title: "Zermatt and the Matterhorn",
    location: "Zermatt",
    country: "Switzerland",
    landscape: "MOUNTAIN",
    image: "/images/destinations/zermatt-matterhorn.jpg",
    imageAlt: "The Matterhorn above the chalets of Zermatt",
    highlights: [
      "Three nights in a family-run chalet hotel in car-free Zermatt",
      "Gornergrat railway ticket with views of 29 peaks over 4,000 metres",
      "Guided Five Lakes Walk with Matterhorn reflections",
      "Fondue dinner in a mountain restaurant",
    ],
    summary:
      "Wake up below the Matterhorn in a car-free village, ride the cog railway to Gornergrat and walk past mountain lakes that hold the peak's reflection.",
    description: `Zermatt has no cars, only electric taxis and the sound of cowbells, and the Matterhorn fills the end of almost every street. You arrive by train through the Mattertal valley and check into a chalet hotel run by the same family for generations.

On the second morning the Gornergrat railway, open since 1898, climbs to 3,089 metres. From the top you can count 29 peaks over 4,000 metres and look down on the Gorner Glacier. The next day a local guide leads the Five Lakes Walk from Blauherd, timed so the Stellisee and Grindjisee are still and the Matterhorn appears twice.

Evenings are slow: a fondue in a wooden mountain restaurant, a walk back under the stars, and the summit catching the first light outside your window. The walks run from June to early October; in winter the trip becomes a ski week.`,
    priceFrom: 1290,
    durationDays: 4,
    featured: false,
    sortOrder: 8,
  },
  {
    slug: "salzburg-old-town-and-lakes",
    title: "Salzburg Old Town and Lakes",
    location: "Salzburg",
    country: "Austria",
    landscape: "CITY",
    image: "/images/destinations/salzburg.jpg",
    imageAlt: "Salzburg's old town and fortress above the Salzach river",
    highlights: [
      "Two nights in the old town, steps from Getreidegasse",
      "Funicular ride and entry to Hohensalzburg Fortress",
      "Evening chamber concert in a historic hall",
      "Day trip to Wolfgangsee with a boat crossing",
    ],
    summary:
      "Baroque squares, Mozart's birthplace and a fortress on the hill, then a day on the clear lakes of the Salzkammergut just outside the city.",
    description: `Salzburg's old town has been a UNESCO World Heritage Site since 1996, and it is small enough to know by heart after a day. Your hotel is a short walk from Getreidegasse, where Mozart was born at number 9 in 1756, and from the domes of the cathedral.

Ride the funicular up to Hohensalzburg Fortress, one of the largest medieval castles in Europe, and look out over the rooftops to the Alps. In the evening you have seats for a chamber concert in one of the city's historic halls, with dinner afterwards in a wood-panelled inn.

On the last day a driver takes you into the Salzkammergut. You cross the Wolfgangsee by boat to the village of St. Wolfgang, with time to swim in summer or to ride the rack railway up the Schafberg for a view over a dozen lakes.`,
    priceFrom: 780,
    durationDays: 3,
    featured: false,
    sortOrder: 9,
  },
  {
    slug: "mont-saint-michel-tidal-island",
    title: "Mont-Saint-Michel Tidal Island",
    location: "Normandy",
    country: "France",
    landscape: "COASTLINE",
    image: "/images/destinations/mont-saint-michel.jpg",
    imageAlt: "Mont-Saint-Michel abbey rising from the tidal flats of the bay",
    highlights: [
      "Two nights near the bay, with an evening on the island",
      "Abbey entry with time in the cloister of La Merveille",
      "Barefoot crossing of the bay with a certified guide",
      "Omelette and cider lunch in a village inn",
    ],
    summary:
      "An abbey on a rock in one of the biggest tidal bays in Europe: walk the island at dusk, cross the sands at low tide and watch the sea race back in.",
    description: `Mont-Saint-Michel rises out of a bay where the tide can move more than ten metres between low and high water. The abbey on its summit has been a place of pilgrimage since the eighth century, and island and bay have been a UNESCO World Heritage Site since 1979.

You stay on the mainland and walk across the footbridge in the evening, when the day visitors have gone and the lanes are quiet. The next morning there is time inside the abbey, including the Gothic cloister of La Merveille, which seems to hang between the sky and the sea.

At low tide a certified bay guide leads a barefoot walk across the sands. Never cross without one: the tide comes in fast and the quicksand moves. Lunch is a fluffy Normandy omelette with a glass of local cider before the drive back.`,
    priceFrom: 860,
    durationDays: 3,
    featured: false,
    sortOrder: 10,
  },
  {
    slug: "lisbon-hills-and-trams",
    title: "Lisbon Hills and Trams",
    location: "Lisbon",
    country: "Portugal",
    landscape: "CITY",
    image: "/images/destinations/lisbon.jpg",
    imageAlt: "A yellow tram on a steep street in Lisbon",
    highlights: [
      "Three nights in a guesthouse in Alfama or Chiado",
      "Guided walk through Alfama and the city's viewpoints",
      "Belém visit with Jerónimos Monastery tickets",
      "Fado evening with dinner in a family-run tavern",
    ],
    summary:
      "Seven hills, yellow trams and tiled façades above the Tagus: wander the old quarters by day and listen to fado in Alfama at night.",
    description: `Lisbon climbs up from the Tagus river in steep lanes, staircases and viewpoints called miradouros. You stay in Alfama or Chiado and start with a guided walk through Alfama, the oldest quarter, ending at the Senhora do Monte viewpoint as the light turns gold.

Ride the yellow trams that rattle up the hills, then head west to Belém. The Jerónimos Monastery and the Tower of Belém have been UNESCO World Heritage Sites since 1983, and the custard tarts baked nearby since 1837 are reason enough for the trip.

On your last evening you hear fado, Lisbon's song of longing, in a small family-run tavern where the singer stands a few steps from your table. If you have an extra day, the palaces of Sintra are forty minutes away by train.`,
    priceFrom: 820,
    durationDays: 4,
    featured: false,
    sortOrder: 11,
  },
  {
    slug: "sydney-harbour-highlights",
    title: "Sydney Harbour Highlights",
    location: "Sydney",
    country: "Australia",
    landscape: "CITY",
    image: "/images/destinations/sydney-harbour.jpg",
    imageAlt: "Sydney Opera House and Harbour Bridge across the water",
    highlights: [
      "Three nights near Circular Quay",
      "Guided tour inside the Sydney Opera House",
      "Ferry to Manly with time on the beach",
      "Bondi to Coogee coastal walk",
    ],
    summary:
      "The Opera House, harbour ferries and ocean beaches: see Sydney from the water, then walk its sandstone cliffs from Bondi to Coogee.",
    description: `Your hotel is a short walk from Circular Quay, where ferries come and go beneath the Harbour Bridge. A guided tour takes you inside the Sydney Opera House, a UNESCO World Heritage Site since 2007, to see the concert hall and hear how its shells were built.

Take the ferry across the harbour to Manly for a swim and fish and chips on the corso, then wander back through The Rocks, the city's oldest neighbourhood, and the Royal Botanic Garden at sunset.

On the last day walk the six-kilometre coastal path from Bondi to Coogee, past sandstone cliffs, ocean pools and small beaches. Swim between the red and yellow flags, which mark the patrolled part of each beach.`,
    priceFrom: 1180,
    durationDays: 4,
    featured: false,
    sortOrder: 12,
  },
  {
    slug: "ubud-rice-terraces-and-temples",
    title: "Ubud Rice Terraces and Temples",
    location: "Ubud, Bali",
    country: "Indonesia",
    landscape: "COUNTRYSIDE",
    image: "/images/destinations/ubud-rice-terraces.jpg",
    imageAlt: "Green rice terraces and palm trees near Ubud in Bali",
    highlights: [
      "Four nights in a villa among the rice fields",
      "Sunrise walk through the Jatiluwih terraces",
      "Visit to the Tirta Empul water temple with a local guide",
      "Balinese cooking class in a family compound",
    ],
    summary:
      "Green terraces watered by a thousand-year-old system, temple springs and village kitchens in the cool hills around Ubud.",
    description: `Ubud sits in the green hills of central Bali, surrounded by rice fields that are still watered by subak, a cooperative irrigation system that dates back more than a thousand years and is recognised by UNESCO. Your villa looks over the paddies, with frogs and birds for company in the evening.

A guide takes you to the wide terraces of Jatiluwih at sunrise, before the heat and the crowds, and to Tirta Empul, a water temple built around a holy spring. You will be lent a sarong and shown how to take part respectfully.

Another morning is spent in a family compound, shopping at the market for a cooking class and eating what you made together. The rest of the time is yours: the Campuhan ridge walk, the craft villages, or a massage after a day of walking.`,
    priceFrom: 690,
    durationDays: 5,
    featured: false,
    sortOrder: 13,
  },
  {
    slug: "baa-atoll-reef-escape",
    title: "Baa Atoll Reef Escape",
    location: "Baa Atoll",
    country: "Maldives",
    landscape: "ISLAND",
    image: "/images/destinations/baa-atoll.jpg",
    imageAlt: "A small island ringed by a coral reef in the Maldives",
    highlights: [
      "Four nights in a beach villa on a resort island",
      "Seaplane transfers from Malé",
      "Guided snorkel at Hanifaru Bay in manta season",
      "Sandbank picnic and sunset dolphin cruise",
    ],
    summary:
      "A seaplane hop to a UNESCO biosphere reserve, a house reef at your door and, from June to November, manta rays feeding in Hanifaru Bay.",
    description: `Baa Atoll became a UNESCO Biosphere Reserve in 2011 for its reefs, sea grass and the marine life they feed. The seaplane from Malé takes under an hour and lands on a lagoon so clear you can see the coral from the jetty.

Your beach villa opens onto the sand, and the island's house reef starts a few strokes from the shore. A marine biologist runs snorkel trips, and from June to November the boat heads to Hanifaru Bay, where manta rays and sometimes whale sharks gather to feed on plankton. Visits are limited and guided to protect them.

There is a picnic on a sandbank with nothing but sea in every direction, and a sunset cruise when spinner dolphins often ride the bow. The rest of the time the plan is simple: swim, read and watch the colours of the lagoon change.`,
    priceFrom: 2350,
    durationDays: 5,
    featured: false,
    sortOrder: 14,
  },
  {
    slug: "zanzibar-stone-town-and-spice-coast",
    title: "Zanzibar Stone Town and Spice Coast",
    location: "Zanzibar",
    country: "Tanzania",
    landscape: "BEACH",
    image: "/images/destinations/zanzibar-beach.jpg",
    imageAlt: "A traditional dhow on turquoise water off a white Zanzibar beach",
    highlights: [
      "Two nights in a Stone Town townhouse and three on the east coast",
      "Guided walk through Stone Town's lanes and carved doorways",
      "Spice farm visit with a lunch cooked on the farm",
      "Sunset dhow sail along the coast",
    ],
    summary:
      "Carved doors and night markets in Stone Town, a lunch among clove and vanilla plants, then long white beaches on the island's east coast.",
    description: `Stone Town, a UNESCO World Heritage Site since 2000, is a maze of coral-stone houses, mosques and carved wooden doors where Swahili, Arab, Indian and European influences meet. A local guide leads you through the lanes, and in the evening you eat grilled seafood at the Forodhani Gardens food market by the water.

Zanzibar is the Spice Island, and a morning on a family farm shows you cloves, nutmeg, cinnamon and vanilla growing, followed by a lunch cooked with them. On the way east you stop in Jozani Forest to see the red colobus monkeys found nowhere else.

The last three nights are on the east coast, where the tide pulls back across a wide lagoon and seaweed farmers work the shallows. One evening a wooden dhow takes you out under sail as the sun drops behind the island.`,
    priceFrom: 1140,
    durationDays: 6,
    featured: false,
    sortOrder: 15,
  },
  {
    slug: "amalfi-coast-villages",
    title: "Amalfi Coast Villages",
    location: "Positano",
    country: "Italy",
    landscape: "COASTLINE",
    image: "/images/destinations/amalfi-coast.jpg",
    imageAlt: "Colourful houses of Positano stacked above the sea",
    highlights: [
      "Four nights in a sea-view guesthouse in Positano",
      "Guided hike on the Path of the Gods",
      "Ferry day to Amalfi and the gardens of Ravello",
      "Lemon grove visit with a limoncello tasting",
    ],
    summary:
      "Pastel villages tumbling down to the sea, a high cliff path above it all and lemon groves that turn into limoncello.",
    description: `The Amalfi Coast, a UNESCO World Heritage Site since 1997, is a string of villages built into cliffs above the Tyrrhenian Sea. You stay in Positano, in a family guesthouse whose terrace looks across the domed church to the beach.

With a local guide you hike the Path of the Gods, about seven kilometres along the mountainside from Bomerano to Nocelle, with the coast spread out below. Another day the ferry takes you to Amalfi and its cathedral, and a short bus ride climbs to Ravello for the gardens of Villa Rufolo.

The coast's big Sfusato lemons grow on terraces held up by old stone walls. A grower shows you around the grove and finishes with a glass of limoncello. Ferries run from spring to autumn, so this trip is offered from April to October.`,
    priceFrom: 1460,
    durationDays: 5,
    featured: false,
    sortOrder: 16,
  },
  {
    slug: "lake-como-villas",
    title: "Lake Como Villas and Villages",
    location: "Bellagio",
    country: "Italy",
    landscape: "LAKE",
    image: "/images/destinations/lake-como.jpg",
    imageAlt: "A lakeside village on Lake Como with mountains behind",
    highlights: [
      "Three nights in a lakeside hotel in Bellagio",
      "Ferry pass between Bellagio, Varenna and Tremezzo",
      "Entry to the gardens of Villa Carlotta",
      "Wooden-boat ride to Villa del Balbianello",
    ],
    summary:
      "Hop between lakeside villages by ferry, wander the gardens of grand villas and end the day with a spritz on the water at Bellagio.",
    description: `Lake Como is shaped like an upside-down Y, and Bellagio sits at the point where its three arms meet. Your hotel is on the waterfront, so the ferries, the mountains and the light on the lake are right outside.

With a ferry pass you can hop across to Varenna's coloured houses and to Tremezzo, where the terraced gardens of Villa Carlotta are full of azaleas and rhododendrons in spring. A wooden boat takes you along the shore to Villa del Balbianello, set on a wooded point above the water.

Evenings are for an aperitivo on the lake and dinner with lake fish and risotto. Bring good shoes: Bellagio's lanes are steep staircases, and the views from the top are the best part.`,
    priceFrom: 1190,
    durationDays: 4,
    featured: false,
    sortOrder: 17,
  },
  {
    slug: "santorini-caldera-sunsets",
    title: "Santorini Caldera Sunsets",
    location: "Oia, Santorini",
    country: "Greece",
    landscape: "ISLAND",
    image: "/images/destinations/santorini.jpg",
    imageAlt: "White houses and blue domes of Oia above the Santorini caldera",
    highlights: [
      "Three nights in a cave suite on the caldera rim",
      "Caldera walk from Fira to Oia",
      "Boat trip to the volcano and its hot springs",
      "Tasting of Assyrtiko wines at a local winery",
    ],
    summary:
      "White villages on the rim of a flooded volcano: walk the cliff path to Oia, swim in warm volcanic springs and watch the famous sunset.",
    description: `Santorini is the rim of a volcano that erupted about 3,600 years ago, leaving a lagoon of deep blue water inside cliffs of red and black rock. You stay in a cave suite carved into the rim, with a terrace that looks straight across the caldera.

The cliff path from Fira to Oia is about ten kilometres of white chapels and wide views, best walked in the morning. A boat takes you across the caldera to the young volcanic island of Nea Kameni and to warm springs where you can swim.

The island's vines grow low in coiled baskets to shelter from the wind, and a winemaker pours the crisp Assyrtiko they produce. On your last evening find a spot in Oia early and watch the sun set into the sea.`,
    priceFrom: 1320,
    durationDays: 4,
    featured: false,
    sortOrder: 18,
  },
  {
    slug: "balos-lagoon-west-crete",
    title: "Balos Lagoon and West Crete",
    location: "Chania, Crete",
    country: "Greece",
    landscape: "BEACH",
    image: "/images/destinations/balos-lagoon.jpg",
    imageAlt: "The shallow turquoise water and sandbars of Balos Lagoon in Crete",
    highlights: [
      "Four nights in Chania's Venetian old town",
      "Boat trip to Gramvousa island and Balos Lagoon",
      "Day at Elafonisi's pink-tinged beach",
      "Cretan dinner with raki in a mountain village",
    ],
    summary:
      "Shallow turquoise lagoons, pink-tinged sand and a Venetian harbour town: the wild west of Crete at an easy pace.",
    description: `Chania's old harbour, with its Venetian lighthouse and lanes of tavernas, is your base for four nights. From here west Crete's best beaches are a short drive or boat ride away.

A boat from Kissamos takes you to the fortress island of Gramvousa and on to Balos, where a sandbar separates a warm, shallow lagoon from the open sea. Another day is spent at Elafonisi, a protected beach whose sand is tinted pink by crushed shells. Please leave the sand and the shells where they are.

On the last evening you drive into the White Mountains for a long Cretan dinner in a village taverna, with lamb, greens from the hills and a small glass of raki at the end. From May to October you can add the 16-kilometre hike through the Samaria Gorge.`,
    priceFrom: 940,
    durationDays: 5,
    featured: false,
    sortOrder: 19,
  },
  {
    slug: "kyoto-temples-and-gardens",
    title: "Kyoto Temples and Gardens",
    location: "Kyoto",
    country: "Japan",
    landscape: "CITY",
    image: "/images/destinations/kyoto.jpg",
    imageAlt: "Rows of red torii gates at Fushimi Inari shrine in Kyoto",
    highlights: [
      "Four nights, including one in a traditional ryokan",
      "Early-morning walk through the gates of Fushimi Inari",
      "Tea ceremony with a tea master in Gion",
      "Arashiyama bamboo grove and riverside temples",
    ],
    summary:
      "Thousands of red gates, moss gardens and wooden teahouses: Kyoto at its quietest, early in the morning and late in the evening.",
    description: `Kyoto was Japan's capital for more than a thousand years, and seventeen of its temples, shrines and castles are UNESCO World Heritage Sites. You spend three nights in a central hotel and one in a ryokan, with tatami floors, a long hot bath and a dinner of many small courses.

Start early at Fushimi Inari, where thousands of red torii gates climb the hillside, and you will have the paths almost to yourself. In Gion a tea master shows you the slow ceremony of whisking matcha, and the evening lanes of the old district are lit by lanterns.

Another day takes you to Arashiyama on the city's western edge, through the bamboo grove and on to temple gardens by the river. The trip is at its best in spring blossom and autumn colour, the busiest seasons, so book early.`,
    priceFrom: 1680,
    durationDays: 5,
    featured: false,
    sortOrder: 20,
  },
  {
    slug: "mount-fuji-five-lakes",
    title: "Mount Fuji and the Five Lakes",
    location: "Lake Kawaguchi",
    country: "Japan",
    landscape: "MOUNTAIN",
    image: "/images/destinations/mount-fuji.jpg",
    imageAlt: "Snow-capped Mount Fuji with a pagoda in the foreground",
    highlights: [
      "Two nights in a lakeside ryokan with a hot-spring bath",
      "Sunrise at the Chureito Pagoda viewpoint",
      "Visit to the spring-fed ponds of Oshino Hakkai",
      "Train tickets from Tokyo and back",
    ],
    summary:
      "Two days at the foot of Japan's sacred mountain: hot-spring baths with a view, a pagoda at sunrise and calm lakes that mirror the summit.",
    description: `Mount Fuji rises 3,776 metres above the lakes on its northern side, and it was listed by UNESCO in 2013 as a sacred place and a source of artistic inspiration. The train from Tokyo takes about two hours, and your ryokan sits on the shore of Lake Kawaguchi.

Get up before dawn for the climb of about 400 steps to the Chureito Pagoda, the classic view of Fuji behind a five-storey pagoda. Later visit Oshino Hakkai, a village of clear ponds fed by snowmelt that takes years to filter through the mountain's lava.

The rest is quiet: a boat on the lake, a walk on the far shore where the mountain is reflected on still mornings, and a long soak in the hot-spring bath. Fuji hides in cloud for days at a time, so the trip gives you two chances to see it. Winter mornings are usually the clearest.`,
    priceFrom: 980,
    durationDays: 3,
    featured: false,
    sortOrder: 21,
  },
  {
    slug: "iceland-south-coast",
    title: "Iceland's South Coast",
    location: "Vík",
    country: "Iceland",
    landscape: "COASTLINE",
    image: "/images/destinations/iceland-south-coast.jpg",
    imageAlt: "Skógafoss waterfall pouring over a cliff in south Iceland",
    highlights: [
      "Four nights in countryside guesthouses along the Ring Road",
      "Waterfall walks at Seljalandsfoss and Skógafoss",
      "Guided glacier hike on Sólheimajökull with crampons",
      "Boat trip among the icebergs of Jökulsárlón",
    ],
    summary:
      "Waterfalls you can walk behind, black-sand beaches and a lagoon full of icebergs, along Iceland's most dramatic stretch of coast.",
    description: `The Ring Road along Iceland's south coast passes some of the island's most famous sights in a few hours' drive, and you take five days to see them properly. At Seljalandsfoss a path leads behind the falling water, and at Skógafoss the river drops sixty metres off an old sea cliff.

Near Vík you walk the black sand of Reynisfjara beside the Reynisdrangar sea stacks. Stay well back from the water: sudden large waves here are dangerous. A mountain guide fits you with crampons for a hike on the Sólheimajökull glacier, past ice caves and blue crevasses.

Further east, icebergs that broke off Breiðamerkurjökull drift in the Jökulsárlón lagoon, and a boat takes you among them. Chunks of ice wash up on the black beach across the road. From September to April the dark nights bring a chance of the northern lights.`,
    priceFrom: 1750,
    durationDays: 5,
    featured: false,
    sortOrder: 22,
  },
  {
    slug: "milford-sound-fiordland",
    title: "Milford Sound and Fiordland",
    location: "Fiordland",
    country: "New Zealand",
    landscape: "FJORD",
    image: "/images/destinations/milford-sound.jpg",
    imageAlt: "Mitre Peak rising from the dark water of Milford Sound",
    highlights: [
      "Three nights in Te Anau on the edge of the national park",
      "Coach along the Milford Road through the Homer Tunnel",
      "Nature cruise out to the Tasman Sea and back",
      "Boat and walk to the Te Anau glowworm caves",
    ],
    summary:
      "Sheer granite walls, waterfalls by the hundred after rain and seals on the rocks: a cruise through New Zealand's most famous fiord.",
    description: `Milford Sound, Piopiotahi in Māori, is a fiord carved by glaciers in Fiordland National Park, part of the Te Wāhipounamu World Heritage Area. You stay in Te Anau, the lakeside town at the edge of the park.

The Milford Road is part of the experience. It winds through beech forest and alpine valleys, then through the Homer Tunnel to the head of the fiord. A nature cruise passes Mitre Peak, which rises 1,692 metres straight from the water, and Stirling Falls, before turning back at the Tasman Sea. Fur seals rest on the rocks and dolphins often swim alongside.

Fiordland is one of the wettest places on earth. Rain fills the cliffs with hundreds of temporary waterfalls, so a wet day here is often the best one. On the last evening a boat crosses Lake Te Anau to caves lit by thousands of glowworms.`,
    priceFrom: 1520,
    durationDays: 4,
    featured: false,
    sortOrder: 23,
  },
  {
    slug: "banff-and-lake-louise",
    title: "Banff and Lake Louise",
    location: "Banff National Park",
    country: "Canada",
    landscape: "LAKE",
    image: "/images/destinations/banff-lake.jpg",
    imageAlt: "A turquoise glacial lake below rocky peaks in Banff National Park",
    highlights: [
      "Four nights in the town of Banff",
      "Parks Canada shuttle to Lake Louise and Moraine Lake",
      "An hour by canoe on Lake Louise",
      "A day on the Icefields Parkway with a stop at Peyto Lake",
    ],
    summary:
      "Turquoise glacial lakes, a canoe below a glacier and one of the world's great mountain drives in Canada's first national park.",
    description: `Banff became Canada's first national park in 1885, and the town at its centre is your base for four nights. The lakes here get their colour from rock flour, fine dust ground by glaciers that hangs in the water and reflects the light.

Private cars can no longer drive to Moraine Lake, so you ride the Parks Canada shuttle to it and to Lake Louise. You get an hour in a canoe on Lake Louise with the Victoria Glacier at the far end, and there is time for the walk up to the lakeside teahouses.

One full day is spent on the Icefields Parkway, a road past glaciers, waterfalls and the wolf-shaped Peyto Lake. Back in Banff, ride the gondola up Sulphur Mountain or soak in the hot springs. Bears and elk live here, so follow the park's wildlife rules.`,
    priceFrom: 1640,
    durationDays: 5,
    featured: false,
    sortOrder: 24,
  },
  {
    slug: "dubrovnik-old-town-and-islands",
    title: "Dubrovnik Old Town and Islands",
    location: "Dubrovnik",
    country: "Croatia",
    landscape: "CITY",
    image: "/images/destinations/dubrovnik.jpg",
    imageAlt: "Dubrovnik's walled old town and terracotta roofs above the Adriatic",
    highlights: [
      "Three nights inside or close to the city walls",
      "Early walk around the two-kilometre walls",
      "Cable car to Mount Srđ at sunset",
      "Boat to Lokrum island with time to swim",
    ],
    summary:
      "Walk the walls of the Pearl of the Adriatic before the crowds, swim off a pine-covered island and watch the old town glow from the hill above.",
    description: `Dubrovnik's old town, a UNESCO World Heritage Site since 1979, is wrapped in stone walls about two kilometres long. You stay inside them or just outside, and walk the full circuit first thing in the morning, when it is cool and quiet and the roofs glow orange in the low sun.

The rest of the day can be spent on the Stradun, the polished main street, in the old pharmacy of the Franciscan monastery, or in a sea kayak paddling below the walls. In the evening the cable car climbs Mount Srđ for the view over the city and the islands at sunset.

A short boat ride takes you to Lokrum, a nature reserve of pine woods, peacocks and rocky places to swim. Nobody may stay overnight on the island, so the last boat back is your cue for dinner in the old town.`,
    priceFrom: 990,
    durationDays: 4,
    featured: false,
    sortOrder: 25,
  },
  {
    slug: "phi-phi-islands-and-railay",
    title: "Phi Phi Islands and Railay",
    location: "Krabi",
    country: "Thailand",
    landscape: "ISLAND",
    image: "/images/destinations/phi-phi-islands.jpg",
    imageAlt: "Longtail boats on clear water beneath limestone cliffs in the Phi Phi Islands",
    highlights: [
      "Four nights split between Railay Beach and Phi Phi Don",
      "Early longtail boat to Maya Bay and Pileh Lagoon",
      "Snorkelling stops around Bamboo Island",
      "Sunset below Railay's limestone cliffs",
    ],
    summary:
      "Limestone cliffs rising from emerald water, longtail boats at dawn and the reopened Maya Bay, seen the respectful way.",
    description: `The Andaman Sea off Krabi is full of limestone islands that rise straight out of clear green water. You start at Railay, a peninsula reached only by boat, with climbing cliffs above the beach and some of the best sunsets in Thailand.

Then a ferry takes you to Phi Phi Don. Very early the next morning a longtail boat heads to Phi Phi Leh, into Pileh Lagoon and on to Maya Bay. The bay closed for four years to let its reef recover, and visits are now limited and swimming is not allowed there. Seen at dawn, it is worth the early start.

On the way back the boat stops to snorkel around Bamboo Island. The trip runs from November to April, when the sea is calm. Use reef-safe sunscreen and never stand on the coral.`,
    priceFrom: 890,
    durationDays: 5,
    featured: false,
    sortOrder: 26,
  },
  {
    slug: "barcelona-gaudi-and-the-sea",
    title: "Barcelona, Gaudí and the Sea",
    location: "Barcelona",
    country: "Spain",
    landscape: "CITY",
    image: "/images/destinations/barcelona.jpg",
    imageAlt: "The towers of the Sagrada Família above Barcelona",
    highlights: [
      "Three nights in the Eixample district",
      "Timed entry to the Sagrada Família with a guide",
      "Park Güell and Gràcia walking tour",
      "Tapas evening in the Gothic Quarter",
    ],
    summary:
      "Gaudí's buildings, medieval lanes, a city beach and late tapas: Barcelona at a Barcelona pace.",
    description: `Your hotel is in the Eixample, the grid of wide streets where many of Barcelona's modernist buildings stand, including Gaudí's Casa Batlló. A guide takes you inside the Sagrada Família, the basilica Gaudí took over in 1883 and worked on for the rest of his life, where light through the stained glass fills the forest of columns.

The next morning walk through Park Güell and down into Gràcia, a neighbourhood of small squares and local bars. In the afternoon head to the beach at Barceloneta, or up Montjuïc for gardens and a view over the port.

Barcelona eats late. Your last evening is a tapas walk through the Gothic Quarter, starting with a vermouth at seven and sitting down to dinner around nine like everyone else.`,
    priceFrom: 940,
    durationDays: 4,
    featured: false,
    sortOrder: 27,
  },
  {
    slug: "machu-picchu-and-the-sacred-valley",
    title: "Machu Picchu and the Sacred Valley",
    location: "Cusco",
    country: "Peru",
    landscape: "MOUNTAIN",
    image: "/images/destinations/machu-picchu.jpg",
    imageAlt: "The terraces and stone buildings of Machu Picchu with Huayna Picchu behind",
    highlights: [
      "Five nights in the Sacred Valley and Cusco",
      "Scenic train to Aguas Calientes and timed entry to Machu Picchu",
      "Pisac market and Ollantaytambo ruins with a local guide",
      "Visit to the Maras salt pans and the Moray terraces",
    ],
    summary:
      "Get used to the altitude in the green Sacred Valley, take the train to the Inca citadel and finish in Cusco, the old capital of the Incas.",
    description: `The trip starts low, in the Sacred Valley at about 2,900 metres, so your body can get used to the altitude before Cusco, which sits at around 3,400 metres. A local guide shows you the Sunday market and hillside ruins of Pisac, the circular terraces of Moray and the salt pans of Maras, still worked by hand.

From the fortress town of Ollantaytambo a scenic train follows the Urubamba river to Aguas Calientes. Machu Picchu, the fifteenth-century Inca citadel listed by UNESCO in 1983, is visited on timed tickets along set routes. Your guide gets you there early, when the clouds lift off the peaks.

The last two nights are in Cusco, with its Inca stone walls beneath colonial churches. Take the first day slowly, drink plenty of water or coca tea, and enjoy the cafés on the Plaza de Armas.`,
    priceFrom: 1980,
    durationDays: 6,
    featured: false,
    sortOrder: 28,
  },
  {
    slug: "marrakech-medina-and-atlas",
    title: "Marrakech Medina and the Atlas Mountains",
    location: "Marrakech",
    country: "Morocco",
    landscape: "CITY",
    image: "/images/destinations/marrakech.jpg",
    imageAlt: "A riad courtyard with a fountain and carved arches in Marrakech",
    highlights: [
      "Three nights in a riad in the medina",
      "Guided walk through the souks and Bahia Palace",
      "Morning at the Jardin Majorelle",
      "Day in the High Atlas with lunch in an Amazigh village",
    ],
    summary:
      "A quiet riad behind a busy medina, souks and storytellers in Jemaa el-Fnaa, then a day of mountain air in the High Atlas.",
    description: `You stay in a riad, a traditional house built around a courtyard garden, tucked away in the lanes of the medina, which has been a UNESCO World Heritage Site since 1985. Step out of the door and you are in the souks, among leather, lanterns, spices and woven rugs.

A local guide leads you through the maze to the Bahia Palace and its painted ceilings, and at dusk you join the crowds in Jemaa el-Fnaa, the great square of storytellers, musicians and food stalls. Start one morning early at the Jardin Majorelle, a garden of cobalt-blue walls and cactus.

On the last day a driver takes you into the High Atlas, about an hour and a half away. You walk through walnut groves and villages below Toubkal, the highest peak in North Africa, and eat lunch with an Amazigh (Berber) family before returning to the city.`,
    priceFrom: 760,
    durationDays: 4,
    featured: false,
    sortOrder: 29,
  },
];
