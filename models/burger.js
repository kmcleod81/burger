const fs = require("fs");
const path = require("path");
const connection = require("../config/connection.js");
const orm = require("../config/orm.js");

const STARTERS = ["Bacon Double Cheese Burger", "Big Mac", "Bacon Cheddar Burger"];
const KEEP_DAYS = 30;

// Creates the table the first time the app runs.
let ready;
const prepare = () => {
  if (!ready) {
    const schema = fs.readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8");
    ready = connection.query(schema).catch((err) => {
      ready = null; // try again on the next request
      throw err;
    });
  }
  return ready;
};

// Each visitor has their own menu, identified by visitorId.
const burger = {
  MAX_NAME: 100,
  MAX_BURGERS: 50,

  prepare,

  selectAll: (visitorId) => orm.selectAll("burgers", "visitor_id", visitorId),

  addStarters: async (visitorId) => {
    await orm.deleteOlderThan("burgers", KEEP_DAYS);
    return orm.insertMany(
      "burgers",
      ["burger_name", "visitor_id"],
      STARTERS.map((name) => [name, visitorId])
    );
  },

  insertOne: (name, visitorId) =>
    orm.insertMany("burgers", ["burger_name", "visitor_id"], [[name, visitorId]]),

  devour: (id, visitorId) => orm.updateOne("burgers", "devoured", true, id, visitorId),

  startOver: async (visitorId) => {
    await orm.deleteAll("burgers", "visitor_id", visitorId);
    return burger.addStarters(visitorId);
  },
};

module.exports = burger;
