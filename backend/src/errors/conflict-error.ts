import AppError from './app-error';

class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
  }
}

export default ConflictError;
