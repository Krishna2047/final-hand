import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Recognition from "./pages/Recognition";
import Conversation from "./pages/Conversation";
import Settings from "./pages/Settings";

function App() {

  const navStyle = {
    textDecoration: "none",
    color: "white",
    padding: "10px 25px",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.2)",
    fontWeight: "bold"
  };

  return (

    <BrowserRouter>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "20px",
          padding: "15px",
          background: "linear-gradient(90deg,#1976d2,#2196f3)"
        }}
      >

        <Link to="/" style={navStyle}>Recognition</Link>
        <Link to="/conversation" style={navStyle}>Conversation</Link>
        <Link to="/settings" style={navStyle}>Settings</Link>

      </div>

      <Routes>

        <Route path="/" element={<Recognition/>} />
        <Route path="/conversation" element={<Conversation/>} />
        <Route path="/settings" element={<Settings/>} />

      </Routes>

    </BrowserRouter>

  );
}

export default App;