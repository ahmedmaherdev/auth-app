import { Test, TestingModule } from '@nestjs/testing';
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { LoggingInterceptor } from './logging.interceptor';

describe('LoggingInterceptor', () => {
  let interceptor: LoggingInterceptor;
  let mockExecutionContext: jest.Mocked<ExecutionContext>;
  let mockCallHandler: jest.Mocked<CallHandler>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LoggingInterceptor],
    }).compile();

    interceptor = module.get<LoggingInterceptor>(LoggingInterceptor);

    const mockRequest = {
      method: 'GET',
      url: '/api/v1/apartments',
      ip: '127.0.0.1',
      headers: {
        'user-agent': 'Mozilla/5.0 (Test Browser)',
      },
      get: jest.fn().mockImplementation((header: string) => {
        return (mockRequest.headers as any)[header.toLowerCase()] || '';
      }),
    };

    const mockResponse = {
      statusCode: 200,
    };

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
        getResponse: jest.fn().mockReturnValue(mockResponse),
      }),
    } as any;

    mockCallHandler = {
      handle: jest.fn(),
    };
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  describe('intercept', () => {
    it('should process request and return response', (done) => {
      const mockData = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual(mockData);
          done();
        },
        error: done,
      });
    });

    it('should handle errors', (done) => {
      const mockError = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => mockError));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: () => done(new Error('Should not call next')),
        error: (error) => {
          expect(error).toEqual(mockError);
          done();
        },
      });
    });

    it('should handle missing user-agent header', (done) => {
      const mockRequest = {
        method: 'POST',
        url: '/api/v1/apartments',
        ip: '192.168.1.1',
        headers: {},
        get: jest.fn().mockImplementation((header: string) => {
          return (mockRequest.headers as any)[header.toLowerCase()] || '';
        }),
      };

      (mockExecutionContext.switchToHttp as jest.Mock).mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
        getResponse: jest.fn().mockReturnValue({ statusCode: 200 }),
      });

      const mockData = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual(mockData);
          done();
        },
        error: done,
      });
    });
  });
});
