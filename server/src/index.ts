import { createServer } from "node:http";
import { dispatchRequest } from "./router.js";

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";

const server = createServer((req, res) => {
  void dispatchRequest(req, res);
});

server.listen(port, host, () => {
  console.log(`LinkedIn Copilot API server listening on http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
