import { googleAPIService } from "./GoogleAPIService";

export class ProductService {
  public async getProducts() {
    try {
      const rows = await googleAPIService.getRows("Productos", "A:E");

      if (!rows || rows.length === 0) {
        console.log("No data found.");
        return [];
      }

      const products = rows.map((row) => this.parseProducts(row));

      console.log(products);

      return products.filter((product) => product.id !== "kit_ID");
    } catch (error) {
      console.error("Error fetching products:", error);
      return [];
    }
  }

  public async getProductById(id: string) {
    const products = await this.getProducts();
    return products.find((product) => product.id === id);
  }

  private parseProducts(row: string[]): any {
    return {
      id: `kit_${row[0]}`,
      title: row[1],
      description: row[3],
      price: row[4],
    };
  }
}

export const productService = new ProductService();
