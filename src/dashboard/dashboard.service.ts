import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Product } from 'src/product/entities/product.entity';
import { Category } from 'src/category/entities/category.entity';
import { PurchaseDetail } from 'src/purchase_details/entities/purchase_detail.entity';
import { Purchase } from 'src/purchase/entities/purchase.entity';
import { Customer } from 'src/customer/entities/customer.entity';

export interface SalesByDay {
  day: string;
  totalSales: number;
}



@Injectable()
export class DashboardService {
  constructor(private readonly dataSource: DataSource) {}

  

  // Productos con menor stock
  async getLowStock(limit: number) {
    return this.dataSource
      .getRepository(Product)
      .createQueryBuilder('product')
      .orderBy('product.stock', 'ASC')
      .take(limit)
      .getMany();
  }

  async getSalesByWeek() {
  const rawData = await this.dataSource
    .getRepository(PurchaseDetail)
    .createQueryBuilder('pd')
    .innerJoin('pd.purchase', 'p') // join con la compra para obtener la fecha
    .select("EXTRACT(YEAR FROM p.date)", "year")
    .addSelect("EXTRACT(WEEK FROM p.date)", "week")
    .addSelect("pd.productId", "productId")
    .addSelect("SUM(pd.quantity) as totalSold") // suma de unidades vendidas
    .groupBy("year")
    .addGroupBy("week")
    .addGroupBy("pd.productId")
    .orderBy("year", "ASC")
    .addOrderBy("week", "ASC")
    .getRawMany();

  // Reorganizamos los datos por semana para el frontend
  const result: { week: string; totalSales: number; productSales: Record<string, number> }[] = [];

  rawData.forEach(r => {
    const weekLabel = `Semana ${r.week}`;
    let weekEntry = result.find(w => w.week === weekLabel);
    if (!weekEntry) {
      weekEntry = { week: weekLabel, totalSales: 0, productSales: {} };
      result.push(weekEntry);
    }
    const sold = Number(r.totalSold);
    weekEntry.productSales[r.productId] = sold;

    // Sumamos al total de ventas de la semana
    weekEntry.totalSales += sold;
  });

  return result;
}


  

  // Productos con stock crítico
  async getCriticalStock(threshold: number) {
    return this.dataSource
      .getRepository(Product)
      .createQueryBuilder('product')
      .where('product.stock <= :threshold', { threshold })
      .orderBy('product.stock', 'ASC')
      .getMany();
  }

  // Cantidad de productos por categoría
  async getProductsByCategory() {
    return this.dataSource
      .getRepository(Category)
      .createQueryBuilder('category')
      .leftJoin('category.products', 'product')
      .select('category.name', 'category')
      .addSelect('COUNT(product.id)', 'productCount')
      .groupBy('category.id')
      .getRawMany();
  }

  

  // Días con más ventas
  async getTopSalesDays(limit: number) {
    return this.dataSource
      .getRepository(Purchase)
      .createQueryBuilder('purchase')
      .select("DATE(purchase.date)", "date")
      .addSelect("SUM(purchase.total)", "totalSales")
      .groupBy("DATE(purchase.date)")
      .orderBy("totalSales", "DESC")
      .take(limit)
      .getRawMany();
  }

  // Últimos productos más vendidos
  async getTopProducts(limit: number) {
    return this.dataSource
      .getRepository(PurchaseDetail)
      .createQueryBuilder('detail')
      .leftJoin('detail.product', 'product')
      .select('product.name', 'productName')
      .addSelect('SUM(detail.quantity)', 'totalSold')
      .groupBy('product.id')
      .orderBy('totalSold', 'DESC')
      .take(limit)
      .getRawMany();
  }

  // Productos sin ventas
  async getProductsWithoutSales() {
    return this.dataSource
      .getRepository(Product)
      .createQueryBuilder('product')
      .leftJoin('product.details', 'detail')
      .where('detail.id IS NULL')
      .getMany();
  }

  // Total de ventas por producto
  async getSalesByProduct() {
    return this.dataSource
      .getRepository(PurchaseDetail)
      .createQueryBuilder('detail')
      .leftJoin('detail.product', 'product')
      .select('product.name', 'productName')
      .addSelect('SUM(detail.subtotal)', 'totalRevenue')
      .groupBy('product.id')
      .orderBy('totalRevenue', 'DESC')
      .getRawMany();
  }

  // Ventas por mes
  async getSalesByMonth() {
    return this.dataSource
      .getRepository(Purchase)
      .createQueryBuilder('purchase')
      .select("EXTRACT(MONTH FROM purchase.date)", "month")
      .addSelect("SUM(purchase.total)", "totalSales")
      .groupBy("month")
      .orderBy("month", "ASC")
      .getRawMany();
  }

  // Ranking de clientes por compras
  async getTopCustomers(limit: number) {
    return this.dataSource
      .getRepository(Purchase)
      .createQueryBuilder('purchase')
      .leftJoin('purchase.customer', 'customer')
      .select('customer.fullName', 'customerName')
      .addSelect('SUM(purchase.total)', 'totalSpent')
      .groupBy('customer.id')
      .orderBy('totalSpent', 'DESC')
      .take(limit)
      .getRawMany();
  }

  // Ventas promedio diarias
  async getAverageDailySales() {
  const dailyAvgs = await this.dataSource
    .getRepository(Purchase)
    .createQueryBuilder('purchase')
    .select('DATE(purchase.date)', 'date')
    .addSelect('AVG(purchase.total)', 'avgSales')
    .groupBy('DATE(purchase.date)')
    .getRawMany();

  // calcular el promedio general
  if (!dailyAvgs.length) return { average: 0 };

  const total = dailyAvgs.reduce((acc, d) => acc + Number(d.avgSales), 0);
  const average = total / dailyAvgs.length;

  return { average };
}


  async getSalesByCurrentWeek(): Promise<SalesByDay[]> {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const rawData = await this.dataSource
    .getRepository(Purchase)
    .createQueryBuilder('p')
    .select("DATE(p.date)", "date")
    .addSelect("SUM(p.total)", "totalSales")
    .where("p.date BETWEEN :start AND :end", { start: monday, end: sunday })
    .groupBy("DATE(p.date)")
    .orderBy("DATE(p.date)", "ASC")
    .getRawMany();

  const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const salesByDay: SalesByDay[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];

    const found = rawData.find(r => new Date(r.date).toISOString().split("T")[0] === dateStr);

    salesByDay.push({
      day: days[date.getDay()],
      totalSales: Number(found?.totalSales ?? 0),
    });
  }

  return salesByDay;
}


}
