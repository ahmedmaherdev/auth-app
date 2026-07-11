import { FilterQuery, Model, QueryOptions, UpdateQuery } from 'mongoose';
import { PaginatedResult } from '../interfaces/paginated-result.interface';

export class BaseRepository<TDoc, TLean, TCreate = Partial<TDoc>> {
  protected readonly model: Model<TDoc>;

  constructor(model: Model<TDoc>) {
    this.model = model;
  }

  async create(doc: TCreate): Promise<TLean> {
    const created = await this.model.create(doc as unknown as TDoc);
    return (created as any).toObject ? (created as any).toObject() : (created as unknown as TLean);
  }

  async findById(id: string, options?: QueryOptions<TDoc>): Promise<TLean | null> {
    return this.model.findById(id, undefined, options).lean<TLean>().exec();
  }

  async find(filter: FilterQuery<TDoc>, options?: QueryOptions<TDoc>): Promise<TLean[]> {
    return this.model.find(filter, undefined, options).lean<TLean[]>().exec();
  }

  async count(filter: FilterQuery<TDoc>): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  async updateById(id: string, update: UpdateQuery<TDoc>): Promise<TLean | null> {
    return this.model.findByIdAndUpdate(id, update, { new: true }).lean<TLean>().exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }

  async paginate(
    filter: FilterQuery<TDoc>,
    page: number,
    limit: number,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
    projection?: Record<string, 0 | 1>,
  ): Promise<PaginatedResult<TLean>> {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.model.find(filter, projection).sort(sort).skip(skip).limit(limit).lean<TLean[]>().exec(),
      this.model.countDocuments(filter).exec(),
    ]);
    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
