// Questions to the organizers and the FAQ, on the event page.
//   everyone:      the FAQ (answered questions an organizer added; nobody's name)
//   a student:     an ask box, and their own questions with the answers
//   an organizer:  every question with who asked (name + university), an answer box,
//                  Add to FAQ / Remove from FAQ, and Delete
// Questions are private: only the student and the organizers see them.
import { useState } from "react";
import dayjs from "dayjs";
import { LuTrash2, LuCircleHelp } from "react-icons/lu";
import { useFetch } from "../lib/useFetch.js";
import { api } from "../lib/api.js";

export default function Questions({ eventId, user }) {
  const { data, reload } = useFetch(`/events/${eventId}/questions`);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  if (!data) return null;
  const { faq, questions, isOrganizer } = data;

  // run an API call, then refresh (or show the error)
  async function run(action) {
    setMessage("");
    try {
      await action();
      reload();
    } catch (err) {
      setMessage(err.message);
    }
  }

  function ask(e) {
    e.preventDefault();
    run(async () => {
      await api(`/events/${eventId}/questions`, { method: "POST", body: { question: text } });
      setText("");
    });
  }

  const remove = (q) =>
    window.confirm("Delete this question?") && run(() => api(`/questions/${q.id}`, { method: "DELETE" }));

  // nothing to show a visitor, and no one to ask
  if (!user && faq.length === 0) return null;

  return (
    <div className="glass panel">
      <h2><LuCircleHelp /> Questions</h2>
      {message && <div className="error-box">{message}</div>}

      {faq.length > 0 && (
        <>
          <h3>FAQ</h3>
          {faq.map((q) => (
            <div key={q.id} className="team">
              <b>{q.question}</b>
              <p>{q.answer}</p>
            </div>
          ))}
        </>
      )}

      {user && !isOrganizer && (
        <form onSubmit={ask} style={{ marginTop: 12 }}>
          <div className="field">
            <label htmlFor="question">Ask the organizers</label>
            <textarea id="question" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} required />
          </div>
          <button className="btn btn-primary btn-small" type="submit">Send question</button>
          <p className="hint">Only you and the organizers can see your question and the answer.</p>
        </form>
      )}

      {isOrganizer && questions.length === 0 && faq.length === 0 && (
        <p className="hint">No questions yet. Questions from students appear here, and only you and the asker can see them.</p>
      )}

      {questions.length > 0 && <h3 style={{ marginTop: 16 }}>{isOrganizer ? "Questions from students" : "Your questions"}</h3>}
      {questions.map((q) => (
        <Question key={q.id} q={q} isOrganizer={isOrganizer} run={run} remove={remove} />
      ))}
    </div>
  );
}

function Question({ q, isOrganizer, run, remove }) {
  const [answer, setAnswer] = useState(q.answer || "");

  function save(e) {
    e.preventDefault();
    run(() => api(`/questions/${q.id}/answer`, { method: "POST", body: { answer } }));
  }

  return (
    <div className="team">
      {isOrganizer && (
        <small className="muted">
          {q.askedBy.name}{q.askedBy.university && ` · ${q.askedBy.university}`} · {dayjs(q.createdAt).format("D MMM, h:mm A")}
        </small>
      )}
      <b>{q.question}</b>

      {!isOrganizer && (q.answer ? <p>{q.answer}</p> : <p className="hint">Waiting for an answer.</p>)}

      {isOrganizer && (
        <form onSubmit={save}>
          <div className="field">
            <label htmlFor={`answer-${q.id}`}>Answer (only the student sees it, unless you add it to the FAQ)</label>
            <textarea id={`answer-${q.id}`} value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={2000} required />
          </div>
          <div className="actions">
            <button className="btn btn-primary btn-small" type="submit">{q.answer ? "Update answer" : "Send answer"}</button>
            {q.answer && (
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => run(() => api(`/questions/${q.id}/faq`, { method: "POST", body: { inFaq: !q.inFaq } }))}
              >
                {q.inFaq ? "Remove from FAQ" : "Add to FAQ (hides the name)"}
              </button>
            )}
            <button type="button" className="btn btn-danger btn-small" onClick={() => remove(q)}>
              <LuTrash2 /> Delete
            </button>
          </div>
        </form>
      )}

      {!isOrganizer && !q.answer && (
        <button className="btn btn-ghost btn-small" onClick={() => remove(q)}>
          <LuTrash2 /> Delete my question
        </button>
      )}
    </div>
  );
}
