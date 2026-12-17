require("dotenv").config();

const express = require("express");

const cors = require("cors");

const pool = require("./db");

const app = express();


// Middleware
app.use(cors({
    origin: (process.env.FRONTEND_URL || "http://127.0.0.1:5500")
        .split(",")
        .map(url => url.trim())
}));

app.use(express.json());


// ตรวจสอบ Server
app.get("/", (req, res) => {

    res.json({
        message: "Task Manager API is running"
    });

});


// ตรวจสอบ Database
app.get("/api/health", async (req, res) => {

    try {

        await pool.query("SELECT 1");

        res.json({
            server: "OK",
            database: "Connected"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });

    }

});


// สร้างตารางอัตโนมัติ
async function initializeDatabase() {

    await pool.query(`
        CREATE TABLE IF NOT EXISTS tasks (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            title VARCHAR(200) NOT NULL,
            completed BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);

}


// GET: ดึงรายการงาน
app.get("/api/tasks", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT id, title, completed, created_at
            FROM tasks
            ORDER BY id DESC
        `);

        res.json(result.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Cannot retrieve tasks"
        });

    }

});


// POST: เพิ่มรายการงาน
app.post("/api/tasks", async (req, res) => {

    try {

        const title = req.body.title?.trim();

        if (!title || title.length > 200) {

            return res.status(400).json({
                message: "Title must be between 1 and 200 characters"
            });

        }

        const result = await pool.query(
            `INSERT INTO tasks (title)
             VALUES ($1)
             RETURNING *`,
            [title]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Cannot create task"
        });

    }

});


// PATCH: แก้ไขสถานะงาน
app.patch("/api/tasks/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const completed = req.body.completed;

        if (!/^[1-9]\d*$/.test(id) ||
            !Number.isSafeInteger(Number(id))) {

            return res.status(400).json({
                message: "Invalid task ID"
            });

        }

        if (typeof completed !== "boolean") {

            return res.status(400).json({
                message: "Invalid completed value"
            });

        }

        const result = await pool.query(
            `UPDATE tasks
             SET completed = $1
             WHERE id = $2
             RETURNING *`,
            [completed, id]
        );

        if (result.rowCount === 0) {

            return res.status(404).json({
                message: "Task not found"
            });

        }

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Cannot update task"
        });

    }

});


// DELETE: ลบรายการงาน
app.delete("/api/tasks/:id", async (req, res) => {

    try {

        const id = req.params.id;

        if (!/^[1-9]\d*$/.test(id) ||
            !Number.isSafeInteger(Number(id))) {

            return res.status(400).json({
                message: "Invalid task ID"
            });

        }

        const result = await pool.query(
            `DELETE FROM tasks
             WHERE id = $1
             RETURNING id`,
            [id]
        );

        if (result.rowCount === 0) {

            return res.status(404).json({
                message: "Task not found"
            });

        }

        res.json({
            message: "Task deleted"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Cannot delete task"
        });

    }

});


// Start Server
const PORT = process.env.PORT || 3000;

async function startServer() {

    try {

        await initializeDatabase();

        app.listen(PORT, "0.0.0.0", () => {

            console.log(`Server running on port ${PORT}`);

        });

    } catch (error) {

        console.error("Startup failed:", error);

        process.exit(1);

    }

}

startServer();