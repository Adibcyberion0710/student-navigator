
import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai

load_dotenv()

app = Flask(__name__)
CORS(app)

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key) if api_key else None

@app.route("/api/health")
def health():
    return jsonify({"message": "Student Navigator API is running!"})

@app.route("/api/study-plan", methods=["POST"])
def study_plan():
    if not client:
        return jsonify({"error": "Gemini API key missing"}), 500

    data = request.get_json() or {}
    topic = data.get("topic", "").strip()
    level = data.get("level", "Beginner")

    if not topic:
        return jsonify({"error": "Please enter a topic"}), 400

    try:
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=f"Create a clear study plan for {topic}. Student level: {level}. Include explanations, examples, practice and revision."
        )
        return jsonify({"plan": response.text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
