/** Grey shapes in the place of the list while it loads. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16">
      <p role="status" className="text-soft">
        Loading messes
      </p>
      <div
        aria-hidden="true"
        className="mt-6 grid gap-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex gap-4 sm:flex-col sm:gap-3">
            <div className="h-36 w-28 shrink-0 rounded-2xl bg-line sm:aspect-[4/3] sm:h-auto sm:w-full" />
            <div className="flex flex-1 flex-col gap-3">
              <div className="h-6 w-3/4 rounded-lg bg-line" />
              <div className="h-6 w-1/2 rounded-lg bg-line" />
              <div className="h-6 w-2/3 rounded-lg bg-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
