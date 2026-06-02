import { Injectable } from "@nestjs/common"
import { IProhibitedWordRepository } from "@/domain/ports/prohibited-word.repository"
import { ModerationResult } from "@/domain/value-objects/moderation-result"

const buildFuzzyRegex = (word: string) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return new RegExp(escaped.split("").join("[^a-zA-Z0-9]*"), "gi")
}

@Injectable()
export class ModerateContentUseCase {
    constructor(
        private readonly wordRepo: IProhibitedWordRepository,
    ) {}

    async execute(text: string): Promise<ModerationResult> {
        const words = await this.wordRepo.findAll()

        for (const pw of words) {
            const regex = buildFuzzyRegex(pw.word)
            if (regex.test(text)) {
                return new ModerationResult(
                    false,
                    `Contiene palabra prohibida: "${pw.word}"`,
                    pw.category,
                )
            }
        }

        return new ModerationResult(true)
    }
}
