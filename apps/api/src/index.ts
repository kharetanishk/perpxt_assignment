import express from "express";
import { router } from "./routes/routes.js";

const app = express();
app.use(express.json());
app.use(router);

const PORT = parseInt(process.env.PORT || "3000", 10);
app.listen(PORT, () => {
  console.log(`the api is listening on port ${PORT}`);
});
