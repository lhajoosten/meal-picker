export type OrderErrorCode =
  | "forbidden"
  | "not_found"
  | "closed"
  | "capacity"
  | "price_changed"
  | "invalid_selection"
  | "version_conflict"
  | "idempotency_conflict";

export class OrderError extends Error {
  constructor(
    public readonly code: OrderErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "OrderError";
  }
}
