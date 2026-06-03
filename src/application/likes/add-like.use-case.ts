import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { ILikeRepository } from "@/domain/ports/like.repository"
import { IPostRepository } from "@/domain/ports/post.repository"

@Injectable()
export class AddLikeUseCase {
    constructor(
        private readonly likeRepo: ILikeRepository,
        private readonly postRepo: IPostRepository,
    ) {}

    async execute(
        postId: string,
        data: { reactionType?: string; weight?: number },
    ) {
        const post = await this.postRepo.findById(postId)
        if (!post) {
            throw new NotFoundException("Post no encontrado")
        }

        const weight = data.weight ?? 1
        if (weight < 1) {
            throw new BadRequestException("El peso debe ser al menos 1")
        }

        return this.likeRepo.create({
            postId,
            reactionType: data.reactionType ?? "like",
            weight,
            source: "likes-module",
        })
    }
}