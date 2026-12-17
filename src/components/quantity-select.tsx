"use client";

import { setQuantity } from "@/server/actions/shop";

export function QuantitySelect({
  slug,
  name,
  quantity,
  max,
}: {
  slug: string;
  name: string;
  quantity: number;
  max: number;
}) {
  return (
    <form action={setQuantity} className="flex items-center gap-2">
      <input type="hidden" name="product" value={slug} />
      <select
        key={quantity}
        name="quantity"
        aria-label={`Quantity of ${name}`}
        defaultValue={quantity}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="field w-20"
      >
        {Array.from({ length: max }, (_, index) => (
          <option key={index}>{index + 1}</option>
        ))}
      </select>
    </form>
  );
}
