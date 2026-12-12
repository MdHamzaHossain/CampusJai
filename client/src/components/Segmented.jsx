// A row of buttons where exactly one is selected.
//
// <Segmented value={view} onChange={setView}
//   options={[{ value: "calendar", label: "Calendar", icon: <LuCalendarDays /> }, ...]} />
export default function Segmented({ value, onChange, options, small = false }) {
  return (
    <div className={"segmented" + (small ? " small" : "")} role="tablist">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={value === option.value ? "on" : ""}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}
