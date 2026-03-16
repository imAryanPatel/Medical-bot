from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MedicalRecordBase(BaseModel):
    record_type: str
    content: str

class MedicalRecordCreate(MedicalRecordBase):
    pass

class MedicalRecord(MedicalRecordBase):
    id: int
    patient_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ChatMessageBase(BaseModel):
    role: str
    content: str

class ChatMessageCreate(ChatMessageBase):
    pass

class ChatMessage(ChatMessageBase):
    id: int
    patient_id: int
    timestamp: datetime

    class Config:
        from_attributes = True

class PatientBase(BaseModel):
    name: str
    age: int
    medical_history: Optional[str] = None
    current_medications: Optional[str] = None
    allergies: Optional[str] = None
    diagnoses: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class Patient(PatientBase):
    id: int
    records: List[MedicalRecord] = []
    messages: List[ChatMessage] = []

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    patient_id: int
    message: str
