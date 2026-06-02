export class LikeEntity {
    constructor(
        public readonly id: string,
        public readonly postId: string,
        public readonly reactionType: string,
        public readonly weight: number,
        public readonly source: string,
        public readonly createdAt: Date,
    ) {}
}
