import { readFileSync } from "fs";

export const CONFIG = {
  GOOGLE: {
    SPREADSHEET_ID: process.env.SPREADSHEET_ID || "",
    CREDENTIALS: JSON.parse(
      process.env.GOOGLE_CREDENTIALS ||
        readFileSync("./service-account.json", "utf-8")
    ),
  },
  META: {
    WHATSAPP_TOKEN: process.env.TOKEN_WHATSAPP || "",
    PHONE_NUMBER_ID: process.env.PHONE_NUMBER_ID || "",
    API_URL: `https://graph.facebook.com/v24.0/${process.env.PHONE_NUMBER_ID}/messages`,
  },
  SERVER: {
    PORT: process.env.PORT || 5000,
  },
};
