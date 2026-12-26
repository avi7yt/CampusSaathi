/** Grey shapes in the place of the mess page while it loads. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-2 pb-16">
      <p role="status" className="flex min-h-11 items-center text-soft">
        Loading this mess
      </p>
      <div
        aria-hidden="true"
        className="mt-2 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_20rem]"
      >
        <div>
          <div className="aspect-[4/3] rounded-2xl bg-line sm:aspect-[2/1]" />
          <div className="mt-5 h-10 w-2/3 rounded-lg bg-line" />
          <div className="mt-3 h-7 w-1/3 rounded-lg bg-line" />
        </div>
        <div className="h-72 rounded-2xl bg-line" />
      </div>
    </div>
  );
}
