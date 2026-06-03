import { Module } from "@nestjs/common"
import { PostsController } from "./posts.controller"
import { CreatePostUseCase } from "@/application/posts/create-post.use-case"
import { ListPostsUseCase } from "@/application/posts/list-posts.use-case"
import { GetFeedUseCase } from "@/application/posts/get-feed.use-case"
import {
    FeedRankingStrategyFactory,
    LatestRankingStrategy,
    MostLikedRankingStrategy,
    MostCommentedRankingStrategy,
    RelevanceRankingStrategy,
} from "@/application/posts/feed-ranking/feed-ranking.strategy"
import { PrismaPostRepository } from "@/infrastructure/persistence/prisma/prisma-post.repository"
import { ModerationModule } from "@/infrastructure/moderation/moderation.module"

@Module({
    imports: [ModerationModule],
    controllers: [PostsController],
    providers: [
        CreatePostUseCase,
        ListPostsUseCase,
        GetFeedUseCase,
        FeedRankingStrategyFactory,
        LatestRankingStrategy,
        MostLikedRankingStrategy,
        MostCommentedRankingStrategy,
        RelevanceRankingStrategy,
        { provide: "IPostRepository", useClass: PrismaPostRepository },
    ],
})
export class PostsModule {}
