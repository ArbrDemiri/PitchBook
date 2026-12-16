import type { Field } from "@/lib/data/fields";
import FieldCard from "../home/FieldCard";

export default function FieldsGrid({ fields }: { fields: Field[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {fields.map((field) => <FieldCard key={field.id} {...field} />)}
    </div>
  );
}
