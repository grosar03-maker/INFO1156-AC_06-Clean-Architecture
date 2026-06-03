import { Injectable } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"

@Injectable()
export class ListPostsUseCase {
    constructor(private readonly postRepo: IPostRepository) {}

    async execute() {
        return this.postRepo.findAll()
    }
}
