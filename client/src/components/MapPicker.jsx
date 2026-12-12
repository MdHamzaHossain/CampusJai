// Pick a place on a map. Click the map (or search) to drop a pin.
// The address is looked up for free from OpenStreetMap (Nominatim).
//
// onPick({ latitude, longitude, address })
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { LuSearch } from "react-icons/lu";

const DHAKA = [23.8103, 90.4125];
const NOMINATIM = "https://nominatim.openstreetmap.org";

async function addressFor(lat, lng) {
  try {
    const res = await fetch(`${NOMINATIM}/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
    const data = await res.json();
    return data.display_name || "";
  } catch {
    return ""; // no internet / service busy: the user can type the address
  }
}

// listens for clicks on the map
function ClickToPick({ onClick }) {
  useMapEvents({ click: (e) => onClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

// moves the map when a search result is chosen
function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 15);
  }, [position, map]);
  return null;
}

export default function MapPicker({ onPick }) {
  const [pin, setPin] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searchNote, setSearchNote] = useState("");
  const [flyTarget, setFlyTarget] = useState(null);

  async function pick(lat, lng, knownAddress) {
    setPin([lat, lng]);
    const address = knownAddress || (await addressFor(lat, lng));
    onPick({ latitude: lat, longitude: lng, address: address });
  }

  async function search() {
    if (!query.trim()) return;
    setResults([]);
    setSearchNote("Searching...");
    try {
      const res = await fetch(
        `${NOMINATIM}/search?format=jsonv2&countrycodes=bd&limit=5&q=${encodeURIComponent(query.trim())}`
      );
      if (!res.ok) throw new Error("search failed");
      const found = await res.json();
      setResults(found);
      setSearchNote(found.length ? "" : "No places found. Try the area or road name, or click the map.");
    } catch {
      setSearchNote("Search is not available right now. Click the map to drop a pin instead.");
    }
  }

  // This picker sits inside other forms (e.g. "add a university"), and a form
  // can't contain another form: so Enter is handled here instead of submitting.
  function handleKey(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      search();
    }
  }

  function choose(result) {
    const lat = Number(result.lat);
    const lng = Number(result.lon);
    setResults([]);
    setSearchNote("");
    setFlyTarget([lat, lng]);
    pick(lat, lng, result.display_name);
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <div className="search-box" style={{ flex: 1 }}>
          <LuSearch />
          <input
            className="input"
            placeholder="Search for your campus, then press Enter"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            aria-label="Search for a place"
          />
        </div>
        <button type="button" className="btn btn-ghost btn-small" onClick={search}>Search</button>
      </div>
      {searchNote && <p className="hint" role="status" style={{ marginTop: 0 }}>{searchNote}</p>}
      {results.length > 0 && (
        <div className="suggestions" style={{ marginBottom: 8 }}>
          {results.map((r) => (
            <button key={r.place_id} type="button" className="chip" onClick={() => choose(r)}>
              {r.display_name.split(",").slice(0, 3).join(",")}
            </button>
          ))}
        </div>
      )}
      <div className="map-box">
        <MapContainer center={DHAKA} zoom={11} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickToPick onClick={(lat, lng) => pick(lat, lng)} />
          <FlyTo position={flyTarget} />
          {pin && <CircleMarker center={pin} radius={10} pathOptions={{ color: "#0e7c5a", fillOpacity: 0.6 }} />}
        </MapContainer>
      </div>
      <p className="hint">Click on the map to drop a pin on your campus.</p>
    </div>
  );
}
