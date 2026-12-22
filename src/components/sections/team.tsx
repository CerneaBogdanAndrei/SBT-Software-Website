import Image from "next/image";
import { publicTeam } from "@/config/company";
import { formatPhone, telHref } from "@/lib/contact-links";

type Person = (typeof publicTeam)[number];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TeamMember({ person }: { person: Person }) {
  return (
    <li className="grid grid-cols-[6rem_1fr] gap-5 border-t border-grey-400 pt-5 md:block">
      {person.photo ? (
        <Image
          src={person.photo.src}
          width={person.photo.width}
          height={person.photo.height}
          alt={person.name}
          sizes="(min-width: 768px) 30vw, 6rem"
          className="aspect-square w-full object-cover md:aspect-4/5"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid aspect-square w-full place-items-center rounded-lg bg-accent font-display text-3xl font-bold md:aspect-5/3 md:text-7xl"
        >
          {initials(person.name)}
        </span>
      )}
      <div className="md:mt-5">
        <h3 className="display-3">{person.name}</h3>
        <p className="font-semibold text-grey-700">{person.role}</p>
        {person.focus ? <p className="mt-2">{person.focus}</p> : null}
        {person.phone ? (
          <a
            href={telHref(person.phone)}
            data-event="call_click"
            className="flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            {formatPhone(person.phone)}
          </a>
        ) : null}
        {person.email ? (
          <a
            href={`mailto:${person.email}`}
            className="flex min-h-11 items-center break-all underline underline-offset-4"
          >
            {person.email}
          </a>
        ) : null}
      </div>
    </li>
  );
}

export function Team({ heading }: { heading: string }) {
  if (publicTeam.length === 0) return null;
  return (
    <section aria-label={heading} className="container-site section-y">
      <h2 className="display-2">{heading}</h2>
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {publicTeam.map((person) => (
          <TeamMember key={person.id} person={person} />
        ))}
      </ul>
    </section>
  );
}
