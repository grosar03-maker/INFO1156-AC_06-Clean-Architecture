import { Injectable, NotFoundException } from "@nestjs/common"
import { ICommentRepository } from "@/domain/ports/comment.repository"
import { IPostRepository } from "@/domain/ports/post.repository"

@Injectable()
export class ListCommentsUseCase {
    constructor(
        private readonly commentRepo: ICommentRepository,
        private readonly postRepo: IPostRepository,
    ) {}

    async execute(postId: string) {
        const post = await this.postRepo.findById(postId)
        if (!post) {
            throw new NotFoundException("Post no encontrado")
        }

        const comments = await this.commentRepo.findByPostId(postId)
        return {
            total_comments: comments.length,
            comments,
        }
    }
}