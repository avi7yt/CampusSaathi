import Image from "next/image";
import type { MessSummary } from "@/lib/data/types";

type MessPhotoProps = {
  mess: MessSummary;
  /** How wide the photo is on each screen, so phones load a small file. */
  sizes: string;
  /** The big photo of a page, which loads first. */
  isMain?: boolean;
  className?: string;
};

/** The photo of a mess, or a drawn thali until there is one. */
export function MessPhoto({
  mess,
  sizes,
  isMain = false,
  className = "",
}: MessPhotoProps) {
  return (
    <div className={`relative overflow-hidden bg-wash ${className}`}>
      {mess.photo ? (
        <Image
          src={mess.photo.src}
          alt={mess.photo.alt}
          fill
          sizes={sizes}
          preload={isMain}
          className={`object-cover ${
            mess.status === "closed" ? "grayscale" : ""
          }`}
        />
      ) : (
        <DrawnThali isVeg={mess.isVegOnly} />
      )}
    </div>
  );
}

/** A drawn steel thali, used until we have real photos from students. */
function DrawnThali({ isVeg }: { isVeg: boolean }) {
  return (
    <div
      className="flex size-full flex-col items-center justify-center gap-2 p-2 text-center"
    >
      <svg aria-hidden="true" viewBox="0 0 120 120" className="w-22 md:w-30">
        {/* Steel plate with a raised rim */}
        <circle cx="60" cy="60" r="58" fill="#93aaa5" />
        <circle cx="60" cy="60" r="56" fill="#eef3f2" />
        <circle cx="60" cy="60" r="49" fill="#d3dedb" />

        {/* Rice */}
        <path
          d="M64 71c2-9 10-13 17-11 9-1 16 6 15 14 0 9-8 15-17 14-9 1-17-7-15-17z"
          fill="#fffdf6"
        />
        <path
          d="m73 68 3 1m5-3 3-1m-9 11 3-1m6 0 3 2m-12 6 3 1m5-1 3-1"
          stroke="#d8cfb8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Two rotis */}
        <circle cx="41" cy="78" r="18" fill="#d9ae6c" />
        <circle cx="44" cy="75" r="18" fill="#efcf95" />
        <g fill="#bd8743">
          <ellipse cx="38" cy="70" rx="3" ry="2" />
          <ellipse cx="50" cy="73" rx="2.5" ry="2" />
          <ellipse cx="42" cy="83" rx="3" ry="2" />
          <circle cx="47" cy="64" r="1.5" />
        </g>

        {/* Dal */}
        <Bowl cx={31} cy={45} fill="#e5a11c" />
        <path
          d="m26 43 3 1m4 3 3-1m-7 3 2 1"
          stroke="#8f3d12"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Palak paneer for a pure veg mess, egg curry for the others */}
        <Bowl cx={60} cy={29} fill={isVeg ? "#3f7a35" : "#b4481f"} />
        {isVeg ? (
          <g fill="#fff6df">
            <rect x="53" y="24" width="6" height="6" rx="1" />
            <rect x="62" y="22" width="6" height="6" rx="1" />
            <rect x="59" y="31" width="6" height="6" rx="1" />
          </g>
        ) : (
          <g>
            <ellipse cx="60" cy="29" rx="8" ry="6" fill="#fffdf6" />
            <circle cx="60" cy="29" r="3.5" fill="var(--haldi)" />
          </g>
        )}

        {/* Curd */}
        <Bowl cx={89} cy={45} fill="#fffdf6" />
        <path
          d="M84 46c2-5 9-4 9 0 0 3-5 3-5 1"
          fill="none"
          stroke="#d8cfb8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-sm leading-tight text-ink">
        Student photos go here
      </span>
    </div>
  );
}

function Bowl({ cx, cy, fill }: { cx: number; cy: number; fill: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r="15" fill="#93aaa5" />
      <circle cx={cx} cy={cy} r="14" fill="#f8fbfa" />
      <circle cx={cx} cy={cy} r="11.5" fill={fill} />
    </>
  );
}
