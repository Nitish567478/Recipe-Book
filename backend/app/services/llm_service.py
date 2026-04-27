import os
import requests
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("GOOGLE_API_KEY")

def generate_recipe(text: str):
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={API_KEY}"

        body = {
            "contents": [
                {
                    "parts": [{"text": text[:3000]}]
                }
            ]
        }

        response = requests.post(url, json=body)

        print("Gemini Status:", response.status_code)

        if response.status_code != 200:
            return None

        data = response.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]

    except Exception as e:
        print("Gemini Error:", str(e))
        return None