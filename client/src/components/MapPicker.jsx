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
  const [flyTarget, setFlyTarget] = useState(null);

  async function pick(lat, lng, knownAddress) {
    setPin([lat, lng]);
    const address = knownAddress || (await addressFor(lat, lng));
    onPick({ latitude: lat, longitude: lng, address: address });
  }

  async function search(e) {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      const res = await fetch(
        `${NOMINATIM}/search?format=jsonv2&countrycodes=bd&limit=5&q=${encodeURIComponent(query)}`
      );
      setResults(await res.json());
    } catch {
      setResults([]);
    }
  }

  function choose(result) {
    const lat = Number(result.lat);
    const lng = Number(result.lon);
    setResults([]);
    setFlyTarget([lat, lng]);
    pick(lat, lng, result.display_name);
  }

  return (
    <div>
      <form className="search-box" onSubmit={search} style={{ marginBottom: 8 }}>
        <LuSearch />
        <input
          className="input"
          placeholder="Search for your campus, then press Enter"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>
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
