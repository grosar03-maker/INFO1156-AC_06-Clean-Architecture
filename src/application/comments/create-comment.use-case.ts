import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { ICommentRepository } from "@/domain/ports/comment.repository"
import { IPostRepository } from "@/domain/ports/post.repository"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"

@Injectable()
export class CreateCommentUseCase {
    constructor(
        private readonly commentRepo: ICommentRepository,
        private readonly postRepo: IPostRepository,
        private readonly moderation: ModerateContentUseCase,
    ) {}

    async execute(postId: string, content: string) {
        const post = await this.postRepo.findById(postId)
        if (!post) {
            throw new NotFoundException("Post no encontrado")
        }

        const result = await this.moderation.execute(content)
        if (!result.approved) {
            throw new BadRequestException(
                result.reason ?? "Comentario bloqueado por moderación",
            )
        }

        return this.commentRepo.create({
            postId,
            content,
            source: "comments-module",
        })
    }
}