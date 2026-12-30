const { randomUUID } = require("crypto");
const express = require("express");
const burger = require("../models/burger.js");

const router = express.Router();
const COOKIE = "burger_visitor";
const COOKIE_DAYS = 30;

// Gives each visitor a random id in a cookie, so everyone gets their own menu.
router.use(async (req, res, next) => {
  await burger.prepare();
  const match = (req.headers.cookie || "").match(/(?:^|;\s*)burger_visitor=([0-9a-f-]{36})(?:;|$)/);
  req.visitorId = match ? match[1] : randomUUID();
  res.cookie(COOKIE, req.visitorId, {
    maxAge: COOKIE_DAYS * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL),
  });
  next();
});

router.get("/", async (req, res) => {
  let burgers = await burger.selectAll(req.visitorId);
  if (burgers.length === 0) {
    await burger.addStarters(req.visitorId);
    burgers = await burger.selectAll(req.visitorId);
  }
  res.set("Cache-Control", "private, no-store");
  res.render("index", {
    menu: burgers.filter((b) => !b.devoured),
    devoured: burgers.filter((b) => b.devoured),
    maxName: burger.MAX_NAME,
  });
});

router.post("/api/burgers", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name) return res.status(400).json({ message: "Give your burger a name first." });
  if (name.length > burger.MAX_NAME) {
    return res.status(400).json({ message: `Keep the name under ${burger.MAX_NAME} characters.` });
  }
  const burgers = await burger.selectAll(req.visitorId);
  if (burgers.length >= burger.MAX_BURGERS) {
    return res.status(400).json({ message: "The kitchen is full. Start over to clear your menu." });
  }
  const result = await burger.insertOne(name, req.visitorId);
  res.status(201).json({ id: result.insertId, name });
});

router.put("/api/burgers/:id", async (req, res) => {
  const result = await burger.devour(Number(req.params.id) || 0, req.visitorId);
  if (result.affectedRows === 0) return res.status(404).json({ message: "That burger isn't on your menu." });
  res.json({ id: Number(req.params.id), devoured: true });
});

router.delete("/api/burgers", async (req, res) => {
  await burger.startOver(req.visitorId);
  res.sendStatus(204);
});

module.exports = router;
