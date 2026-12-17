export type CultureGuide = {
  id: string;
  country: string;
  places: string;
  destinations: string[];
  greeting: string;
  table: string;
  goodToKnow: string;
  phrase: { text: string; lang: string; meaning: string };
};

export const cultureGuides: CultureGuide[] = [
  {
    id: "austria",
    country: "Austria",
    places: "Hallstatt",
    destinations: ["hallstatt"],
    greeting: "Say “Grüß Gott” or “Servus” when you enter a shop or a small restaurant. People notice if you don't.",
    table:
      "Look each other in the eye when you say “Prost”. Round the bill up by five to ten percent and tell the waiter the total as you pay.",
    goodToKnow:
      "Shops close on Sundays. People live in the houses you are photographing, so keep to the lanes and keep your voice down early and late.",
    phrase: { text: "Grüß Gott", lang: "de", meaning: "Hello, the usual greeting in Austria" },
  },
  {
    id: "switzerland",
    country: "Switzerland",
    places: "Oeschinensee",
    destinations: ["oeschinensee"],
    greeting: "Walkers greet each other on mountain paths. In this region the word is “Grüessech”.",
    table: "Service is included in the price. Rounding up is kind but not expected.",
    goodToKnow:
      "Trains leave on time, to the minute. Close gates behind you on alpine pastures and give cows with calves plenty of room.",
    phrase: { text: "Grüessech", lang: "de-CH", meaning: "Hello, in the dialect of Bern" },
  },
  {
    id: "norway",
    country: "Norway",
    places: "Geirangerfjord and Lofoten",
    destinations: ["geirangerfjord", "lofoten"],
    greeting: "A simple “hei” works with everyone. Personal space is generous, and quiet isn't unfriendly.",
    table: "Tipping is optional. Cards are accepted almost everywhere, so you may never need cash.",
    goodToKnow:
      "The right to roam lets you walk and camp on open land, as long as you leave no trace and stay well away from houses. Take your shoes off when you enter a home.",
    phrase: { text: "Tusen takk", lang: "no", meaning: "A thousand thanks" },
  },
  {
    id: "france",
    country: "France",
    places: "Paris",
    destinations: ["paris"],
    greeting:
      "Always start with “bonjour”, then ask your question. Skipping it is the most common mistake visitors make.",
    table:
      "Service is included by law. Leave small change if you were happy. Tap water is free if you ask for “une carafe d'eau”.",
    goodToKnow:
      "Lunch is usually served from twelve to two. Many kitchens close in the afternoon and open again around seven.",
    phrase: { text: "Bonjour", lang: "fr", meaning: "Good day" },
  },
  {
    id: "zanzibar",
    country: "Tanzania",
    places: "Zanzibar",
    destinations: ["zanzibar"],
    greeting: "Greetings are longer here, and worth the time. Ask how someone is before you ask for anything.",
    table:
      "Eat and pass food with your right hand. During Ramadan, avoid eating and drinking in public in the daytime.",
    goodToKnow:
      "Most people in Zanzibar are Muslim. Swimwear is fine on the beach, but cover your shoulders and knees in villages and in Stone Town. Ask before you photograph anyone.",
    phrase: { text: "Asante sana", lang: "sw", meaning: "Thank you very much" },
  },
  {
    id: "indonesia",
    country: "Indonesia",
    places: "Lombok and the Gili Islands",
    destinations: ["lombok"],
    greeting: "Smile and say “selamat pagi” in the morning. Use your right hand to give or receive anything.",
    table:
      "Many small warungs have no written prices. It is normal to ask first. Tips are appreciated but not expected.",
    goodToKnow:
      "Lombok is mostly Muslim, with Hindu communities in the west. Dress modestly away from the beach and take a sarong for temples.",
    phrase: { text: "Terima kasih", lang: "id", meaning: "Thank you" },
  },
  {
    id: "australia",
    country: "Australia",
    places: "Whitehaven Beach and the Bunda Cliffs",
    destinations: ["whitehaven-beach", "bunda-cliffs"],
    greeting: "First names and a relaxed “how are you going?” are normal, even with people you have just met.",
    table: "Tipping is not expected. In many pubs you order and pay at the counter.",
    goodToKnow:
      "Much of this country is cared for by Aboriginal and Torres Strait Islander peoples. Whitehaven lies in Ngaro sea country, and the land along the Bight is Aboriginal land. Follow signs about places you shouldn't enter or photograph.",
    phrase: { text: "No worries", lang: "en-AU", meaning: "You're welcome, or it's fine" },
  },
];
