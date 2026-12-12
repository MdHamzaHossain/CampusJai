// The event form, used by "New event" (step 2) and "Edit event".
//
// values = { title, description, location, date, time, hasEndDate, endDate,
//            deadline, tags: [], hasTeams, maxTeamSize }
import TagInput from "./TagInput.jsx";

export default function EventForm({ values, onChange, onSubmit, submitLabel, error, showDate }) {
  function set(field, value) {
    onChange({ ...values, [field]: value });
  }

  // small helper so each input is one line below
  const bind = (field) => ({
    id: field,
    value: values[field],
    onChange: (e) => set(field, e.target.value),
  });

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input {...bind("title")} placeholder="e.g. Spring Programming Contest" required />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea {...bind("description")} placeholder="What will happen? Who should come?" required />
      </div>

      <div className="field">
        <label htmlFor="location">Location</label>
        <input {...bind("location")} placeholder="e.g. NDUB Main Campus, Room 504" required />
      </div>

      <div className="row">
        {showDate && (
          <div className="field">
            <label htmlFor="date">Date</label>
            <input type="date" {...bind("date")} required />
          </div>
        )}
        <div className="field">
          <label htmlFor="time">Starts at</label>
          <input type="time" {...bind("time")} required />
        </div>
        <div className="field">
          <label htmlFor="deadline">Register by (optional)</label>
          <input type="datetime-local" {...bind("deadline")} />
        </div>
      </div>

      <label className="switch">
        <input
          type="checkbox"
          checked={values.hasEndDate}
          onChange={(e) => set("hasEndDate", e.target.checked)}
        />
        This event runs for more than one day
      </label>
      {values.hasEndDate && (
        <div className="field">
          <label htmlFor="endDate">Last day</label>
          <input type="date" {...bind("endDate")} min={values.date} required />
        </div>
      )}

      <div className="field">
        <span className="label">Tags</span>
        <TagInput tags={values.tags} onChange={(tags) => set("tags", tags)} />
      </div>

      <label className="switch">
        <input
          type="checkbox"
          checked={values.hasTeams}
          onChange={(e) => set("hasTeams", e.target.checked)}
        />
        Attendees form teams (hackathons, contests, debates)
      </label>
      {values.hasTeams && (
        <div className="field" style={{ maxWidth: 220 }}>
          <label htmlFor="maxTeamSize">Max members per team</label>
          <input type="number" min="2" max="20" {...bind("maxTeamSize")} required />
        </div>
      )}

      {error && <div className="error-box">{error}</div>}
      <button className="btn btn-primary" type="submit">{submitLabel}</button>
    </form>
  );
}

// Turn the form values into what the API expects
export function formToEvent(values) {
  return {
    title: values.title,
    description: values.description,
    location: values.location,
    startDate: new Date(`${values.date}T${values.time}`).toISOString(),
    endDate: values.hasEndDate && values.endDate
      ? new Date(`${values.endDate}T23:59`).toISOString()
      : null,
    registrationDeadline: values.deadline ? new Date(values.deadline).toISOString() : null,
    tags: values.tags,
    maxTeamSize: values.hasTeams ? Number(values.maxTeamSize) : null,
  };
}
