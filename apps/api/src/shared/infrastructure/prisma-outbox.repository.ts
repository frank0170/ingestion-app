import { Injectable } from '@nestjs/common';
import { DomainEvent, OutboxEvent, OutboxRepository } from '../domain';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaOutboxRepository implements OutboxRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(event: DomainEvent): Promise<void> {
    await this.prisma.outboxEvent.create({
      data: {
        aggregateId: event.aggregateId,
        eventName: event.eventName,
        payload: event as object,
        occurredAt: event.occurredAt,
      },
    });
  }

  async findUnpublished(): Promise<OutboxEvent[]> {
    const rows = await this.prisma.outboxEvent.findMany({
      where: { publishedAt: null },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    return rows.map((row) => ({
      id: row.id,
      aggregateId: row.aggregateId,
      eventName: row.eventName,
      payload: row.payload,
      occurredAt: row.occurredAt,
    }));
  }

  async markAsPublished(id: string): Promise<void> {
    await this.prisma.outboxEvent.update({
      where: { id },
      data: { publishedAt: new Date() },
    });
  }
}
