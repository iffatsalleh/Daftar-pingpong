import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { GoogleSpreadsheet } from "google-spreadsheet";
import { JWT } from "google-auth-library";
import path from "path";

const db = new Database("registrations.db");

// Initialize SQLite tables
db.exec(`
  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    category TEXT,
    manager_name TEXT,
    manager_phone TEXT,
    school_name TEXT,
    player1_name TEXT,
    player1_ic TEXT,
    player2_name TEXT,
    player2_ic TEXT,
    player3_name TEXT,
    player3_ic TEXT,
    player4_name TEXT,
    player4_ic TEXT,
    player5_name TEXT,
    player5_ic TEXT
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS mssm_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    category TEXT,
    manager_name TEXT,
    manager_phone TEXT,
    school_name TEXT,
    player1_name TEXT,
    player1_ic TEXT,
    mssm_year TEXT
  )
`);

async function syncToGoogleSheets(data: any, sheetName: string = "Registrations") {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!sheetId || !clientEmail || !privateKey) {
    console.log("Google Sheets credentials not fully configured. Skipping sync.");
    return;
  }

  try {
    const serviceAccountAuth = new JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
    await doc.loadInfo();
    const sheet = doc.sheetsByTitle[sheetName] || doc.sheetsByIndex[0];
    
    const rowData: any = {
      Timestamp: new Date().toISOString(),
      Kategori: data.category,
      "Nama Pengurus": data.manager_name,
      "No Phone Pengurus": data.manager_phone,
      "Nama Sekolah": data.school_name,
      "Nama Pemain 1": data.player1_name || "",
      "No IC Pemain 1": data.player1_ic || "",
    };

    if (sheetName === "Registrations") {
      rowData["Nama Pemain 2"] = data.player2_name || "";
      rowData["No IC Pemain 2"] = data.player2_ic || "";
      rowData["Nama Pemain 3"] = data.player3_name || "";
      rowData["No IC Pemain 3"] = data.player3_ic || "";
      rowData["Nama Pemain 4"] = data.player4_name || "";
      rowData["No IC Pemain 4"] = data.player4_ic || "";
      rowData["Nama Pemain 5"] = data.player5_name || "";
      rowData["No IC Pemain 5"] = data.player5_ic || "";
    } else if (sheetName === "MSSM Registrations") {
      rowData["Tahun Mewakili MSSM"] = data.mssm_year || "";
    }

    await sheet.addRow(rowData);
  } catch (error) {
    console.error(`Error syncing to Google Sheets (${sheetName}):`, error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/stats", (req, res) => {
    const total = db.prepare("SELECT COUNT(*) as count FROM registrations").get() as { count: number };
    const mssmTotal = db.prepare("SELECT COUNT(*) as count FROM mssm_registrations").get() as { count: number };
    const byCategory = db.prepare("SELECT category, COUNT(*) as count FROM registrations GROUP BY category").all() as { category: string, count: number }[];
    
    res.json({
      total: total.count,
      mssmTotal: mssmTotal.count,
      byCategory
    });
  });

  app.get("/api/players", (req, res) => {
    const category = req.query.category;
    let players;
    if (category && category !== "Semua") {
      players = db.prepare("SELECT * FROM registrations WHERE category = ? ORDER BY timestamp DESC").all(category);
    } else {
      players = db.prepare("SELECT * FROM registrations ORDER BY timestamp DESC").all();
    }
    res.json(players);
  });

  app.get("/api/mssm/players", (req, res) => {
    const players = db.prepare("SELECT * FROM mssm_registrations ORDER BY timestamp DESC").all();
    res.json(players);
  });

  app.get("/api/managers", (req, res) => {
    const managers = db.prepare("SELECT DISTINCT manager_name, manager_phone, school_name FROM registrations UNION SELECT DISTINCT manager_name, manager_phone, school_name FROM mssm_registrations ORDER BY school_name ASC").all();
    res.json(managers);
  });

  app.post("/api/register", async (req, res) => {
    const data = req.body;

    // Quota checks
    const schoolRows = db.prepare("SELECT * FROM registrations WHERE school_name = ? AND category = ?")
      .all(data.school_name, data.category) as any[];

    let currentPlayersCount = 0;
    schoolRows.forEach(row => {
      for (let i = 1; i <= 5; i++) {
        if (row[`player${i}_name`]) currentPlayersCount++;
      }
    });

    const newPlayersCount = [1, 2, 3, 4, 5].filter(i => (data as any)[`player${i}_name`]).length;

    if (data.category.startsWith("Perseorangan") && (currentPlayersCount + newPlayersCount) > 4) {
      return res.status(400).json({ error: `Sekolah ini sudah mencapai had maksimum (4) untuk kategori ${data.category}. Anda sudah mendaftar ${currentPlayersCount} pemain.` });
    }
    if (data.category.startsWith("Beregu") && schoolRows.length >= 1) {
      return res.status(400).json({ error: `Sekolah ini hanya dibenarkan menghantar 1 beregu sahaja untuk kategori ${data.category}.` });
    }
    if (data.category.startsWith("Berpasukan") && schoolRows.length >= 1) {
      return res.status(400).json({ error: `Sekolah ini hanya dibenarkan menghantar 1 pasukan sahaja untuk kategori ${data.category}.` });
    }

    // Basic duplicate check by IC
    const existing = db.prepare("SELECT id FROM registrations WHERE player1_ic = ? OR player2_ic = ? OR player3_ic = ? OR player4_ic = ? OR player5_ic = ?")
      .get(data.player1_ic, data.player1_ic, data.player1_ic, data.player1_ic, data.player1_ic);

    if (existing) {
      return res.status(400).json({ error: "Pemain dengan No IC ini sudah berdaftar." });
    }

    try {
      const stmt = db.prepare(`
        INSERT INTO registrations (
          category, manager_name, manager_phone, school_name,
          player1_name, player1_ic,
          player2_name, player2_ic,
          player3_name, player3_ic,
          player4_name, player4_ic,
          player5_name, player5_ic
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        data.category, data.manager_name, data.manager_phone, data.school_name,
        data.player1_name || null, data.player1_ic || null,
        data.player2_name || null, data.player2_ic || null,
        data.player3_name || null, data.player3_ic || null,
        data.player4_name || null, data.player4_ic || null,
        data.player5_name || null, data.player5_ic || null
      );

      // Async sync to Google Sheets
      syncToGoogleSheets(data, "Registrations");

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Gagal menyimpan pendaftaran." });
    }
  });

  app.post("/api/mssm/register", async (req, res) => {
    const data = req.body;

    // Basic duplicate check by IC
    const existing = db.prepare("SELECT id FROM mssm_registrations WHERE player1_ic = ?")
      .get(data.player1_ic);

    if (existing) {
      return res.status(400).json({ error: "Pemain MSSM dengan No IC ini sudah berdaftar." });
    }

    try {
      const stmt = db.prepare(`
        INSERT INTO mssm_registrations (
          category, manager_name, manager_phone, school_name,
          player1_name, player1_ic, mssm_year
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        data.category, data.manager_name, data.manager_phone, data.school_name,
        data.player1_name, data.player1_ic, data.mssm_year
      );

      // Async sync to Google Sheets
      syncToGoogleSheets(data, "MSSM Registrations");

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Gagal menyimpan pendaftaran MSSM." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
