import { Injectable } from "@nestjs/common"
import { ICategoryRepository } from "@/domain/ports/category.repository"

@Injectable()
export class ListCategoriesUseCase {
    constructor(private readonly categoryRepo: ICategoryRepository) {}

    async execute() {
        return this.categoryRepo.findAll()
    }
}