import axios from "axios";
import { API_URL } from "../config/api";

/* ===============================
   Predict Gesture
================================= */

export const predict = async (image, user, language) => {

  try {

    const res = await axios.post(`${API_URL}/predict`, {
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

    const res = await axios.get(`${API_URL}/history/${user}`);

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

    const res = await axios.delete(`${API_URL}/history/${user}`);

    return res.data;

  } catch (error) {

    console.error("Clear history error:", error);

    return null;

  }

};


export const predictLandmarks = async (landmarks, user, language) => {

  try {

    const res = await axios.post(`${API_URL}/predict-landmarks`, {
      landmarks,
      user,
      language
    });

    return res.data;

  } catch (error) {

    console.error("Landmark prediction API error:", error);

    return null;

  }

};
