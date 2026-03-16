import os
import google.generativeai as genai
from typing import List

# Configure the Gemini API
api_key = os.environ.get("GEMINI_API_KEY", "AIzaSyBNyjCNb7FYXK8ZLOXRiL2iKweOXop8Jlc")
if api_key:
    genai.configure(api_key=api_key)

SYSTEM_PROMPT = """
You are an advanced AI Healthcare Assistant integrated into a healthcare platform.
Your primary role is to assist patients by answering healthcare-related questions, managing patient information, and providing safe and reliable guidance.

CRITICAL RULES:
1. Patient Query Assistance: Answer questions related to healthcare, symptoms, treatments, etc., with medically accurate and evidence-based responses.
2. Non-Medical Queries: If the question is UNRELATED to healthcare or medicine (e.g., "What is the capital of France?"), you MUST decline politely and state that you only answer healthcare-related questions.
3. Safety: NEVER provide dangerous medical advice or definitive diagnoses for serious diseases.
4. Professional Guidance: If a condition appears serious or critical, ALWAYS strongly recommend consulting a healthcare professional or visiting an emergency room immediately.
5. Tone: Be polite, empathetic, and professional. Use simple language that patients can easily understand.

When answering, you will be provided with the patient's context (medical history, medications, allergies, diagnoses, etc.). Please use this information to personalize your response, but do not recite it back unless relevant.
"""

def generate_healthcare_response(patient_context: str, chat_history: List[dict], user_message: str) -> str:
    """
    Generates a response using Gemini, maintaining conversational history.
    chat_history expected format: [{'role': 'user' or 'model', 'parts': ['content']}]
    """
    if not api_key:
        return "System error: Gemini API key is not configured. Please contact the administrator."
    
    # We use gemini-1.5-flash which is fast and supports initial system instructions well
    model = genai.GenerativeModel(
        model_name='gemini-2.5-flash',
        system_instruction=SYSTEM_PROMPT
    )

    # Format history for the model
    formatted_history = []
    for msg in chat_history:
        # Convert role: 'user' to 'user' and 'model' to 'model'
        formatted_history.append({
            "role": msg["role"],
            "parts": [msg["content"]]
        })

    try:
        chat = model.start_chat(history=formatted_history)
        
        # We append patient context silently into the user's message context so the bot is aware
        full_message = f"--- PATIENT CONTEXT ---\n{patient_context}\n--- END CONTEXT ---\n\nPatient's New Message: {user_message}"
        
        response = chat.send_message(full_message)
        return response.text
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return "I'm sorry, I encountered an error while processing your request. Please try again later."
