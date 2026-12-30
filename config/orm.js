const connection = require("./connection.js");

// Every value goes in through a ? placeholder, never by joining strings,
// so nothing a visitor types can run as SQL.
const orm = {
  selectAll: async (table, col, value) => {
    const [rows] = await connection.query("SELECT * FROM ?? WHERE ?? = ? ORDER BY id", [table, col, value]);
    return rows;
  },
  insertMany: async (table, cols, rows) => {
    const [result] = await connection.query("INSERT INTO ?? (??) VALUES ?", [table, cols, rows]);
    return result;
  },
  updateOne: async (table, col, value, id, visitorId) => {
    const [result] = await connection.query(
      "UPDATE ?? SET ?? = ? WHERE id = ? AND visitor_id = ?",
      [table, col, value, id, visitorId]
    );
    return result;
  },
  deleteAll: async (table, col, value) => {
    const [result] = await connection.query("DELETE FROM ?? WHERE ?? = ?", [table, col, value]);
    return result;
  },
  deleteOlderThan: async (table, days) => {
    const [result] = await connection.query(
      "DELETE FROM ?? WHERE created_at < NOW() - INTERVAL ? DAY",
      [table, days]
    );
    return result;
  },
};

module.exports = orm;
