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
    calLink: eventPath(process.env.CALCOM_FIELD_1),
    name: "Football Field 1",
    city: "Gostivar",
    type: "Indoor",
    price: 200,
    image: "/picture/field.jpg",
  },
  {
    id: 2,
    calLink: eventPath(process.env.CALCOM_FIELD_2),
    name: "Football Field 2",
    city: "Tetovo",
    type: "Indoor",
    price: 300,
    image: "/picture/field.jpg",
  },
  {
    id: 3,
    calLink: eventPath(process.env.CALCOM_FIELD_3),
    name: "Football Field 3",
    city: "Ohrid",
    type: "Outdoor",
    price: 400,
    image: "/picture/field.jpg",
  },
  {
    id: 4,
    calLink: eventPath(process.env.CALCOM_FIELD_4),
    name: "Football Field 4",
    city: "Skopje",
    type: "Indoor",
    price: 500,
    image: "/picture/field.jpg",
  },
];
