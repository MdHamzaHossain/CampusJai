// Edit an event (organizers only - the server checks this too).
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import EventForm, { formToEvent } from "../components/EventForm.jsx";
import { api } from "../lib/api.js";
import { toKey } from "../lib/dates.js";

// Turn an event from the API into form values
function eventToForm(event) {
  const start = dayjs(event.startDate);
  const multiDay = event.endDate && toKey(event.endDate) !== toKey(event.startDate);
  return {
    title: event.title,
    description: event.description,
    location: event.location,
    date: start.format("YYYY-MM-DD"),
    time: start.format("HH:mm"),
    hasEndDate: Boolean(multiDay),
    endDate: multiDay ? toKey(event.endDate) : "",
    deadline: event.registrationDeadline ? dayjs(event.registrationDeadline).format("YYYY-MM-DDTHH:mm") : "",
    tags: event.tags.map((link) => link.tag.name),
    hasTeams: Boolean(event.maxTeamSize),
    maxTeamSize: event.maxTeamSize || 4,
  };
}

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/events/${id}`)
      .then((event) => setForm(eventToForm(event)))
      .catch((err) => setError(err.message));
  }, [id]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api(`/events/${id}`, { method: "PUT", body: formToEvent(form) });
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <div>
          <div className="eyebrow">Edit event</div>
          <h1>{form ? form.title : "Loading..."}</h1>
          <p>Attendees get a notification when you save.</p>
        </div>
      </div>
      <div className="glass panel">
        {form ? (
          <EventForm values={form} onChange={setForm} onSubmit={submit} submitLabel="Save changes" error={error} showDate />
        ) : (
          error && <div className="error-box">{error}</div>
        )}
      </div>
    </div>
  );
}
