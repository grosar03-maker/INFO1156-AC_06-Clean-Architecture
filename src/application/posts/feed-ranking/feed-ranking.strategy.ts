import { Injectable } from "@nestjs/common"

export type FeedPost = {
    createdAt: Date
    likesCount: number
    commentsCount: number
    relevanceScore: number
}

export type FeedMode = "latest" | "mostLiked" | "mostCommented" | "relevance"

export interface FeedRankingStrategy {
    rank(posts: FeedPost[]): FeedPost[]
}

@Injectable()
export class LatestRankingStrategy implements FeedRankingStrategy {
    rank(posts: FeedPost[]): FeedPost[] {
        return [...posts].sort(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        )
    }
}

@Injectable()
export class MostLikedRankingStrategy implements FeedRankingStrategy {
    rank(posts: FeedPost[]): FeedPost[] {
        return [...posts].sort((a, b) => b.likesCount - a.likesCount)
    }
}

@Injectable()
export class MostCommentedRankingStrategy implements FeedRankingStrategy {
    rank(posts: FeedPost[]): FeedPost[] {
        return [...posts].sort((a, b) => b.commentsCount - a.commentsCount)
    }
}

@Injectable()
export class RelevanceRankingStrategy implements FeedRankingStrategy {
    rank(posts: FeedPost[]): FeedPost[] {
        return [...posts].sort((a, b) => b.relevanceScore - a.relevanceScore)
    }
}

@Injectable()
export class FeedRankingStrategyFactory {
    private readonly strategies: Map<string, FeedRankingStrategy> = new Map()

    constructor(
        latest: LatestRankingStrategy,
        mostLiked: MostLikedRankingStrategy,
        mostCommented: MostCommentedRankingStrategy,
        relevance: RelevanceRankingStrategy,
    ) {
        this.strategies.set("latest", latest)
        this.strategies.set("mostLiked", mostLiked)
        this.strategies.set("mostCommented", mostCommented)
        this.strategies.set("relevance", relevance)
    }

    forMode(mode: string): FeedRankingStrategy {
        return this.strategies.get(mode) ?? this.strategies.get("latest")!
    }
}
