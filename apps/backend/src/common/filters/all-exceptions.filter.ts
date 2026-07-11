import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string;
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      // Extract message from response object
      if (typeof response === 'string') {
        message = response;
      } else if (typeof response === 'object' && response !== null) {
        // Handle validation errors and other object responses
        if ('message' in response && typeof response.message === 'string') {
          message = response.message;
        } else if ('message' in response && Array.isArray(response.message)) {
          // Handle validation errors with array of messages
          message = response.message[0];
        } else {
          message = JSON.stringify(response);
        }
      } else {
        message = 'Bad Request';
      }
    } else {
      message = 'Internal server error';
    }

    // Log error details
    this.logger.error(
      `Exception caught: ${request.method} ${request.url} - ${status} - ${JSON.stringify(message)}`,
      exception instanceof Error ? exception.stack : 'Unknown error',
    );

    response.status(status).json({
      success: false,
      statusCode: status,
      path: request.url,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
