export function VegMark({
  veg,
  size = "sm",
}: {
  veg: boolean;
  size?: "xs" | "sm";
}) {
  const box = size === "xs" ? "h-3 w-3 rounded-[3px]" : "h-3.5 w-3.5 rounded-[4px]";
  if (veg) {
    return (
      <span
        aria-label="Vegetarian"
        className={`inline-flex shrink-0 items-center justify-center border border-veg ${box}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-veg" />
      </span>
    );
  }
  return (
    <span
      aria-label="Non-vegetarian"
      className={`inline-flex shrink-0 items-center justify-center border border-nonveg ${box}`}
    >
      <span
        className="h-0 w-0"
        style={{
          borderLeft: "3.5px solid transparent",
          borderRight: "3.5px solid transparent",
          borderBottom: "6px solid #e43b4f",
        }}
      />
    </span>
  );
}
