import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import path from "path";
import fs from "fs";
import axios from "axios";

const app = express();
const PORT = 3000;

const GAS_URL = process.env.GOOGLE_SHEET_WEBAPP_URL || "";

app.use(express.json({ limit: '50mb' }));

// API Routes - Proxying to Google Sheets via GAS
app.get("/api/projects", async (req, res) => {
  try {
    const response = await axios.get(`${GAS_URL}?action=getProjects`);
    if (!Array.isArray(response.data)) {
      console.error("GAS Projects Error:", response.data);
      return res.json([]);
    }
    // Map GAS fields to frontend expected fields
    const projects = response.data.map((p: any) => ({
      id: p.project_id,
      name: p.project_name,
      code: p.project_code
    }));
    res.json(projects);
  } catch (err) {
    console.error("Projects Fetch Error:", err);
    res.json([]);
  }
});

app.post("/api/projects", async (req, res) => {
  const { name, code } = req.body;
  try {
    await axios.post(GAS_URL, { action: "addProject", name, code });
    res.json({ success: true, name, code });
  } catch (err) {
    res.status(500).json({ error: "Failed to add project to Google Sheets" });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const response = await axios.get(`${GAS_URL}?action=getUsers`);
    if (!Array.isArray(response.data)) {
      console.error("GAS Users Error:", response.data);
      return res.json([]);
    }
    const users = response.data.map((u: any) => ({
      id: u.user_id,
      name: u.name,
      role: u.role
    }));
    res.json(users);
  } catch (err) {
    console.error("Users Fetch Error:", err);
    res.json([]);
  }
});

app.get("/api/expenses", async (req, res) => {
  try {
    const response = await axios.get(`${GAS_URL}?action=getExpenses`);
    if (!Array.isArray(response.data)) {
      console.error("GAS Expenses Error:", response.data);
      return res.json([]);
    }
    const expenses = response.data.map((e: any) => ({
      id: Math.random(), // GAS doesn't have row IDs by default in this setup
      date: e.date,
      amount: e.amount,
      vendor: e.vendor,
      category: e.category,
      project_name: e.project_code, // Using code as name for simplicity in mapping
      user_name: e.filer_name,
      status: e.status
    }));
    res.json(expenses);
  } catch (err) {
    console.error("Expenses Fetch Error:", err);
    res.json([]);
  }
});

app.post("/api/expenses", async (req, res) => {
  const { 
    date, amount, vendor, category, project_id, user_id 
  } = req.body;
  
  try {
    // We need to resolve names/codes for GAS
    const [pRes, uRes] = await Promise.all([
      axios.get(`${GAS_URL}?action=getProjects`),
      axios.get(`${GAS_URL}?action=getUsers`)
    ]);
    
    const project = pRes.data.find((p: any) => p.project_id === project_id);
    const user = uRes.data.find((u: any) => u.user_id === user_id);

    await axios.post(GAS_URL, { 
      action: "addExpense", 
      date, 
      amount, 
      vendor, 
      category, 
      projectCode: project?.project_code || "N/A",
      filerName: user?.name || "Unknown"
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to save expense to Google Sheets" });
  }
});

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
