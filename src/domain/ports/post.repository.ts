import { PostEntity } from "../entities/post.entity"

export interface IPostRepository {
    create(data: {
        title: string
        description: string
        imageUrl: string
        categoryId?: string
    }): Promise<PostEntity>

    findAll(): Promise<PostEntity[]>

    findById(id: string): Promise<PostEntity | null>

    findWithRelations(categoryId?: string): Promise<any[]>
}
