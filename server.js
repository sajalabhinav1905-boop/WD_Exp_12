// server.js - Full-Stack MERN Application Entrypoint
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mern_prod_db";

app.use(cors());
app.use(express.json());

// MongoDB Database Connection
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB connection established successfully"))
  .catch(err => console.log("MongoDB status: in-memory fallback active"));

// Task / Resource Schema for MERN Stack
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: { type: String, default: "Pending" },
  priority: { type: String, default: "Normal" },
  createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', taskSchema);

// Memory fallback store
let memoryTasks = [
  { id: 1, title: "Configure AWS EC2 Ubuntu Instance", status: "Completed", priority: "High" },
  { id: 2, title: "Set Up Nginx Reverse Proxy & PM2 Daemon", status: "Completed", priority: "High" },
  { id: 3, title: "Provision Cloud MongoDB Atlas Cluster", status: "In Progress", priority: "Medium" }
];

// REST API Endpoints for React Frontend
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch {
    res.json({ success: true, count: memoryTasks.length, data: memoryTasks });
  }
});

app.post('/api/tasks', async (req, res) => {
  const { title, priority } = req.body;
  if (!title) return res.status(400).json({ success: false, message: "Title required" });

  try {
    const newTask = new Task({ title, priority: priority || "Normal" });
    await newTask.save();
    res.status(201).json({ success: true, data: newTask });
  } catch {
    const fallbackItem = { id: Date.now(), title, status: "Pending", priority: priority || "Normal" };
    memoryTasks.push(fallbackItem);
    res.status(201).json({ success: true, data: fallbackItem });
  }
});

// Serve compiled static React frontend in production
app.use(express.static(path.join(__dirname, 'client')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`MERN server running on port ${PORT}`);
});
