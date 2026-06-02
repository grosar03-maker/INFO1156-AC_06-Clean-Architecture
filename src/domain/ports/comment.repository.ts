import { CommentEntity } from "../entities/comment.entity"

export interface ICommentRepository {
    create(data: {
        postId: string
        content: string
        source: string
    }): Promise<CommentEntity>

    findByPostId(postId: string): Promise<CommentEntity[]>
}
