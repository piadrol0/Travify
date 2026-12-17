// Culture notes for the 20 countries Travify travels to. Trips and stays in each country are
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
    places: "Sydney, the Whitsunday Islands and the Nullarbor coast",
    greeting: "First names and a relaxed “how are you going?” are normal, even with people you have just met.",
    table: "Tipping is not expected. In many pubs you order and pay at the bar.",
    goodToKnow:
      "Much of this country is cared for by Aboriginal and Torres Strait Islander peoples. The Whitsundays are Ngaro sea country and the Bunda Cliffs are on Mirning land. Follow signs about places you shouldn't enter or photograph, and wear a stinger suit when swimming in tropical waters from about November to May.",
    phrase: { text: "No worries", lang: "en-AU", meaning: "You're welcome, or it's fine" },
  },
  {
    id: "austria",
    country: "Austria",
    places: "Hallstatt and Salzburg",
    greeting: "Say “Grüß Gott” or “Servus” when you walk into a shop or a small restaurant. People notice if you don't.",
    table: "Look each other in the eye when you say “Prost”. Round the bill up by five to ten percent and tell the waiter the total as you pay.",
    goodToKnow:
      "Shops close on Sundays. People live in the houses you are photographing, so keep to the lanes and keep your voice down early and late.",
    phrase: { text: "Grüß Gott", lang: "de-AT", meaning: "Hello, the usual greeting in Austria" },
  },
  {
    id: "canada",
    country: "Canada",
    places: "Banff and Lake Louise",
    greeting: "People are friendly and polite. A simple “hi” and “thanks” go a long way, and you'll hear “sorry” a lot.",
    table: "Tipping is expected: 15 to 20 percent in restaurants and a dollar or two a drink at the bar. Prices on menus and in shops don't include sales tax.",
    goodToKnow:
      "You need a Parks Canada pass to stop in Banff National Park. Stay at least 100 metres from bears and 30 metres from elk, carry bear spray on trails and never feed wildlife.",
    phrase: { text: "Double-double", lang: "en-CA", meaning: "A coffee with two creams and two sugars" },
  },
  {
    id: "croatia",
    country: "Croatia",
    places: "Dubrovnik",
    greeting: "Say “dobar dan” (good day) when you walk into a shop or a café. Most people switch to English easily.",
    table: "Leaving about ten percent for good service is appreciated. Coffee is for sitting over, and nobody will rush you to leave.",
    goodToKnow:
      "Dubrovnik fines people walking around the old town in swimwear or without a shirt, so keep beachwear for the beach. Croatia uses the euro.",
    phrase: { text: "Hvala", lang: "hr", meaning: "Thank you" },
  },
  {
    id: "france",
    country: "France",
    places: "Paris and Mont-Saint-Michel",
    greeting: "Always start with “bonjour”, then ask your question. Skipping it is the most common mistake visitors make.",
    table: "Service is included by law. Leave small change if you were happy. Tap water is free if you ask for “une carafe d'eau”.",
    goodToKnow: "Lunch is usually served from twelve to two. Many kitchens close in the afternoon and open again around seven.",
    phrase: { text: "Bonjour", lang: "fr", meaning: "Good day" },
  },
  {
    id: "greece",
    country: "Greece",
    places: "Santorini and west Crete",
    greeting: "“Yassas” is a polite hello and “kalimera” means good morning. A small upward nod means no.",
    table: "Dinner starts late, often after nine. Tavernas often bring a small dessert or a glass of raki on the house. Five to ten percent is a kind tip.",
    goodToKnow:
      "Cover your shoulders and knees in churches and monasteries. On the islands, put toilet paper in the bin rather than flushing it: the narrow pipes block easily.",
    phrase: { text: "Efharistó", lang: "el-Latn", meaning: "Thank you" },
  },
  {
    id: "iceland",
    country: "Iceland",
    places: "The south coast and Vík",
    greeting: "Icelanders are informal and use first names with everyone, even the president.",
    table: "Service is included and tipping isn't expected. Tap water is excellent, so there's no need to buy it bottled.",
    goodToKnow:
      "The weather changes fast: check the forecast and road conditions before every drive. Driving off the road is illegal and scars the moss for decades. On black-sand beaches, stay well back from the waves.",
    phrase: { text: "Takk fyrir", lang: "is", meaning: "Thank you" },
  },
  {
    id: "indonesia",
    country: "Indonesia",
    places: "Lombok and Ubud, Bali",
    greeting: "Smile and say “selamat pagi” in the morning. Use your right hand to give or receive anything.",
    table: "Many small warungs have no written prices, so it is normal to ask first. Tips are appreciated but not expected.",
    goodToKnow:
      "Lombok is mostly Muslim and Bali mostly Hindu. Dress modestly away from the beach, and wear a sarong and sash at temples (most lend them at the gate). Step around the small offerings you see on pavements.",
    phrase: { text: "Terima kasih", lang: "id", meaning: "Thank you" },
  },
  {
    id: "italy",
    country: "Italy",
    places: "The Amalfi Coast and Lake Como",
    greeting: "Say “buongiorno” until mid-afternoon and “buonasera” after that, including when you walk into a shop.",
    table: "Most restaurants add a small cover charge (“coperto”) for bread. Cappuccino is a morning drink; after a meal, order “un caffè”, which is an espresso.",
    goodToKnow: "Cover your shoulders and knees to go into churches. On the Amalfi Coast, buses and ferries fill up in summer, so set off early.",
    phrase: { text: "Grazie mille", lang: "it", meaning: "Thank you very much (literally, a thousand thanks)" },
  },
  {
    id: "japan",
    country: "Japan",
    places: "Kyoto and Mount Fuji",
    greeting: "A small bow is the usual greeting, and nobody expects yours to be perfect. Staff greet you with “irasshaimase”; no reply is needed.",
    table: "Don't tip: it causes confusion. Never stand chopsticks upright in rice or pass food from one pair of chopsticks to another.",
    goodToKnow:
      "Take your shoes off in homes, ryokan and many temples. Wash before you get into a hot-spring bath, and ask whether tattoos are allowed. Some of Gion's private lanes ban photography.",
    phrase: { text: "Arigatō gozaimasu", lang: "ja-Latn", meaning: "Thank you very much" },
  },
  {
    id: "maldives",
    country: "Maldives",
    places: "North Malé and Baa atolls",
    greeting: "Resorts are relaxed. On local islands people are more reserved, and a smile and a quiet greeting go a long way.",
    table: "Alcohol is served at resorts and on licensed boats, not on inhabited local islands. Most resorts add a service charge, so check the bill before you tip.",
    goodToKnow:
      "The Maldives is a Muslim country. On local islands cover your shoulders and knees, and wear swimwear only on the beaches set aside for visitors. Never stand on coral or touch it while snorkelling.",
    phrase: { text: "Shukuriyaa", lang: "dv", meaning: "Thank you, in Dhivehi" },
  },
  {
    id: "morocco",
    country: "Morocco",
    places: "Marrakech and the High Atlas",
    greeting: "“Salam alaikum” is the usual greeting, answered with “wa alaikum salam”. Many people also speak French.",
    table: "Eat and pass food with your right hand. Mint tea is a sign of welcome, so accept at least one glass. About ten percent is a good tip in restaurants.",
    goodToKnow:
      "Bargaining is expected in the souks, so agree a price before you buy. Dress modestly in the medina and the villages, and ask before you photograph anyone. Most mosques are open only to Muslims.",
    phrase: { text: "Shukran", lang: "ar-Latn", meaning: "Thank you" },
  },
  {
    id: "new-zealand",
    country: "New Zealand",
    places: "Milford Sound and Fiordland",
    greeting: "“Kia ora” is used by everyone, in shops and on the radio. People are relaxed and informal.",
    table: "Tipping isn't expected, though it's welcome for great service. Many cafés close in the middle of the afternoon.",
    goodToKnow:
      "Biosecurity is strict: declare all food and clean your hiking boots before you land, or you can be fined. In Fiordland, pack insect repellent for the sandflies.",
    phrase: { text: "Kia ora", lang: "mi", meaning: "Hello, thanks and good health, in te reo Māori" },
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
    id: "peru",
    country: "Peru",
    places: "Cusco, the Sacred Valley and Machu Picchu",
    greeting: "Say “buenos días” when you walk into a shop. Friends greet each other with a kiss on the right cheek.",
    table: "Tourist restaurants often add a service charge; if not, leave about ten percent. Coca tea is offered everywhere and helps with the altitude.",
    goodToKnow:
      "Cusco sits at about 3,400 metres, so take your first day slowly. Machu Picchu tickets are timed and sell out weeks ahead from May to September, and you need your passport to enter.",
    phrase: { text: "Sulpayki", lang: "qu", meaning: "Thank you, in Quechua" },
  },
  {
    id: "portugal",
    country: "Portugal",
    places: "Lisbon, the Algarve and Ericeira",
    greeting: "Say “bom dia” until lunch and “boa tarde” after it. Friends greet each other with a kiss on each cheek; a handshake is fine with everyone else.",
    table:
      "Bread, olives and cheese put on the table before you order are not free. Send back what you don't want and it won't be charged. Rounding up the bill is enough of a tip.",
    goodToKnow:
      "Lunch is the main meal and often runs from one until three. The Atlantic is cold and its currents are strong, so swim where lifeguards fly a green flag.",
    phrase: { text: "Obrigado", lang: "pt", meaning: "Thank you (women usually say “obrigada”)" },
  },
  {
    id: "spain",
    country: "Spain",
    places: "Barcelona",
    greeting: "Friends greet each other with two kisses, starting on the right; a handshake is fine when you first meet. In Barcelona you'll hear Catalan as well as Spanish.",
    table: "Lunch is around two and dinner after nine. Tips are modest: round up, or leave a few euros for good service.",
    goodToKnow: "Many small shops close for a few hours in the afternoon. Keep swimwear for the beach, and watch your bag on the metro and on La Rambla.",
    phrase: { text: "Gràcies", lang: "ca", meaning: "Thank you, in Catalan" },
  },
  {
    id: "switzerland",
    country: "Switzerland",
    places: "Kandersteg, Oeschinen Lake and Zermatt",
    greeting: "Walkers greet each other on mountain paths. Around Kandersteg you'll hear “Grüessech”; “Grüezi” works anywhere German is spoken.",
    table: "Service is included in the price. Rounding up is kind but not expected.",
    goodToKnow: "Trains leave on time, to the minute. Close gates behind you on alpine pastures and give cows with calves plenty of room.",
    phrase: { text: "Grüessech", lang: "de-CH", meaning: "Hello, in the dialect of Bern" },
  },
  {
    id: "tanzania",
    country: "Tanzania",
    places: "Zanzibar's Stone Town and east coast",
    greeting: "Greetings are longer here, and worth the time. Ask how someone is before you ask for anything.",
    table: "Eat and pass food with your right hand. During Ramadan, avoid eating and drinking in public in the daytime.",
    goodToKnow:
      "Most people in Zanzibar are Muslim. Swimwear is fine on the beach, but cover your shoulders and knees in villages and in Stone Town. Ask before you photograph anyone.",
    phrase: { text: "Asante sana", lang: "sw", meaning: "Thank you very much" },
    reading: [{ href: "/blog/first-timers-guide-to-zanzibar-east-coast", label: "A first-timer's guide to Zanzibar's east coast" }],
  },
  {
    id: "thailand",
    country: "Thailand",
    places: "Krabi, Railay and the Phi Phi Islands",
    greeting: "The traditional greeting is the wai: palms together and a small bow. A smile in return is always fine.",
    table: "Eat with a spoon and use the fork to push food onto it; chopsticks are for noodles. Tipping isn't expected, but small change is appreciated.",
    goodToKnow:
      "Criticising the royal family is a serious crime. At temples, cover your shoulders and knees and take your shoes off. Don't touch anyone's head or point your feet at people or Buddha images.",
    phrase: { text: "Khop khun", lang: "th-Latn", meaning: "Thank you (women add “kha”, men add “khrap”)" },
  },
];
