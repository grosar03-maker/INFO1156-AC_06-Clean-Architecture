import { Injectable } from "@nestjs/common"
import { ICommentRepository } from "@/domain/ports/comment.repository"
import { CommentEntity } from "@/domain/entities/comment.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaCommentRepository implements ICommentRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: {
        postId: string
        content: string
        source: string
    }): Promise<CommentEntity> {
        const comment = await this.prisma.comment.create({ data })
        return new CommentEntity(
            comment.id,
            comment.postId,
            comment.content,
            comment.source,
            comment.createdAt,
            comment.updatedAt,
        )
    }

    async findByPostId(postId: string): Promise<CommentEntity[]> {
        const comments = await this.prisma.comment.findMany({
            where: { postId },
            orderBy: { createdAt: "desc" },
        })
        return comments.map(
            (c) =>
                new CommentEntity(
                    c.id,
                    c.postId,
                    c.content,
                    c.source,
                    c.createdAt,
                    c.updatedAt,
                ),
        )
    }
}
