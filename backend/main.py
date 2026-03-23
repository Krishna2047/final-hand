from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import base64
import cv2
import numpy as np
import os
import hashlib
import threading

from gtts import gTTS

from config.language_map import gesture_translation
from backend.database import save_conversation, get_history


# =========================
# Base directories
# =========================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

STATIC_DIR = os.path.join(BASE_DIR, "static")

os.makedirs(STATIC_DIR, exist_ok=True)

AUDIO_LOCK = threading.Lock()
PREDICTION_LOCK = threading.Lock()
RECENT_RESULTS = {}


# =========================
# FastAPI
# =========================
app = FastAPI()


# =========================
# Allow React frontend
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# Static folder for audio
# =========================
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


# =========================
# Request model
# =========================
class ImageData(BaseModel):
    image: str
    user: str
    language: str


class LandmarkData(BaseModel):
    landmarks: list[float]
    user: str
    language: str


# =========================
# Generate Google TTS voice
# =========================
def generate_voice(text, lang):

    try:
        cache_key = hashlib.md5(f"{lang}:{text}".encode("utf-8")).hexdigest()
        filename = f"voice_{cache_key}.mp3"

        filepath = os.path.join(STATIC_DIR, filename)

        if os.path.exists(filepath):
            return filename

        with AUDIO_LOCK:
            if os.path.exists(filepath):
                return filename

            tts = gTTS(text=text, lang=lang)
            tts.save(filepath)

        return filename

    except Exception as e:

        print("TTS error:", e)

        return None


def preload_voice_cache():

    seen = set()

    for translations in gesture_translation.values():
        for lang, text in translations.items():
            key = (lang, text)
            if key in seen:
                continue

            seen.add(key)
            generate_voice(text, lang)


# =========================
# Cleanup static folder
# =========================
def cleanup_static():
    return None


# =========================
# API Home
# =========================
@app.get("/")
def home():
    return {"message": "Hand Sign API running"}


def get_audio_and_save_flags(user, gesture, text, language):

    with PREDICTION_LOCK:
        previous = RECENT_RESULTS.get(user)

        should_play_audio = not previous or (
            previous["gesture"] != gesture
            or previous["text"] != text
            or previous["language"] != language
        )

        should_save = should_play_audio

        RECENT_RESULTS[user] = {
            "gesture": gesture,
            "text": text,
            "language": language
        }

    return should_play_audio, should_save


# =========================
# Gesture prediction
# =========================
@app.post("/predict")
def predict(data: ImageData):

    try:

        # lazy import (prevents startup delay)
        from backend.recognition.recognizer import recognize

        # decode base64 image
        image_data = data.image.split(",")[1]
        image_bytes = base64.b64decode(image_data)

        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if frame is None:

            return {
                "gesture": "NONE",
                "text": "",
                "confidence": 0,
                "audio": None
            }

        # run recognition
        gesture, confidence = recognize(frame)

        if gesture == "NONE":

            return {
                "gesture": "NONE",
                "text": "",
                "confidence": 0,
                "audio": None
            }

        # language translation
        text = gesture_translation[gesture].get(
            data.language,
            gesture_translation[gesture]["en"]
        )

        should_play_audio, should_save = get_audio_and_save_flags(
            data.user,
            gesture,
            text,
            data.language
        )

        audio_file = None
        if should_play_audio:
            audio_file = generate_voice(text, data.language)

        if should_save:
            save_conversation(data.user, gesture, text, data.language)

        return {
            "gesture": gesture,
            "text": text,
            "confidence": round(confidence * 100, 2),
            "audio": audio_file
        }

    except Exception as e:

        print("Prediction Error:", e)

        return {
            "gesture": "NONE",
            "text": "",
            "confidence": 0,
            "audio": None
        }


# =========================
# Gesture prediction from landmarks
# =========================
@app.post("/predict-landmarks")
def predict_landmarks(data: LandmarkData):

    try:

        from backend.recognition.recognizer import recognize_landmarks

        gesture, confidence = recognize_landmarks(data.landmarks)

        if gesture == "NONE":
            return {
                "gesture": "NONE",
                "text": "",
                "confidence": 0,
                "audio": None
            }

        text = gesture_translation[gesture].get(
            data.language,
            gesture_translation[gesture]["en"]
        )

        should_play_audio, should_save = get_audio_and_save_flags(
            data.user,
            gesture,
            text,
            data.language
        )

        audio_file = None
        if should_play_audio:
            audio_file = generate_voice(text, data.language)

        if should_save:
            save_conversation(data.user, gesture, text, data.language)

        return {
            "gesture": gesture,
            "text": text,
            "confidence": round(confidence * 100, 2),
            "audio": audio_file
        }

    except Exception as e:

        print("Landmark Prediction Error:", e)

        return {
            "gesture": "NONE",
            "text": "",
            "confidence": 0,
            "audio": None
        }


# =========================
# Conversation history
# =========================
@app.get("/history/{user}")
def history(user: str):

    return get_history(user)


# =========================
# Clear conversation
# =========================
@app.delete("/history/{user}")
def clear_history(user: str):

    try:

        file_path = os.path.join(
            BASE_DIR,
            "conversations",
            f"{user}.json"
        )

        if os.path.exists(file_path):
            os.remove(file_path)

        with PREDICTION_LOCK:
            RECENT_RESULTS.pop(user, None)

        return {"message": "Conversation cleared"}

    except Exception as e:

        print("Clear history error:", e)

        return {"message": "Error clearing history"}


# =========================
# Server shutdown cleanup
# =========================
@app.on_event("shutdown")
def shutdown_event():

    print("Shutting down Hand Sign API...")


@app.on_event("startup")
def startup_event():

    print("Preloading audio cache...")

    preload_voice_cache()
