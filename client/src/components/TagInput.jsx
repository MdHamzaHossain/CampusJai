// Type a tag and press Enter (or comma) to add it. Click an existing tag to reuse it.
// Tags are cleaned the same way as on the server: lowercase, no duplicates.
import { useState } from "react";
import { LuX } from "react-icons/lu";
import { useFetch } from "../lib/useFetch.js";

export function cleanTag(text) {
  return text.trim().replace(/^#+/, "").trim().replace(/\s+/g, " ").toLowerCase();
}

export default function TagInput({ tags, onChange }) {
  const [text, setText] = useState("");
  const { data: allTags } = useFetch("/tags");

  function add(raw) {
    const name = cleanTag(raw);
    if (name !== "" && !tags.includes(name)) onChange([...tags, name]);
    setText("");
  }

  function remove(name) {
    onChange(tags.filter((t) => t !== name));
  }

  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(text);
    } else if (e.key === "Backspace" && text === "" && tags.length > 0) {
      remove(tags[tags.length - 1]);
    }
  }

  // existing tags that match what is being typed
  const suggestions = (allTags || [])
    .map((t) => t.name)
    .filter((name) => !tags.includes(name) && name.includes(cleanTag(text)))
    .slice(0, 10);

  return (
    <div>
      <div className="tag-input">
        {tags.map((name) => (
          <span key={name} className="tag">
            {name}
            <button type="button" onClick={() => remove(name)} aria-label={`Remove ${name}`}>
              <LuX />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text && add(text)}
          placeholder={tags.length ? "Add another tag" : "e.g. hackathon, ai, cultural"}
        />
      </div>
      {suggestions.length > 0 && (
        <div className="suggestions">
          {suggestions.map((name) => (
            <button key={name} type="button" className="chip" onClick={() => add(name)}>
              + {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
