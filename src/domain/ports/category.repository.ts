import { CategoryEntity } from "../entities/category.entity"

export interface ICategoryRepository {
    findAll(): Promise<CategoryEntity[]>
}
