import { Test, TestingModule } from '@nestjs/testing';
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { ResponseInterceptor } from './response.interceptor';

describe('ResponseInterceptor', () => {
  let interceptor: ResponseInterceptor;
  let mockExecutionContext: jest.Mocked<ExecutionContext>;
  let mockCallHandler: jest.Mocked<CallHandler>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ResponseInterceptor],
    }).compile();

    interceptor = module.get<ResponseInterceptor>(ResponseInterceptor);

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({
          method: 'GET',
          url: '/api/v1/apartments',
        }),
        getResponse: jest.fn().mockReturnValue({
          statusCode: 200,
        }),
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
    it('should wrap successful response in success format', (done) => {
      const mockData = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            success: true,
            data: mockData,
            timestamp: expect.any(String),
          });
          done();
        },
        error: done,
      });
    });

    it('should wrap array response in success format', (done) => {
      const mockData = [
        { id: 1, name: 'Test 1' },
        { id: 2, name: 'Test 2' },
      ];
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            success: true,
            data: mockData,
            timestamp: expect.any(String),
          });
          done();
        },
        error: done,
      });
    });

    it('should wrap null response in success format', (done) => {
      const mockData = null;
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            success: true,
            data: mockData,
            timestamp: expect.any(String),
          });
          done();
        },
        error: done,
      });
    });

    it('should wrap undefined response in success format', (done) => {
      const mockData = undefined;
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            success: true,
            data: mockData,
            timestamp: expect.any(String),
          });
          done();
        },
        error: done,
      });
    });

    it('should pass through errors without modification', (done) => {
      const mockError = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => mockError));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: () => done(new Error('Should not call next')),
        error: (error) => {
          expect(error).toBe(mockError);
          done();
        },
      });
    });

    it('should include timestamp in response', (done) => {
      const mockData = { id: 1, name: 'Test' };
      const beforeTime = new Date().toISOString();

      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          const afterTime = new Date().toISOString();
          expect(result.timestamp).toBeDefined();
          expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
          expect(result.timestamp >= beforeTime).toBe(true);
          expect(result.timestamp <= afterTime).toBe(true);
          done();
        },
        error: done,
      });
    });

    it('should call the next handler', () => {
      const mockData = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(mockData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe();

      expect(mockCallHandler.handle).toHaveBeenCalled();
    });
  });
});
