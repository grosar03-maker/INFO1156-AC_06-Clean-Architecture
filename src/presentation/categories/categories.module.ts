import { Module } from "@nestjs/common"
import { CategoriesController } from "./categories.controller"
import { ListCategoriesUseCase } from "@/application/categories/list-categories.use-case"
import { PrismaCategoryRepository } from "@/infrastructure/persistence/prisma/prisma-category.repository"

@Module({
    controllers: [CategoriesController],
    providers: [
        ListCategoriesUseCase,
        {
            provide: "ICategoryRepository",
            useClass: PrismaCategoryRepository,
        },
    ],
})
export class CategoriesModule {}