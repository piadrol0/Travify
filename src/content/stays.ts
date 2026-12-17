import type { StaticImageData } from "next/image";
import hallstatt from "@/images/hallstatt.jpg";
import lofoten from "@/images/lofoten.jpg";
import sandbar from "@/images/sandbar.jpg";
import zanzibarBeach from "@/images/zanzibar-beach.jpg";

export type Stay = {
  slug: string;
  name: string;
  place: string;
  /** Slug of the destination this stay belongs to. */
  destination: string;
  summary: string;
  description: string[];
  amenities: string[];
  sleeps: number;
  /** Rooms or cabins that can be booked for the same night. */
  units: number;
  /** Price per night in US dollars. */
  price: number;
  image: StaticImageData;
  alt: string;
};

export const stays: Stay[] = [
  {
    slug: "hotel-senggigi",
    name: "Hotel Senggigi",
    place: "Lombok, Indonesia",
    destination: "lombok",
    summary: "Wake up by a clean, quiet beach and take a boat to the Gili Islands after breakfast.",
    description: [
      "Rooms look out over the garden or the sea, and the beach is a few steps from the door. In the evening the whole bay faces the sunset.",
      "It is a good base if you want to mix days on the sand with trips to the Gili Islands and the waterfalls inland.",
    ],
    amenities: ["Breakfast", "Pool", "Wi-Fi", "Air conditioning", "Boat trips from the beach"],
    sleeps: 3,
    units: 6,
    price: 95,
    image: sandbar,
    alt: "A person walking along a white sandbar with clear water on both sides",
  },
  {
    slug: "hamnoy-fishing-cabin",
    name: "Hamnøy fishing cabin",
    place: "Lofoten, Norway",
    destination: "lofoten",
    summary: "A red wooden rorbu on stilts, with the tide under the floor and mountains on every side.",
    description: [
      "Crews slept in cabins like this during the winter cod season. This one keeps the timber walls and the view, and adds a proper kitchen, a warm shower and thick duvets.",
      "Cook your own dinner with fish from the harbour, then keep an eye on the sky. From September to March you may see the northern lights from the deck.",
    ],
    amenities: ["Kitchen", "Wi-Fi", "Heating", "Parking", "Deck over the water"],
    sleeps: 4,
    units: 3,
    price: 210,
    image: lofoten,
    alt: "Red wooden cabins on a rocky shore below a sharp mountain",
  },
  {
    slug: "hallstatt-lake-room",
    name: "Hallstatt lake room",
    place: "Upper Austria",
    destination: "hallstatt",
    summary: "A wooden balcony over the water in the old part of the village, a short walk from the boat.",
    description: [
      "The room is simple and quiet, with pine floors and a balcony that faces the lake. You will hear the church bells and not much else.",
      "Breakfast is served downstairs from seven, early enough to be out on the lanes before the first buses arrive.",
    ],
    amenities: ["Breakfast", "Wi-Fi", "Balcony", "Luggage storage"],
    sleeps: 2,
    units: 4,
    price: 165,
    image: hallstatt,
    alt: "The village of Hallstatt and its church spire reflected in the lake",
  },
  {
    slug: "nungwi-beach-bungalow",
    name: "Nungwi beach bungalow",
    place: "Zanzibar, Tanzania",
    destination: "zanzibar",
    summary: "A thatched bungalow set back from the sand, with dhows sailing past in the evening.",
    description: [
      "Each bungalow has its own shaded porch and an outdoor shower. The beach is at the end of the path, and you can swim for most of the day.",
      "The village and its boatbuilders are ten minutes away on foot. We can arrange a dhow trip at sunset.",
    ],
    amenities: ["Breakfast", "Wi-Fi", "Fan and mosquito nets", "Porch", "Airport transfer"],
    sleeps: 3,
    units: 5,
    price: 120,
    image: zanzibarBeach,
    alt: "Wooden boats moored along a white beach lined with palms",
  },
];

export const getStay = (slug: string) => stays.find((s) => s.slug === slug);
