export type Field = {
  id: number;
  name: string;
  city: string;
  type: string;
  price: number;
  image: string;
};

export const fields: Field[] = [
  {
    id: 1,
    name: "Football Field 1",
    city: "Gostivar",
    type: "Indoor",
    price: 200,
    image: "/picture/field.jpg",
  },
  {
    id: 2,
    name: "Football Field 2",
    city: "Tetovo",
    type: "Indoor",
    price: 300,
    image: "/picture/field.jpg",
  },
  {
    id: 3,
    name: "Football Field 3",
    city: "Ohrid",
    type: "Outdoor",
    price: 400,
    image: "/picture/field.jpg",
  },
  {
    id: 4,
    name: "Football Field 4",
    city: "Skopje",
    type: "Indoor",
    price: 500,
    image: "/picture/field.jpg",
  },
];