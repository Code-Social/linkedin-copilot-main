import { createServer } from "node:http";
import { dispatchRequest } from "./router.js";

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";

const server = createServer((req, res) => {
  dispatchRequest(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
    }
    if (!res.writableEnded) {
      res.end(JSON.stringify({ error: "Something went wrong" }));
    }
  });
});

server.listen(port, host, () => {
  console.log(`LinkedIn Copilot API server listening on http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
