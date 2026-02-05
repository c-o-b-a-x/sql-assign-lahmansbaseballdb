const express = require("express");
const app = express();
const PORT = 3000;
const db = require("./db");
const { error } = require("node:console");

app.use(express.json());

app.get("/players", (req, res) => {
  const { start = 0, end = 200, search } = req.query;
  const limit = Math.min(end - start, 200);
  const args = [parseInt(start), parseInt(limit)];
  let query;
  if (search) {
    args.splice(0, 0, search);
    query =
      "Select * from people where nameFirst like concat('%',?,'%') Limit ?,?";
  } else {
    query = "Select * from people Limit ?,?";
  }
  console.log(query);
  db.query(query, args, (err, results) => {
    if (err) {
      console.error(err);
      res.status(500).send({ error: "DB Error" });
    } else {
      const response = {
        start: start,
        limit: limit,
        num_records: results.length,
        records: results,
      };
      res.send(response);
    }
  });
});
app.get("/players/:id", (req, res) => {
  const player_id = req.params.id;

  const query = "SELECT * FROM people WHERE playerID = ?";

  db.query(query, [player_id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "id not found" });
    }

    res.json(results);
  });
});
app.get("/batting", (req, res) => {
  const { start = 0, end = 200, minavg, player_id } = req.query;
  const limit = Math.min(end - start, 200);
  const args = [parseInt(start), parseInt(limit)];
  let query;

  if (player_id & minavg) {
    args.splice(0, 0, minavg);
    args.splice(1, 0, player_id);
    query =
      "SELECT b.playerID, p.nameFirst, p.nameLast, b.yearID, b.teamID, b.HR, b.SB, b.AB, b.H FROM Batting b INNER JOIN People p ON b.playerID = p.playerID WHERE b.AB > 0 AND (b.H / b.AB) > ? and b.playerID = ? ORDER BY b.playerID LIMIT ?, ?;";
  } else if (minavg) {
    args.splice(0, 0, minavg);
    query =
      "SELECT b.playerID, p.nameFirst, p.nameLast, b.yearID, b.teamID, b.HR, b.SB, b.AB, b.H FROM Batting b INNER JOIN People p ON b.playerID = p.playerID WHERE b.AB > 0 AND (b.H / b.AB) > ? ORDER BY b.playerID LIMIT ?, ?;";
  } else if (player_id) {
    args.splice(0, 0, player_id);
    query =
      "SELECT b.playerID, p.nameFirst, p.nameLast, b.yearID, b.teamID, b.HR, b.SB, b.AB, b.H FROM Batting b INNER JOIN People p ON b.playerID = p.playerID WHERE  b.playerID = ? ORDER BY b.playerID LIMIT ?, ?;";
  } else {
    query = "Select * from batting Limit ?,?";
  }
  console.log(query);
  db.query(query, args, (err, results) => {
    if (err) {
      console.error(err);
      res.status(500).send({ error: "DB Error" });
    } else {
      const response = {
        start: start,
        limit: limit,
        num_records: results.length,
        records: results,
      };
      res.send(response);
    }
  });
});
app.listen(PORT, () => {
  console.log(`Active on http:localhost:${PORT}`);
});
