// The CampusJai Express app: middleware, API routes and the built React app.
// server.js starts it; route tests use it directly (without opening a port).
const path = require("path");
const fs = require("fs");
const express = require("express");
const { currentUser } = require("./middleware/currentUser");
const { sendError } = require("./routes/handle");
const AppError = require("./errors/AppError");

const app = express();

app.use(express.json({ limit: "100kb" }));
app.use(currentUser);

app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/eventRoutes"));
app.use("/api", require("./routes/examRoutes"));
app.use("/api", require("./routes/otherRoutes"));

// Any other /api address
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// Serve the built React app if it exists
const clientBuild = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(clientBuild, "index.html")));
}

// Errors that happen outside a route: a body that is not JSON, a body that is too big,
// or a failure while reading the session. Always JSON, never a stack trace.
// (Express knows this is an error handler because it takes 4 arguments.)
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") error = new AppError(400, "The request body is not valid JSON");
  if (error.type === "entity.too.large") error = new AppError(413, "The request is too large");
  sendError(error, req, res);
});

module.exports = app;
