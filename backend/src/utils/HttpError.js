// An error that carries an HTTP status. Services throw it; the error middleware turns it into a response.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
