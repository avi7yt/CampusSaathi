/** Shown while the account page loads. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-16">
      <p role="status" className="text-soft">
        Loading your account
      </p>
      <div aria-hidden="true" className="mt-4 flex flex-col gap-6">
        <div className="h-10 w-3/4 rounded-lg bg-line" />
        <div className="h-40 rounded-xl bg-line" />
        <div className="h-40 rounded-xl bg-line" />
      </div>
    </div>
  );
}
