import { Module } from "@nestjs/common"
import { CommentsController } from "./comments.controller"
import { CreateCommentUseCase } from "@/application/comments/create-comment.use-case"
import { ListCommentsUseCase } from "@/application/comments/list-comments.use-case"
import { PrismaCommentRepository } from "@/infrastructure/persistence/prisma/prisma-comment.repository"
import { PrismaPostRepository } from "@/infrastructure/persistence/prisma/prisma-post.repository"
import { ModerationModule } from "@/infrastructure/moderation/moderation.module"

@Module({
    imports: [ModerationModule],
    controllers: [CommentsController],
    providers: [
        CreateCommentUseCase,
        ListCommentsUseCase,
        {
            provide: "ICommentRepository",
            useClass: PrismaCommentRepository,
        },
        {
            provide: "IPostRepository",
            useClass: PrismaPostRepository,
        },
    ],
})
export class CommentsModule {}