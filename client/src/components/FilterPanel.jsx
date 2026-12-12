// The filters on the left of the calendar pages.
// filters = { search, tags: [], tagMode: "any" | "all", universityIds: [], cities: [] }
import { LuSearch } from "react-icons/lu";
import ChipSelect from "./ChipSelect.jsx";
import Segmented from "./Segmented.jsx";
import { useFetch } from "../lib/useFetch.js";
import { universityColor } from "../lib/colors.js";

export const EMPTY_FILTERS = { search: "", tags: [], tagMode: "any", universityIds: [], cities: [] };

export default function FilterPanel({ filters, onChange, children }) {
  const { data: tags } = useFetch("/tags");
  const { data: universities } = useFetch("/universities");

  function set(field, value) {
    onChange({ ...filters, [field]: value });
  }

  // the cities that have a university (older universities may have none)
  const cities = [...new Set((universities || []).map((u) => u.city).filter(Boolean))].sort();

  const active =
    filters.search !== "" || filters.tags.length > 0 || filters.universityIds.length > 0 || filters.cities.length > 0;

  return (
    <aside className="glass panel sticky">
      <div className="filter-section">
        <div className="filter-head">
          <h3>Filters</h3>
          {active && (
            <button className="clear-link" onClick={() => onChange(EMPTY_FILTERS)}>
              Clear all
            </button>
          )}
        </div>
        <div className="search-box">
          <LuSearch />
          <input
            className="input"
            placeholder="Search events"
            value={filters.search}
            onChange={(e) => set("search", e.target.value)}
          />
        </div>
      </div>

      {cities.length > 1 && (
        <div className="filter-section">
          <div className="filter-head">
            <span className="label">City</span>
          </div>
          <ChipSelect
            items={cities.map((c) => ({ value: c, label: c }))}
            selected={filters.cities}
            onChange={(names) => set("cities", names)}
          />
        </div>
      )}

      <div className="filter-section">
        <div className="filter-head">
          <span className="label">Universities</span>
        </div>
        <ChipSelect
          items={(universities || []).map((u) => ({
            value: u.id,
            label: u.shortName,
            color: universityColor(u.id),
          }))}
          selected={filters.universityIds}
          onChange={(ids) => set("universityIds", ids)}
        />
      </div>

      <div className="filter-section">
        <div className="filter-head">
          <span className="label">Tags</span>
          <Segmented
            small
            value={filters.tagMode}
            onChange={(mode) => set("tagMode", mode)}
            options={[
              { value: "any", label: "Any" },
              { value: "all", label: "All" },
            ]}
          />
        </div>
        <ChipSelect
          scroll
          items={(tags || []).map((t) => ({ value: t.name, label: t.name, count: t.eventCount }))}
          selected={filters.tags}
          onChange={(names) => set("tags", names)}
        />
        <p className="hint">
          {filters.tagMode === "all"
            ? "Showing events that have every selected tag."
            : "Showing events that have any selected tag."}
        </p>
      </div>

      {children}
    </aside>
  );
}
