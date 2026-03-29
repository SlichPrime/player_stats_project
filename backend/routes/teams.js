import express from "express";
const router = express.Router();
import pool from "../db.js"; // pastikan db.js pakai export default

// ===================================================
// GET ALL TEAMS (CALL fn_team_select)
// ===================================================
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM fn_team_select()");
    res.json(result.rows);
  } catch (err) {
    console.error("GET teams error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ===================================================
// CREATE TEAM (CALL fn_team_insert)
// ===================================================
// Create team
router.post("/", async (req, res) => {
  const { team_name, region } = req.body;

  if (!team_name || !region) {
    return res.status(400).json({ error: "Team name and region are required." });
  }

  try {
    const result = await pool.query(
      "SELECT fn_team_insert($1, $2) AS team_id",
      [team_name, region]
    );

    res.status(201).json({
      team_id: result.rows[0].team_id,
      team_name,
      region,
    });
  } catch (err) {
    console.error("CREATE team error:", err.stack);
    res.status(500).json({ error: err.message });
  }
});




// ===================================================
// UPDATE TEAM (CALL fn_team_update)
// ===================================================
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { team_name, region } = req.body;

    console.log("UPDATE:", id, team_name, region);  // <--- DEBUG

    await pool.query("SELECT fn_team_update($1, $2, $3)", [
      id,
      team_name,
      region,
    ]);

    res.json({ message: "Team updated successfully" });
  } catch (err) {
    console.error("UPDATE team error:", err.stack); // <--- lihat FULL error
    res.status(400).json({ error: err.message });
  }
});

// ===================================================
// DELETE TEAM (CALL fn_team_delete)
// ===================================================
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log("DELETE:", id); // <--- DEBUG

    await pool.query("SELECT fn_team_delete($1)", [id]);

    res.json({ message: "Team deleted successfully" });
  } catch (err) {
    console.error("DELETE team error:", err.stack);
    res.status(400).json({ error: err.message });
  }
});


export default router;
