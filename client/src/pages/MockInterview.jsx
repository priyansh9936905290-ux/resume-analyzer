import React from "react";

function MockInterview({
  token,
  history,
  activeTab,
  setActiveTab,
  generatingQuestions,
  setGeneratingQuestions,
  questions,
  setQuestions,
  answers,
  setAnswers,
  evaluating,
  setEvaluating,
  evaluation,
  setEvaluation,
  error,
  setError
}) {
  const totalAnalyses = history.length;

  // Generate Questions API Call
  const generateInterviewQuestions = async () => {
    setGeneratingQuestions(true);
    setQuestions(null);
    setEvaluation(null);
    setAnswers({});
    setError("");
    
    try {
      const res = await fetch("http://localhost:5000/generate-interview", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Failed to generate questions.");
      }
      
      setQuestions(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate interview questions.");
    } finally {
      setGeneratingQuestions(false);
    }
  };

  // Submit Q&A for Evaluation API Call
  const submitInterviewAnswers = async (e) => {
    e.preventDefault();
    if (!questions) return;
    
    const qaList = [];
    
    const gatherQA = (category, categoryName) => {
      if (questions[category]) {
        questions[category].forEach((q, idx) => {
          const key = `${category}-${idx}`;
          const answer = answers[key] || "";
          qaList.push({
            question: q,
            answer: answer.trim()
          });
        });
      }
    };
    
    gatherQA("technical", "Technical");
    gatherQA("hr", "HR");
    gatherQA("project", "Project");

    const unansweredCount = qaList.filter(qa => !qa.answer).length;
    if (unansweredCount > 0) {
      const confirmSubmit = window.confirm(`You have ${unansweredCount} unanswered questions. Are you sure you want to submit?`);
      if (!confirmSubmit) return;
    }

    setEvaluating(true);
    setEvaluation(null);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/evaluate-interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ qaList })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to evaluate interview.");
      }

      setEvaluation(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to evaluate interview answers.");
    } finally {
      setEvaluating(false);
    }
  };

  if (totalAnalyses === 0) {
    return (
      <div className="interview-container">
        <div className="section-card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <h3 style={{ fontSize: "22px", margin: "0 0 10px 0" }}>No Resume Uploaded Yet</h3>
          <p style={{ margin: "15px 0", color: "var(--text)" }}>
            Please upload a resume in the <strong>Dashboard</strong> first. The mock interview questions are customized using the experience, skills, and projects listed on your resume.
          </p>
          <button 
            className="tab-btn active" 
            onClick={() => setActiveTab("analyzer")}
            style={{ marginTop: "10px", display: "inline-flex" }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="interview-container">
      {/* Question Generator CTA */}
      {!questions && !generatingQuestions && (
        <div className="section-card" style={{ textAlign: "center", padding: "35px" }}>
          <h2 style={{ margin: "0 0 10px 0", fontSize: "26px" }}>AI Mock Interview Prep</h2>
          <p style={{ marginBottom: "25px", color: "var(--text)" }}>
            Practice makes perfect. Generate a 10-question mock interview customized for your resume:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center", marginBottom: "25px", fontSize: "14px" }}>
            <span style={{ padding: "6px 12px", background: "var(--accent-bg)", color: "var(--accent)", borderRadius: "20px", fontWeight: "600" }}>💻 5 Technical Questions</span>
            <span style={{ padding: "6px 12px", background: "var(--accent-bg)", color: "var(--accent)", borderRadius: "20px", fontWeight: "600" }}>🤝 3 HR & Behavioral</span>
            <span style={{ padding: "6px 12px", background: "var(--accent-bg)", color: "var(--accent)", borderRadius: "20px", fontWeight: "600" }}>📁 2 Project-Specific</span>
          </div>
          <button
            onClick={generateInterviewQuestions}
            style={{
              padding: "12px 30px",
              background: "var(--accent)",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "16px",
              transition: "transform 0.1s"
            }}
          >
            Generate Interview Questions
          </button>
        </div>
      )}

      {/* Loading Spinners */}
      {generatingQuestions && (
        <div className="section-card" style={{ textAlign: "center", padding: "40px" }}>
          <p style={{ fontWeight: "bold", color: "var(--text-h)" }}>Generating custom questions based on your resume...</p>
          <div style={{ marginTop: "20px", display: "inline-block", width: "32px", height: "32px", border: "4px solid var(--accent-border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }}></div>
        </div>
      )}

      {/* Questions Wizard */}
      {questions && !evaluating && !evaluation && (
        <div className="section-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid var(--border)", paddingBottom: "15px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "24px" }}>Mock Interview Wizard</h2>
              <p style={{ margin: "5px 0 0 0", color: "var(--text)", fontSize: "14px" }}>Answer the questions below to test your readiness.</p>
            </div>
            <button 
              onClick={generateInterviewQuestions}
              style={{
                padding: "8px 16px",
                background: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text)",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600"
              }}
            >
              Regenerate
            </button>
          </div>

          <form onSubmit={submitInterviewAnswers}>
            {/* Technical */}
            <div className="question-group">
              <div className="question-group-title">Technical Questions (5)</div>
              {questions.technical && questions.technical.map((q, idx) => (
                <div key={`tech-${idx}`} className="question-item">
                  <span className="question-text">Q1.{idx + 1}: {q}</span>
                  <textarea
                    className="answer-input"
                    placeholder="Provide your detailed answer..."
                    value={answers[`technical-${idx}`] || ""}
                    onChange={(e) => setAnswers({ ...answers, [`technical-${idx}`]: e.target.value })}
                    required
                  />
                </div>
              ))}
            </div>

            {/* HR */}
            <div className="question-group">
              <div className="question-group-title">HR & Behavioral Questions (3)</div>
              {questions.hr && questions.hr.map((q, idx) => (
                <div key={`hr-${idx}`} className="question-item">
                  <span className="question-text">Q2.{idx + 1}: {q}</span>
                  <textarea
                    className="answer-input"
                    placeholder="Provide your detailed answer..."
                    value={answers[`hr-${idx}`] || ""}
                    onChange={(e) => setAnswers({ ...answers, [`hr-${idx}`]: e.target.value })}
                    required
                  />
                </div>
              ))}
            </div>

            {/* Project */}
            <div className="question-group">
              <div className="question-group-title">Project-specific Questions (2)</div>
              {questions.project && questions.project.map((q, idx) => (
                <div key={`proj-${idx}`} className="question-item">
                  <span className="question-text">Q3.{idx + 1}: {q}</span>
                  <textarea
                    className="answer-input"
                    placeholder="Provide your detailed answer..."
                    value={answers[`project-${idx}`] || ""}
                    onChange={(e) => setAnswers({ ...answers, [`project-${idx}`]: e.target.value })}
                    required
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              style={{
                padding: "14px 30px",
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "16px",
                width: "100%",
                marginTop: "10px"
              }}
            >
              Submit Mock Interview Answers
            </button>
          </form>
        </div>
      )}

      {evaluating && (
        <div className="section-card" style={{ textAlign: "center", padding: "40px" }}>
          <p style={{ fontWeight: "bold", color: "var(--text-h)" }}>Evaluating responses and compiling scorecard feedback...</p>
          <div style={{ marginTop: "20px", display: "inline-block", width: "32px", height: "32px", border: "4px solid var(--accent-border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }}></div>
        </div>
      )}

      {/* Evaluation Result Screen */}
      {evaluation && (
        <div className="section-card evaluation-card" style={{ borderLeft: "5px solid var(--accent)" }}>
          <h2 style={{ margin: "0 0 10px 0", fontSize: "26px" }}>Interview Performance Analysis</h2>
          
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "center", margin: "20px 0" }}>
            <div className="score-badge" style={{ margin: 0 }}>
              AI Score: {evaluation.score}
            </div>
            {evaluation.generalFeedback && (
              <div style={{ flex: 1, minWidth: "250px", fontSize: "15px", color: "var(--text)", fontStyle: "italic", lineHeight: "1.5" }}>
                "{evaluation.generalFeedback}"
              </div>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", margin: "25px 0" }}>
            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "8px", padding: "15px" }}>
              <div className="feedback-title" style={{ color: "#22c55e", fontWeight: "600" }}>💪 Key Strengths</div>
              {evaluation.strengths && evaluation.strengths.length > 0 ? (
                <ul className="feedback-list" style={{ paddingLeft: "15px" }}>
                  {evaluation.strengths.map((str, idx) => (
                    <li key={`str-${idx}`} style={{ fontSize: "14px", color: "var(--text)" }}>{str}</li>
                  ))}
                </ul>
              ) : <p style={{ fontSize: "14px", color: "var(--text)" }}>No major strengths noted.</p>}
            </div>

            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "8px", padding: "15px" }}>
              <div className="feedback-title" style={{ color: "#ef4444", fontWeight: "600" }}>⚠️ Areas for Improvement</div>
              {evaluation.weaknesses && evaluation.weaknesses.length > 0 ? (
                <ul className="feedback-list" style={{ paddingLeft: "15px" }}>
                  {evaluation.weaknesses.map((weak, idx) => (
                    <li key={`weak-${idx}`} style={{ fontSize: "14px", color: "var(--text)" }}>{weak}</li>
                  ))}
                </ul>
              ) : <p style={{ fontSize: "14px", color: "var(--text)" }}>No weaknesses noted.</p>}
            </div>

            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "8px", padding: "15px" }}>
              <div className="feedback-title" style={{ color: "var(--accent)", fontWeight: "600" }}>💡 Actionable Suggestions</div>
              {evaluation.suggestions && evaluation.suggestions.length > 0 ? (
                <ul className="feedback-list" style={{ paddingLeft: "15px" }}>
                  {evaluation.suggestions.map((sug, idx) => (
                    <li key={`sug-${idx}`} style={{ fontSize: "14px", color: "var(--text)" }}>{sug}</li>
                  ))}
                </ul>
              ) : <p style={{ fontSize: "14px", color: "var(--text)" }}>No suggestions noted.</p>}
            </div>
          </div>

          {/* Per-Question detailed feedback */}
          {evaluation.detailedFeedback && evaluation.detailedFeedback.length > 0 && (
            <div style={{ marginTop: "30px", borderTop: "1px solid var(--border)", paddingTop: "25px" }}>
              <h3 style={{ margin: "0 0 15px 0", fontSize: "20px" }}>Detailed Q&A Breakdown</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {evaluation.detailedFeedback.map((item, idx) => (
                  <div key={`det-${idx}`} style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "8px", padding: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border)", paddingBottom: "10px", marginBottom: "12px", flexWrap: "wrap", gap: "10px" }}>
                      <span style={{ fontWeight: "bold", color: "var(--text-h)" }}>Question {idx + 1}</span>
                      {item.score && <span style={{ fontWeight: "bold", background: "var(--accent-bg)", color: "var(--accent)", padding: "3px 10px", borderRadius: "15px", fontSize: "13px" }}>Answer Score: {item.score}</span>}
                    </div>
                    <div style={{ marginBottom: "12px" }}>
                      <div style={{ fontSize: "12px", color: "#888", textTransform: "uppercase", fontWeight: "600", marginBottom: "4px" }}>Question:</div>
                      <div style={{ fontWeight: "500", color: "var(--text-h)" }}>{item.question}</div>
                    </div>
                    <div style={{ marginBottom: "12px" }}>
                      <div style={{ fontSize: "12px", color: "#888", textTransform: "uppercase", fontWeight: "600", marginBottom: "4px" }}>Your Answer:</div>
                      <div style={{ color: "var(--text)", background: "var(--code-bg)", padding: "10px", borderRadius: "6px", fontSize: "14px", whiteSpace: "pre-wrap" }}>{item.answer || "(No Answer Provided)"}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "12px", color: "#888", textTransform: "uppercase", fontWeight: "600", marginBottom: "4px" }}>AI Evaluation & Feedback:</div>
                      <div style={{ color: "var(--text-h)", fontSize: "14px", lineHeight: "1.5" }}>{item.evaluation}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", marginTop: "30px", borderTop: "1px solid var(--border)", paddingTop: "20px" }}>
            <button
              onClick={generateInterviewQuestions}
              style={{
                padding: "10px 20px",
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Retake Interview
            </button>
            <button
              onClick={() => {
                setQuestions(null);
                setEvaluation(null);
                setAnswers({});
              }}
              style={{
                padding: "10px 20px",
                background: "transparent",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Clear & Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MockInterview;
