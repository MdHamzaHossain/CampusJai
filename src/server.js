// CampusJai API server
// In development the React app runs on Vite (port 5173) and calls this server.
// After "npm run build", this server also serves the built React app.
const path = require("path");
const fs = require("fs");
const express = require("express");
const { currentUser } = require("./middleware/currentUser");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(currentUser);

app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/eventRoutes"));
app.use("/api", require("./routes/examRoutes"));
app.use("/api", require("./routes/otherRoutes"));

// Serve the built React app if it exists
const clientBuild = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(clientBuild, "index.html")));
}

app.listen(PORT, () => {
  console.log(`CampusJai API running at http://localhost:${PORT}`);
});
