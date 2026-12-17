import type { StaticImageData } from "next/image";
import bundaCliffs from "@/images/bunda-cliffs.jpg";
import surfWalkers from "@/images/surf-walkers.jpg";
import zanzibarBeach from "@/images/zanzibar-beach.jpg";
import zanzibarDhow from "@/images/zanzibar-dhow.jpg";

export type Section = { heading?: string; paragraphs: string[]; list?: string[] };

export type Post = {
  slug: string;
  title: string;
  summary: string;
  category: "Traveling" | "Planning" | "Wildlife";
  /** ISO date, for example 2025-09-12. */
  date: string;
  minutes: number;
  image: StaticImageData;
  alt: string;
  sections: Section[];
};

export const posts: Post[] = [
  {
    slug: "5-reasons-solo-travel",
    title: "5 reasons why solo travel is the best gift you can give yourself",
    summary: "Nobody to wait for, nobody to persuade. What changes when the only person you have to agree with is you.",
    category: "Traveling",
    date: "2025-09-12",
    minutes: 5,
    image: zanzibarDhow,
    alt: "A wooden dhow moored in shallow turquoise water off a white beach",
    sections: [
      {
        paragraphs: [
          "Traveling alone sounds lonely until you do it. Then it mostly feels like having time. Here are five reasons to try it, and a few practical notes for a first trip.",
        ],
      },
      {
        heading: "1. You find out what you actually like",
        paragraphs: [
          "With other people, every day is a negotiation. Alone, you can spend three hours in one museum room or skip the museum altogether. After a few days you notice a pattern, and it is often not the one you expected.",
        ],
      },
      {
        heading: "2. You talk to more people",
        paragraphs: [
          "Two friends at a table look complete. One person at a table looks approachable. Hosts, guides and other travelers start conversations with people who are on their own.",
        ],
      },
      {
        heading: "3. Small problems make you capable",
        paragraphs: [
          "You will miss a bus. You will order the wrong thing. Sorting it out yourself, in a place you don't know, builds a kind of confidence that stays with you when you get home.",
        ],
      },
      {
        heading: "4. The pace is yours",
        paragraphs: [
          "Get up for the sunrise or sleep until ten. Stay an extra night because the weather turned good. A solo plan can change without a discussion.",
        ],
      },
      {
        heading: "5. You come back with more to share",
        paragraphs: [
          "When there is nobody to turn to and say “look at that”, you pay closer attention. The stories are better for it.",
        ],
      },
      {
        heading: "If it is your first time",
        paragraphs: ["Keep the first trip simple:"],
        list: [
          "Pick somewhere with easy public transport. Paris and Hallstatt both work well.",
          "Book the first two nights and arrive in daylight.",
          "Send your plan to one person at home and agree when you will check in.",
          "Join a group day early on. It is an easy way to meet people.",
        ],
      },
    ],
  },
  {
    slug: "when-to-go-where",
    title: "When to go where: a month-by-month guide",
    summary: "The right month matters more than the right hotel. Here is how the year fits our nine destinations.",
    category: "Planning",
    date: "2025-07-20",
    minutes: 4,
    image: zanzibarBeach,
    alt: "Wooden boats moored along a white beach lined with palms",
    sections: [
      {
        paragraphs: [
          "Most disappointing trips are good places visited in the wrong month. Every destination on Travify has a strip showing its best months, and this is the thinking behind them.",
        ],
      },
      {
        heading: "January to March",
        paragraphs: [
          "Zanzibar is hot and calm until the long rains start in March. In the far north, February and March bring returning daylight and dark nights, which is the best balance for northern lights in Lofoten.",
        ],
      },
      {
        heading: "April to June",
        paragraphs: [
          "Paris is at its best from April. In May the waterfalls in Geirangerfjord are full of snowmelt and the boats are running again in Hallstatt. Lombok and the Whitsundays both move into their dry season.",
        ],
      },
      {
        heading: "July and August",
        paragraphs: [
          "This is peak walking season in the Alps and in Norway. Book early. If you would rather avoid crowds, go south. It is whale season at the Bunda Cliffs.",
        ],
      },
      {
        heading: "September and October",
        paragraphs: [
          "The best two months of the year for value. The Alps are still walkable, Paris is mild again, and Zanzibar, Lombok and the Whitsundays are dry.",
        ],
      },
      {
        heading: "November and December",
        paragraphs: [
          "The quietest stretch. Zanzibar dries out again in December. Elsewhere it is a good time to plan, because the most popular summer dates go first.",
        ],
      },
    ],
  },
  {
    slug: "one-bag-beach-boat-mountain",
    title: "One bag for a beach, a boat and a mountain",
    summary: "How to pack for three kinds of weather without checking a suitcase.",
    category: "Planning",
    date: "2025-02-10",
    minutes: 4,
    image: surfWalkers,
    alt: "People walking along a wide beach beside breaking waves, seen from above",
    sections: [
      {
        paragraphs: [
          "You can cover nearly every trip we run with one 40-litre bag. The trick is to pack layers that work together, not outfits that don't.",
        ],
      },
      {
        heading: "Start with the layers",
        paragraphs: ["Four thin layers beat one thick one, because you can wear them all or none of them:"],
        list: [
          "Two quick-drying T-shirts and one long-sleeved shirt",
          "A light fleece or wool jumper",
          "A packable insulated jacket",
          "A proper waterproof shell, not just a windbreaker",
        ],
      },
      {
        heading: "Limit yourself to two pairs of shoes",
        paragraphs: [
          "Wear the heavy pair on the plane. Walking shoes plus sandals will do for a boat, a beach and most mountain paths.",
        ],
      },
      {
        heading: "Pack for the boat",
        paragraphs: [
          "Soft bags stow more easily than hard cases. Put electronics in a dry bag, keep sunscreen within reach and take a hat that won't blow off.",
        ],
      },
      {
        heading: "Leave space",
        paragraphs: [
          "If the bag is full when you leave, it will be too small when you come back. Take one thing out before you close it. Our free packing checklist is a good final check.",
        ],
      },
    ],
  },
  {
    slug: "whale-season-bunda-cliffs",
    title: "Whale season at the Bunda Cliffs",
    summary: "Why southern right whales come so close to shore, and how to see them well.",
    category: "Wildlife",
    date: "2025-05-28",
    minutes: 3,
    image: bundaCliffs,
    alt: "Limestone cliffs dropping into a bright turquoise sea",
    sections: [
      {
        paragraphs: [
          "Every winter southern right whales leave the cold water around Antarctica and swim north to the coast of Australia. One of their most important nurseries is at the Head of the Bight, beside the Bunda Cliffs.",
        ],
      },
      {
        heading: "Why they come",
        paragraphs: [
          "The bay is sheltered and shallow, which makes it a safer place to give birth. Mothers stay close to the shore for weeks while the calves put on weight for the journey south.",
        ],
      },
      {
        heading: "When to go",
        paragraphs: [
          "Whales usually arrive from June and leave by October. Around the middle of the season you have the best chance of seeing calves.",
        ],
      },
      {
        heading: "How to watch",
        paragraphs: ["You don't need a boat. The boardwalks at the viewing centre look straight down on the water."],
        list: [
          "Bring binoculars, even though the whales can be close",
          "Go on a calm morning, when it is easier to spot them",
          "Wear a windproof layer. There is no shelter on the cliffs.",
          "Stay behind the barriers. The cliff edges are undercut and can give way.",
        ],
      },
    ],
  },
];

export const postsByDate = [...posts].sort((a, b) => b.date.localeCompare(a.date));
export const postCategories = [...new Set(posts.map((p) => p.category))];
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
