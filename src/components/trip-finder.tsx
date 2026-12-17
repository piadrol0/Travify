import Form from "next/form";
import { PiMagnifyingGlass } from "react-icons/pi";
import { landscapes } from "@/content/destinations";

export type FinderValues = { q?: string; from?: string; to?: string; type?: string };

const cell = "block px-4 py-2.5";
const label = "block text-sm font-semibold text-ink-soft";
const input =
  "mt-0.5 block h-8 w-full min-w-0 bg-transparent font-semibold text-ink placeholder:font-normal placeholder:text-ink-soft";

/** Plain GET form, so a search has its own address and works without JavaScript. */
export function TripFinder({ values = {} }: { values?: FinderValues }) {
  return (
    <Form
      action="/destinations"
      role="search"
      aria-label="Find a trip"
      className="grid gap-2 rounded-2xl bg-white p-3 shadow-[0_18px_40px_-18px_rgb(7_51_61/0.45)] ring-1 ring-line sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr_auto] lg:items-center lg:rounded-full lg:p-2 lg:pl-5"
    >
      <label className={`${cell} sm:col-span-2 lg:col-span-1`}>
        <span className={label}>City, country or address</span>
        <input
          name="q"
          type="text"
          defaultValue={values.q}
          placeholder="Try Norway"
          autoComplete="off"
          className={input}
        />
      </label>
      <label className={`${cell} border-line lg:border-l`}>
        <span className={label}>From</span>
        <input name="from" type="date" defaultValue={values.from} className={input} />
      </label>
      <label className={`${cell} border-line lg:border-l`}>
        <span className={label}>To</span>
        <input name="to" type="date" defaultValue={values.to} className={input} />
      </label>
      <label className={`${cell} border-line lg:border-l`}>
        <span className={label}>Landscape</span>
        <select name="type" defaultValue={values.type ?? ""} className={input}>
          <option value="">Any landscape</option>
          {Object.entries(landscapes).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-primary lg:min-h-14 lg:px-7">
        <PiMagnifyingGlass aria-hidden="true" className="text-xl" />
        Find trips
      </button>
    </Form>
  );
}
