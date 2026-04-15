export abstract class ValueObject<TProps> {
  protected readonly props: TProps;

  constructor(props: TProps) {
    this.validate(props);
    this.props = Object.freeze(props);
  }

  protected abstract validate(props: TProps): void;

  equals(vo: ValueObject<TProps>): boolean {
    return JSON.stringify(this.props) === JSON.stringify(vo.props);
  }
}
