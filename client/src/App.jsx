import { useState, useEffect, useRef } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MockInterview from "./pages/MockInterview";
import "./App.css";

const starsArray = [
  { left: "5%", delay: "0s", duration: "6s", size: "2px" },
  { left: "15%", delay: "1.5s", duration: "8s", size: "1px" },
  { left: "25%", delay: "3s", duration: "5s", size: "3px" },
  { left: "35%", delay: "0.5s", duration: "7s", size: "2px" },
  { left: "45%", delay: "2s", duration: "9s", size: "1px" },
  { left: "55%", delay: "4s", duration: "4s", size: "3px" },
  { left: "65%", delay: "1s", duration: "8s", size: "2px" },
  { left: "75%", delay: "3s", duration: "6s", size: "2px" },
  { left: "85%", delay: "0.2s", duration: "10s", size: "1px" },
  { left: "95%", delay: "2.5s", duration: "5s", size: "3px" },
  { left: "10%", delay: "4.5s", duration: "7s", size: "2px" },
  { left: "20%", delay: "1.8s", duration: "5s", size: "3px" },
  { left: "30%", delay: "3.2s", duration: "9s", size: "1.5px" },
  { left: "40%", delay: "0.8s", duration: "6s", size: "2px" },
  { left: "50%", delay: "2.3s", duration: "8s", size: "1.5px" },
  { left: "60%", delay: "4.1s", duration: "4.5s", size: "3px" },
  { left: "70%", delay: "1.2s", duration: "7.5s", size: "2px" },
  { left: "80%", delay: "3.5s", duration: "5.5s", size: "2.5px" },
  { left: "90%", delay: "0.4s", duration: "9.5s", size: "1px" },
  { left: "98%", delay: "2.8s", duration: "6.5s", size: "2px" }
];

function FloatingRocket() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const rocketRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  let pupilX = 0;
  let pupilY = 0;
  let tiltAngle = 0;
  let offsetX = 0;
  let offsetY = 0;

  if (rocketRef.current) {
    const rect = rocketRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = mousePos.x - centerX;
    const dy = mousePos.y - centerY;
    const distance = Math.hypot(dx, dy) || 1;

    const maxPupilTravel = 2;
    pupilX = (dx / distance) * maxPupilTravel;
    pupilY = (dy / distance) * maxPupilTravel;

    tiltAngle = Math.max(-12, Math.min(12, (dx / window.innerWidth) * 15));
    offsetX = Math.max(-8, Math.min(8, (dx / window.innerWidth) * 15));
    offsetY = Math.max(-6, Math.min(6, (dy / window.innerHeight) * 10));
  }

  return (
    <div 
      ref={rocketRef}
      style={{
        position: "fixed",
        bottom: "25px",
        right: "25px",
        width: "90px",
        height: "110px",
        zIndex: 99999,
        pointerEvents: "none",
        filter: "drop-shadow(0 8px 16px rgba(0, 0, 0, 0.4))",
        animation: "gentle-float 4s ease-in-out infinite alternate"
      }}
    >
      <style>{`
        @keyframes gentle-float {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-8px); }
        }
        @keyframes helper-flicker-outer {
          0%, 100% { transform: scaleY(1) scaleX(1); opacity: 0.85; }
          50% { transform: scaleY(1.2) scaleX(0.9); opacity: 0.95; }
        }
        @keyframes helper-flicker-inner {
          0%, 100% { transform: scaleY(1) scaleX(1); }
          50% { transform: scaleY(1.3) scaleX(0.85); }
        }
        .helper-flame-outer {
          animation: helper-flicker-outer 0.14s infinite alternate ease-in-out;
          transform-origin: 45px 75px;
        }
        .helper-flame-inner {
          animation: helper-flicker-inner 0.1s infinite alternate ease-in-out;
          transform-origin: 45px 75px;
        }
      `}</style>
      <svg 
        width="90" 
        height="110" 
        viewBox="0 0 90 110" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
      >
        <g style={{
          transform: `rotate(${tiltAngle}deg) translate(${offsetX}px, ${offsetY}px)`,
          transformOrigin: "45px 65px",
          transition: "transform 0.15s ease-out"
        }}>
          {/* Flames */}
          <path className="helper-flame-outer" d="M38,72 Q45,95 52,72 Q45,78 38,72 Z" fill="#ef4444" filter="blur(0.5px)" opacity="0.9" />
          <path className="helper-flame-inner" d="M41,72 Q45,88 49,72 Z" fill="#f97316" />

          {/* Wings */}
          <path d="M34,68 L24,76 C22,78 23,81 26,80 L35,73 Z" fill="#aa3bff" />
          <path d="M56,68 L66,76 C68,78 67,81 64,80 L55,73 Z" fill="#aa3bff" />
          
          {/* Body */}
          <path d="M36,40 C36,25 45,15 45,15 C45,15 54,25 54,40 L52,72 C52,74 48,76 45,76 C42,76 38,74 38,72 Z" fill="#e2e8f0" stroke="#1e1d33" strokeWidth="1" />
          
          {/* Nose Cone */}
          <path d="M39,23 C41,18 45,15 45,15 C45,15 49,18 51,23 C48,24 42,24 39,23 Z" fill="#ef4444" />

          {/* Exhaust Ring */}
          <rect x="41" y="72" width="8" height="3" rx="1" fill="#475569" />

          {/* Window */}
          <circle cx="45" cy="45" r="7" fill="#38bdf8" stroke="#475569" strokeWidth="1" />
          <circle cx="45" cy="45" r="5" fill="#0284c7" />

          {/* Purple Monster Rider */}
          <path d="M37,28 C37,22 53,22 53,28 C53,33 49,35 45,35 C41,35 37,33 37,28 Z" fill="#aa3bff" />
          <circle cx="40" cy="22" r="1" fill="#c084fc" />
          <circle cx="50" cy="22" r="1" fill="#c084fc" />

          {/* Eyes */}
          <circle cx="42" cy="27" r="2.5" fill="white" />
          <circle cx="48" cy="27" r="2.5" fill="white" />
          <circle cx={42 + pupilX} cy={27 + pupilY} r="1.1" fill="black" />
          <circle cx={48 + pupilX} cy={27 + pupilY} r="1.1" fill="black" />
          <path d="M44,31 Q45,32 46,31" stroke="white" strokeWidth="0.8" fill="none" />
        </g>
      </svg>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [view, setView] = useState(localStorage.getItem("token") ? "app" : "login");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(true);

  // Navigation and state variables passed down to modular sub-pages
  const [activeTab, setActiveTab] = useState("analyzer");
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({});
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);

  // Sync token changes
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      setView("app");
    } else {
      localStorage.removeItem("token");
      setView("login");
    }
  }, [token]);

  // Load history when user is logged in
  useEffect(() => {
    if (token && view === "app") {
      loadHistory();
    }
  }, [token, view]);

  const handleLogout = () => {
    setToken("");
    setAnalysis("");
    setHistory([]);
    setShowHistory(true);
    setError("");
    setQuestions(null);
    setAnswers({});
    setEvaluation(null);
    setActiveTab("analyzer");
  };

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a resume file first.");
      return;
    }

    setLoading(true);
    setAnalysis("");
    setError("");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to analyze resume. Please check your server and API key.");
      }

      setAnalysis(data.analysis);
      alert("Resume Parsed & Analyzed Successfully!");
      
      // Auto-reload history to update metrics & list
      loadHistory();
    } catch (err) {
      console.error(err);
      setError(err.message || "An error occurred while uploading/analyzing the resume.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await fetch("http://localhost:5000/history", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load history.");
      }
      
      console.log(data);
      setHistory(data);
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to fetch history.");
    }
  };

  // Render Login view
  if (view === "login") {
    return (
      <Login 
        onLoginSuccess={() => setToken(localStorage.getItem("token") || "")}
        onSwitchToRegister={() => setView("register")}
      />
    );
  }

  // Render Register view
  if (view === "register") {
    return (
      <Register 
        onRegisterSuccess={() => setView("login")}
        onSwitchToLogin={() => setView("login")}
      />
    );
  }

  // Decode user name from JWT
  const getUserName = () => {
    try {
      if (!token) return "Priyansh";
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.name || "Priyansh";
    } catch (e) {
      return "Priyansh";
    }
  };
  const userName = getUserName();

  // Render main Application view (when logged in)
  return (
    <div className="main-layout-container">
      {/* Background flying stars */}
      {starsArray.map((star, idx) => (
        <div 
          key={idx} 
          className={`space-star ${idx % 3 === 0 ? "twinkle-slow" : idx % 3 === 1 ? "twinkle-fast" : ""}`} 
          style={{ 
            left: star.left, 
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            animationDuration: star.duration
          }} 
        />
      ))}

      {/* Left Navigation Sidebar */}
      <aside className="sidebar-container">
        <div>
          <div className="sidebar-logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12,2 C12,2 15,6 15,11 L14,17 C14,18 13,19 12,19 C11,19 10,18 10,17 L9,11 C9,6 12,2 12,2 Z" fill="#aa3bff" />
              <path d="M12,2 C12,2 13,4 13,6 C13,8 11,8 11,6 C11,4 12,2 12,2 Z" fill="#ef4444" />
              <circle cx="12" cy="11" r="2.5" fill="#38bdf8" />
            </svg>
            <span className="sidebar-logo-text">ResumeAI</span>
          </div>
          
          <ul className="sidebar-menu">
            <li 
              className={`sidebar-item ${activeTab === "analyzer" && !showHistory ? "active" : ""}`}
              onClick={() => {
                setActiveTab("analyzer");
                setShowHistory(false);
              }}
            >
              <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              Dashboard
            </li>

            <li 
              className="sidebar-item"
              onClick={() => alert("My Resumes feature is coming soon!")}
            >
              <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              My Resumes
            </li>

            <li 
              className={`sidebar-item ${activeTab === "analyzer" && showHistory ? "active" : ""}`}
              onClick={() => {
                setActiveTab("analyzer");
                setShowHistory(true);
                setTimeout(() => {
                  const element = document.getElementById("history-section-anchor");
                  if (element) element.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
            >
              <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Mission Logs
            </li>

            <li 
              className={`sidebar-item ${activeTab === "interview" ? "active" : ""}`}
              onClick={() => setActiveTab("interview")}
            >
              <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Interview Prep
            </li>

            <li 
              className="sidebar-item"
              onClick={() => alert("Profile settings are coming soon!")}
            >
              <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Profile
            </li>

            <li 
              className="sidebar-item"
              onClick={() => alert("Settings feature is coming soon!")}
            >
              <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              Settings
            </li>
          </ul>
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-logout-btn" onClick={handleLogout}>
            <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Right Content Area */}
      <main className="main-content-area">
        {/* Top Header Bar */}
        <header className="top-header-bar">
          <div className="profile-avatar-widget" onClick={() => alert("Profile options coming soon.")}>
            <div className="avatar-circle">
              {userName.charAt(0).toUpperCase()}
            </div>
            <svg className="avatar-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </header>

        {error && (
          <div style={{ color: "red", fontWeight: "bold", width: "100%", textAlign: "left" }}>
            Error: {error}
          </div>
        )}

        {activeTab === "analyzer" ? (
          <Dashboard
            userName={userName}
            history={history}
            loadHistory={loadHistory}
            analysis={analysis}
            setAnalysis={setAnalysis}
            file={file}
            setFile={setFile}
            loading={loading}
            uploadResume={uploadResume}
            error={error}
            showHistory={showHistory}
            setShowHistory={setShowHistory}
          />
        ) : (
          <MockInterview
            token={token}
            history={history}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            generatingQuestions={generatingQuestions}
            setGeneratingQuestions={setGeneratingQuestions}
            questions={questions}
            setQuestions={setQuestions}
            answers={answers}
            setAnswers={setAnswers}
            evaluating={evaluating}
            setEvaluating={setEvaluating}
            evaluation={evaluation}
            setEvaluation={setEvaluation}
            error={error}
            setError={setError}
          />
        )}
      </main>
    </div>
  );
}

export default App;