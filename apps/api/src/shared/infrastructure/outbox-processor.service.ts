import { Inject, Injectable, Logger } from '@nestjs/common';
import { OUTBOX_REPOSITORY, OutboxRepository } from '../domain';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class OutboxProcessorService {
  private readonly logger = new Logger(OutboxProcessorService.name);

  constructor(
    @Inject(OUTBOX_REPOSITORY)
    private readonly outboxRepository: OutboxRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  @Cron(CronExpression.EVERY_5_SECONDS)
  async process(): Promise<void> {
    const events = await this.outboxRepository.findUnpublished();

    if (!events.length) return;
    this.logger.log(`Processing ${events.length} outbox events`);

    for (const event of events) {
      this.eventEmitter.emit(event.eventName, event.payload);
      await this.outboxRepository.markAsPublished(event.id);
      this.logger.log(`Published: ${event.eventName} — ${event.id}`);
    }
  }
}
