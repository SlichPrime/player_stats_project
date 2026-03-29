import express from "express";
import cors from "cors";
import pool from "./db.js";
import dotenv from "dotenv";
dotenv.config();

import teamsRouter from "./routes/teams.js";
import playersRouter from "./routes/player.js";
import matchRoutes from "./routes/match.js";
import playerStatsRoutes from "./routes/playerStats.js";

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// ================= ROUTES =================

app.use("/teams", teamsRouter);

app.use("/players", playersRouter);

app.use("/api/matches", matchRoutes);

app.get("/matches", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM ml_schema.fn_match_select()"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("MATCH SELECT ERROR:", err.message);
    res.status(500).json({ message: "DB error" });
  }
});


app.use("/player_stats", playerStatsRoutes);

app.get("/player_stats", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM ml_schema.fn_player_stats_select()"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "DB error" });
  }
});

// ================= START =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
