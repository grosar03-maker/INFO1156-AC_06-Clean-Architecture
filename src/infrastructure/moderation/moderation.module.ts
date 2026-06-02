import { Module } from "@nestjs/common"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"
import { PrismaProhibitedWordRepository } from "@/infrastructure/persistence/prisma/prisma-prohibited-word.repository"

@Module({
    providers: [
        ModerateContentUseCase,
        {
            provide: "IProhibitedWordRepository",
            useClass: PrismaProhibitedWordRepository,
        },
    ],
    exports: [ModerateContentUseCase],
})
export class ModerationModule {}
