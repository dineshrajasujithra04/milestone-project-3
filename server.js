
// 1. Load environment variables
require("dotenv").config();

// 2. Import packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// 3. Initialise Express
const app = express();
const PORT = process.env.PORT || 5000;

// 4. Middleware
app.use(express.json());

const allowedOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map(origin => origin.trim())
    : ["http://localhost:3000"];

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
}));

// 5. Create Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, {
    timestamps: true
});

// 6. Create Task Model
const Task = mongoose.model("Task", taskSchema);

// 7. Health Check
app.get("/", (req, res) => {
    console.log("Request received at /");
    res.send("Task Management app is running successfully with MongoDB Atlas.");
});

// 8. Add Task
app.post("/tasks", async (req, res) => {
    try {
        const task = new Task(req.body);
        const result = await task.save();

        console.log(result);
        res.status(201).json({
            message: "Task saved successfully",
            task: result
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 9. Fetch All Tasks
app.get("/tasks", async (req, res) => {
    try {
        const output = await Task.find();
        res.json(output);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 10. Fetch Task by ID
app.get("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 11. Delete Task by ID
app.delete("/tasks/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 12. PATCH Task by ID
app.patch("/tasks/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        console.log(updatedTask);

        res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 13. Get Tasks by Status
// Example: /tasksbyStatus?status=Pending
app.get("/tasksbyStatus", async (req, res) => {
    try {
        const status = req.query.status;

        if (!status) {
            return res.status(400).json({
                error: "Missing required query parameter: status"
            });
        }

        const result = await Task.find({ status });

        console.log("Filtered tasks:", result);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 14. Get Tasks by Priority
// Example: /tasksbyPriority?priority=High
app.get("/tasksbyPriority", async (req, res) => {
    try {
        const priority = req.query.priority;

        if (!priority) {
            return res.status(400).json({
                error: "Missing required query parameter: priority"
            });
        }

        const result = await Task.find({ priority });

        console.log("Filtered tasks:", result);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 15. Sort Tasks
// Example: /tasksSort?sort=latest
// Example: /tasksSort?sort=oldest
app.get("/tasksSort", async (req, res) => {
    try {
        let tasks;

        if (req.query.sort === "latest") {
            tasks = await Task.find().sort({ createdAt: -1 });
        } else if (req.query.sort === "oldest") {
            tasks = await Task.find().sort({ createdAt: 1 });
        } else {
            return res.status(400).json({
                error: "Use sort=latest or sort=oldest"
            });
        }

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 16. Count Tasks
app.get("/tasksStats", async (req, res) => {
    try {
        const output = await Task.countDocuments();
        res.json(output);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 17. Limit Tasks
// Example: /tasksLimit?limit=5
app.get("/tasksLimit", async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 5, 1),
            100
        );

        const tasks = await Task.find().limit(limit);
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 18. Connect to MongoDB Atlas and Start Server
const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing. Check your .env file or Render environment variables.");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

startServer();
