import mysql from "mysql2";

const db = mysql.createConnection({
    host: process.env.MYSQLHOST || "localhost",
    port: Number(process.env.MYSQLPORT || 3306),
    user: process.env.MYSQLUSER || "root",
    password: process.env.MYSQLPASSWORD || "",
    database: process.env.MYSQLDATABASE || "healthtrack",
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
