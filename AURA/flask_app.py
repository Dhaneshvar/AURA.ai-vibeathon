from flask import Flask, request, jsonify, Response, stream_with_context
from flask_cors import CORS
from google import genai
from google.genai import types
import json
import re
import logging
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})
logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
TWILIO_ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID')
TWILIO_AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN')
TWILIO_PHONE_FROM = os.getenv('TWILIO_PHONE_FROM')
TWILIO_PHONE_TO = os.getenv('TWILIO_PHONE_TO')

if not GOOGLE_API_KEY:
    logger.warning("GOOGLE_API_KEY not set in environment variables")

client = genai.Client(api_key=GOOGLE_API_KEY) if GOOGLE_API_KEY else None


def agent1_analyze_video(video_bytes):
    """Analyze uploaded video and return structured JSON."""
    logger.info("Agent 1: Starting video analysis...")

    yield {
        "type": "thinking",
        "status": "running",
        "agent": "Agent 1",
        "title": "Video Analyzer",
        "message":
        "Analyzing video content and detecting environmental risks..."
    }

    try:
        response = client.models.generate_content(
            model="models/gemini-2.0-flash-exp",
            contents=types.Content(parts=[
                types.Part(inline_data=types.Blob(data=video_bytes,
                                                  mime_type="video/mp4")),
                types.Part(text=(
                    "You are a Visual Identifier and Video Analyzer. "
                    "Analyze the given Video carefully and answer the user's query. "
                    "Respond in **strict JSON format** as shown below (do not hallucinate extra fields). "
                    "Ensure the descriptions are concise and factual.\n\n"
                    "Example JSON output:\n"
                    "{\n"
                    '  "objects_detected": ["flooded road", "damaged electric pole", "stagnant water"],\n'
                    '  "scene_description": "Detected flooded street with vehicles partially submerged. Risk of electrocution and traffic blockage.",\n'
                    '  "risk_assessment": "Severe",\n'
                    '  "event_category": "Weather & Natural Hazards",\n'
                    '  "department": "Municipal Disaster Management Department",\n'
                    '  "immediate_remediation_steps": "1. Avoid the area 2. Call emergency services 3. Turn off power if possible",\n'
                    '  "additional_notes": "Add any other relevant insights."\n'
                    "}\n\n"
                    "Now analyze the uploaded video and provide structured output in JSON format only."
                )),
            ]))

        response_text = response.text.strip()
        cleaned = re.sub(r"^```(?:json)?|```$",
                         "",
                         response_text,
                         flags=re.MULTILINE).strip()

        data = json.loads(cleaned)
        logger.info("Agent 1: Analysis completed successfully")

        yield {
            "type":
            "thinking",
            "status":
            "success",
            "agent":
            "Agent 1",
            "title":
            "Video Analysis Complete",
            "message":
            f"Detected: {', '.join(data.get('objects_detected', [])[:3])}"
        }

        yield {
            "type": "chat",
            "agent": "Agent 1",
            "data": {
                "scene_description": data.get('scene_description', ''),
                "risk_assessment": data.get('risk_assessment', ''),
                "event_category": data.get('event_category', ''),
                "department": data.get('department', ''),
                "immediate_steps": data.get('immediate_remediation_steps', ''),
                "additional_notes": data.get('additional_notes', '')
            }
        }

    except Exception as e:
        logger.error(f"Agent 1 error: {str(e)}")
        yield {
            "type": "thinking",
            "status": "error",
            "agent": "Agent 1",
            "title": "Video Analysis Failed",
            "message": f"Error: {str(e)}"
        }


def agent2_enrich_location(user_location):
    """Analyze location and find nearby facilities."""
    logger.info("Agent 2: Starting location analysis...")

    yield {
        "type":
        "thinking",
        "status":
        "running",
        "agent":
        "Agent 2",
        "title":
        "Location Intelligence",
        "message":
        "Searching for nearby emergency facilities and infrastructure..."
    }

    try:
        prompt = f"""
        You are a Location Intelligence and Emergency Mapping Agent.
        
        Given coordinates {user_location}, identify nearby facilities within 3km radius.
        
        Return strict JSON format:
        {{
          "nearby_places": [
            {{"type": "hospital", "name": "Name", "distance_km": 1.2}},
            {{"type": "fire_station", "name": "Name", "distance_km": 0.8}},
            {{"type": "police_station", "name": "Name", "distance_km": 1.5}},
            {{"type": "power_station", "name": "Name", "distance_km": 0.7}}
          ]
        }}
        
        Keep distances realistic (0.5-3.0 km). Return only valid JSON.
        """

        response = client.models.generate_content(
            model="models/gemini-2.0-flash-exp",
            contents=[types.Part(text=prompt)])

        cleaned = re.sub(r"^```(?:json)?|```$",
                         "",
                         response.text.strip(),
                         flags=re.MULTILINE).strip()
        location_data = json.loads(cleaned)

        logger.info("Agent 2: Location analysis completed")

        yield {
            "type":
            "thinking",
            "status":
            "success",
            "agent":
            "Agent 2",
            "title":
            "Location Analysis Complete",
            "message":
            f"Found {len(location_data.get('nearby_places', []))} nearby facilities"
        }

        yield {"type": "chat", "agent": "Agent 2", "data": location_data}

    except Exception as e:
        logger.error(f"Agent 2 error: {str(e)}")
        yield {
            "type": "thinking",
            "status": "error",
            "agent": "Agent 2",
            "title": "Location Analysis Failed",
            "message": f"Error: {str(e)}"
        }


def agent3_emergency_recommendations(event_data, location_data):
    """Generate emergency action recommendations."""
    logger.info("Agent 3: Generating recommendations...")

    yield {
        "type": "thinking",
        "status": "running",
        "agent": "Agent 3",
        "title": "Emergency Planning",
        "message": "Analyzing situation and generating action plan..."
    }

    try:
        prompt = f"""
        You are an expert emergency response analyst.
        
        EVENT DATA: {json.dumps(event_data)}
        LOCATION DATA: {json.dumps(location_data)}
        
        Produce strict JSON with:
        {{
          "infrastructure_impacts": ["Road: Flooded", "Power: At risk"],
          "analysis_summary": ["Immediate flood hazard", "Risk of electrocution"],
          "recommended_actions": [
            {{
              "title": "Deploy rescue team",
              "lead": "Fire Department",
              "rationale": "Extract stranded individuals",
              "priority": "Immediate",
              "estimated_resources": "2 boats, 4 personnel"
            }}
          ]
        }}
        """

        response = client.models.generate_content(
            model="models/gemini-2.0-flash-exp",
            contents=[types.Part(text=prompt)])

        cleaned = re.sub(r"^```(?:json)?|```$",
                         "",
                         response.text.strip(),
                         flags=re.MULTILINE).strip()
        recommendations = json.loads(cleaned)

        logger.info("Agent 3: Recommendations generated")

        yield {
            "type":
            "thinking",
            "status":
            "success",
            "agent":
            "Agent 3",
            "title":
            "Action Plan Ready",
            "message":
            f"Generated {len(recommendations.get('recommended_actions', []))} recommended actions"
        }

        yield {"type": "chat", "agent": "Agent 3", "data": recommendations}

    except Exception as e:
        logger.error(f"Agent 3 error: {str(e)}")
        yield {
            "type": "thinking",
            "status": "error",
            "agent": "Agent 3",
            "title": "Planning Failed",
            "message": f"Error: {str(e)}"
        }


def agent4_make_call(summary_data):
    """Make emergency voice call using Twilio."""
    logger.info("Agent 4: Initiating emergency call...")

    yield {
        "type": "thinking",
        "status": "running",
        "agent": "Agent 4",
        "title": "Emergency Alert",
        "message": "Placing voice call to authorities..."
    }

    try:
        from twilio.rest import Client

        if not all([
                TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_FROM,
                TWILIO_PHONE_TO
        ]):
            raise Exception("Twilio credentials not configured in .env file")

        twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

        prompt = f"""
        Generate a short emergency alert message (under 35 words) for a voice call.
        Be calm, clear, and professional.
        
        Summary: {json.dumps(summary_data)}
        
        Format: "Hello, this is SafeHaven Alert. [Brief incident description]. [Severity]. [Recommended action]. Please respond immediately."
        """

        response = client.models.generate_content(
            model="models/gemini-2.0-flash-exp",
            contents=[types.Part(text=prompt)])

        ai_message = response.text.strip().replace('"', '').replace("'", "")

        call = twilio_client.calls.create(
            twiml=f"<Response><Say voice='alice'>{ai_message}</Say></Response>",
            to=TWILIO_PHONE_TO,
            from_=TWILIO_PHONE_FROM,
        )

        logger.info(f"Agent 4: Call initiated - SID: {call.sid}")

        yield {
            "type": "thinking",
            "status": "success",
            "agent": "Agent 4",
            "title": "Call Initiated",
            "message":
            f"Emergency call placed successfully. Call SID: {call.sid}"
        }

        yield {
            "type": "call_started",
            "call_sid": call.sid,
            "message": ai_message
        }

    except Exception as e:
        logger.error(f"Agent 4 error: {str(e)}")
        yield {
            "type": "thinking",
            "status": "error",
            "agent": "Agent 4",
            "title": "Call Failed",
            "message": f"Error: {str(e)}"
        }


@app.route("/analyze_video", methods=["POST"])
def analyze_video():
    """Main streaming endpoint for video analysis."""

    def generate():
        try:
            if "video" not in request.files:
                yield f"data: {json.dumps({'type': 'error', 'message': 'No video uploaded'})}\n\n"
                return

            video_file = request.files["video"]
            user_location = request.form.get(
                "location", '{"lat": 12.9716, "lon": 77.5946}')
            user_location = json.loads(user_location)

            video_bytes = video_file.read()

            agent1_data = None
            agent2_data = None
            agent3_data = None

            for msg in agent1_analyze_video(video_bytes):
                yield f"data: {json.dumps(msg)}\n\n"
                if msg.get("type") == "chat" and msg.get("agent") == "Agent 1":
                    agent1_data = msg.get("data")

            if agent1_data:
                for msg in agent2_enrich_location(user_location):
                    yield f"data: {json.dumps(msg)}\n\n"
                    if msg.get("type") == "chat" and msg.get(
                            "agent") == "Agent 2":
                        agent2_data = msg.get("data")

            if agent1_data and agent2_data:
                for msg in agent3_emergency_recommendations(
                        agent1_data, agent2_data):
                    yield f"data: {json.dumps(msg)}\n\n"
                    if msg.get("type") == "chat" and msg.get(
                            "agent") == "Agent 3":
                        agent3_data = msg.get("data")

            yield f"data: {json.dumps({'type': 'agent4_prompt', 'message': 'Ready to alert authorities. Confirm?'})}\n\n"

        except Exception as e:
            logger.error(f"Main error: {str(e)}")
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return Response(stream_with_context(generate()),
                    mimetype="text/event-stream")


@app.route("/agent4_call", methods=["POST"])
def agent4_call():
    """Separate endpoint for Agent 4 after confirmation."""

    def generate():
        try:
            summary = request.get_json()

            for msg in agent4_make_call(summary):
                yield f"data: {json.dumps(msg)}\n\n"

        except Exception as e:
            logger.error(f"Agent 4 endpoint error: {str(e)}")
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return Response(stream_with_context(generate()),
                    mimetype="text/event-stream")


@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint."""
    return jsonify({
        "status":
        "healthy",
        "google_api_configured":
        bool(GOOGLE_API_KEY),
        "twilio_configured":
        bool(TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN)
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
