import { useState, useEffect, useRef } from "react";

function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Cursor tracking state
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const [focusedField, setFocusedField] = useState(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const [isEntering, setIsEntering] = useState(true);
  const [animationTime, setAnimationTime] = useState(0);
  const animationRef = useRef(null);
  const startTimeRef = useRef(0);
  const prevFieldRef = useRef(null);
  const blurTimeoutRef = useRef(null);



  const handleFocus = (field) => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setFocusedField(field);
  };

  const handleBlur = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
    }
    blurTimeoutRef.current = setTimeout(() => {
      setFocusedField(null);
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Start with isEntering true, then toggle false for flight swoop-in
    const timer = setTimeout(() => {
      setIsEntering(false);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (focusedField && !prevFieldRef.current) {
      startTimeRef.current = Date.now();
      const tick = () => {
        const elapsed = Date.now() - startTimeRef.current;
        setAnimationTime(elapsed);
        if (elapsed < 1200) {
          animationRef.current = requestAnimationFrame(tick);
        } else {
          setAnimationTime(1200);
        }
      };
      animationRef.current = requestAnimationFrame(tick);
    } else if (!focusedField) {
      setAnimationTime(0);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
    prevFieldRef.current = focusedField;
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [focusedField]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Scattered page-level stars for the space theme (parallax flying down)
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

  // Compute base idle values for smooth starting points of interpolation
  let idleOffsetX = 0;
  let idleOffsetY = 0;
  let idleTilt = 0;
  let pupilX = 0;
  let pupilY = 0;

  if (containerRef.current) {
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = mousePos.x - centerX;
    const dy = mousePos.y - centerY;
    const distance = Math.hypot(dx, dy) || 1;

    const maxPupilTravel = 3.5;
    pupilX = (dx / distance) * maxPupilTravel;
    pupilY = (dy / distance) * maxPupilTravel;

    // Default straight base tilt is 0 degrees (with slight mouse tracking wobble up to 15 degrees)
    idleTilt = Math.max(-15, Math.min(15, (dx / window.innerWidth) * 20));
    idleOffsetX = Math.max(-20, Math.min(20, (dx / window.innerWidth) * 30));
    idleOffsetY = Math.max(-15, Math.min(15, (dy / window.innerHeight) * 20));
  }

  // Compute interactive transforms
  let tiltAngle = idleTilt;
  let offsetX = idleOffsetX;
  let offsetY = idleOffsetY;

  if (isEntering) {
    tiltAngle = -45; // Start swooping in tilted
    offsetX = -600;  // Start way off-screen left
    offsetY = 300;   // Start lower down
    pupilX = 2.5;
    pupilY = -2.5;
  } else if (isLaunching) {
    tiltAngle = -15; // Shoot upward-right
    offsetX = 180;
    offsetY = -1200; // Fly high off screen
    pupilX = 0;
    pupilY = -3.5; // Look up in excitement
  } else if (focusedField) {
    // Peek transition targets (tilted towards form)
    const peekOffsetX = 210;
    let peekOffsetY = 0;
    let peekTilt = 32;
    let targetPupilY = 0;

    if (focusedField === "email") {
      peekOffsetY = -35;
      peekTilt = 28;
      targetPupilY = -1.5;
    } else if (focusedField === "password") {
      peekOffsetY = 35;
      peekTilt = 36;
      targetPupilY = 1.5;
    }

    if (animationTime > 0 && animationTime < 1200) {
      // Loop-de-loop sequence active!
      if (animationTime < 350) {
        // Phase 1: Fly up to header (0 to 350ms)
        const t = animationTime / 350;
        offsetX = idleOffsetX + (-60 - idleOffsetX) * t;
        offsetY = idleOffsetY + (-180 - idleOffsetY) * t;
        tiltAngle = idleTilt + (0 - idleTilt) * t;
        pupilX = 0;
        pupilY = -3.5; // Look up at "Check Your Resume"
      } else if (animationTime < 850) {
        // Phase 2: Diagonal circular loop/de-loop (350 to 850ms)
        const t = (animationTime - 350) / 500;
        const angle = t * 2 * Math.PI; // 0 to 360 degrees
        const loopRadiusX = 50;
        const loopRadiusY = 50;

        offsetX = -60 + loopRadiusX * Math.sin(angle) + t * 40;
        offsetY = -180 + loopRadiusY * (1 - Math.cos(angle)) + t * 40;
        tiltAngle = angle * (180 / Math.PI); // full 360-degree rotation!
        pupilX = 0;
        pupilY = -3.5;
      } else {
        // Phase 3: Settle down to peek (850 to 1200ms)
        const t = (animationTime - 850) / 350;
        const loopEndX = -20;
        const loopEndY = -140;

        offsetX = loopEndX + (peekOffsetX - loopEndX) * t;
        offsetY = loopEndY + (peekOffsetY - loopEndY) * t;
        tiltAngle = 360 + (peekTilt - 360) * t; // Settle at the tilted peek angle
        pupilX = 3.5;
        pupilY = targetPupilY;
      }
    } else {
      // Settle at peek values
      offsetX = peekOffsetX;
      offsetY = peekOffsetY;
      tiltAngle = peekTilt; // Peeking is tilted
      pupilX = 3.5;
      pupilY = targetPupilY;
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to log in.");
      }

      // Save token to localStorage
      localStorage.setItem("token", data.token);
      
      // Trigger fly-off transition!
      setIsLaunching(true);
      setTimeout(() => {
        alert("Login successful!");
        onLoginSuccess();
      }, 1000);
    } catch (err) {
      console.error(err);
      setError(err.message || "An error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      display: "flex",
      flexDirection: "row", // Split screen layout
      background: "#08070d",
      color: "#f3f4f6",
      fontFamily: "var(--sans)",
      boxSizing: "border-box",
      zIndex: 9999,
      overflow: "hidden"
    }}>
      
      {/* Left Pane: Space background & Interactive Rocket */}
      <div 
        ref={containerRef}
        style={{
          flex: 1,
          height: "100%",
          background: "radial-gradient(circle at 45% 50%, #1e164d 0%, #08070d 75%)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          boxSizing: "border-box",
          padding: "20px",
          overflow: "hidden"
        }}
      >
        {/* Creative cosmic header above the rocket */}
        <div style={{
          position: "absolute",
          top: "60px",
          textAlign: "center",
          width: "100%",
          zIndex: 5,
          padding: "0 20px",
          boxSizing: "border-box"
        }}>
          <h1 style={{
            fontSize: "26px",
            fontWeight: "900",
            letterSpacing: "4px",
            background: "linear-gradient(135deg, #ffffff 30%, #c084fc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textTransform: "uppercase",
            margin: 0,
            textShadow: "0 0 30px rgba(192, 132, 252, 0.3)"
          }}>
            Check Your Resume
          </h1>
          <p style={{
            fontSize: "12px",
            color: "#a1a1aa",
            letterSpacing: "2.5px",
            textTransform: "uppercase",
            marginTop: "8px",
            fontWeight: "600"
          }}>
            AI-Powered Career Orbit
          </p>
        </div>
        {/* Twinkling stars scattered inside the left pane background */}
        {starsArray.map((star, idx) => (
          <div 
            key={idx} 
            className="space-star" 
            style={{ 
              left: star.left, 
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              animationDuration: star.duration
            }} 
          />
        ))}

        {/* Flame Stylesheet */}
        <style>{`
          @keyframes flicker-outer {
            0%, 100% { transform: scaleY(1) scaleX(1) translate(0px, 0px); opacity: 0.85; }
            30% { transform: scaleY(1.15) scaleX(0.92) translate(0.5px, 2px); opacity: 0.95; }
            60% { transform: scaleY(0.85) scaleX(1.08) translate(-0.5px, -1px); opacity: 0.75; }
            80% { transform: scaleY(1.05) scaleX(0.98) translate(1px, 1px); opacity: 0.9; }
          }
          @keyframes flicker-inner {
            0%, 100% { transform: scaleY(1) scaleX(1) translate(0px, 0px); opacity: 0.95; }
            25% { transform: scaleY(1.2) scaleX(0.88) translate(-0.5px, 1.5px); opacity: 1; }
            70% { transform: scaleY(0.88) scaleX(1.12) translate(0.5px, -0.5px); opacity: 0.9; }
          }
          @keyframes flicker-core {
            0%, 100% { transform: scaleY(1) scaleX(1); }
            40% { transform: scaleY(1.25) scaleX(0.85); }
            75% { transform: scaleY(0.85) scaleX(1.15); }
          }
          .flame-outer {
            animation: flicker-outer 0.15s infinite alternate ease-in-out;
            transform-origin: 160px 255px;
          }
          .flame-inner {
            animation: flicker-inner 0.11s infinite alternate ease-in-out;
            transform-origin: 160px 255px;
          }
          .flame-core {
            animation: flicker-core 0.08s infinite alternate ease-in-out;
            transform-origin: 160px 255px;
          }
        `}</style>

        {/* Large SVG Rocket */}
        <svg 
          width="400" 
          height="500" 
          viewBox="0 0 320 400" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: "visible" }}
        >
          <defs>
            <radialGradient id="nebula-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(192, 132, 252, 0.22)" />
              <stop offset="70%" stopColor="rgba(192, 132, 252, 0)" />
            </radialGradient>
            <filter id="rocket-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Nebula Glow Group (follows rocket but stays in background without being filtered/clipped) */}
          <g style={{
            transform: `rotate(${tiltAngle}deg) translate(${offsetX}px, ${offsetY}px)`,
            transformOrigin: "160px 250px",
            transition: isLaunching || isEntering
              ? "transform 1.2s cubic-bezier(0.15, 0.85, 0.35, 1)" 
              : "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
            pointerEvents: "none"
          }}>
            <circle cx="160" cy="170" r="220" fill="url(#nebula-glow)" />
          </g>

          {/* Interactive Group */}
          <g style={{
            transform: `rotate(${tiltAngle}deg) translate(${offsetX}px, ${offsetY}px)`,
            transformOrigin: "160px 250px",
            transition: isLaunching || isEntering
              ? "transform 1.2s cubic-bezier(0.15, 0.85, 0.35, 1)" 
              : "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
            filter: "url(#rocket-glow)"
          }}>
            {/* Flames */}
            {/* Outer Flame (Deep Red/Orange) */}
            <path 
              className="flame-outer" 
              d="M138,255 Q160,335 182,255 Q160,270 138,255 Z" 
              fill="#ef4444" 
              style={{
                transform: isLaunching ? "scaleY(2.2) scaleX(1.3)" : "scale(1)",
                transformOrigin: "160px 255px",
                filter: "blur(1.5px)",
                opacity: 0.85,
                transition: "transform 0.4s ease-in"
              }}
            />
            {/* Mid Flame (Bright Orange) */}
            <path 
              className="flame-inner" 
              d="M144,255 Q160,310 176,255 Q160,265 144,255 Z" 
              fill="#f97316" 
              style={{
                transform: isLaunching ? "scaleY(1.8) scaleX(1.2)" : "scale(1)",
                transformOrigin: "160px 255px",
                filter: "blur(0.5px)",
                transition: "transform 0.4s ease-in"
              }}
            />
            {/* Inner Core Flame (Bright Yellow/White) */}
            <path 
              className="flame-core" 
              d="M148,255 Q160,285 172,255 Z" 
              fill="#fef08a" 
              style={{
                transform: isLaunching ? "scaleY(1.4) scaleX(1.1)" : "scale(1)",
                transformOrigin: "160px 255px",
                transition: "transform 0.4s ease-in"
              }}
            />

            {/* Wings */}
            <path d="M125,245 L100,265 C95,268 98,274 105,272 L128,255 Z" fill="#aa3bff" />
            <path d="M195,245 L220,265 C225,268 222,274 215,272 L192,255 Z" fill="#aa3bff" />
            
            {/* Body */}
            <path d="M132,150 C132,105 160,75 160,75 C160,75 188,105 188,150 L182,255 C182,260 172,265 160,265 C148,265 138,260 138,255 Z" fill="#e2e8f0" stroke="#1e1d33" strokeWidth="1.5" />
            
            {/* Nose Cone */}
            <path d="M142,100 C149,87 160,75 160,75 C160,75 171,87 178,100 C168,104 152,104 142,100 Z" fill="#ef4444" />

            {/* Exhaust Ring */}
            <rect x="146" y="255" width="28" height="10" rx="3" fill="#475569" />

            {/* Window */}
            <circle cx="160" cy="165" r="22" fill="#38bdf8" stroke="#475569" strokeWidth="3" />
            <circle cx="160" cy="165" r="18" fill="#0284c7" />

            {/* Purple Monster Rider */}
            <path d="M136,110 C136,92 184,92 184,110 C184,124 174,128 160,128 C146,128 136,124 136,110 Z" fill="#aa3bff" />
            <path d="M132,114 Q122,126 140,126 Z" fill="#8b2cf5" />
            <path d="M188,114 Q198,126 180,126 Z" fill="#8b2cf5" />
            <circle cx="146" cy="92" r="3.5" fill="#c084fc" />
            <line x1="146" y1="92" x2="148" y2="98" stroke="#aa3bff" strokeWidth="2" />
            <circle cx="174" cy="92" r="3.5" fill="#c084fc" />
            <line x1="174" y1="92" x2="172" y2="98" stroke="#aa3bff" strokeWidth="2" />

            {/* Eyes */}
            <circle cx="151" cy="107" r="7" fill="white" />
            <circle cx="169" cy="107" r="7" fill="white" />
            <circle cx={151 + pupilX} cy={107 + pupilY} r="3" fill="black" />
            <circle cx={169 + pupilX} cy={107 + pupilY} r="3" fill="black" />
            <path d="M156,117 Q160,120 164,117" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      </div>

      {/* Right Pane: Full-Height Split Panel (42% page width relative to screen width) */}
      <div style={{
        width: "42%",
        minWidth: "460px",
        maxWidth: "580px",
        height: "100%",
        background: "#141324",
        borderLeft: "1px solid rgba(170, 59, 255, 0.2)",
        boxShadow: "-10px 0 40px rgba(0, 0, 0, 0.6)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "45px 40px",
        boxSizing: "border-box",
        overflowY: "auto",
        position: "relative",
        zIndex: 3
      }}>
        {/* Centered form wrapper matching the mockup width */}
        <div style={{ width: "100%", maxWidth: "380px" }}>
          <h2 style={{ 
            textAlign: "center", 
            marginBottom: "10px", 
            fontSize: "36px", 
            fontWeight: "900",
            letterSpacing: "2px",
            lineHeight: "1.2",
            color: "#ffffff",
            display: "block",
            width: "100%"
          }}>
            LOGIN
          </h2>
          <p style={{ 
            textAlign: "center", 
            marginBottom: "32px", 
            color: "#a1a1aa", 
            fontSize: "14px",
            fontWeight: "500",
            letterSpacing: "1px",
            textTransform: "uppercase",
            width: "100%"
          }}>
            Please enter details
          </p>
          
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Email */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left" }}>
              <label style={{ fontWeight: "600", fontSize: "14px", color: "#d1d5db" }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => handleFocus("email")}
                onBlur={handleBlur}
                style={{
                  padding: "12px",
                  border: "1px solid #2e2d4d",
                  borderRadius: "8px",
                  background: "#1e1d33",
                  color: "#f3f4f6",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  width: "100%"
                }}
                placeholder="Enter your email"
                required
              />
            </div>

            {/* Password */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left", position: "relative" }}>
              <label style={{ fontWeight: "600", fontSize: "14px", color: "#d1d5db" }}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => handleFocus("password")}
                  onBlur={handleBlur}
                  style={{
                    padding: "12px",
                    paddingRight: "40px",
                    border: "1px solid #2e2d4d",
                    borderRadius: "8px",
                    background: "#1e1d33",
                    color: "#f3f4f6",
                    fontSize: "15px",
                    width: "100%",
                    boxSizing: "border-box"
                  }}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#9ca3af",
                    cursor: "pointer",
                    fontSize: "16px",
                    padding: 0
                  }}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>

            {/* Remember Me / Forgot Password */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "13px"
            }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: "#9ca3af" }}>
                <input type="checkbox" style={{ accentColor: "var(--accent)" }} />
                Remember for 30 days
              </label>
              <span 
                style={{ color: "var(--accent)", cursor: "pointer", fontWeight: "600" }}
                onClick={() => alert("Password reset trigger simulated.")}
              >
                Forgot password?
              </span>
            </div>

            {error && (
              <div style={{ color: "#ef4444", fontSize: "14px", fontWeight: "bold", textAlign: "center" }}>
                {error}
              </div>
            )}

            {/* Log In Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px",
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontWeight: "bold",
                cursor: "pointer",
                marginTop: "10px",
                fontSize: "16px",
                opacity: loading ? 0.7 : 1,
                boxShadow: "0 4px 12px rgba(170, 59, 255, 0.3)"
              }}
            >
              {loading ? "Logging in..." : "Log In"}
            </button>

            {/* Google Mock */}
            <button
              type="button"
              onClick={() => alert("Google Login simulation.")}
              style={{
                padding: "12px",
                background: "transparent",
                color: "#f3f4f6",
                border: "1px solid #2e2d4d",
                borderRadius: "8px",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "15px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px"
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              Log in with Google
            </button>
          </form>

          {/* Switch Link */}
          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "#9ca3af" }}>
            Don't have an account?{" "}
            <span 
              onClick={(e) => {
                e.preventDefault();
                setIsLaunching(true);
                setTimeout(() => {
                  onSwitchToRegister();
                }, 900);
              }}
              style={{ color: "var(--accent)", cursor: "pointer", fontWeight: "bold" }}
            >
              Sign up
            </span>
          </p>
        </div>
      </div>

    </div>
  );
}

export default Login;
