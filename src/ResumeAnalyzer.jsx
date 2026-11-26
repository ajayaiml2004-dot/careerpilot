import { useState } from "react";
import { askAI } from "./api.js";

const SYSTEM = `You are an expert recruiter and resume coach. Compare the resume to the job description.
Respond with ONLY valid JSON, no markdown fences, in this shape:
{"score": number 0-100, "summary": string, "strengths": [string], "missing_skills": [string], "improved_bullets": [string]}`;

export default function ResumeAnalyzer({ resume, setResume, jd, setJd }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const text = await askAI({
        system: SYSTEM,
        messages: [{ role: "user", content: `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jd}` }],
      });
      setResult(JSON.parse(text.replace(/```json|```/g, "").trim()));
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="grid">
        <textarea placeholder="Paste your resume here..." value={resume} onChange={(e) => setResume(e.target.value)} />
        <textarea placeholder="Paste the job description here..." value={jd} onChange={(e) => setJd(e.target.value)} />
      </div>
      <button className="primary" disabled={loading || !resume.trim() || !jd.trim()} onClick={analyze}>
        {loading ? "Analyzing..." : "Analyze match"}
      </button>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="card">
          <div className="score">{result.score}<span>/100</span></div>
          <p>{result.summary}</p>
          <h3>Strengths</h3>
          <ul>{result.strengths?.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h3>Missing skills</h3>
          <ul>{result.missing_skills?.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h3>Improved bullet points</h3>
          <ul>{result.improved_bullets?.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
