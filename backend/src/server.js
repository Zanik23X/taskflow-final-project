import "dotenv/config";
import http from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { attachProjectSocket } from "./websocket/projectSocket.js";

const port = process.env.PORT || 4000;
const server = http.createServer(app);
attachProjectSocket(server);

connectDB()
  .then(() => {
    server.listen(port, () => {
      console.log(`TaskFlow API running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start API", error);
    process.exit(1);
  });
