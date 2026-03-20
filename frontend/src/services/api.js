import axios from "axios";

const API = "http://127.0.0.1:9000";

/* ===============================
   Predict Gesture
================================= */

export const predict = async (image, user, language) => {

  try {

    const res = await axios.post(`${API}/predict`, {
      image,
      user,
      language
    });

    return res.data;

  } catch (error) {

    console.error("Prediction API error:", error);

    return null;

  }

};


/* ===============================
   Get Conversation History
================================= */

export const getHistory = async (user) => {

  try {

    const res = await axios.get(`${API}/history/${user}`);

    return res.data;

  } catch (error) {

    console.error("History API error:", error);

    return [];

  }

};


/* ===============================
   Clear Conversation History
================================= */

export const clearHistory = async (user) => {

  try {

    const res = await axios.delete(`${API}/history/${user}`);

    return res.data;

  } catch (error) {

    console.error("Clear history error:", error);

    return null;

  }

};