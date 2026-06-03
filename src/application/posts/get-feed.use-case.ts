import { Injectable } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"
import { FeedRankingStrategyFactory } from "./feed-ranking/feed-ranking.strategy"

@Injectable()
export class GetFeedUseCase {
    constructor(
        private readonly postRepo: IPostRepository,
        private readonly rankingFactory: FeedRankingStrategyFactory,
    ) {}

    async execute(categoryId?: string, mode: string = "latest") {
        const posts = await this.postRepo.findWithRelations(categoryId)

        const feedPosts = posts.map((post: any) => ({
            id: post.id,
            title: post.title,
            description: post.description,
            imageUrl: post.imageUrl,
            categoryId: post.categoryId,
            category: post.category?.name ?? null,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            likesCount: post.likes.reduce(
                (sum: number, l: any) => sum + l.weight,
                0,
            ),
            commentsCount: post.comments.length,
            relevanceScore: 0,
        }))

        return this.rankingFactory.forMode(mode).rank(feedPosts)
    }
}
