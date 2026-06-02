import { Injectable } from "@nestjs/common"
import { ICategoryRepository } from "@/domain/ports/category.repository"
import { CategoryEntity } from "@/domain/entities/category.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findAll(): Promise<CategoryEntity[]> {
        const categories = await this.prisma.category.findMany({
            orderBy: { name: "asc" },
        })
        return categories.map(
            (c) => new CategoryEntity(c.id, c.name, c.slug),
        )
    }
}
