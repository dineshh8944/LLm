import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createInteraction } from '../store/interactionsSlice';
import axios from 'axios';

// ── API base from .env — never hardcoded ───────────────────────────────────
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const INITIAL_FORM = {
  hcp_id: '',
  hcp_name: '',
  interaction_type: 'Meeting',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  attendees: [],
  topics: [],
  sentiment: 'neutral',
  outcomes: '',
  followup_actions: '',
  materials: [],
};

const FormMode = () => {
  const dispatch = useDispatch();
  const { error: storeError } = useSelector((s) => s.interactions);

  const [hcps, setHcps] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [attendeeInput, setAttendeeInput] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [materialInput, setMaterialInput] = useState('');
  const [status, setStatus] = useState({ type: '', msg: '' }); // 'success' | 'error'
  const [submitting, setSubmitting] = useState(false);

  // ── Load HCP list ─────────────────────────────────────────────────────────
  useEffect(() => {
    axios
      .get(`${API_BASE}/hcps`)
      .then((res) => setHcps(res.data))
      .catch(() => setStatus({ type: 'error', msg: 'Could not load HCP list. Is the backend running?' }));
  }, []);

  // ── Field helpers ─────────────────────────────────────────────────────────
  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleHcpSelect = (e) => {
    const hcpId = parseInt(e.target.value, 10);
    const hcp = hcps.find((h) => h.id === hcpId);
    setFormData((prev) => ({ ...prev, hcp_id: hcpId, hcp_name: hcp?.name || '' }));
  };

  const addToList = (field, value, reset) => {
    if (value.trim()) {
      setFormData((prev) => ({ ...prev, [field]: [...prev[field], value.trim()] }));
      reset('');
    }
  };

  const removeFromList = (field, idx) =>
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', msg: '' });

    if (!formData.hcp_id) {
      setStatus({ type: 'error', msg: 'Please select an HCP.' });
      return;
    }

    const payload = {
      hcp_id: formData.hcp_id,
      interaction_type: formData.interaction_type,
      date: formData.date,
      time: formData.time,
      attendees: formData.attendees,
      topics: formData.topics,
      sentiment: formData.sentiment,
      outcomes: formData.outcomes,
      followup_actions: formData.followup_actions,
      materials: formData.materials,
    };

    try {
      setSubmitting(true);
      await dispatch(createInteraction(payload)).unwrap();
      setStatus({ type: 'success', msg: '✅ Interaction logged successfully!' });
      setFormData(INITIAL_FORM);
    } catch (err) {
      setStatus({ type: 'error', msg: `❌ ${err}` });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Chip component ────────────────────────────────────────────────────────
  const Chip = ({ label, onRemove }) => (
    <span style={{
      background: '#dbeafe', color: '#1d4ed8',
      padding: '2px 10px', borderRadius: '12px',
      margin: '4px 4px 0 0', display: 'inline-flex',
      alignItems: 'center', gap: '6px', fontSize: '0.85rem',
    }}>
      {label}
      <button
        type="button"
        onClick={onRemove}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1d4ed8', fontWeight: 'bold', padding: 0 }}
      >×</button>
    </span>
  );

  const TagInput = ({ field, value, onChange, list }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addToList(field, value, onChange))}
          style={inputStyle}
          placeholder="Type and press Add or Enter"
        />
        <button type="button" onClick={() => addToList(field, value, onChange)} style={smallBtn}>Add</button>
      </div>
      <div>
        {list.map((item, i) => (
          <Chip key={i} label={item} onRemove={() => removeFromList(field, i)} />
        ))}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h2 style={{ marginBottom: '0.5rem' }}>📋 Log Interaction</h2>

      {/* Status banner */}
      {status.msg && (
        <div style={{
          padding: '10px 14px', borderRadius: '8px', fontSize: '0.9rem',
          background: status.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: status.type === 'success' ? '#065f46' : '#991b1b',
        }}>
          {status.msg}
        </div>
      )}

      {/* HCP Select */}
      <div style={fieldGroup}>
        <label style={labelStyle}>HCP Name *</label>
        <select value={formData.hcp_id} onChange={handleHcpSelect} style={inputStyle} required>
          <option value="">— Select HCP —</option>
          {hcps.map((h) => (
            <option key={h.id} value={h.id}>{h.name} ({h.specialty})</option>
          ))}
        </select>
      </div>

      {/* Interaction Type */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Interaction Type</label>
        <select name="interaction_type" value={formData.interaction_type} onChange={handleChange} style={inputStyle}>
          <option>Meeting</option><option>Call</option><option>Email</option><option>Other</option>
        </select>
      </div>

      {/* Date & Time */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div style={fieldGroup}>
          <label style={labelStyle}>Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleChange} style={inputStyle} />
        </div>
        <div style={fieldGroup}>
          <label style={labelStyle}>Time</label>
          <input type="time" name="time" value={formData.time} onChange={handleChange} style={inputStyle} />
        </div>
      </div>

      {/* Attendees */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Attendees</label>
        <TagInput field="attendees" value={attendeeInput} onChange={setAttendeeInput} list={formData.attendees} />
      </div>

      {/* Topics */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Topics Discussed</label>
        <TagInput field="topics" value={topicInput} onChange={setTopicInput} list={formData.topics} />
      </div>

      {/* Sentiment */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Sentiment</label>
        <select name="sentiment" value={formData.sentiment} onChange={handleChange} style={inputStyle}>
          <option value="positive">😊 Positive</option>
          <option value="neutral">😐 Neutral</option>
          <option value="negative">😟 Negative</option>
        </select>
      </div>

      {/* Outcomes */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Outcomes</label>
        <textarea name="outcomes" rows="3" value={formData.outcomes} onChange={handleChange} style={inputStyle} placeholder="What was achieved?" />
      </div>

      {/* Follow-up Actions */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Follow-up Actions</label>
        <textarea name="followup_actions" rows="3" value={formData.followup_actions} onChange={handleChange} style={inputStyle} placeholder="Next steps..." />
      </div>

      {/* Materials */}
      <div style={fieldGroup}>
        <label style={labelStyle}>Materials / Samples</label>
        <TagInput field="materials" value={materialInput} onChange={setMaterialInput} list={formData.materials} />
      </div>

      <button type="submit" disabled={submitting} style={submitBtn}>
        {submitting ? 'Saving…' : '💾 Log Interaction'}
      </button>
    </form>
  );
};

// ── styles ──────────────────────────────────────────────────────────────────
const formStyle = {
  display: 'flex', flexDirection: 'column', gap: '1.2rem',
  maxWidth: '720px', margin: '0 auto', padding: '2rem',
  background: '#fff', borderRadius: '12px',
  boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
};
const fieldGroup = { display: 'flex', flexDirection: 'column', gap: '4px' };
const labelStyle = { fontWeight: 600, fontSize: '0.875rem', color: '#374151' };
const inputStyle = {
  padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '8px',
  fontSize: '0.95rem', width: '100%', boxSizing: 'border-box',
  outline: 'none', fontFamily: 'inherit',
};
const smallBtn = {
  padding: '8px 14px', background: '#3b82f6', color: '#fff',
  border: 'none', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap',
};
const submitBtn = {
  padding: '12px', background: '#2563eb', color: '#fff',
  border: 'none', borderRadius: '10px', fontWeight: 700,
  fontSize: '1rem', cursor: 'pointer', letterSpacing: '0.02em',
  opacity: 1, transition: 'opacity 0.2s',
};

export default FormMode;