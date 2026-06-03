import { Injectable, BadRequestException } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"

@Injectable()
export class CreatePostUseCase {
    constructor(
        private readonly postRepo: IPostRepository,
        private readonly moderation: ModerateContentUseCase,
    ) {}

    async execute(data: {
        title: string
        description: string
        imageUrl: string
        categoryId?: string
    }) {
        const text = `${data.title} ${data.description}`
        const result = await this.moderation.execute(text)

        if (!result.approved) {
            throw new BadRequestException(
                result.reason ?? "Post bloqueado por moderación",
            )
        }

        return this.postRepo.create(data)
    }
}
