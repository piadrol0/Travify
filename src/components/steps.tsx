export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="max-w-3xl">
      {steps.map((step, index) => (
        <li key={step.title} className="relative grid grid-cols-[3rem_1fr] gap-x-5 pb-10 last:pb-0">
          {index < steps.length - 1 && (
            <span aria-hidden="true" className="absolute bottom-0 left-6 top-12 w-0.5 -translate-x-1/2 bg-line" />
          )}
          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-full bg-lagoon font-display text-xl font-semibold text-white"
          >
            {index + 1}
          </span>
          <div className="pt-1.5">
            <h2 className="text-2xl">{step.title}</h2>
            <p className="mt-1.5 max-w-[60ch]">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
