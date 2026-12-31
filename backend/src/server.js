import express from "express";
import cors from "cors";
import session from "express-session";
import bcrypt from "bcryptjs";
import db from "./config.js";

const app = express();

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

const allowedOrigins = new Set([
    "https://mhmddd-a11y.github.io",
    ...(process.env.FRONTEND_URL || "http://localhost:3000")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
]);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
}));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || "healthtrack-class-project-session",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        secure: process.env.NODE_ENV === "production"
    }
}));

const requireLogin = (req, res, next) => {
    if (!req.session.user) {
        res.json({ error: "Please log in first." });
        return;
    }
    next();
};

const requireAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== "admin") {
        res.json({ error: "Admin access is required." });
        return;
    }
    next();
};

app.get("/health", (req, res) => {
    db.query("SELECT 1", (err) => {
        if (err) {
            res.status(503).json({ status: "error", service: "HealthTrack API", database: "unavailable" });
            return;
        }
        res.json({ status: "ok", service: "HealthTrack API", database: "connected" });
    });
});

app.get(
    "/session",
    (req, res) => {
        if (!req.session.user) {
            res.json({ error: "Please log in." });
            return;
        }
        db.query("SELECT id, name, email, role FROM users WHERE id = ?", [req.session.user.id], (err, rows) => {
            if (err || rows.length === 0) {
                req.session.destroy(() => {});
                res.json({ error: "Please log in." });
                return;
            }
            req.session.user = rows[0];
            res.json({ error: "", user: rows[0] });
        });
    }
);

app.post(
    "/signup",
    (req, res) => {
        const { name, email, password } = req.body;

        if (!name || !email || !password || !name.trim() || !email.trim() || password.length < 6) {
            res.json({ error: "Enter your name, a valid email, and a password with at least 6 characters." });
            return;
        }

        db.query("SELECT id FROM users WHERE email = ?", [email.trim()], (err, rows) => {
            if (err) {
                res.json({ error: "Could not check this account." });
                return;
            }
            if (rows.length > 0) {
                res.json({ error: "An account with this email already exists." });
                return;
            }

            const passwordHash = bcrypt.hashSync(password, 10);
            db.query(
                "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')",
                [name.trim(), email.trim(), passwordHash],
                (insertErr, result) => {
                    if (insertErr) {
                        res.json({ error: "Could not create the account." });
                        return;
                    }
                    const user = { id: result.insertId, name: name.trim(), email: email.trim(), role: "user" };
                    req.session.user = user;
                    res.json({ error: "", user });
                }
            );
        });
    }
);

app.post(
    "/login",
    (req, res) => {
        const { email, password } = req.body;
        if (!email || !password) {
            res.json({ error: "Enter your email and password." });
            return;
        }

        db.query("SELECT id, name, email, password, role FROM users WHERE email = ?", [email.trim()], (err, rows) => {
            if (err || rows.length === 0 || !bcrypt.compareSync(password, rows[0].password)) {
                res.json({ error: "Email or password is incorrect." });
                return;
            }
            const user = rows[0];
            req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
            res.json({ error: "", user: req.session.user });
        });
    }
);

app.post(
    "/logout",
    (req, res) => {
        req.session.destroy(() => {
            res.json({ error: "" });
        });
    }
);

app.get(
    "/entries",
    requireLogin,
    (req, res) => {
        const sql = "SELECT id, type, title, detail, water_ml AS waterMl, DATE_FORMAT(created_at, '%l:%i %p') AS time FROM entries WHERE user_id = ? ORDER BY created_at DESC";
        db.query(sql, [req.session.user.id], (err, rows) => {
            if (err) {
                res.json({ error: "Could not load your entries." });
                return;
            }
            res.json({ error: "", entries: rows });
        });
    }
);

app.post(
    "/entries",
    requireLogin,
    (req, res) => {
        const { type, title, detail, waterMl } = req.body;
        if (!["movement", "meal", "water", "mood"].includes(type) || !title || !title.trim()) {
            res.json({ error: "Choose a category and enter a title." });
            return;
        }
        const sql = "INSERT INTO entries (user_id, type, title, detail, water_ml) VALUES (?, ?, ?, ?, ?)";
        db.query(sql, [req.session.user.id, type, title.trim(), detail ? detail.trim() : "", type === "water" ? (waterMl || 250) : 0], (err) => {
            if (err) {
                res.json({ error: "Could not save this entry." });
                return;
            }
            res.json({ error: "" });
        });
    }
);

app.put(
    "/entries",
    requireLogin,
    (req, res) => {
        const { entryId, title, detail } = req.body;
        if (!entryId || !title || !title.trim()) {
            res.json({ error: "Enter a title before saving." });
            return;
        }
        const sql = "UPDATE entries SET title = ?, detail = ? WHERE id = ? AND user_id = ?";
        db.query(sql, [title.trim(), detail || "", entryId, req.session.user.id], (err, result) => {
            if (err || result.affectedRows === 0) {
                res.json({ error: "Could not update this entry." });
                return;
            }
            res.json({ error: "" });
        });
    }
);

app.delete(
    "/entries/:id",
    requireLogin,
    (req, res) => {
        const sql = "DELETE FROM entries WHERE id = ? AND user_id = ?";
        db.query(sql, [req.params.id, req.session.user.id], (err, result) => {
            if (err || result.affectedRows === 0) {
                res.json({ error: "Could not delete this entry." });
                return;
            }
            res.json({ error: "" });
        });
    }
);

app.get(
    "/admin/dashboard",
    requireAdmin,
    (req, res) => {
        db.query("SELECT COUNT(*) AS userCount FROM users", (userCountErr, userRows) => {
            if (userCountErr) {
                res.json({ error: "Could not load the dashboard." });
                return;
            }
            db.query("SELECT COUNT(*) AS entryCount FROM entries", (entryCountErr, entryRows) => {
                if (entryCountErr) {
                    res.json({ error: "Could not load the dashboard." });
                    return;
                }
                db.query(
                    "SELECT e.id, e.type, e.title, e.detail, u.name AS userName, DATE_FORMAT(e.created_at, '%l:%i %p') AS time FROM entries e INNER JOIN users u ON e.user_id = u.id ORDER BY e.created_at DESC LIMIT 20",
                    (entriesErr, entries) => {
                        if (entriesErr) {
                            res.json({ error: "Could not load the dashboard." });
                            return;
                        }
                        res.json({
                            error: "",
                            userCount: userRows[0].userCount,
                            entryCount: entryRows[0].entryCount,
                            entries
                        });
                    }
                );
            });
        });
    }
);

const port = process.env.PORT || 5000;
app.listen(port, "0.0.0.0", () => { console.log("Server running on port " + port) });
