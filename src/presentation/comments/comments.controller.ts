import { Body, Controller, Get, Param, Post } from "@nestjs/common"
import { CreateCommentUseCase } from "@/application/comments/create-comment.use-case"
import { ListCommentsUseCase } from "@/application/comments/list-comments.use-case"
import { CreateCommentDto } from "./comments.dtos"

@Controller("api/posts/:id/comments")
export class CommentsController {
    constructor(
        private readonly createCommentUseCase: CreateCommentUseCase,
        private readonly listCommentsUseCase: ListCommentsUseCase,
    ) {}

    @Get()
    list(@Param("id") postId: string) {
        return this.listCommentsUseCase.execute(postId)
    }

    @Post()
    create(
        @Param("id") postId: string,
        @Body() body: CreateCommentDto,
    ) {
        return this.createCommentUseCase.execute(postId, body.content)
    }
}