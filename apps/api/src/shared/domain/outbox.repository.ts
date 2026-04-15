import { DomainEvent } from './aggregate-root.base';

export interface OutboxRepository {
  save(event: DomainEvent): Promise<void>;
  findUnpublished(): Promise<OutboxEvent[]>;
  markAsPublished(id: string): Promise<void>;
}

export interface OutboxEvent {
  id: string;
  aggregateId: string;
  eventName: string;
  payload: unknown;
  occurredAt: Date;
}

export const OUTBOX_REPOSITORY = Symbol('OUTBOX_REPOSITORY');
