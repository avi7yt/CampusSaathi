import type { MenuDay } from "@/lib/data/types";
import { todayInIndia } from "@/lib/months";

/** Lunch and dinner for each day. Today is marked in words and colour. */
export function WeeklyMenu({ menu }: { menu: MenuDay[] }) {
  const today = todayInIndia();

  return (
    <ul className="divide-y divide-line border-y border-line">
      {menu.map(({ day, lunch, dinner }) => {
        const isToday = day === today;

        return (
          <li
            key={day}
            className={`grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[7rem_1fr_1fr] ${
              isToday ? "-mx-4 bg-haldi-soft px-4" : ""
            }`}
          >
            <h3 className="leading-6">
              {day}
              {isToday && <span className="font-normal"> (today)</span>}
            </h3>
            {lunch === null && dinner === null ? (
              <p className="text-soft sm:col-span-2">Closed all day</p>
            ) : (
              <>
                <Meal name="Lunch" dishes={lunch} />
                <Meal name="Dinner" dishes={dinner} />
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Meal({ name, dishes }: { name: string; dishes: string | null }) {
  return (
    <p className="max-sm:grid max-sm:grid-cols-[4rem_1fr]">
      <span className="text-soft sm:block sm:text-sm">{name}</span>{" "}
      <span className={dishes ? undefined : "text-soft"}>
        {dishes ?? "Closed"}
      </span>
    </p>
  );
}
