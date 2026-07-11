import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let mockArgumentsHost: jest.Mocked<ArgumentsHost>;
  let mockResponse: any;
  let mockRequest: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AllExceptionsFilter],
    }).compile();

    filter = module.get<AllExceptionsFilter>(AllExceptionsFilter);

    mockRequest = {
      method: 'GET',
      url: '/api/v1/apartments',
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockArgumentsHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
        getResponse: jest.fn().mockReturnValue(mockResponse),
      }),
      getArgByIndex: jest.fn(),
      getArgs: jest.fn(),
      getType: jest.fn(),
    } as any;
  });

  it('should be defined', () => {
    expect(filter).toBeDefined();
  });

  describe('catch', () => {
    it('should handle HttpException', () => {
      const httpException = new HttpException('Not Found', HttpStatus.NOT_FOUND);

      filter.catch(httpException, mockArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        statusCode: HttpStatus.NOT_FOUND,
        path: '/api/v1/apartments',
        message: 'Not Found',
        timestamp: expect.any(String),
      });
    });

    it('should handle HttpException with object response', () => {
      const httpException = new HttpException(
        { message: 'Validation failed', errors: ['field is required'] },
        HttpStatus.BAD_REQUEST,
      );

      filter.catch(httpException, mockArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        statusCode: HttpStatus.BAD_REQUEST,
        path: '/api/v1/apartments',
        message: 'Validation failed',
        timestamp: expect.any(String),
      });
    });

    it('should handle generic Error', () => {
      const error = new Error('Something went wrong');
      error.stack = 'Error: Something went wrong\n    at test.js:1:1';

      filter.catch(error, mockArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        path: '/api/v1/apartments',
        message: 'Internal server error',
        timestamp: expect.any(String),
      });
    });

    it('should handle unknown exception type', () => {
      const unknownException = 'Unknown error';

      filter.catch(unknownException, mockArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        path: '/api/v1/apartments',
        message: 'Internal server error',
        timestamp: expect.any(String),
      });
    });

    it('should include timestamp in response', () => {
      const beforeTime = new Date().toISOString();
      const httpException = new HttpException('Test', HttpStatus.BAD_REQUEST);

      filter.catch(httpException, mockArgumentsHost);

      const afterTime = new Date().toISOString();
      const responseCall = mockResponse.json.mock.calls[0][0];

      expect(responseCall.timestamp).toBeDefined();
      expect(responseCall.timestamp >= beforeTime).toBe(true);
      expect(responseCall.timestamp <= afterTime).toBe(true);
    });
  });
});
