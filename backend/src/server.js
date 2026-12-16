// Local entry point: `npm run dev` / `npm start`. (On Vercel, src/app.js is used directly.)
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./models.js";

const port = +process.env.PORT || 4000;
let server;
connectDB()
  .then((db) => {
    console.log(`Connected to MongoDB (${db.name})`);
    server = app.listen(port, () => console.log(`McGowans API listening on http://localhost:${port}`));
    server.on("error", async (e) => {
      if (e.code === "EADDRINUSE") {
        console.error(`Port ${port} is already in use — another copy of the API is probably running.\n` +
          `Stop it (find it with: lsof -iTCP:${port} -sTCP:LISTEN) or set PORT in backend/.env.`);
      } else console.error(e);
      await mongoose.disconnect();
      process.exit(1);
    });
  })
  .catch((e) => {
    console.error(`Could not connect to MongoDB — is it running and is MONGODB_URI right?\n${e.message}`);
    process.exit(1);
  });
const stop = async () => { server?.close(); await mongoose.disconnect(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
