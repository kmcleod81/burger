const path = require("path");
const express = require("express");
const { engine } = require("express-handlebars");
const routes = require("./controllers/burger_controller.js");

const app = express();
const PORT = process.env.PORT || 8080;

app.disable("x-powered-by");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "10kb" }));

app.engine("handlebars", engine({ defaultLayout: "main" }));
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

app.use(routes);

app.use((req, res) => res.status(404).send("Page not found"));

// Log the real problem, but don't show its details to visitors.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: "Something went wrong in the kitchen. Please try again." });
});

// Vercel starts the app through api/index.js instead.
if (require.main === module) {
  app.listen(PORT, () => console.log(`Eat Da Burger is running at http://localhost:${PORT}`));
}

module.exports = app;
