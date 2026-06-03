import { Body, Controller, Get, Post, Query } from "@nestjs/common"
import { CreatePostUseCase } from "@/application/posts/create-post.use-case"
import { ListPostsUseCase } from "@/application/posts/list-posts.use-case"
import { GetFeedUseCase } from "@/application/posts/get-feed.use-case"
import { CreatePostDto, FeedQueryDto } from "./posts.dtos"

@Controller("api/posts")
export class PostsController {
    constructor(
        private readonly createPostUseCase: CreatePostUseCase,
        private readonly listPostsUseCase: ListPostsUseCase,
        private readonly getFeedUseCase: GetFeedUseCase,
    ) {}

    @Post()
    async create(@Body() body: CreatePostDto) {
        const created = await this.createPostUseCase.execute(body)
        return {
            ok: true,
            payload: created,
        }
    }

    @Get()
    async findAll() {
        const posts = await this.listPostsUseCase.execute()
        return {
            total: posts.length,
            items: posts,
        }
    }

    @Get("feed")
    async getFeed(@Query() query: FeedQueryDto) {
        const mode = query.mode ?? "latest"
        const rankedPosts = await this.getFeedUseCase.execute(
            query.categoryId,
            mode,
        )
        return {
            mode,
            count: rankedPosts.length,
            rows: rankedPosts,
        }
    }
}
