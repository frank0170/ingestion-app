import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AggregateRoot, OUTBOX_REPOSITORY, OutboxRepository } from '../domain';

@Injectable()
export class EventPublisherService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @Inject(OUTBOX_REPOSITORY)
    private readonly outboxRepository: OutboxRepository,
  ) {}

  async publishEvents(aggregate: AggregateRoot<unknown>): Promise<void> {
    const events = aggregate.domainEvents;

    for (const event of events) {
      await this.outboxRepository.save(event);
      this.eventEmitter.emit(event.eventName, event);
    }

    aggregate.clearDomainEvents();
  }
}
