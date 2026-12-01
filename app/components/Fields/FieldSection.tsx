import FieldCard from "../home/FieldCard";

type Field = {
  id: number;
  name: string;
  city: string;
  type: string;
  price: number;
  image: string;
};

type FieldsSectionProps = {
  fields: Field[];
};

export default function FieldsSection({
  fields,
}: FieldsSectionProps) {
  return (
    <section className="bg-gradient-to-r from-[#202734] via-[#293D40] to-[#295540] px-8 py-24">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10">
          <h1 className="text-3xl font-black uppercase text-white md:text-5xl">
            All Fields
          </h1>

          <p className="mt-4 text-slate-300">
            Explore and find the perfect field for your next game.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

          {(fields ?? []).map((field) => (
            <FieldCard
              key={field.id}
              {...field}
            />
          ))}

        </div>

      </div>
    </section>
  );
}