// CampusJai API server
// In development the React app runs on Vite (port 5173) and calls this server.
// After "npm run build", this server also serves the built React app.
const app = require("./app");
const getSessionSecret = require("./functions/getSessionSecret");

const PORT = process.env.PORT || 3000;

// Stop at startup, not at the first login, if SESSION_SECRET is not set.
// (Prisma has already loaded .env into process.env by this point.)
getSessionSecret();

app.listen(PORT, () => {
  console.log(`CampusJai API running at http://localhost:${PORT}`);
});
