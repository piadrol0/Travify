export type Checklist = {
  slug: string;
  title: string;
  summary: string;
  groups: { title: string; items: string[] }[];
};

export const checklists: Checklist[] = [
  {
    slug: "packing-checklist",
    title: "Packing checklist",
    summary: "Everything for a week with one bag, whatever the weather does. Tick items off as you pack, or print it.",
    groups: [
      {
        title: "Clothes",
        items: [
          "Two quick-drying T-shirts",
          "Long-sleeved shirt",
          "Fleece or wool jumper",
          "Waterproof jacket",
          "Trousers and shorts",
          "Underwear and socks for four days",
          "Swimwear",
          "Hat",
        ],
      },
      { title: "Shoes", items: ["Walking shoes (wear these)", "Sandals"] },
      {
        title: "Wash bag",
        items: [
          "Toothbrush and toothpaste",
          "Sunscreen",
          "Insect repellent",
          "Any medicine, in its original packaging",
          "Plasters and painkillers",
        ],
      },
      { title: "Electronics", items: ["Phone and charger", "Plug adapter", "Power bank", "Headphones"] },
      {
        title: "Useful extras",
        items: ["Refillable water bottle", "Dry bag", "Small day pack", "Travel towel", "Pen for landing cards"],
      },
    ],
  },
  {
    slug: "before-you-go-checklist",
    title: "Before you go checklist",
    summary: "The paperwork and the small jobs at home, sorted by how far ahead they need doing.",
    groups: [
      {
        title: "Two months before",
        items: [
          "Check your passport is valid for at least six months after you return",
          "Check whether you need a visa",
          "Ask a doctor or clinic about vaccinations",
          "Buy travel insurance",
        ],
      },
      {
        title: "Two weeks before",
        items: [
          "Tell your bank where you are going",
          "Download offline maps",
          "Print or save your booking references",
          "Arrange care for pets and plants",
        ],
      },
      {
        title: "The day before",
        items: ["Check in online", "Charge everything", "Weigh your bag", "Send your plan to someone at home"],
      },
      {
        title: "On the way out",
        items: ["Passport", "Phone and wallet", "Windows shut and heating down", "Keys with a neighbour"],
      },
    ],
  },
];

export const getChecklist = (slug: string) => checklists.find((c) => c.slug === slug);
