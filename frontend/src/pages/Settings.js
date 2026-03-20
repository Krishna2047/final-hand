import React, { useState } from "react";

function Settings() {

  const [language, setLanguage] = useState(
    localStorage.getItem("language") || "en"
  );

  const changeLanguage = (lang) => {

    setLanguage(lang);
    localStorage.setItem("language", lang);

    alert("Language changed!");

  };

  return (

    <div style={{
      textAlign:"center",
      padding:"40px",
      fontFamily:"Arial"
    }}>

      <h1>⚙ Settings</h1>

      <h3>Select Language</h3>

      <div style={{marginTop:"20px"}}>

        <button style={btn} onClick={()=>changeLanguage("en")}>
          English
        </button>

        <button style={btn} onClick={()=>changeLanguage("ta")}>
          Tamil
        </button>

        <button style={btn} onClick={()=>changeLanguage("te")}>
          Telugu
        </button>

        <button style={btn} onClick={()=>changeLanguage("ml")}>
          Malayalam
        </button>

      </div>

      <h3 style={{marginTop:"30px"}}>
        Current Language: {language}
      </h3>

    </div>

  );

}

const btn = {
  padding:"10px 25px",
  margin:"10px",
  borderRadius:"8px",
  border:"none",
  background:"#1976d2",
  color:"white",
  fontSize:"16px",
  cursor:"pointer"
};

export default Settings;