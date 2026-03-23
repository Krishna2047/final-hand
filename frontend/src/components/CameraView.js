import React, { useRef, useEffect } from "react";
import Webcam from "react-webcam";
import axios from "axios";
import { API_URL } from "../config/api";

const CAPTURE_DELAY_MS = 120;

function CameraView({ onResult }) {

  const webcamRef = useRef(null);
  const requestInFlightRef = useRef(false);
  const timeoutRef = useRef(null);

  const capture = async () => {

    if (!webcamRef.current || requestInFlightRef.current) return;

    const image = webcamRef.current.getScreenshot();

    if (!image) return;

    const user = localStorage.getItem("user") || "demo";
    const language = localStorage.getItem("language") || "en";

    requestInFlightRef.current = true;

    try {
      const res = await axios.post(`${API_URL}/predict`, {
        image,
        user,
        language
      });

      if (onResult) onResult(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      requestInFlightRef.current = false;
    }
  };

  useEffect(() => {
    let active = true;

    const loop = async () => {
      if (!active) return;

      await capture();

      if (!active) return;

      timeoutRef.current = setTimeout(loop, CAPTURE_DELAY_MS);
    };

    loop();

    return () => {
      active = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Webcam
      ref={webcamRef}
      screenshotFormat="image/jpeg"
      screenshotQuality={0.6}
      width={640}
      height={480}
      videoConstraints={{
        width: 640,
        height: 480,
        facingMode: "user"
      }}
    />
  );

}

export default CameraView;
