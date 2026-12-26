/** Grey shapes in the place of the review form while it loads. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <p role="status" className="text-soft">
        Loading the review form
      </p>
      <div aria-hidden="true" className="mt-4 flex flex-col gap-8">
        <div className="h-10 w-3/4 rounded-lg bg-line" />
        <div className="h-12 rounded-xl bg-line" />
        <div className="h-12 rounded-xl bg-line" />
        <div className="h-64 rounded-xl bg-line" />
      </div>
    </div>
  );
}
