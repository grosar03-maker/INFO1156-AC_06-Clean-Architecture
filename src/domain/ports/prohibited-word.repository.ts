import { ProhibitedWordEntity } from "../entities/prohibited-word.entity"

export interface IProhibitedWordRepository {
    findAll(): Promise<ProhibitedWordEntity[]>

    create(word: string, category: string): Promise<ProhibitedWordEntity>

    delete(id: string): Promise<ProhibitedWordEntity>
}
