export class ConcurrencyException extends Error {
  constructor(resource: string) {
    super(`Concurrency conflict on ${resource} — please retry`);
    this.name = 'ConcurrencyException';
  }
}
