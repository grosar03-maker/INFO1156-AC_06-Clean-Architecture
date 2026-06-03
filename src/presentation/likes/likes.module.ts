import { Module } from "@nestjs/common"
import { LikesController } from "./likes.controller"
import { AddLikeUseCase } from "@/application/likes/add-like.use-case"
import { PrismaLikeRepository } from "@/infrastructure/persistence/prisma/prisma-like.repository"
import { PrismaPostRepository } from "@/infrastructure/persistence/prisma/prisma-post.repository"

@Module({
    controllers: [LikesController],
    providers: [
        AddLikeUseCase,
        {
            provide: "ILikeRepository",
            useClass: PrismaLikeRepository,
        },
        {
            provide: "IPostRepository",
            useClass: PrismaPostRepository,
        },
    ],
})
export class LikesModule {}