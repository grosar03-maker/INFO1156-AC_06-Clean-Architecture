import { Injectable, NotFoundException } from "@nestjs/common"
import { IProhibitedWordRepository } from "@/domain/ports/prohibited-word.repository"
import { ProhibitedWordEntity } from "@/domain/entities/prohibited-word.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaProhibitedWordRepository
    implements IProhibitedWordRepository
{
    constructor(private readonly prisma: PrismaService) {}

    async findAll(): Promise<ProhibitedWordEntity[]> {
        const words = await this.prisma.prohibitedWord.findMany({
            orderBy: { createdAt: "desc" },
        })
        return words.map(
            (w) =>
                new ProhibitedWordEntity(
                    w.id,
                    w.word,
                    w.category,
                    w.createdAt,
                ),
        )
    }

    async create(
        word: string,
        category: string,
    ): Promise<ProhibitedWordEntity> {
        const pw = await this.prisma.prohibitedWord.create({
            data: { word, category },
        })
        return new ProhibitedWordEntity(
            pw.id,
            pw.word,
            pw.category,
            pw.createdAt,
        )
    }

    async delete(id: string): Promise<ProhibitedWordEntity> {
        try {
            const pw = await this.prisma.prohibitedWord.delete({
                where: { id },
            })
            return new ProhibitedWordEntity(
                pw.id,
                pw.word,
                pw.category,
                pw.createdAt,
            )
        } catch (err: unknown) {
            if (
                err instanceof Error &&
                "code" in err &&
                (err as { code: string }).code === "P2025"
            ) {
                throw new NotFoundException(
                    "Palabra prohibida no encontrada",
                )
            }
            throw err
        }
    }
}
