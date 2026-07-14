import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { PaginatedResult, PaginationQuery } from './pagination.interface';

export class PaginationHelper {
  static async paginate<T extends ObjectLiteral>(
    qb: SelectQueryBuilder<T>,
    query: PaginationQuery,
  ): Promise<PaginatedResult<T>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
