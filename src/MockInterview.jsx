import { useState, useRef, useEffect } from "react";
import { askAI } from "./api.js";

export default function MockInterview({ resume, jd }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const system = `You are a friendly but rigorous interviewer for the role below. Ask ONE question at a time.
After each candidate answer, give 2-3 lines of specific feedback, then ask the next question. Mix technical and behavioral questions.
${jd ? `JOB DESCRIPTION:\n${jd}` : "No job description given; interview for an entry-level role."}
${resume ? `CANDIDATE RESUME:\n${resume}` : ""}`;

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);

  async function send(history) {
    setLoading(true);
    setError("");
    try {
      const text = await askAI({ system, messages: history });
      setMessages([...history, { role: "assistant", content: text }]);
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const start = () => send([{ role: "user", content: "Hi, I'm ready. Please start the interview." }]);

  function submit(e) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const history = [...messages, { role: "user", content: input }];
    setMessages(history);
    setInput("");
    send(history);
  }

  if (messages.length === 0) {
    return (
      <section>
        <p>Tip: fill in the resume and job description on the first tab for a tailored interview.</p>
        <button className="primary" onClick={start} disabled={loading}>
          {loading ? "Starting..." : "Start interview"}
        </button>
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  return (
    <section>
      <div className="chat">
        {messages.slice(1).map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>{m.content}</div>
        ))}
        {loading && <div className="bubble assistant">Thinking...</div>}
        <div ref={endRef} />
      </div>
      {error && <p className="error">{error}</p>}
      <form onSubmit={submit} className="row">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your answer..." />
        <button className="primary" disabled={loading}>Send</button>
      </form>
    </section>
  );
}
