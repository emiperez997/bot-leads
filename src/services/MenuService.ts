import { UserState } from "../utils/models/UserState";
import { productService } from "./ProductService";

export enum MenuType {
  MAIN = "main",
  INSCRIPTIONS = "inscriptions",
  KITS = "kits",
  CONFIRMATION = "confirmation",
}

export enum InteractiveType {
  BUTTON = "button",
  LIST = "list",
}

interface Menu {
  type: "reply";
  reply: {
    id: string;
    title: string;
  };
}

class MenuService {
  getMenu(type: MenuType) {
    switch (type) {
      case MenuType.MAIN:
        return [
          {
            type: "reply",
            reply: { id: "ver_kits", title: "Ver Kits de Alarmas" },
          },
          {
            type: "reply",
            reply: { id: "soporte", title: "Hablar con soporte" },
          },
          {
            type: "reply",
            reply: { id: "inscripcion", title: "Solicitar Kit" },
          },
        ];

      case MenuType.CONFIRMATION:
        return [
          {
            type: "reply",
            reply: { id: "confirmar", title: "Confirmar" },
          },
          {
            type: "reply",
            reply: { id: "cancelar", title: "Cancelar" },
          },
          {
            type: "reply",
            reply: { id: "main_menu", title: "Ir al menú principal" },
          },
        ];
    }
  }

  async getInteractive(status: UserState) {
    switch (status) {
      case UserState.MAIN_MENU:
        return {
          type: InteractiveType.BUTTON,
          body: { text: "Hola 👋 ¿Qué deseas hacer? \n" },
          action: {
            buttons: this.getMenu(MenuType.MAIN),
          },
        };
      case UserState.KIT_LIST:
        const products = await productService.getProducts();

        return {
          type: InteractiveType.LIST,
          body: {
            text: "Selecciona el kit al que deseas inscribirte:",
          },
          action: {
            button: "Ver Kits Disponibles",
            sections: [
              {
                title: "Kits Disponibles",
                rows: products.map((product) => ({
                  id: `${product.id}`,
                  title: product.title,
                  description: product.description,
                })),
              },
            ],
          },
        };

      case UserState.CONFIRMATION_INSCRIPTION:
        return {
          type: InteractiveType.BUTTON,
          body: { text: "¿Deseas confirmar tu inscripción?" },
          action: {
            buttons: this.getMenu(MenuType.CONFIRMATION),
          },
        };
    }
  }
}

export const menuService = new MenuService();
