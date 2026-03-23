import React, { useState } from "react";
import HandSkeleton from "../components/HandSkeleton";
import { API_URL } from "../config/api";
import { predictLandmarks } from "../services/api";

function Recognition() {

  const [gesture, setGesture] = useState("");
  const [text, setText] = useState("");
  const [confidence, setConfidence] = useState(0);
  const handleResult = async (landmarks, refs) => {

    const user = localStorage.getItem("user") || "demo";
    const language = localStorage.getItem("language") || "en";

    const data = await predictLandmarks(landmarks, user, language);

    if (!data) return;

    if (data.gesture === "NONE") return;

    // Instant update (fast UI)
    setGesture(data.gesture);
    setText(data.text);
    setConfidence(Math.round(data.confidence));

    // 🔊 Play Google TTS audio
    if (data.audio && data.audio !== refs.lastAudioRef.current) {
      refs.lastAudioRef.current = data.audio;

      if (refs.audioRef.current) {
        refs.audioRef.current.pause();
        refs.audioRef.current.currentTime = 0;
      }

      const audio = new Audio(`${API_URL}/static/${data.audio}`);
      refs.audioRef.current = audio;
      audio.play().catch(() => {});
    }

  };

  return (

    <div
      style={{
        textAlign: "center",
        padding: "20px",
        fontFamily: "Arial"
      }}
    >

      <h1 style={{ marginBottom: "20px" }}>
        🤖 AI Hand Sign Recognition
      </h1>

      <div>
        <h3>AI Hand Tracking</h3>
        <HandSkeleton onResult={handleResult}/>
      </div>

      {/* Result Display */}
      <div style={{ marginTop: "40px" }}>

        <h2>
          Gesture:
          <span style={{ color: "#1976d2", marginLeft: "10px" }}>
            {gesture}
          </span>
        </h2>

        <h2>
          Text:
          <span style={{ color: "#2e7d32", marginLeft: "10px" }}>
            {text}
          </span>
        </h2>

        {/* Confidence */}
        <h3 style={{ marginTop: "20px" }}>
          Confidence: {confidence}%
        </h3>

        <div
          style={{
            width: "320px",
            height: "22px",
            background: "#ddd",
            margin: "auto",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0px 2px 6px rgba(0,0,0,0.2)"
          }}
        >

          <div
            style={{
              width: `${confidence}%`,
              height: "100%",
              background: "linear-gradient(90deg,#4caf50,#8bc34a)",
              transition: "width 0.3s ease"
            }}
          />

        </div>

      </div>

    </div>

  );
}

export default Recognition;
