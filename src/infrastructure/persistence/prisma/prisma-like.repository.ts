import { Injectable } from "@nestjs/common"
import { ILikeRepository } from "@/domain/ports/like.repository"
import { LikeEntity } from "@/domain/entities/like.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaLikeRepository implements ILikeRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: {
        postId: string
        reactionType: string
        weight: number
        source: string
    }): Promise<LikeEntity> {
        const like = await this.prisma.like.create({ data })
        return new LikeEntity(
            like.id,
            like.postId,
            like.reactionType,
            like.weight,
            like.source,
            like.createdAt,
        )
    }
}
