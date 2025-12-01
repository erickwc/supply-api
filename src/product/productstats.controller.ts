import { Controller, Get, Query } from '@nestjs/common';
import { ProductStatsService } from './productstats.service';

@Controller('product-stats')
export class ProductStatsController {
  constructor(private readonly statsService: ProductStatsService) {}

  // Productos con menor stock
  @Get('low-stock')
  getLowStock(@Query('limit') limit: string) {
    return this.statsService.getLowStock(+limit || 10);
  }

  // Cantidad de productos por categoría
  @Get('by-category')
  getProductsByCategory() {
    return this.statsService.getProductsByCategory();
  }

  // Días con más ventas
  @Get('top-sales-days')
  getTopSalesDays(@Query('limit') limit: string) {
    return this.statsService.getTopSalesDays(+limit || 7);
  }

  // Últimos productos más vendidos
  @Get('top-products')
  getTopProducts(@Query('limit') limit: string) {
    return this.statsService.getTopProducts(+limit || 10);
  }

  // Productos sin ventas
  @Get('no-sales')
  getProductsWithoutSales() {
    return this.statsService.getProductsWithoutSales();
  }

  // Total de ventas por producto
  @Get('sales-by-product')
  getSalesByProduct() {
    return this.statsService.getSalesByProduct();
  }
}
