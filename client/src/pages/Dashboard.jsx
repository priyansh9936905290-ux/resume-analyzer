import React, { useState, useEffect, useRef } from "react";

function Dashboard({
  userName = "Priyansh",
  history,
  loadHistory,
  analysis,
  setAnalysis,
  file,
  setFile,
  loading,
  uploadResume,
  error,
  showHistory,
  setShowHistory
}) {
  const [dragOver, setDragOver] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const rocketRef = useRef(null);

  // Mouse move handler for eyeball tracking rocket
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Calculate eyeball-tracking and rotation offsets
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

    const maxPupilTravel = 2.5;
    pupilX = (dx / distance) * maxPupilTravel;
    pupilY = (dy / distance) * maxPupilTravel;

    tiltAngle = Math.max(-10, Math.min(10, (dx / window.innerWidth) * 12));
    offsetX = Math.max(-6, Math.min(6, (dx / window.innerWidth) * 12));
    offsetY = Math.max(-4, Math.min(4, (dy / window.innerHeight) * 8));
  }

  // Calculations
  const totalAnalyses = history.length;
  const latestAtsScore = history.length > 0 ? (history[0].atsScore || 70) : 0;
  const averageAtsScore = history.length > 0
    ? Math.round(history.reduce((sum, item) => sum + (item.atsScore || 70), 0) / history.length)
    : 0;

  // Calculate Altitude Difference by comparing latest analysis with the previous one
  const getAltitudeDifference = () => {
    if (history && history.length >= 2) {
      const latest = history[0].atsScore || 70;
      const previous = history[1].atsScore || 70;
      const diff = latest - previous;
      if (diff > 0) {
        return { text: `Altitude Increased +${diff} km`, type: "up" };
      } else if (diff < 0) {
        return { text: `Altitude Decreased ${Math.abs(diff)} km`, type: "down" };
      } else {
        return { text: "Orbit Stable", type: "stable" };
      }
    }
    return null;
  };
  const altitudeDiff = getAltitudeDifference();

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  // Helper to parse Gemini Markdown output into structured cards
  const parseGeminiOutput = (text) => {
    if (!text) return null;
    
    let score = "";
    let missingSkills = [];
    let improvements = [];
    let projects = [];
    
    // Extract ATS Score
    const scoreMatch = text.match(/(?:ats\s+)?score:?\s*\*?\*?\s*(\d{1,3})/i);
    if (scoreMatch) {
      score = scoreMatch[1] + "%";
    } else {
      const scoreRegex = /(\d{1,3})\s*\/\s*100/;
      const scoreMatch2 = text.match(scoreRegex);
      if (scoreMatch2) {
        score = scoreMatch2[1] + "%";
      }
    }
    
    // Segment using Markdown headers
    const sections = text.split(/(?:###|##)\s+/);
    
    sections.forEach(section => {
      const lines = section.split("\n");
      const title = lines[0].toLowerCase();
      const contentLines = lines.slice(1).map(l => l.trim()).filter(l => l.length > 0);
      
      if (title.includes("skill") || title.includes("identified") || title.includes("missing")) {
        contentLines.forEach(line => {
          const cleaned = line.replace(/^[-*+\s\d.]+/g, "").trim();
          if (cleaned.length > 0) missingSkills.push(cleaned);
        });
      } else if (title.includes("improvement") || title.includes("adjustments") || title.includes("improving")) {
        contentLines.forEach(line => {
          const cleaned = line.replace(/^[-*+\s\d.]+/g, "").trim();
          if (cleaned.length > 0) improvements.push(cleaned);
        });
      } else if (title.includes("project") || title.includes("suggested") || title.includes("training")) {
        contentLines.forEach(line => {
          const cleaned = line.replace(/^[-*+\s\d.]+/g, "").trim();
          if (cleaned.length > 0) projects.push(cleaned);
        });
      }
    });

    // Fallback if parsing fails to segment
    if (missingSkills.length === 0 && improvements.length === 0 && projects.length === 0) {
      return (
        <div className="analysis-section-card" style={{ width: "100%" }}>
          <div className="analysis-card-title">
            🚀 Mission Analysis Log
          </div>
          <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", color: "var(--text)" }}>{text}</pre>
        </div>
      );
    }
    
    return (
      <div className="analysis-cards-grid">
        {/* ATS Score Card */}
        {score && (
          <div className="analysis-section-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            <div className="analysis-card-title">
              📊 Mission Readiness
            </div>
            <div style={{ fontSize: "52px", fontWeight: "900", color: "var(--accent)", fontFamily: "var(--sans)", margin: "10px 0", textShadow: "0 0 10px rgba(170, 59, 255, 0.4)" }}>
              {score}
            </div>
            <span style={{ fontSize: "12px", color: "var(--text)", opacity: 0.8 }}>Candidate readiness verified for orbit launch.</span>
          </div>
        )}
        
        {/* Missing Skills Card */}
        {missingSkills.length > 0 && (
          <div className="analysis-section-card">
            <div className="analysis-card-title">
              🔍 Missing Tech Skills
            </div>
            <div className="analysis-card-content">
              <ul>
                {missingSkills.slice(0, 8).map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Improvements Card */}
        {improvements.length > 0 && (
          <div className="analysis-section-card">
            <div className="analysis-card-title">
              📈 Orbital Adjustments
            </div>
            <div className="analysis-card-content">
              <ul>
                {improvements.slice(0, 6).map((imp, index) => (
                  <li key={index}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Suggested Projects Card */}
        {projects.length > 0 && (
          <div className="analysis-section-card">
            <div className="analysis-card-title">
              💡 Space Training Projects
            </div>
            <div className="analysis-card-content">
              <ul>
                {projects.slice(0, 6).map((proj, index) => (
                  <li key={index}>{proj}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "25px", boxSizing: "border-box" }}>
      
      {/* Welcome / Header Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", flexWrap: "wrap", gap: "15px" }}>
        <div className="welcome-banner-card" style={{ flexGrow: 1, maxWidth: "60%" }}>
          <h2 className="welcome-title">Mission Control 🚀</h2>
          <p className="welcome-subtitle">Monitor astronaut candidate readiness and ATS mission status.</p>
        </div>

        {/* Planet Status Header */}
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "10px", 
          background: "rgba(20, 19, 36, 0.6)", 
          padding: "10px 20px", 
          borderRadius: "30px", 
          border: "1px solid rgba(170, 59, 255, 0.15)", 
          backdropFilter: "blur(12px)"
        }}>
          <span style={{ fontSize: "13px", color: "var(--text)", fontWeight: "600" }}>Earth Orbit</span>
          <div style={{ width: "1px", height: "14px", background: "rgba(255,255,255,0.15)" }} />
          <span style={{ fontSize: "13px", color: "#10b981", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="blinking-dot"></span>
            Mission Status: ONLINE
          </span>
        </div>
      </div>

      {/* Floating Eyeball-Tracking Rocket */}
      <div style={{ position: "relative", width: "100%" }}>
        <div 
          ref={rocketRef}
          className="embedded-rocket-wrapper"
          style={{
            width: "80px",
            height: "100px",
            filter: "drop-shadow(0 6px 12px rgba(170, 59, 255, 0.35))",
          }}
        >
          <svg 
            width="80" 
            height="100" 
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
      </div>

      {/* Dashboard Statistics Cards Grid */}
      <div className="dashboard-stats-grid">
        {/* Missions Completed */}
        <div className="stat-card-new">
          <div className="stat-icon-container">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4.5 16.5c-1.5 1.26-2.5 3.19-2.5 5.5h20c0-2.31-1-4.24-2.5-5.5" />
              <path d="M12 2C9 2 6.5 4.5 6.5 7.5c0 4.5 5.5 11.5 5.5 11.5s5.5-7 5.5-11.5C17.5 4.5 15 2 12 2Z" />
              <circle cx="12" cy="7.5" r="2.5" fill="var(--accent)" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-lbl-new">Missions Completed</span>
            <div className="stat-val-new">{totalAnalyses}</div>
            <div className="stat-line-accent"></div>
          </div>
        </div>

        {/* Latest Readiness Score */}
        <div className="stat-card-new">
          <div className="stat-icon-container">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" fill="var(--accent)" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-lbl-new">Latest Readiness Score</span>
            <div className="stat-val-new">{latestAtsScore > 0 ? `${latestAtsScore}%` : "N/A"}</div>
            <div className="stat-line-accent"></div>
          </div>
        </div>

        {/* Average Readiness */}
        <div className="stat-card-new">
          <div className="stat-icon-container">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-lbl-new">Average Readiness</span>
            <div className="stat-val-new">{averageAtsScore > 0 ? `${averageAtsScore}%` : "N/A"}</div>
            <div className="stat-line-accent"></div>
          </div>
        </div>
      </div>

      {/* Resume Launch Card */}
      <div className="upload-card-new">
        <h3 className="upload-card-title">Launch Resume Analysis</h3>
        <p className="upload-card-subtitle">Verify candidate qualifications and mission profile</p>
        
        {/* Dashed Drag and Drop Selector */}
        <label 
          htmlFor="resume-file-picker" 
          className="upload-dashed-box"
          style={{
            borderColor: dragOver ? "var(--accent)" : "rgba(170, 59, 255, 0.35)",
            background: dragOver ? "rgba(170, 59, 255, 0.08)" : "rgba(16, 13, 35, 0.4)"
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="upload-dashed-icon-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <span className="upload-dashed-text">
            {file ? (
              <>Selected: <span style={{ color: "var(--accent)" }}>{file.name}</span></>
            ) : (
              <>Drag and drop or <span>Choose File</span> (PDF only)</>
            )}
          </span>
        </label>
        
        <input
          id="resume-file-picker"
          type="file"
          accept=".pdf"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ display: "none" }}
        />

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <div style={{ display: "flex", gap: "12px", marginTop: "5px" }}>
            <button 
              onClick={uploadResume} 
              disabled={loading}
              style={{
                padding: "12px 24px",
                background: "linear-gradient(135deg, #aa3bff 0%, #6366f1 100%)",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "14px",
                boxShadow: "0 4px 15px rgba(170, 59, 255, 0.3)",
                opacity: loading ? 0.6 : 1,
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
              className="history-item-hover"
            >
              {/* Launcher Play Icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
              </svg>
              🚀 Launch Analysis
            </button>

            <button 
              onClick={loadHistory}
              style={{
                padding: "12px 24px",
                background: "transparent",
                color: "var(--accent)",
                border: "1.5px solid rgba(170, 59, 255, 0.5)",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "14px",
                transition: "all 0.2s ease"
              }}
              className="history-item-hover"
            >
              Refresh History
            </button>
          </div>
          <p style={{ fontSize: "11px", color: "var(--text)", opacity: 0.6, marginTop: "6px", fontWeight: "400", fontStyle: "italic", textAlign: "center", maxWidth: "480px", lineHeight: "1.4" }}>
            * Launching initiates the AI diagnostic engine to scan resume parameters, calculate candidate readiness, and verify mission orbital alignment.
          </p>
        </div>
      </div>

      {/* Loading Launching Rocket Animation */}
      {loading && (
        <div className="launch-loading-container">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--accent)", fontWeight: "700" }}>
            <span>🚀 Launching Analysis...</span>
          </div>
          <div className="launch-rocket-track">
            <div className="launch-rocket-moving">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ transform: "rotate(90deg)" }}>
                <path d="M12,2 C12,2 15,6 15,11 L14,17 C14,18 13,19 12,19 C11,19 10,18 10,17 L9,11 C9,6 12,2 12,2 Z" fill="#aa3bff" />
                <path d="M12,2 C12,2 13,4 13,6 C13,8 11,8 11,6 C11,4 12,2 12,2 Z" fill="#ef4444" />
                <circle cx="12" cy="11" r="2.5" fill="#38bdf8" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Structured Gemini Analysis Cards */}
      {analysis && parseGeminiOutput(analysis)}

      {/* Bottom Section - Timeline and Gauges */}
      <div className="dashboard-bottom-row" id="history-section-anchor">
        
        {/* Left Column: Mission Logs (Timeline style) */}
        {showHistory && (
          <div className="history-card-new">
            <h2 className="history-card-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Mission Logs
            </h2>
            
            {history.length === 0 ? (
              <p style={{ color: "var(--text)", padding: "15px 0" }}>No missions recorded in registry.</p>
            ) : (
              <div className="timeline-container">
                {history.slice(0, 4).map((item, idx) => (
                  <div key={item._key || item._id} className="timeline-item-wrapper">
                    {idx > 0 && <div className="timeline-connector-arrow">↓</div>}
                    <div 
                      className="history-row-new"
                      onClick={() => {
                        setAnalysis(item.analysis);
                        window.scrollTo({ top: 350, behavior: "smooth" });
                      }}
                    >
                      <div className="timeline-bullet"></div>
                      <div className="history-row-left">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" style={{ marginRight: "5px", flexShrink: 0 }}>
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                        
                        <div className="history-row-info">
                          <div className="history-row-meta">
                            <span style={{ fontWeight: "700", color: "#fff" }}>Mission Log #{history.length - idx}</span>
                            <span>{new Date(item.createdAt).toLocaleString()}</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "6px" }}>
                            <span className="history-row-snippet">
                              {item.resumeText ? item.resumeText.substring(0, 60).replace(/\s+/g, " ") + "..." : "Mission parameters evaluated."}
                            </span>
                            <span className="history-row-score-badge">Readiness: {item.atsScore}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {history.length > 4 && (
              <button 
                className="view-all-analyses-btn"
                onClick={() => alert("Please consult the Mission Logs in the sidebar for full list.")}
              >
                View All Logs &rarr;
              </button>
            )}
          </div>
        )}

        {/* Right Column: Widgets */}
        <div className="right-column-widgets">
          
          {/* Fuel Gauge / Readiness Progress Widget */}
          <div className="progress-widget-card">
            <h3 className="progress-widget-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              Fuel Gauge
            </h3>
            
            <div className="progress-widget-content">
              {/* Radial Fuel Progress Gauge */}
              <div className="progress-gauge-container">
                <div style={{ position: "relative", width: "90px", height: "90px" }}>
                  <svg width="90" height="90" viewBox="0 0 90 90">
                    {/* Background Circle */}
                    <circle 
                      cx="45" 
                      cy="45" 
                      r="36" 
                      fill="none" 
                      stroke="rgba(255, 255, 255, 0.05)" 
                      strokeWidth="6" 
                    />
                    {/* Fuel Indicator Ring */}
                    <circle 
                      cx="45" 
                      cy="45" 
                      r="36" 
                      fill="none" 
                      stroke="url(#fuelGrad)" 
                      strokeWidth="6" 
                      strokeDasharray="226.2"
                      strokeDashoffset={226.2 - ((latestAtsScore || 70) / 100) * 226.2}
                      strokeLinecap="round"
                      style={{
                        transform: "rotate(-90deg)",
                        transformOrigin: "45px 45px",
                        filter: "drop-shadow(0 0 5px #aa3bff)",
                        transition: "stroke-dashoffset 0.8s ease-out"
                      }}
                    />
                    <defs>
                      <linearGradient id="fuelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#c084fc" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </svg>
                  
                  {/* Gauge Value */}
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "var(--mono)"
                  }}>
                    <span style={{ fontSize: "20px", fontWeight: "800", color: "#fff", lineHeight: 1 }}>{latestAtsScore || 70}%</span>
                    <span style={{ fontSize: "9px", color: "#888", marginTop: "2px", fontWeight: "bold" }}>FUEL</span>
                  </div>
                </div>
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#a1a1aa", marginTop: "5px" }}>Mission Readiness</span>

                {/* Dynamic Altitude Change Indicator */}
                {altitudeDiff && (
                  <div className={`altitude-badge altitude-${altitudeDiff.type}`}>
                    {altitudeDiff.type === "up" && "▲ "}
                    {altitudeDiff.type === "down" && "▼ "}
                    {altitudeDiff.type === "stable" && "⬘ "}
                    {altitudeDiff.text}
                  </div>
                )}
              </div>

              {/* Floating Astronaut Graphic */}
              <div className="floating-astronaut-container">
                <svg width="70" height="85" viewBox="0 0 100 120" className="astronaut-svg">
                  <rect x="25" y="45" width="50" height="50" rx="15" fill="#f3f4f6" stroke="#4b5563" strokeWidth="2.5" />
                  <circle cx="50" cy="30" r="22" fill="#e5e7eb" stroke="#4b5563" strokeWidth="2.5" />
                  <circle cx="50" cy="30" r="17" fill="#141324" />
                  <path d="M40,20 Q53,16 58,25" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <rect x="12" y="50" width="10" height="25" rx="5" fill="#f3f4f6" stroke="#4b5563" strokeWidth="2.5" transform="rotate(15 12 50)" />
                  <rect x="78" y="32" width="10" height="25" rx="5" fill="#f3f4f6" stroke="#4b5563" strokeWidth="2.5" transform="rotate(-40 78 32)" />
                  <rect x="33" y="92" width="12" height="15" rx="4" fill="#e5e7eb" stroke="#4b5563" strokeWidth="2.5" />
                  <rect x="55" y="92" width="12" height="15" rx="4" fill="#e5e7eb" stroke="#4b5563" strokeWidth="2.5" />
                  <rect x="42" y="56" width="16" height="14" rx="2.5" fill="#38bdf8" />
                  <circle cx="47" cy="63" r="2.2" fill="#ef4444" />
                  <circle cx="53" cy="63" r="2.2" fill="#10b981" />
                </svg>
              </div>
            </div>
          </div>

          {/* Spaceship Tip Widget */}
          <div className="tip-widget-card">
            <h3 className="tip-widget-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <path d="M9.663 17h4.673M12 3v1m6.364.364-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Spaceship Tip
            </h3>
            <p className="tip-widget-body">
              Add more skills, quantifiable achievements and strong action verbs to boost your ATS score!
            </p>
            
            {/* Saturn SVG Planet */}
            <div className="tip-planet-container">
              <svg width="65" height="65" viewBox="0 0 100 100" className="planet-svg">
                <defs>
                  <linearGradient id="saturnGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#aa3bff" />
                  </linearGradient>
                </defs>
                <ellipse cx="50" cy="50" rx="42" ry="11" fill="none" stroke="rgba(192, 132, 252, 0.3)" strokeWidth="6" transform="rotate(-15 50 50)" />
                <ellipse cx="50" cy="50" rx="42" ry="11" fill="none" stroke="#6366f1" strokeWidth="3.5" transform="rotate(-15 50 50)" />
                <circle cx="50" cy="50" r="23" fill="url(#saturnGrad)" />
                <path d="M18,61 A42,11 0 0,0 87,41" fill="none" stroke="#c084fc" strokeWidth="3.5" transform="rotate(-15 50 50)" />
              </svg>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;
