const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB local'))
    .catch(err => console.error('Could not connect to MongoDB:', err));

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    rollNumber: { type: String, required: true, unique: true },
    status: { type: String, enum: ['Present', 'Absent'], default: 'Absent' },
    lastUpdated: { type: Date, default: Date.now }
});

const Attendance = mongoose.model('Attendance', attendanceSchema);

// REST API Endpoints

// 1. Fetch all attendance records
app.get('/api/attendance', async (req, res) => {
    try {
        const records = await Attendance.find().sort({ name: 1 });
        res.json(records);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. Update attendance status
app.put('/api/attendance/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const updatedRecord = await Attendance.findByIdAndUpdate(
            req.params.id,
            { status, lastUpdated: Date.now() },
            { new: true }
        );
        res.json(updatedRecord);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. Delete attendance record
app.delete('/api/attendance/:id', async (req, res) => {
    try {
        await Attendance.findByIdAndDelete(req.params.id);
        res.json({ message: 'Record deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. Add new student record
app.post('/api/attendance', async (req, res) => {
    try {
        const { name, rollNumber, status } = req.body;
        const newRecord = new Attendance({ name, rollNumber, status });
        await newRecord.save();
        res.status(201).json(newRecord);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 5. Bulk update status
app.put('/api/attendance/bulk/update', async (req, res) => {
    try {
        const { status } = req.body;
        await Attendance.updateMany({}, { status, lastUpdated: Date.now() });
        const updatedRecords = await Attendance.find().sort({ name: 1 });
        res.json(updatedRecords);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 6. Initial Seed (for demo purposes)
app.post('/api/seed', async (req, res) => {
    try {
        await Attendance.deleteMany({});
        const initialData = [
            { name: 'John Doe', rollNumber: 'S001', status: 'Present' },
            { name: 'Jane Smith', rollNumber: 'S002', status: 'Absent' },
            { name: 'Michael Brown', rollNumber: 'S003', status: 'Present' },
            { name: 'Emily Davis', rollNumber: 'S004', status: 'Absent' }
        ];
        await Attendance.insertMany(initialData);
        res.json({ message: 'Database seeded successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
