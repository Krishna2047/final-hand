import React, { useState, useEffect } from "react";
import { getHistory, clearHistory } from "../services/api";

function Conversation() {

  const [data, setData] = useState([]);

  const user = localStorage.getItem("user") || "demo";

  const loadHistory = async () => {

    try {

      const res = await getHistory(user);

      setData(res);

    } catch (err) {

      console.log("History load error:", err);

    }

  };

  useEffect(() => {

    loadHistory();

  }, []);

  const handleClear = async () => {

    const confirm = window.confirm("Clear entire conversation history?");

    if (!confirm) return;

    try {

      await clearHistory(user);

      setData([]);

    } catch (err) {

      console.log("Clear error:", err);

    }

  };

  return (

    <div style={{
      padding: "30px",
      maxWidth: "800px",
      margin: "auto",
      fontFamily: "Arial"
    }}>

      <h1 style={{
        textAlign: "center",
        marginBottom: "20px"
      }}>
        Conversation History
      </h1>

      {/* Clear Button */}

      <div style={{ textAlign:"center", marginBottom:"20px" }}>

        <button
          onClick={handleClear}
          style={{
            padding:"10px 20px",
            background:"#e53935",
            color:"white",
            border:"none",
            borderRadius:"8px",
            cursor:"pointer",
            fontWeight:"bold"
          }}
        >
          Clear History
        </button>

      </div>

      {data.length === 0 && (

        <div style={{
          textAlign: "center",
          color: "#777"
        }}>
          No conversation history yet
        </div>

      )}

      {data.map((item, i) => (

        <div
          key={i}
          style={{
            background:"white",
            borderRadius:"10px",
            padding:"15px",
            marginBottom:"15px",
            boxShadow:"0px 3px 8px rgba(0,0,0,0.15)"
          }}
        >

          <h3 style={{ color:"#1976d2" }}>
            {item.gesture}
          </h3>

          <p style={{
            fontSize:"18px",
            color:"#2e7d32"
          }}>
            {item.text}
          </p>

          <small style={{ color:"#888" }}>
            Language: {item.language}
          </small>

        </div>

      ))}

    </div>

  );

}

export default Conversation;