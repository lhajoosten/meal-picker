export class AuthenticationError extends Error {
  constructor(message = "Authentication failed. Please try again.", options?: ErrorOptions) {
    super(message, options);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  constructor() {
    super("Administrator access is required.");
    this.name = "AuthorizationError";
  }
}
