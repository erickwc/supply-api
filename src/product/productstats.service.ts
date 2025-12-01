import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Product } from './entities/product.entity';
import { Category } from 'src/category/entities/category.entity';
import { PurchaseDetail } from 'src/purchase_details/entities/purchase_detail.entity';
import { Purchase } from 'src/purchase/entities/purchase.entity';

@Injectable()
export class ProductStatsService {
  constructor(private readonly dataSource: DataSource) {}

  // 🔹 Productos con menor stock
  async getLowStock(limit: number) {
    return this.dataSource
      .getRepository(Product)
      .createQueryBuilder('product')
      .orderBy('product.stock', 'ASC')
      .take(limit)
      .getMany();
  }

  // 🔹 Cantidad de productos por categoría
  async getProductsByCategory() {
    return this.dataSource
      .getRepository(Category)
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.products', 'product')
      .select('category.name', 'category')
      .addSelect('COUNT(product.id)', 'productCount')
      .groupBy('category.id')
      .getRawMany();
  }

  // 🔹 Días con más ventas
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

  // 🔹 Últimos productos más vendidos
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

  // 🔹 Productos sin ventas
  async getProductsWithoutSales() {
    return this.dataSource
      .getRepository(Product)
      .createQueryBuilder('product')
      .leftJoin('product.details', 'detail')
      .where('detail.id IS NULL')
      .getMany();
  }

  // 🔹 Total de ventas por producto
  async getSalesByProduct() {
    return this.dataSource
      .getRepository(PurchaseDetail)
      .createQueryBuilder('detail')
      .leftJoin('detail.product', 'product')
      .select('product.name', 'productName')
      .addSelect('SUM(detail.quantity * detail.subtotal)', 'totalRevenue')
      .groupBy('product.id')
      .orderBy('totalRevenue', 'DESC')
      .getRawMany();
  }
}
