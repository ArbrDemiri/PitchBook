import FieldCard from "../home/FieldCard";

const fields = [
  {
    id: 1,
    name: "Arena Sport",
    city: "Gostivar",
    type: "Outdoor",
    price: 200,
    image: "/images/fields/field-1.jpg",
  },
  {
    id: 2,
    name: "Green Arena",
    city: "Tetovë",
    type: "Indoor",
    price: 300,
    image: "/images/fields/field-2.jpg",
  },
  {
    id: 3,
    name: "Champion Field",
    city: "Ohër",
    type: "Outdoor",
    price: 400,
    image: "/images/fields/field-3.jpg",
  },
  {
    id: 4,
    name: "Sport Center",
    city: "Shkup",
    type: "Indoor",
    price: 500,
    image: "/images/fields/field-4.jpg",
  },
];

export default function FieldsGrid() {
    return(
        <div className=" grid grid-col-1 gap-6 md;grid-col-2 lg:grid-col-3">
            {fields.map((field) => (
                <FieldCard key={field.id} {...field} />
            ))}
        </div>
    )
}