const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
};

async function getConnection() {
  return mysql.createConnection(dbConfig);
}

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "Backend API Menu Kantin is running",
    endpoints: {
      health: "/health",
      schema: "/schema",
      list: "/menu",
      detail: "/menu/{id}",
      create: "/menu",
      update: "/menu/{id}",
      delete: "/menu/{id}",
    },
  });
});

app.get("/health", async (req, res) => {
  try {
    const connection = await getConnection();
    await connection.query("SELECT 1");
    await connection.end();

    res.json({
      status: "success",
      message: "Backend is running",
      database: "connected",
      student: {
        name: "Ghina Tsary Ananta",
        nim: "2311523037",
      },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Backend is running, but database is not connected",
      database: "disconnected",
      student: {
        name: "Ghina Tsary Ananta",
        nim: "2311523037",
      },
      error: error.message,
    });
  }
});

app.get("/schema", (req, res) => {
  res.json({
    student: {
      name: "Ghina Tsary Ananta",
      nim: "2311523037",
    },
    resource: {
      name: "menu",
      label: "Data Menu Kantin",
      description: "Aplikasi untuk mengelola data menu kantin",
    },
    fields: [
      {
        name: "nama",
        label: "Nama Menu",
        type: "text",
        required: true,
        showInTable: true,
      },
      {
        name: "kategori",
        label: "Kategori",
        type: "text",
        required: true,
        showInTable: true,
      },
      {
        name: "harga",
        label: "Harga",
        type: "number",
        required: true,
        showInTable: true,
      },
      {
        name: "ketersediaan",
        label: "Ketersediaan",
        type: "text",
        required: true,
        showInTable: true,
      },
    ],
    endpoints: {
      list: "/menu",
      detail: "/menu/{id}",
      create: "/menu",
      update: "/menu/{id}",
      delete: "/menu/{id}",
    },
  });
});

app.get("/menu", async (req, res) => {
  try {
    const connection = await getConnection();
    const [rows] = await connection.query("SELECT * FROM menu");
    await connection.end();

    res.json({
      status: "success",
      message: "Data retrieved successfully",
      data: rows,
      items: rows,
      total: rows.length,
      page: 1,
      limit: rows.length,
      hasMore: false,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to retrieve data",
      error: error.message,
    });
  }
});

app.get("/menu/:id", async (req, res) => {
  try {
    const connection = await getConnection();
    const [rows] = await connection.query("SELECT * FROM menu WHERE id = ?", [
      req.params.id,
    ]);
    await connection.end();

    if (rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Data not found",
      });
    }

    res.json({
      status: "success",
      message: "Data retrieved successfully",
      data: rows[0],
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to retrieve data",
      error: error.message,
    });
  }
});

app.post("/menu", async (req, res) => {
  try {
    const { nama, kategori, harga, ketersediaan } = req.body;

    if (!nama || !kategori || harga === undefined || !ketersediaan) {
      return res.status(400).json({
        status: "error",
        message: "Semua field wajib diisi",
      });
    }

    const connection = await getConnection();
    const [result] = await connection.query(
      "INSERT INTO menu (nama, kategori, harga, ketersediaan) VALUES (?, ?, ?, ?)",
      [nama, kategori, harga, ketersediaan]
    );

    const [rows] = await connection.query("SELECT * FROM menu WHERE id = ?", [
      result.insertId,
    ]);
    await connection.end();

    res.status(201).json({
      status: "success",
      message: "Data created successfully",
      data: rows[0],
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to create data",
      error: error.message,
    });
  }
});

app.put("/menu/:id", async (req, res) => {
  try {
    const { nama, kategori, harga, ketersediaan } = req.body;

    if (!nama || !kategori || harga === undefined || !ketersediaan) {
      return res.status(400).json({
        status: "error",
        message: "Semua field wajib diisi",
      });
    }

    const connection = await getConnection();
    const [result] = await connection.query(
      "UPDATE menu SET nama = ?, kategori = ?, harga = ?, ketersediaan = ? WHERE id = ?",
      [nama, kategori, harga, ketersediaan, req.params.id]
    );

    if (result.affectedRows === 0) {
      await connection.end();
      return res.status(404).json({
        status: "error",
        message: "Data not found",
      });
    }

    const [rows] = await connection.query("SELECT * FROM menu WHERE id = ?", [
      req.params.id,
    ]);
    await connection.end();

    res.json({
      status: "success",
      message: "Data updated successfully",
      data: rows[0],
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to update data",
      error: error.message,
    });
  }
});

app.delete("/menu/:id", async (req, res) => {
  try {
    const connection = await getConnection();
    const [result] = await connection.query("DELETE FROM menu WHERE id = ?", [
      req.params.id,
    ]);
    await connection.end();

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Data not found",
      });
    }

    res.json({
      status: "success",
      message: "Data deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to delete data",
      error: error.message,
    });
  }
});

const port = process.env.PORT || 3001;

app.listen(port, "0.0.0.0", () => {
  console.log(`Backend running on port ${port}`);
});
