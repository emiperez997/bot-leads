import axios from "axios";
import { CONFIG } from "../config/config";
import type { UserState } from "../utils/models/UserState";
import { menuService } from "./MenuService";

class WhatsAppService {
  async sendWhatsAppMessage(to: string, message: string) {
    await axios.post(
      CONFIG.META.API_URL,
      {
        messaging_product: "whatsapp",
        to: to,
        text: { body: message },
      },
      {
        headers: {
          Authorization: `Bearer ${CONFIG.META.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  async sendMenu(to: string, state: UserState) {
    const interactive = await menuService.getInteractive(state);

    await axios.post(
      CONFIG.META.API_URL,
      {
        messaging_product: "whatsapp",
        to: to,
        type: "interactive",
        interactive: interactive,
      },
      {
        headers: {
          Authorization: `Bearer ${CONFIG.META.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  getFrom(phoneNumber: string) {
    return phoneNumber.replace("9", "");
  }
}

export const whatsappService = new WhatsAppService();
