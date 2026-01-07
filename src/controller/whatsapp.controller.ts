import { Router, type Request, type Response } from "express";
import { productService } from "../services/ProductService";
import { userStatus } from "../server";
import { whatsappService } from "../services/WhatsAppService";
import { UserState } from "../utils/models/UserState";
import { ReplyId } from "../utils/models/ReplyId";
import {
  googleAPIService,
  GoogleAPIService,
} from "../services/GoogleAPIService";

const router = Router();

router.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode !== "subscribe" && token !== "emibot123") {
    return res.sendStatus(403);
  }

  res.status(200).send(challenge);
});

router.post("/", async (req: Request, res: Response) => {
  const entry = req.body.entry?.[0];
  const changes = entry?.changes?.[0];
  const messages = changes?.value?.messages;

  console.log("Estado actual de los usuarios:", userStatus);

  if (messages) {
    console.log("Mensaje recibido: ", messages[0].text?.body || messages[0]);
    try {
      const phoneNumber = messages[0].from;
      const text = messages[0].text?.body;

      const from = whatsappService.getFrom(phoneNumber);

      const replyId: string =
        messages[0].interactive?.button_reply?.id ||
        messages[0].interactive?.list_reply?.id;

      console.log("Reply ID:", replyId);

      if (replyId) {
        if (replyId === ReplyId.VIEW_KITS) {
          await whatsappService.sendMenu(from, UserState.KIT_LIST);

          userStatus[from] = { status: UserState.KIT_LIST, products: [] };
        } else if (
          replyId.startsWith("kit_") &&
          userStatus[from]?.status === UserState.KIT_LIST
        ) {
          const product = await productService.getProductById(replyId);

          await whatsappService.sendWhatsAppMessage(
            from,
            `Has seleccionado el producto: ${product?.title}\nDescripción: ${product?.description}\nPrecio: ${product?.price}\n\n`
          );

          userStatus[from] = {
            status: UserState.INSCRIPTION,
            products: [...(userStatus[from]?.products || []), product],
          };

          await whatsappService.sendMenu(
            from,
            UserState.CONFIRMATION_INSCRIPTION
          );
        } else if (replyId === ReplyId.SUPPORT) {
          await whatsappService.sendWhatsAppMessage(
            from,
            "Conectándote con soporte..."
          );
        } else if (replyId === ReplyId.CONFIRMATION) {
          userStatus[from] = { status: UserState.INSCRIPTION, products: [] };

          await whatsappService.sendWhatsAppMessage(
            from,
            "Por favor, ingrese los siguintes datos para la inscripción:\nNombre y apellido:\nNúmero de teléfono:\nCorreo electrónico:"
          );
        } else if (replyId === ReplyId.INSCRIPTION_STATUS) {
          await whatsappService.sendWhatsAppMessage(
            from,
            "Por favor, ingresa tu número de inscripción:"
          );
        }
      } else if (userStatus[from]?.status === UserState.INSCRIPTION) {
        const userData = text?.split("\n");

        if (!userData || userData.length < 3) {
          await whatsappService.sendWhatsAppMessage(
            from,
            "Por favor, ingresa todos los datos requeridos:\nNombre y apellido:\nNúmero de teléfono:\nCorreo electrónico:"
          );
          return res.status(200).send("Mensaje enviado");
        }

        userStatus[from] = { status: UserState.MAIN_MENU, products: [] };

        await googleAPIService.writeRow("Inscripciones", [
          from,
          ...userData,
          new Date().toISOString(),
          userStatus[from]?.products.map((p) => p.id).join(", "),
        ]);

        await whatsappService.sendWhatsAppMessage(
          from,
          "¡Inscripción recibida con éxito! Nos pondremos en contacto contigo pronto."
        );

        await whatsappService.sendWhatsAppMessage(from, "¿Deseas algo más?");

        await whatsappService.sendMenu(from, UserState.MAIN_MENU);
      } else {
        userStatus[from] = { status: UserState.MAIN_MENU, products: [] };

        await whatsappService.sendMenu(from, UserState.MAIN_MENU);
      }

      return res.status(200).send("Mensaje enviado");
    } catch (error: any) {
      console.error("Error al enviar el mensaje");

      console.log(error.message);
      console.log(error.response.data);
    }
  }

  res.sendStatus(200);
});

export default router;
