import mysql from "mysql2";

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "healthtrack",
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
    }
    else {
        console.log("Connected to the HealthTrack database");
    }
});

export default db;
