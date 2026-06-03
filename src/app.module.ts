import { Module } from "@nestjs/common"
import { CategoriesModule } from "@/presentation/categories/categories.module"
import { CommentsModule } from "@/presentation/comments/comments.module"
import { LikesModule } from "@/presentation/likes/likes.module"
import { ModerationPresenterModule } from "@/presentation/moderation/moderation.module"
import { PostsModule } from "@/presentation/posts/posts.module"
import { PrismaModule } from "@/infrastructure/persistence/prisma/prisma.module"

@Module({
    imports: [
        PrismaModule,
        CategoriesModule,
        PostsModule,
        CommentsModule,
        LikesModule,
        ModerationPresenterModule,
    ],
})
export class AppModule {}