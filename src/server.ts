import express from "express";
import { CONFIG } from "./config/config";
import type { UserState } from "./utils/models/UserState";
import healthRouter from "./controller/health.controller";
import whatsappRouter from "./controller/whatsapp.controller";

const app = express();

export const userStatus: Record<
  string,
  { status: UserState; products: any[] }
> = {};

app.use(express.json());

app.use("/health", healthRouter);
app.use("/webhook", whatsappRouter);

app.listen(CONFIG.SERVER.PORT, () => {
  console.log(`Servidor escuchando en el puerto ${CONFIG.SERVER.PORT}`);
});
