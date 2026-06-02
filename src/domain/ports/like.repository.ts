import { LikeEntity } from "../entities/like.entity"

export interface ILikeRepository {
    create(data: {
        postId: string
        reactionType: string
        weight: number
        source: string
    }): Promise<LikeEntity>
}
