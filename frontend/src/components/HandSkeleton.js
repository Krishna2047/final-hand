import React, { useRef, useEffect } from "react";
import { Hands } from "@mediapipe/hands";
import { Camera } from "@mediapipe/camera_utils";
import * as drawingUtils from "@mediapipe/drawing_utils";

function HandSkeleton({ onResult }) {

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const requestInFlightRef = useRef(false);
  const lastAudioRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {

    const hands = new Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });

    hands.onResults(async (results) => {

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

      if (results.multiHandLandmarks?.length) {

        for (const landmarks of results.multiHandLandmarks) {

          drawingUtils.drawConnectors(
            ctx,
            landmarks,
            Hands.HAND_CONNECTIONS,
            { color: "#00FF00", lineWidth: 4 }
          );

          drawingUtils.drawLandmarks(
            ctx,
            landmarks,
            { color: "#FF0000", lineWidth: 2 }
          );

        }

        if (!requestInFlightRef.current && onResult) {
          const flattenedLandmarks = results.multiHandLandmarks[0].flatMap(
            ({ x, y, z }) => [x, y, z]
          );

          requestInFlightRef.current = true;

          try {
            await onResult(flattenedLandmarks, {
              audioRef,
              lastAudioRef
            });
          } finally {
            requestInFlightRef.current = false;
          }
        }

      }

      ctx.restore();

    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        await hands.send({ image: videoRef.current });
      },
      width: 640,
      height: 480,
    });

    camera.start();

    return () => {
      camera.stop();
      hands.close();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };

  }, []);

  return (

    <div>

      <video
        ref={videoRef}
        style={{ display: "none" }}
      />

      <canvas
        ref={canvasRef}
        width="640"
        height="480"
        style={{ borderRadius: "10px" }}
      />

    </div>

  );

}

export default HandSkeleton;
