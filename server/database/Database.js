import "../config/env.js"; // Load ENV


import mysql from "mysql2/promise";



export const pool = mysql.createPool({
    host: process.env.SQL_HOST || "localhost",
    port: process.env.SQL_PORT || 3306,
    user: process.env.SQL_USER || "root",
    password: process.env.SQL_PASSWORD || "12345",
    database: process.env.SQL_DATABASE || "ecommerce_website",
    waitForConnections: true,
    connectionLimit: 10,             // max concurrent connections
    queueLimit: 0,
});


export const testConnection = async () => {
    let connection;
    try {
        connection = await pool.getConnection();
        console.log('--->> Database connected successfully!');
    } catch (error) {
        console.error('--->> Database connection failed:', error);
    } finally {
        if (connection) connection.release(); // release the connection back to pool
    }
};
