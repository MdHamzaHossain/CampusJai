// Pick several items by clicking chips.
//
// <ChipSelect items={[{ value: 1, label: "BUET", color: "#2563eb" }]}
//             selected={[1]} onChange={setSelected} />
export default function ChipSelect({ items, selected, onChange, scroll = false }) {
  function toggle(value) {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  }

  return (
    <div className={"chip-list" + (scroll ? " scroll" : "")}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className={"chip" + (selected.includes(item.value) ? " on" : "")}
          onClick={() => toggle(item.value)}
          aria-pressed={selected.includes(item.value)}
        >
          {item.color && <span className="dot" style={{ background: item.color }} />}
          {item.label}
          {item.count !== undefined && <span className="faint">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
