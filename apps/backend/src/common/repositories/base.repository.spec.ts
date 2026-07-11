import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from './base.repository';

// Mock document interface for testing
interface TestDocument {
  _id: string;
  name: string;
  value: number;
  createdAt: Date;
  updatedAt: Date;
}

// Mock lean interface for testing
interface TestLean {
  _id: string;
  name: string;
  value: number;
  createdAt: Date;
  updatedAt: Date;
}

// Mock create interface for testing
interface TestCreate {
  name: string;
  value: number;
}

class TestRepository extends BaseRepository<TestDocument, TestLean, TestCreate> {
  constructor(model: Model<TestDocument>) {
    super(model);
  }
}

describe('BaseRepository', () => {
  let repository: TestRepository;
  let mockModel: jest.Mocked<Model<TestDocument>>;

  const mockDocument: TestDocument = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test Document',
    value: 42,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockLean: TestLean = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test Document',
    value: 42,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockModelValue = {
      create: jest.fn(),
      findById: jest.fn().mockReturnThis(),
      find: jest.fn().mockReturnThis(),
      countDocuments: jest.fn().mockReturnThis(),
      findByIdAndUpdate: jest.fn().mockReturnThis(),
      findByIdAndDelete: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: getModelToken('TestDocument'),
          useValue: mockModelValue,
        },
        {
          provide: TestRepository,
          useFactory: (model: Model<TestDocument>) => new TestRepository(model),
          inject: [getModelToken('TestDocument')],
        },
      ],
    }).compile();

    repository = module.get<TestRepository>(TestRepository);
    mockModel = module.get<Model<TestDocument>>(getModelToken('TestDocument')) as any;
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create a document', async () => {
      const createData: TestCreate = { name: 'Test Document', value: 42 };
      const mockCreated = { ...mockDocument, toObject: () => mockLean };

      (mockModel.create as jest.Mock).mockResolvedValue(mockCreated);

      const result = await repository.create(createData);

      expect(mockModel.create).toHaveBeenCalledWith(createData);
      expect(result).toEqual(mockLean);
    });

    it('should handle document without toObject method', async () => {
      const createData: TestCreate = { name: 'Test Document', value: 42 };

      (mockModel.create as jest.Mock).mockResolvedValue(mockDocument);

      const result = await repository.create(createData);

      expect(mockModel.create).toHaveBeenCalledWith(createData);
      expect(result).toEqual(mockDocument as TestLean);
    });
  });

  describe('findById', () => {
    it('should find a document by id', async () => {
      const id = '507f1f77bcf86cd799439011';

      (mockModel.findById as jest.Mock).mockReturnValue({
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockLean),
        }),
      });

      const result = await repository.findById(id);

      expect(mockModel.findById).toHaveBeenCalledWith(id, undefined, undefined);
      expect(result).toEqual(mockLean);
    });

    it('should return null when document not found', async () => {
      const id = '507f1f77bcf86cd799439011';

      (mockModel.findById as jest.Mock).mockReturnValue({
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
      });

      const result = await repository.findById(id);

      expect(result).toBeNull();
    });
  });

  describe('find', () => {
    it('should find documents with filter', async () => {
      const filter = { name: 'Test Document' };

      (mockModel.find as jest.Mock).mockReturnValue({
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([mockLean]),
        }),
      });

      const result = await repository.find(filter);

      expect(mockModel.find).toHaveBeenCalledWith(filter, undefined, undefined);
      expect(result).toEqual([mockLean]);
    });
  });

  describe('count', () => {
    it('should count documents with filter', async () => {
      const filter = { name: 'Test Document' };

      (mockModel.countDocuments as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(5),
      });

      const result = await repository.count(filter);

      expect(mockModel.countDocuments).toHaveBeenCalledWith(filter);
      expect(result).toBe(5);
    });
  });

  describe('updateById', () => {
    it('should update a document by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      const update = { value: 100 };

      (mockModel.findByIdAndUpdate as jest.Mock).mockReturnValue({
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockLean),
        }),
      });

      const result = await repository.updateById(id, update);

      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(id, update, { new: true });
      expect(result).toEqual(mockLean);
    });
  });

  describe('deleteById', () => {
    it('should delete a document by id', async () => {
      const id = '507f1f77bcf86cd799439011';

      (mockModel.findByIdAndDelete as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockDocument),
      });

      await repository.deleteById(id);

      expect(mockModel.findByIdAndDelete).toHaveBeenCalledWith(id);
    });
  });

  describe('paginate', () => {
    it('should paginate documents', async () => {
      const filter = { name: 'Test Document' };
      const page = 1;
      const limit = 10;
      const sort = { createdAt: -1 as const };

      const mockItems = [mockLean];
      const mockTotal = 1;

      (mockModel.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockItems),
        }),
      });

      (mockModel.countDocuments as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockTotal),
      });

      const result = await repository.paginate(filter, page, limit, sort);

      expect(mockModel.find).toHaveBeenCalledWith(filter, undefined);
      expect(mockModel.find().sort).toHaveBeenCalledWith(sort);
      expect(mockModel.find().skip).toHaveBeenCalledWith(0);
      expect(mockModel.find().limit).toHaveBeenCalledWith(limit);
      expect(result).toEqual({
        items: mockItems,
        total: mockTotal,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should calculate correct skip value for page 2', async () => {
      const filter = {};
      const page = 2;
      const limit = 5;

      (mockModel.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      (mockModel.countDocuments as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(0),
      });

      await repository.paginate(filter, page, limit);

      expect(mockModel.find().skip).toHaveBeenCalledWith(5); // (page - 1) * limit
    });
  });
});
