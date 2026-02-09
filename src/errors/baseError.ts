export abstract class AppError extends Error {
  public readonly name: string;
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    this.code = code;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ValidationError extends AppError {
  constructor(message = "Bad Request", code = "VALIDATION_ERROR") {
    super(message, 400, code);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Email already exists", code = "EMAIL_TAKEN") {
    super(message, 409, code);
  }
}

export class AuthError extends AppError {
  constructor(message = "Unauthorized", code = "AUTH_ERROR") {
    super(message, 401, code);
  }
}

export class InternalError extends AppError {
  constructor(message = "System failure", code = "INTERNAL_ERROR") {
    super(message, 500, code);
  }
}
