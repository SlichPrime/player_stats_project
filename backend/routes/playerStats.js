import express from "express";
import pool from "../db.js";

const router = express.Router();

/**
 * CREATE
 */
router.post("/", async (req, res) => {
  const {
    match_id,
    player_id,
    kills,
    deaths,
    assists,
    damage_dealt,
    gold_earned,
  } = req.body;

  try {
    const result = await pool.query(
      `SELECT ml_schema.fn_player_stats_insert(
        $1,$2,$3,$4,$5,$6,$7
      ) AS stats_id`,
      [
        match_id,
        player_id,
        kills,
        deaths,
        assists,
        damage_dealt,
        gold_earned,
      ]
    );

    res.status(201).json({ stats_id: result.rows[0].stats_id });
  } catch (err) {
    console.error("INSERT ERROR:", err.message);
    res.status(400).json({ message: err.message });
  }
});

/**
 * UPDATE
 */
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { kills, deaths, assists, damage_dealt, gold_earned } = req.body;

  try {
    await pool.query(
      `SELECT ml_schema.fn_player_stats_update(
        $1,$2,$3,$4,$5,$6
      )`,
      [id, kills, deaths, assists, damage_dealt, gold_earned]
    );

    res.json({ message: "Player stats updated" });
  } catch (err) {
    console.error("UPDATE ERROR:", err.message);
    res.status(400).json({ message: err.message });
  }
});

/**
 * DELETE
 */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      "SELECT ml_schema.fn_player_stats_delete($1)",
      [id]
    );

    res.json({ message: "Player stats deleted" });
  } catch (err) {
    console.error("DELETE ERROR:", err.message);
    res.status(400).json({ message: err.message });
  }
});

export default router;
