import { google } from "googleapis";
import { CONFIG } from "../config/config";

export class GoogleAPIService {
  private auth;
  private sheets;

  constructor() {
    this.auth = new google.auth.JWT({
      email: CONFIG.GOOGLE.CREDENTIALS.client_email,
      key: CONFIG.GOOGLE.CREDENTIALS.private_key,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    this.sheets = google.sheets({ version: "v4", auth: this.auth });
  }

  public async getRows(page: string, range: string) {
    try {
      const res = await this.sheets.spreadsheets.values.get({
        spreadsheetId: CONFIG.GOOGLE.SPREADSHEET_ID,
        range: `${page}!${range}`,
      });
      return res.data.values;
    } catch (error) {
      console.error("Error fetching rows from Google Sheets:", error);
      throw error;
    }
  }

  public async writeRow(page: string, values: any[]) {
    try {
      const res = await this.sheets.spreadsheets.values.append({
        spreadsheetId: CONFIG.GOOGLE.SPREADSHEET_ID,
        range: `${page}`,
        valueInputOption: "RAW",
        requestBody: {
          values: [values],
        },
      });
      return res.data;
    } catch (error) {
      console.error("Error writing row to Google Sheets:", error);
      throw error;
    }
  }
}

export const googleAPIService = new GoogleAPIService();
