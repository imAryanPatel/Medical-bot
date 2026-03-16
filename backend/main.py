from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
from database import engine, get_db
from gemini_service import generate_healthcare_response

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Healthcare Assistant API")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/patients", response_model=schemas.Patient)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(get_db)):
    db_patient = models.Patient(**patient.dict())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@app.get("/api/patients", response_model=List[schemas.Patient])
def read_patients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    patients = db.query(models.Patient).offset(skip).limit(limit).all()
    return patients

@app.get("/api/patients/{patient_id}", response_model=schemas.Patient)
def read_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@app.post("/api/patients/{patient_id}/records", response_model=schemas.MedicalRecord)
def create_medical_record(patient_id: int, record: schemas.MedicalRecordCreate, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    db_record = models.MedicalRecord(**record.dict(), patient_id=patient_id)
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record

@app.post("/api/chat")
def chat_with_assistant(request: schemas.ChatRequest, db: Session = Depends(get_db)):
    patient_id = request.patient_id
    user_message = request.message
    
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    # Build patient context string
    context_lines = [
        f"Name: {patient.name}",
        f"Age: {patient.age}"
    ]
    if patient.medical_history:
        context_lines.append(f"Medical History: {patient.medical_history}")
    if patient.current_medications:
        context_lines.append(f"Current Medications: {patient.current_medications}")
    if patient.allergies:
        context_lines.append(f"Allergies: {patient.allergies}")
    if patient.diagnoses:
        context_lines.append(f"Diagnoses: {patient.diagnoses}")
        
    for record in patient.records:
        context_lines.append(f"[{record.record_type}]: {record.content}")
        
    patient_context_str = "\n".join(context_lines)
    
    # Save user message to history
    db_user_msg = models.ChatMessage(patient_id=patient_id, role="user", content=user_message)
    db.add(db_user_msg)
    db.commit()
    
    # Gather previous conversation for context
    history_records = db.query(models.ChatMessage).filter(models.ChatMessage.patient_id == patient_id).order_by(models.ChatMessage.timestamp).all()
    
    # Exclude the very last message we just inserted so the API doesn't duplicate it in the prompt
    # Actually, the google.generativeai start_chat takes history before the *new* message
    chat_history = []
    for msg in history_records[:-1]:
        chat_history.append({
            "role": "user" if msg.role == "user" else "model",
            "content": msg.content
        })
        
    # Generate response
    ai_response = generate_healthcare_response(
        patient_context=patient_context_str,
        chat_history=chat_history,
        user_message=user_message
    )
    
    # Save bot message to history
    db_bot_msg = models.ChatMessage(patient_id=patient_id, role="model", content=ai_response)
    db.add(db_bot_msg)
    db.commit()
    
    return {"response": ai_response}
