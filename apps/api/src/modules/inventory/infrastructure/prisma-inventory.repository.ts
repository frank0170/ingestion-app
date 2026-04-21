import { Injectable } from '@nestjs/common';
import {
  InventoryItem,
  InventoryRepository,
  ReservationStatus,
  StockReservation,
} from '../domain';
import { PrismaService } from 'apps/api/src/shared/infrastructure';
import {
  Prisma,
  ReservationStatus as PrismaReservationStatus,
} from '@prisma/client';
import { ConcurrencyException } from 'apps/api/src/shared/exceptions';

type InventoryItemRow = Prisma.InventoryItemGetPayload<{
  include: { reservations: true };
}>;

@Injectable()
export class PrismaInventoryItemRepository implements InventoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByProductId(productId: string): Promise<InventoryItem | null> {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { productId },
      include: { reservations: true },
    });

    if (!item) return null;

    return this.toDomain(item);
  }

  async findByOrderId(orderId: string): Promise<InventoryItem[]> {
    const items = await this.prisma.inventoryItem.findMany({
      where: {
        reservations: {
          some: { orderId },
        },
      },
      include: { reservations: true },
    });

    return items.map((row) => this.toDomain(row));
  }

  async save(item: InventoryItem): Promise<void> {
    await this.prisma.inventoryItem.create({
      data: {
        id: item.id,
        productId: item.productId,
        availableQuantity: item.availableQuantity,
        reservedQuantity: item.reservedQuantity,
      },
    });
  }

  async update(item: InventoryItem): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const result = await tx.inventoryItem.updateMany({
        where: { id: item.id, version: item.version },
        data: {
          availableQuantity: item.availableQuantity,
          reservedQuantity: item.reservedQuantity,
          version: { increment: 1 },
        },
      });

      if (result.count === 0) {
        throw new ConcurrencyException('InventoryItem');
      }

      for (const reservation of item.reservations) {
        await tx.stockReservation.upsert({
          where: { id: reservation.id },
          create: {
            id: reservation.id,
            orderId: reservation.orderId,
            productId: reservation.productId,
            quantity: reservation.quantity,
            status: reservation.status as PrismaReservationStatus,
          },
          update: {
            status: reservation.status as PrismaReservationStatus,
          },
        });
      }
    });
  }

  private toDomain(item: InventoryItemRow): InventoryItem {
    const reservations: StockReservation[] = item.reservations.map((r) => ({
      id: r.id,
      orderId: r.orderId,
      productId: r.productId,
      quantity: r.quantity,
      status: r.status as ReservationStatus,
    }));

    return new InventoryItem(
      {
        productId: item.productId,
        availableQuantity: item.availableQuantity,
        reservedQuantity: item.reservedQuantity,
        reservations,
        version: item.version,
      },
      item.id,
    );
  }
}
