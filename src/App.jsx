import { useState } from "react";
import ResumeAnalyzer from "./ResumeAnalyzer.jsx";
import MockInterview from "./MockInterview.jsx";

export default function App() {
  const [tab, setTab] = useState("analyzer");
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");

  return (
    <div className="app">
      <header>
        <h1>🧭 CareerPilot</h1>
        <p>Your AI career assistant</p>
      </header>
      <nav>
        <button className={tab === "analyzer" ? "active" : ""} onClick={() => setTab("analyzer")}>
          Resume Analyzer
        </button>
        <button className={tab === "interview" ? "active" : ""} onClick={() => setTab("interview")}>
          Mock Interview
        </button>
      </nav>
      {tab === "analyzer" ? (
        <ResumeAnalyzer resume={resume} setResume={setResume} jd={jd} setJd={setJd} />
      ) : (
        <MockInterview resume={resume} jd={jd} />
      )}
    </div>
  );
}
