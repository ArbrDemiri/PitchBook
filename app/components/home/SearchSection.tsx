import Button from "../ui/Button";

type SearchSectionProps = {
  cities: string[];
  fieldTypes: string[];
};
export default function SearchSection({
  cities,
  fieldTypes,
}: SearchSectionProps) {
  return (

    <section className=" bg-gradient-to-r from-[#202734] via-[#293D40] to-[#295540]">
      <div className="mx-auto    max-w-7xl">
        <form action="/fushat"
          className="grid grid-cols-1 gap-4  border border-white/10 bg-[#36415A] p-4 shadow-2xl sm:grid-cols-2 sm:gap-5 sm:p-6 lg:grid-cols-[1fr_1fr_auto] lg:items-end lg:gap-6">


          <div className="w-full mx-auto max-w-7xl">
            <label htmlFor="city"
              className="mb-2 block text-xs font-medium text-slate-300 mx-auto max-w-7xl">
              Qyteti
            </label>

            <select
              id="city"
              name="city"
              className="w-full  bg-[#202734] p-3 text-sm text-white outline-none transition focus:ring-2 focus:ring-[#B7D894]"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>


          <div className="w-full">
            <label
              htmlFor="type"
              className="mb-2 block text-xs font-medium text-slate-300"
            >
              Field type
            </label>

            <select
              id="type"
              name="type"
              className="w-full bg-[#202734] p-3 text-sm text-white outline-none transition focus:ring-2 focus:ring-[#B7D894]"
            >
              {fieldTypes.map((type) => (
                <option key={type} value={type.toLowerCase()}>
                  {type}
                </option>
              ))}
            </select>
          </div>


          <Button text="Search field" type="submit" />

        </form>
      </div>
    </section>



  )
}