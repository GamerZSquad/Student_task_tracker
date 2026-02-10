const Task = require("../models/Task");

// Create Task
const createTask = async (req, res) => {
  try {
    const { title, description, subject, priority, status, due_date } = req.body;

    if (!title || !subject || !priority || !status || !due_date) {
      return res.status(400).json({ detail: "Missing required fields" });
    }

    const task = await Task.create({
      title,
      description,
      subject,
      priority,
      status,
      due_date,
      user: req.userId
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Create Task Error:", error);
    res.status(500).json({ detail: "Failed to create task" });
  }
};

// Get All Tasks
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ due_date: 1 });
    res.json(tasks); // frontend expects ARRAY, not paginated object
  } catch (error) {
    console.error("Get Tasks Error:", error);
    res.status(500).json({ detail: "Failed to fetch tasks" });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) {
      return res.status(404).json({ detail: "Task not found" });
    }

    Object.assign(task, req.body);
    const updated = await task.save();
    res.json(updated);
  } catch (error) {
    console.error("Update Task Error:", error);
    res.status(500).json({ detail: "Failed to update task" });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) {
      return res.status(404).json({ detail: "Task not found" });
    }

    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error("Delete Task Error:", error);
    res.status(500).json({ detail: "Failed to delete task" });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask
};
