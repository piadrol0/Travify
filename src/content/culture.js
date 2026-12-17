// Culture notes for the countries Travify travels to. Trips and stays in each country are
// linked automatically from the database (by the destination's country, or the last part of a
// stay's location), so new trips appear here without editing this file.

/**
 * @typedef {{ text: string, lang: string, meaning: string }} Phrase
 * @typedef {{ id: string, country: string, places: string, greeting: string, table: string,
 *   goodToKnow: string, phrase: Phrase, reading?: { href: string, label: string }[] }} CultureGuide
 */

/** @type {CultureGuide[]} */
export const cultureGuides = [
  {
    id: "australia",
    country: "Australia",
    places: "The Whitsunday Islands and the Nullarbor coast",
    greeting: "First names and a relaxed “how are you going?” are normal, even with people you have just met.",
    table: "Tipping is not expected. In many pubs you order and pay at the bar.",
    goodToKnow:
      "Much of this country is cared for by Aboriginal and Torres Strait Islander peoples. The Whitsundays are Ngaro sea country and the Bunda Cliffs are on Mirning land. Follow signs about places you shouldn't enter or photograph, and wear a stinger suit when swimming in tropical waters from about November to May.",
    phrase: { text: "No worries", lang: "en-AU", meaning: "You're welcome, or it's fine" },
  },
  {
    id: "austria",
    country: "Austria",
    places: "Hallstatt",
    greeting: "Say “Grüß Gott” or “Servus” when you walk into a shop or a small restaurant. People notice if you don't.",
    table: "Look each other in the eye when you say “Prost”. Round the bill up by five to ten percent and tell the waiter the total as you pay.",
    goodToKnow:
      "Shops close on Sundays. People live in the houses you are photographing, so keep to the lanes and keep your voice down early and late.",
    phrase: { text: "Grüß Gott", lang: "de-AT", meaning: "Hello, the usual greeting in Austria" },
  },
  {
    id: "france",
    country: "France",
    places: "Paris",
    greeting: "Always start with “bonjour”, then ask your question. Skipping it is the most common mistake visitors make.",
    table: "Service is included by law. Leave small change if you were happy. Tap water is free if you ask for “une carafe d'eau”.",
    goodToKnow: "Lunch is usually served from twelve to two. Many kitchens close in the afternoon and open again around seven.",
    phrase: { text: "Bonjour", lang: "fr", meaning: "Good day" },
  },
  {
    id: "indonesia",
    country: "Indonesia",
    places: "Lombok",
    greeting: "Smile and say “selamat pagi” in the morning. Use your right hand to give or receive anything.",
    table: "Many small warungs have no written prices, so it is normal to ask first. Tips are appreciated but not expected.",
    goodToKnow:
      "Lombok is mostly Muslim, with Hindu communities in the west. Dress modestly away from the beach and take a sarong for temples.",
    phrase: { text: "Terima kasih", lang: "id", meaning: "Thank you" },
  },
  {
    id: "maldives",
    country: "Maldives",
    places: "North Malé Atoll",
    greeting: "Resorts are relaxed. On local islands people are more reserved, and a smile and a quiet greeting go a long way.",
    table: "Alcohol is served at resorts and on licensed boats, not on inhabited local islands. Most resorts add a service charge, so check the bill before you tip.",
    goodToKnow:
      "The Maldives is a Muslim country. On local islands cover your shoulders and knees, and wear swimwear only on the beaches set aside for visitors. Never stand on coral or touch it while snorkelling.",
    phrase: { text: "Shukuriyaa", lang: "dv", meaning: "Thank you, in Dhivehi" },
  },
  {
    id: "norway",
    country: "Norway",
    places: "Geirangerfjord and the Lofoten Islands",
    greeting: "A simple “hei” works with everyone. Personal space is generous, and quiet isn't unfriendly.",
    table: "Tipping is optional. Cards are accepted almost everywhere, so you may never need cash.",
    goodToKnow:
      "The right to roam lets you walk and camp on open land, as long as you leave no trace and stay well away from houses. Take your shoes off when you go into someone's home.",
    phrase: { text: "Tusen takk", lang: "no", meaning: "A thousand thanks" },
  },
  {
    id: "portugal",
    country: "Portugal",
    places: "The Algarve and Ericeira",
    greeting: "Say “bom dia” until lunch and “boa tarde” after it. Friends greet each other with a kiss on each cheek; a handshake is fine with everyone else.",
    table:
      "Bread, olives and cheese put on the table before you order are not free. Send back what you don't want and it won't be charged. Rounding up the bill is enough of a tip.",
    goodToKnow:
      "Lunch is the main meal and often runs from one until three. The Atlantic is cold and its currents are strong, so swim where lifeguards fly a green flag.",
    phrase: { text: "Obrigado", lang: "pt", meaning: "Thank you (women usually say “obrigada”)" },
  },
  {
    id: "switzerland",
    country: "Switzerland",
    places: "Kandersteg and Oeschinen Lake",
    greeting: "Walkers greet each other on mountain paths. In this part of the country the word is “Grüessech”.",
    table: "Service is included in the price. Rounding up is kind but not expected.",
    goodToKnow: "Trains leave on time, to the minute. Close gates behind you on alpine pastures and give cows with calves plenty of room.",
    phrase: { text: "Grüessech", lang: "de-CH", meaning: "Hello, in the dialect of Bern" },
  },
  {
    id: "tanzania",
    country: "Tanzania",
    places: "Zanzibar",
    greeting: "Greetings are longer here, and worth the time. Ask how someone is before you ask for anything.",
    table: "Eat and pass food with your right hand. During Ramadan, avoid eating and drinking in public in the daytime.",
    goodToKnow:
      "Most people in Zanzibar are Muslim. Swimwear is fine on the beach, but cover your shoulders and knees in villages and in Stone Town. Ask before you photograph anyone.",
    phrase: { text: "Asante sana", lang: "sw", meaning: "Thank you very much" },
    reading: [{ href: "/blog/first-timers-guide-to-zanzibar-east-coast", label: "A first-timer's guide to Zanzibar's east coast" }],
  },
];
