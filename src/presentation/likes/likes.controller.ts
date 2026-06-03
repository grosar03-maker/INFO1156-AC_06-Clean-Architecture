import { Body, Controller, Param, Post } from "@nestjs/common"
import { AddLikeUseCase } from "@/application/likes/add-like.use-case"
import { AddLikeDto } from "./likes.dtos"

@Controller("api/posts/:id/likes")
export class LikesController {
    constructor(private readonly addLikeUseCase: AddLikeUseCase) {}

    @Post()
    create(@Param("id") postId: string, @Body() body: AddLikeDto) {
        return this.addLikeUseCase.execute(postId, body)
    }
}