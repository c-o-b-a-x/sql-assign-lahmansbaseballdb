const mysql = require("mysql2");

const db = mysql.createConnection({
  database: `lahmansbaseballdb`,
  user: `root`,
  password: `password`,
  host: `localhost`,
});

db.connect((err) => {
  if (err) {
    console.error("DB Connection failed", err);
  } else {
    console.log("connected to db");
  }
});

module.exports = db;
