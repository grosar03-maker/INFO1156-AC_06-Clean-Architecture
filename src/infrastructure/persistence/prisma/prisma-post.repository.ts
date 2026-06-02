import { Injectable } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"
import { PostEntity } from "@/domain/entities/post.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaPostRepository implements IPostRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: {
        title: string
        description: string
        imageUrl: string
        categoryId?: string
    }): Promise<PostEntity> {
        const post = await this.prisma.post.create({ data })
        return new PostEntity(
            post.id,
            post.title,
            post.description,
            post.imageUrl,
            post.categoryId,
            post.createdAt,
            post.updatedAt,
        )
    }

    async findAll(): Promise<PostEntity[]> {
        const posts = await this.prisma.post.findMany({
            orderBy: { createdAt: "desc" },
        })
        return posts.map(
            (p) =>
                new PostEntity(
                    p.id,
                    p.title,
                    p.description,
                    p.imageUrl,
                    p.categoryId,
                    p.createdAt,
                    p.updatedAt,
                ),
        )
    }

    async findById(id: string): Promise<PostEntity | null> {
        const post = await this.prisma.post.findUnique({ where: { id } })
        if (!post) return null
        return new PostEntity(
            post.id,
            post.title,
            post.description,
            post.imageUrl,
            post.categoryId,
            post.createdAt,
            post.updatedAt,
        )
    }

    async findWithRelations(categoryId?: string): Promise<any[]> {
        return this.prisma.post.findMany({
            where: categoryId ? { categoryId } : undefined,
            include: { comments: true, likes: true, category: true },
        })
    }
}
