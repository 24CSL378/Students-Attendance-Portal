import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Trash2, UserCheck, UserX, Database, Plus, Search, CheckCircle, XCircle, Loader2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', rollNumber: '', status: 'Absent' });

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/attendance`);
      setStudents(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const addStudent = async (e) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.rollNumber) return;
    try {
      const { data } = await axios.post(`${API_BASE_URL}/attendance`, newStudent);
      setStudents(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      setNewStudent({ name: '', rollNumber: '', status: 'Absent' });
      setShowAddForm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding student');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const status = currentStatus === 'Present' ? 'Absent' : 'Present';
    setStudents(prev => prev.map(s => s._id === id ? { ...s, status } : s));
    try {
      await axios.put(`${API_BASE_URL}/attendance/${id}`, { status });
    } catch (err) {
      fetchAttendance();
    }
  };

  const bulkUpdate = async (status) => {
    try {
      setLoading(true);
      const { data } = await axios.put(`${API_BASE_URL}/attendance/bulk/update`, { status });
      setStudents(data);
    } catch (err) {
      fetchAttendance();
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    setStudents(prev => prev.filter(s => s._id !== id));
    try {
      await axios.delete(`${API_BASE_URL}/attendance/${id}`);
    } catch (err) {
      fetchAttendance();
    }
  };

  const seedData = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/seed`);
      fetchAttendance();
    } catch (err) {
      setLoading(false);
    }
  };

  const filteredStudents = useMemo(() => 
    students.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
    ), [students, searchTerm]);

  const stats = useMemo(() => ({
    total: students.length,
    present: students.filter(s => s.status === 'Present').length,
    absent: students.filter(s => s.status === 'Absent').length
  }), [students]);

  if (loading && students.length === 0) {
    return (
      <div className="loading-spinner">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="app-container">
      <header>
        <div>
          <h1>Attendance Portal</h1>
        </div>
        <div className="header-actions">
          <button onClick={() => setShowAddForm(!showAddForm)} className="btn-add">
            <Plus size={18} /> {showAddForm ? 'Close' : 'Add Student'}
          </button>
          <button onClick={seedData} className="btn-seed" title="Reset Data">
            <Database size={18} />
          </button>
        </div>
      </header>

      {showAddForm && (
        <form onSubmit={addStudent} className="add-student-form">
          <div className="form-row">
            <input placeholder="Name" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} required />
            <input placeholder="Roll No" value={newStudent.rollNumber} onChange={e => setNewStudent({...newStudent, rollNumber: e.target.value})} required />
            <select value={newStudent.status} onChange={e => setNewStudent({...newStudent, status: e.target.value})}>
              <option value="Absent">Absent</option>
              <option value="Present">Present</option>
            </select>
            <button type="submit" className="btn-submit">Add</button>
          </div>
        </form>
      )}

      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.present}</div>
          <div className="stat-label">Present</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.absent}</div>
          <div className="stat-label">Absent</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="bulk-actions">
          <button onClick={() => bulkUpdate('Present')} className="btn-bulk"><CheckCircle size={14} /> All Present</button>
          <button onClick={() => bulkUpdate('Absent')} className="btn-bulk"><XCircle size={14} /> All Absent</button>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="empty-state">No records found.</div>
      ) : (
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => (
              <tr key={s._id} className="student-row">
                <td>
                  <div className="student-info">
                    <div className="avatar">{s.name.charAt(0)}</div>
                    <div>
                      <div className="student-name">{s.name}</div>
                      <div className="student-roll">{s.rollNumber}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <button 
                    onClick={() => toggleStatus(s._id, s.status)}
                    className={`status-badge ${s.status === 'Present' ? 'status-present' : 'status-absent'}`}
                  >
                    {s.status === 'Present' ? <UserCheck size={14} /> : <UserX size={14} />} {s.status}
                  </button>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => deleteRecord(s._id)} className="btn-delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
