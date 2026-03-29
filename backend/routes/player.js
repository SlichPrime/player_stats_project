import express from "express";
const router = express.Router();
import pool from "../db.js";

// ========================
// GET ALL PLAYERS ✅
// ========================
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM fn_player_select()");
    res.json(result.rows);
  } catch (err) {
    console.error("GET players error:", err.message);
    res.status(500).json({ message: err.message });
  }
});

// ========================
// CREATE PLAYER ✅
// ========================
router.post("/", async (req, res) => {
  try {
    const { player_name, role, team_id } = req.body;

    // VALIDATION
    if (!player_name || !role || !team_id) {
      return res.status(400).json({
        message: "player_name, role, and team_id are required",
      });
    }

    if (/\d/.test(player_name)) {
      return res.status(400).json({
        message: "player_name must not contain numbers",
      });
    }

    const result = await pool.query(
      "SELECT fn_player_insert($1, $2, $3) AS player_id",
      [player_name, role, team_id]
    );

    res.status(201).json({
      message: "Player created",
      player_id: result.rows[0].player_id,
    });
  } catch (err) {
    console.error("CREATE player error:", err.message);

    if (err.message.includes("already exists")) {
      return res.status(409).json({
        message: "Player name already exists",
      });
    }

    res.status(400).json({ message: err.message });
  }
});



// ========================
// UPDATE PLAYER
// ========================
router.put("/:id", async (req, res) => {
  try {
    const playerId = req.params.id;
    const { player_name, role, team_id } = req.body;

    await pool.query(
      "SELECT fn_player_update($1, $2, $3, $4)",
      [playerId, player_name, role, team_id]
    );

    res.json({ message: "Player updated" });
  } catch (err) {
    console.error("UPDATE player error:", err);
    res.status(400).json({ message: err.message });
  }
});

// ========================
// DELETE PLAYER
// ========================
router.delete("/:id", async (req, res) => {
  try {
    const playerId = req.params.id;

    await pool.query("SELECT fn_player_delete($1)", [playerId]);

    res.json({ message: "Player deleted" });
  } catch (err) {
    console.error("DELETE player error:", err);
    res.status(400).json({ message: err.message });
  }
});

export default router;
