/** The square mark used on Indian food packets: a circle for veg, a triangle for non-veg. */
export function FoodMark({ isVeg }: { isVeg: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-4 shrink-0 ${isVeg ? "text-up" : "text-down"}`}
    >
      <rect
        x="1"
        y="1"
        width="14"
        height="14"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      {isVeg ? (
        <circle cx="8" cy="8" r="3.5" fill="currentColor" />
      ) : (
        <path d="M8 4.2 12 11.5H4z" fill="currentColor" />
      )}
    </svg>
  );
}
