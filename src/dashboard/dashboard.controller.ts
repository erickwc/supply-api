import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // Productos con menor stock
  @Get('low-stock')
  getLowStock(@Query('limit') limit: string) {
    return this.dashboardService.getLowStock(+limit || 10);
  }

  // Productos con stock crítico
  @Get('critical-stock')
  getCriticalStock(@Query('threshold') threshold: string) {
    return this.dashboardService.getCriticalStock(+threshold || 5);
  }

  // Cantidad de productos por categoría
  @Get('products-by-category')
  getProductsByCategory() {
    return this.dashboardService.getProductsByCategory();
  }

  // Días con más ventas
  @Get('top-sales-days')
  getTopSalesDays(@Query('limit') limit: string) {
    return this.dashboardService.getTopSalesDays(+limit || 7);
  }

  // Últimos productos más vendidos
  @Get('top-products')
  getTopProducts(@Query('limit') limit: string) {
    return this.dashboardService.getTopProducts(+limit || 10);
  }

  // Productos sin ventas
  @Get('no-sales')
  getProductsWithoutSales() {
    return this.dashboardService.getProductsWithoutSales();
  }

  // Total de ventas por producto
  @Get('sales-by-product')
  getSalesByProduct() {
    return this.dashboardService.getSalesByProduct();
  }

  // Ventas por mes
  @Get('sales-by-month')
  getSalesByMonth() {
    return this.dashboardService.getSalesByMonth();
  }

  // Ranking de clientes por compras
  @Get('top-customers')
  getTopCustomers(@Query('limit') limit: string) {
    return this.dashboardService.getTopCustomers(+limit || 10);
  }

  // Ventas promedio diarias
  @Get('average-daily-sales')
  getAverageDailySales() {
    return this.dashboardService.getAverageDailySales();
  }

  // Ventas por semana
@Get('sales-by-week')
getSalesByWeek() {
  return this.dashboardService.getSalesByWeek();
}

// Ventas diarias de la semana actual
@Get('sales-by-current-week')
getSalesByCurrentWeek() {
  return this.dashboardService.getSalesByCurrentWeek();
}


}
