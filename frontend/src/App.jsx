import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, UserCircle, Activity, HeartPulse, FileText, AlertCircle, Plus, ChevronRight } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

function App() {
  const [patientId, setPatientId] = useState(null);
  const [patient, setPatient] = useState(null);
  const [mode, setMode] = useState('login'); // 'login' or 'app'
  
  // Registration form
  const [regName, setRegName] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regHistory, setRegHistory] = useState('');
  const [regMeds, setRegMeds] = useState('');
  const [regAllergies, setRegAllergies] = useState('');
  
  // New Record Form
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [newRecType, setNewRecType] = useState('General');
  const [newRecContent, setNewRecContent] = useState('');

  // Chat
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const loadPatientData = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/patients/${id}`);
      if (res.ok) {
        const data = await fetch(`${API_BASE}/patients/${id}`);
        const patientData = await data.json();
        setPatient(patientData);
        // Load history into messages
        if (patientData.messages) {
           setMessages(patientData.messages.map(m => ({ role: m.role, text: m.content })));
        }
        setPatientId(id);
        setMode('app');
        // Initial bot greeting if no messages
        if (!patientData.messages || patientData.messages.length === 0) {
            setMessages([{ role: 'bot', text: `Hello ${patientData.name.split(' ')[0]}, I am your Healthcare Assistant. How can I help you today?` }]);
        }
      } else {
        alert("Patient not found.");
      }
    } catch (e) {
      console.error(e);
      alert("Error connecting to server. Is the backend running?");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          age: parseInt(regAge),
          medical_history: regHistory || null,
          current_medications: regMeds || null,
          allergies: regAllergies || null
        })
      });
      const data = await res.json();
      loadPatientData(data.id);
    } catch (e) {
      console.error(e);
      alert("Failed to register");
    }
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    if (!newRecContent) return;
    try {
      const res = await fetch(`${API_BASE}/patients/${patientId}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          record_type: newRecType,
          content: newRecContent
        })
      });
      if (res.ok) {
        setNewRecContent('');
        setShowRecordForm(false);
        // Refresh patient info to show new records
        loadPatientData(patientId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInputMsg('');
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_id: patientId, message: userText })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, I am having trouble connecting to the server.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (mode === 'login') {
    return (
      <div className="auth-screen">
        <div className="glass-panel auth-card">
          <HeartPulse size={48} color="var(--primary)" style={{margin: '0 auto 1rem'}} />
          <h2>AI Care Portal</h2>
          <p>Register to get personalized medical guidance</p>
          
          <form className="auth-form" onSubmit={handleRegister}>
            <input className="form-input" type="text" placeholder="Full Name" value={regName} onChange={e=>setRegName(e.target.value)} required />
            <input className="form-input" type="number" placeholder="Age" value={regAge} onChange={e=>setRegAge(e.target.value)} required />
            <input className="form-input" type="text" placeholder="Known Allergies (Optional)" value={regAllergies} onChange={e=>setRegAllergies(e.target.value)} />
            <input className="form-input" type="text" placeholder="Current Medications (Optional)" value={regMeds} onChange={e=>setRegMeds(e.target.value)} />
            <button className="btn-primary" type="submit">Create Patient Profile</button>
          </form>
          
          <div style={{marginTop: '2rem'}}>
            <p style={{fontSize: '0.85rem', marginBottom: '0.5rem'}}>Already have an ID?</p>
            <div className="input-container">
              <input 
                type="number" 
                id="login-id" 
                placeholder="Patient ID" 
                onKeyDown={(e) => {
                  if(e.key === 'Enter') loadPatientData(e.target.value);
                }}
              />
              <button 
                className="send-btn" 
                onClick={() => loadPatientData(document.getElementById('login-id').value)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar Profile */}
      <aside className="sidebar glass-panel">
        <div className="patient-header">
          <h2>{patient.name}</h2>
          <div className="patient-stats">
            <span className="stat-badge"><UserCircle size={14} style={{marginRight: 4, verticalAlign: 'middle'}}/> {patient.age} yrs</span>
            <span className="stat-badge"><AlertCircle size={14} style={{marginRight: 4, verticalAlign: 'middle'}}/> ID: {patient.id}</span>
          </div>
        </div>

        <div className="info-section">
          <h3>Medical Context</h3>
          {patient.allergies && <div className="info-card" style={{marginBottom: '0.5rem'}}><strong>Allergies:</strong> {patient.allergies}</div>}
          {patient.current_medications && <div className="info-card" style={{marginBottom: '0.5rem'}}><strong>Medications:</strong> {patient.current_medications}</div>}
        </div>

        <div className="info-section" style={{flex: 1}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem'}}>
            <h3>Records</h3>
            <button onClick={() => setShowRecordForm(!showRecordForm)} style={{background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer'}}>
              <Plus size={20} />
            </button>
          </div>
          
          {showRecordForm && (
            <form onSubmit={handleAddRecord} style={{display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem'}}>
               <input className="form-input" style={{padding: '0.5rem'}} placeholder="Type (e.g. Lab Report)" value={newRecType} onChange={e=>setNewRecType(e.target.value)} required />
               <textarea className="form-input" style={{padding: '0.5rem', resize: 'vertical', minHeight: '60px'}} placeholder="Content..." value={newRecContent} onChange={e=>setNewRecContent(e.target.value)} required />
               <button className="btn-primary" style={{padding: '0.5rem'}} type="submit">Save Record</button>
            </form>
          )}

          <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem'}}>
            {patient.records && patient.records.length > 0 ? patient.records.map((rec, idx) => (
              <div key={idx} className="info-card" style={{borderLeft: '3px solid var(--secondary)'}}>
                <div style={{color: 'var(--secondary)', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '4px'}}>{rec.record_type}</div>
                <div style={{fontSize: '0.85rem'}}>{rec.content}</div>
              </div>
            )) : <div style={{color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic'}}>No records available.</div>}
          </div>
        </div>
        
        <button className="btn-primary" onClick={() => setMode('login')} style={{background: 'transparent', border: '1px solid var(--border-glass)', color: 'var(--text-muted)'}}>
          Sign Out
        </button>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-container glass-panel">
        <header className="chat-header">
          <div className="ai-avatar">
            <Activity size={24} color="white" />
          </div>
          <div className="chat-title">
            <h1>Healthcare Assistant</h1>
            <p><span className="status-dot"></span> Online & Secure</p>
          </div>
        </header>

        <div className="chat-history">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role === 'model' || msg.role === 'bot' ? 'bot' : 'user'}`}>
              <div className="bubble markdown-body">
                {msg.role === 'model' || msg.role === 'bot' ? (
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                ) : (
                  msg.text.split('\n').map((line, i) => <React.Fragment key={i}>{line}<br/></React.Fragment>)
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="message bot">
              <div className="bubble" style={{display: 'flex', gap: '4px', alignItems: 'center', height: '40px'}}>
                <span className="dot" style={{width: 6, height: 6, background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite'}} />
                <span className="dot" style={{width: 6, height: 6, background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite 0.2s'}} />
                <span className="dot" style={{width: 6, height: 6, background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite 0.4s'}} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <form className="input-container" onSubmit={sendMessage}>
            <input 
              type="text" 
              placeholder="Ask about your symptoms, medications, or health concerns..." 
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              disabled={isTyping}
            />
            <button type="submit" className="send-btn" disabled={isTyping || !inputMsg.trim()}>
              <Send size={20} />
            </button>
          </form>
        </div>
      </main>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}

export default App;
