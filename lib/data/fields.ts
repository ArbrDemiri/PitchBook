export type Field = {
  id: number;
  name: string;
  city: string;
  type: string;
  price: number;
  image: string;
  calLink?: string;
};

// Public event links only. Do not forward query strings or contact details.
function eventPath(value?: string) {
  if (!value?.trim()) return;
  const match = value.trim().match(
    /^https:\/\/cal\.com\/((?:team\/)?[a-z0-9_-]+\/[a-z0-9_-]+)\/?(?:[?#].*)?$/i,
  );
  if (!match) throw new Error("Expected a public Cal.com event URL (https://cal.com/host/event).");
  return match[1];
}

export const fields: Field[] = [
  {
    id: 1,
    calLink: eventPath(process.env.CALCOM_FIELD_1 ?? "https://cal.com/arbr-demiri-ezpfbq/football-field-1"),
    name: "Gjimanzi",
    city: "Gostivar",
    type: "Indoor",
    price: 200,
    image: "/picture/indoor-sunset.webp",
  },
  {
    id: 2,
    calLink: eventPath(process.env.CALCOM_FIELD_2),
    name: "Debresh Outdoor",
    city: "Debresh",
    type: "Outdoor",
    price: 300,
    image: "/picture/outdoor.webp",
  },
  {
    id: 3,
    calLink: eventPath(process.env.CALCOM_FIELD_3),
    name: "Debresh Indoor",
    city: "Debresh",
    type: "Indoor",
    price: 400,
    image: "/picture/indoor-centre.webp",
  },
  {
    id: 4,
    calLink: eventPath(process.env.CALCOM_FIELD_4),
    name: "Petre",
    city: "Skopje",
    type: "Indoor",
    price: 500,
    image: "/picture/indoor-goal.webp",
  },
];
