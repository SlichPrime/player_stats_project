import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET All Matches (WITH TEAM NAMES + WINNER)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.match_id,
        m.match_date,
        m.created_at,

        t1.team_id AS team1_id,
        t1.team_name AS team1_name,

        t2.team_id AS team2_id,
        t2.team_name AS team2_name,

        m.winner_team_id,
        w.team_name AS winner_team_name
      FROM ml_schema.matches m
      JOIN ml_schema.team t1 ON m.team1_id = t1.team_id
      JOIN ml_schema.team t2 ON m.team2_id = t2.team_id
      LEFT JOIN ml_schema.team w ON m.winner_team_id = w.team_id
      ORDER BY m.match_id
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("GET ALL ERROR:", err.message);
    res.status(500).json({ message: err.message });
  }
});



// GET One Match (DETAIL VIEW / EDIT)
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT
        m.match_id,
        m.match_date,
        m.created_at,

        t1.team_id AS team1_id,
        t1.team_name AS team1_name,

        t2.team_id AS team2_id,
        t2.team_name AS team2_name,

        m.winner_team_id,
        w.team_name AS winner_team_name
      FROM ml_schema.matches m
      JOIN ml_schema.team t1 ON m.team1_id = t1.team_id
      JOIN ml_schema.team t2 ON m.team2_id = t2.team_id
      LEFT JOIN ml_schema.team w ON m.winner_team_id = w.team_id
      WHERE m.match_id = $1
      `,
      [id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("GET ONE ERROR:", err.message);
    res.status(500).json({ message: err.message });
  }
});


// CREATE match using function
router.post("/", async (req, res) => {
  const { match_date, team1_id, team2_id, winner_team_id } = req.body;
  try {
    const result = await pool.query(
      "SELECT ml_schema.fn_match_insert($1, $2, $3, $4) AS match_id",
      [match_date, team1_id, team2_id, winner_team_id]
    );
    res.json({ match_id: result.rows[0].match_id });
  } catch (err) {
    console.error("INSERT ERROR:", err.message);
    res.status(400).json({ message: err.message });
  }
});

// UPDATE match using function
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { match_date, team1_id, team2_id, winner_team_id } = req.body;
  try {
    await pool.query(
      "SELECT ml_schema.fn_match_update($1, $2, $3, $4, $5)",
      [id, match_date, team1_id, team2_id, winner_team_id]
    );
    res.json({ message: "Match updated" });
  } catch (err) {
    console.error("UPDATE ERROR:", err.message);
    res.status(400).json({ message: err.message });
  }
});

// DELETE match using function
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("SELECT ml_schema.fn_match_delete($1)", [id]);
    res.json({ message: "Match deleted" });
  } catch (err) {
    console.error("DELETE ERROR:", err.message);
    res.status(400).json({ message: err.message });
  }
});

export default router;
