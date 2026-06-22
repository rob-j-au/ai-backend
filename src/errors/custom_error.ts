export class CustomError extends Error {
  responseCode: string;
  constructor(message: string, responseCode: string) {
    super(message);
    this.responseCode = responseCode;
  }
}
