import type { StaticImageData } from "next/image";
import bundaCliffs from "@/images/bunda-cliffs.jpg";
import geirangerfjord from "@/images/geirangerfjord.jpg";
import hallstatt from "@/images/hallstatt.jpg";
import islandBoats from "@/images/island-boats.jpg";
import lofoten from "@/images/lofoten.jpg";
import oeschinensee from "@/images/oeschinensee.jpg";
import paris from "@/images/paris.webp";
import whitsundays from "@/images/whitsundays.jpg";
import zanzibarDhow from "@/images/zanzibar-dhow.jpg";

export const landscapes = {
  beach: "Beaches and islands",
  coast: "Wild coast",
  lake: "Lakes",
  mountains: "Mountains",
  fjord: "Fjords",
  city: "Cities",
} as const;

export type Landscape = keyof typeof landscapes;

export type Destination = {
  slug: string;
  place: string;
  country: string;
  region: string;
  /** Headline used on cards and the trip page. */
  title: string;
  landscapes: Landscape[];
  /** Months (1-12) with the best conditions. */
  bestMonths: number[];
  nights: number;
  /** Price per person in US dollars. */
  price: number;
  summary: string;
  description: string[];
  highlights: string[];
  included: string[];
  gettingThere: string;
  seasonNote: string;
  image: StaticImageData;
  alt: string;
};

export const destinations: Destination[] = [
  {
    slug: "hallstatt",
    place: "Hallstatt",
    country: "Austria",
    region: "Salzkammergut",
    title: "Lakeside days in Hallstatt",
    landscapes: ["lake", "mountains"],
    bestMonths: [5, 6, 7, 8, 9, 10],
    nights: 4,
    price: 890,
    summary:
      "Wooden houses stacked between a steep mountainside and a still lake, with a salt mine above the rooftops.",
    description: [
      "Hallstatt sits on a strip of land so narrow that many houses were built up the slope instead of along the shore. People have mined salt here for thousands of years, and the village gave its name to a whole period of the early Iron Age.",
      "Most visitors come for a few hours around midday. Staying the night gives you the two best parts of the day, early morning and evening, when the lake goes flat and the lanes empty out.",
    ],
    highlights: [
      "Cross the lake by boat from the railway station, the traditional way in",
      "Walk up to the salt-mining valley above the village",
      "Look down on the lake from the Dachstein mountains",
      "Have the waterfront to yourself before the day visitors arrive",
    ],
    included: [
      "4 nights in a lakeside guesthouse",
      "Breakfast each day",
      "Local guide for one day",
      "Lake crossing by boat",
    ],
    gettingThere:
      "Fly to Salzburg, then travel by train with one change. Hallstatt station is across the lake, and a boat meets the trains.",
    seasonNote:
      "May to October has the mildest weather and the most boats. Winter is quiet and often snowy, and some mountain routes close.",
    image: hallstatt,
    alt: "The village of Hallstatt and its church spire reflected in the lake",
  },
  {
    slug: "whitehaven-beach",
    place: "Whitehaven Beach",
    country: "Australia",
    region: "Whitsunday Islands, Queensland",
    title: "Sunset cruise at Whitehaven Beach",
    landscapes: ["beach"],
    bestMonths: [5, 6, 7, 8, 9, 10],
    nights: 3,
    price: 1150,
    summary:
      "Three days under sail through the Whitsundays, with anchor down at one of the whitest beaches in the world.",
    description: [
      "Whitehaven runs for about seven kilometres along Whitsunday Island. The sand is almost pure silica, so it stays cool underfoot and squeaks when you walk on it. There are no roads and no shops. You arrive by boat, seaplane or helicopter.",
      "This trip sails from the mainland and takes its time. You swim and snorkel during the day, then watch the sun go down from the deck.",
    ],
    highlights: [
      "Walk to the Hill Inlet lookout, where the tide swirls sand and water together",
      "Snorkel on the fringing reefs around the islands",
      "Watch the sunset from the deck with the sails down",
      "Sleep on board at a sheltered anchorage",
    ],
    included: ["3 nights on board", "All meals", "Snorkelling gear and stinger suits", "Skipper and crew"],
    gettingThere: "Fly to Proserpine or Hamilton Island. Boats leave from Airlie Beach, a short drive from Proserpine.",
    seasonNote:
      "May to October is dry and warm. From about November to May you need a stinger suit to swim, and the summer months bring heavy rain.",
    image: whitsundays,
    alt: "A white sailing boat at anchor on calm turquoise water",
  },
  {
    slug: "bunda-cliffs",
    place: "Bunda Cliffs",
    country: "Australia",
    region: "Nullarbor Plain, South Australia",
    title: "The edge of the Nullarbor",
    landscapes: ["coast"],
    bestMonths: [6, 7, 8, 9, 10],
    nights: 5,
    price: 1320,
    summary:
      "A treeless plain ends without warning in limestone cliffs, with the Southern Ocean and passing whales below.",
    description: [
      "For hours the Nullarbor is flat, dry and almost empty. Then the ground simply stops. The Bunda Cliffs are among the longest unbroken lines of sea cliffs in the world, and in places you can stand within sight of the edge with nothing else in view.",
      "Between June and October southern right whales gather at the Head of the Bight to give birth and raise their calves. You can watch them from the boardwalks above the water.",
    ],
    highlights: [
      "Stand at the clifftop lookouts just off the Eyre Highway",
      "Watch southern right whales and calves at the Head of the Bight",
      "Drive across the treeless plain on the Eyre Highway",
      "See a night sky with no towns anywhere near it",
    ],
    included: [
      "5 nights in roadhouses and camps",
      "All meals on the road",
      "4WD and driver guide",
      "Entry to the whale-watching centre",
    ],
    gettingThere: "Fly from Adelaide to Ceduna. We drive west along the Eyre Highway from there.",
    seasonNote: "Whales are usually here from June to October. Summer is very hot and the whales have gone south.",
    image: bundaCliffs,
    alt: "Limestone cliffs dropping into a bright turquoise sea",
  },
  {
    slug: "oeschinensee",
    place: "Oeschinensee",
    country: "Switzerland",
    region: "Kandersteg, Bernese Oberland",
    title: "Walking above Oeschinensee",
    landscapes: ["lake", "mountains"],
    bestMonths: [6, 7, 8, 9, 10],
    nights: 5,
    price: 1480,
    summary:
      "An intensely blue lake under three-thousand-metre peaks, with a balcony path that looks straight down on it.",
    description: [
      "Oeschinensee fills a bowl beneath the Blüemlisalp mountains. Snowmelt pours down the walls all summer, and the lake has no stream running out of it on the surface. It drains underground instead.",
      "The gondola from Kandersteg does most of the climbing. From the top station it is an easy walk to the shore, or a longer day along the high path on the northern side.",
    ],
    highlights: [
      "Walk the high panorama path from Heuberg above the lake",
      "Row across in a hired boat",
      "Swim, if you don't mind cold water",
      "Stop for lunch at a farm in the alpine pasture",
    ],
    included: [
      "5 nights in a Kandersteg guesthouse",
      "Breakfast each day",
      "Gondola tickets",
      "Mountain guide for two walks",
    ],
    gettingThere:
      "Take the train from Zurich, Geneva or Bern to Kandersteg. The gondola is a short walk from the station.",
    seasonNote: "The high paths are normally clear of snow from June to October. In winter the lake can freeze over.",
    image: oeschinensee,
    alt: "Two walkers resting on a boulder above a blue alpine lake",
  },
  {
    slug: "geirangerfjord",
    place: "Geirangerfjord",
    country: "Norway",
    region: "Møre og Romsdal",
    title: "Deep water at Geirangerfjord",
    landscapes: ["fjord", "mountains"],
    bestMonths: [5, 6, 7, 8, 9],
    nights: 5,
    price: 1590,
    summary: "Fifteen kilometres of dark water between green walls, with waterfalls dropping straight into the fjord.",
    description: [
      "Geirangerfjord is the narrow, dramatic one. The sides are so steep that the farms built on them could only be reached by ladder or by boat. Most were abandoned last century, and you can still walk to a few.",
      "It is a UNESCO World Heritage site, and the best way to see it is slowly. We go by ferry and kayak, then on foot once the snow has cleared.",
    ],
    highlights: [
      "Pass the Seven Sisters waterfall by ferry",
      "Paddle the fjord by kayak in the early morning",
      "Walk up to the abandoned farm at Skageflå",
      "Drive the hairpins of the Eagle Road",
    ],
    included: [
      "5 nights in a fjord hotel",
      "Breakfast and three dinners",
      "Kayak, guide and dry gear",
      "Ferry tickets",
    ],
    gettingThere: "Fly to Ålesund, then travel by road and ferry to Geiranger in about three hours.",
    seasonNote: "The waterfalls are strongest in May and June as the snow melts. Mountain roads are closed in winter.",
    image: geirangerfjord,
    alt: "A cruise ship far below in a narrow fjord with steep green sides",
  },
  {
    slug: "lofoten",
    place: "Lofoten",
    country: "Norway",
    region: "Hamnøy, above the Arctic Circle",
    title: "Cabins and light in Lofoten",
    landscapes: ["coast", "mountains"],
    bestMonths: [2, 3, 6, 7, 8, 9],
    nights: 6,
    price: 1740,
    summary: "Red fishing cabins on bare rock above the Arctic Circle. Midnight sun in June, northern lights in March.",
    description: [
      "Hamnøy is one of the oldest fishing villages in Lofoten. Its red cabins, called rorbuer, were built on stilts for the crews who came each winter for the cod. Today you can sleep in one, with the tide moving under the floor.",
      "There are really two trips here. In summer the sun doesn't set for weeks and you can walk at midnight. From September to March the nights are long enough for the northern lights.",
    ],
    highlights: [
      "Sleep in a traditional rorbu over the water",
      "Climb the stone steps of Reinebringen in summer",
      "Look for the northern lights between September and March",
      "Go out with a local fishing boat",
    ],
    included: ["6 nights in a rorbu cabin", "Breakfast supplies", "Guide for three days", "Boat trip"],
    gettingThere: "Fly to Leknes by way of Bodø, then drive about an hour along the E10.",
    seasonNote:
      "Choose June to August for walking and midnight sun. Choose February, March or September for dark skies and northern lights.",
    image: lofoten,
    alt: "Red wooden cabins on a rocky shore below a sharp mountain",
  },
  {
    slug: "paris",
    place: "Paris",
    country: "France",
    region: "Île-de-France",
    title: "Paris on foot and by river",
    landscapes: ["city"],
    bestMonths: [4, 5, 6, 9, 10],
    nights: 4,
    price: 980,
    summary: "Four unhurried days along the Seine, planned around neighbourhoods rather than queues.",
    description: [
      "Paris is smaller than people expect. You can cross the middle of it on foot in an afternoon, and that is the best way to see how it fits together. We plan each day around one or two neighbourhoods so you spend your time there and not underground.",
      "The big sights are booked ahead for quiet hours. The rest of the time is for markets, bookshops, long lunches and the river.",
    ],
    highlights: [
      "Go up the Eiffel Tower with a timed ticket",
      "Cross the city along the banks of the Seine",
      "Shop for a picnic at a morning market",
      "See the lights come on from the water",
    ],
    included: [
      "4 nights in a small central hotel",
      "Breakfast each day",
      "Walking guide for two mornings",
      "Evening river cruise",
    ],
    gettingThere: "Arrive by train at Gare du Nord or Gare de Lyon, or fly to Charles de Gaulle or Orly.",
    seasonNote:
      "April to June and September to October are mild and less crowded. Many small shops close for part of August.",
    image: paris,
    alt: "The Eiffel Tower above the Seine under a pink evening sky",
  },
  {
    slug: "zanzibar",
    place: "Zanzibar",
    country: "Tanzania",
    region: "Nungwi, northern Zanzibar",
    title: "Dhows and reefs in Zanzibar",
    landscapes: ["beach"],
    bestMonths: [1, 2, 6, 7, 8, 9, 10, 12],
    nights: 7,
    price: 1390,
    summary: "White sand at the northern tip of the island, where wooden dhows are still built by hand on the beach.",
    description: [
      "Nungwi is a fishing and boat-building village as well as a beach. Dhows go out in the evening and come back with the catch in the morning, and you can watch new ones take shape on the sand.",
      "The tide goes out a long way on much of Zanzibar's coast. Up here the change is smaller, so you can swim for most of the day. We finish with a night among the carved doors and narrow lanes of Stone Town.",
    ],
    highlights: [
      "Sail at sunset on a traditional dhow",
      "Snorkel on the reef around Mnemba",
      "Visit the boatbuilders in Nungwi village",
      "Explore Stone Town with a local guide",
    ],
    included: [
      "6 nights by the beach and 1 in Stone Town",
      "Breakfast each day",
      "Dhow trip and snorkelling day",
      "Airport transfers",
    ],
    gettingThere: "Fly to Zanzibar, then drive north for about an hour and a half.",
    seasonNote:
      "June to October is dry and breezy, and December to February is hot and calm. The heaviest rain falls from March to May.",
    image: zanzibarDhow,
    alt: "A wooden dhow moored in shallow turquoise water off a white beach",
  },
  {
    slug: "lombok",
    place: "Lombok",
    country: "Indonesia",
    region: "Senggigi and the Gili Islands",
    title: "Island hopping from Lombok",
    landscapes: ["beach"],
    bestMonths: [5, 6, 7, 8, 9],
    nights: 7,
    price: 1080,
    summary: "Quiet beaches, three small islands without cars, and turtles close enough to the shore to swim with.",
    description: [
      "Lombok is the next island east of Bali and a good deal calmer. Senggigi curves along the west coast in a string of bays, with sunsets over the strait and the volcano Rinjani behind you.",
      "Boats run from here to Gili Air, Gili Meno and Gili Trawangan. There are no cars on any of them. You get around on foot, by bicycle or by horse cart, and the reef starts a short swim from the sand.",
    ],
    highlights: [
      "Visit all three Gili Islands by boat",
      "Snorkel with green turtles",
      "Walk to the waterfalls near Senaru, below Mount Rinjani",
      "Eat grilled fish on the beach in Senggigi",
    ],
    included: [
      "7 nights at Hotel Senggigi",
      "Breakfast each day",
      "Boat trips to the Gili Islands",
      "Snorkelling gear",
    ],
    gettingThere: "Fly to Lombok and drive about an hour and a half, or take a fast boat from Bali.",
    seasonNote:
      "May to September is the dry season. From November to March expect short, heavy showers and rougher crossings.",
    image: islandBoats,
    alt: "Two small boats moored off a tiny island ringed with white sand and palms",
  },
];

export const getDestination = (slug: string) => destinations.find((d) => d.slug === slug);

const simplify = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("ø", "o")
    .replaceAll("æ", "ae")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

const searchText = new Map(
  destinations.map((d) => [
    d.slug,
    simplify(
      [
        d.place,
        d.country,
        d.region,
        d.title,
        d.summary,
        ...d.highlights,
        ...d.landscapes.map((l) => landscapes[l]),
      ].join(" "),
    ),
  ]),
);

/** Filters by words in the text, by landscape, and by months that must all be good ones. */
export function searchDestinations({ q = "", type, months = [] }: { q?: string; type?: Landscape; months?: number[] }) {
  const words = simplify(q)
    .split(/[\s,]+/)
    .filter(Boolean);
  return destinations.filter(
    (d) =>
      words.every((word) => searchText.get(d.slug)!.includes(word)) &&
      (!type || d.landscapes.includes(type)) &&
      months.every((month) => d.bestMonths.includes(month)),
  );
}
