const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

/** A store's logo, or its initials when the seller hasn't added one yet. */
export default function StoreLogo({ logo, name }: { logo: string; name: string }) {
  return logo ? (
    <img src={logo} alt="" className="h-full w-full object-cover" />
  ) : (
    <span
      aria-hidden="true"
      className="h-full w-full flex items-center justify-center bg-primary-dark text-white font-heading font-bold"
    >
      {initials(name)}
    </span>
  );
}
