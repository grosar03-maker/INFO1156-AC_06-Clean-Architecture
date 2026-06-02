# Plan de Trabajo — Clean Architecture

## Archivos a Crear/Modificar por Integrante

---

## Integrante 1 — Capa de Dominio (Domain Layer)

### Objetivo: Crear entidades puras de dominio e interfaces de repositorio.
### Dependencias: Ninguna (capa más interna)

### Archivos a crear:

#### `src/domain/entities/post.entity.ts`
```typescript
export class PostEntity {
    constructor(
        public readonly id: string,
        public readonly title: string,
        public readonly description: string,
        public readonly imageUrl: string,
        public readonly categoryId: string | null,
        public readonly createdAt: Date,
        public readonly updatedAt: Date,
    ) {}
}
```

#### `src/domain/entities/comment.entity.ts`
```typescript
export class CommentEntity {
    constructor(
        public readonly id: string,
        public readonly postId: string,
        public readonly content: string,
        public readonly source: string,
        public readonly createdAt: Date,
        public readonly updatedAt: Date,
    ) {}
}
```

#### `src/domain/entities/like.entity.ts`
```typescript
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
```

#### `src/domain/entities/category.entity.ts`
```typescript
export class CategoryEntity {
    constructor(
        public readonly id: string,
        public readonly name: string,
        public readonly slug: string,
    ) {}
}
```

#### `src/domain/entities/prohibited-word.entity.ts`
```typescript
export class ProhibitedWordEntity {
    constructor(
        public readonly id: string,
        public readonly word: string,
        public readonly category: string,
        public readonly createdAt: Date,
    ) {}
}
```

#### `src/domain/value-objects/moderation-result.ts`
```typescript
export class ModerationResult {
    constructor(
        public readonly approved: boolean,
        public readonly reason?: string,
        public readonly category?: string,
    ) {}
}
```

#### `src/domain/ports/post.repository.ts`
```typescript
import { PostEntity } from "../entities/post.entity"

export interface IPostRepository {
    create(data: { title: string; description: string; imageUrl: string; categoryId?: string }): Promise<PostEntity>
    findAll(): Promise<PostEntity[]>
    findById(id: string): Promise<PostEntity | null>
    findWithRelations(categoryId?: string): Promise<any[]>
}
```

#### `src/domain/ports/comment.repository.ts`
```typescript
import { CommentEntity } from "../entities/comment.entity"

export interface ICommentRepository {
    create(data: { postId: string; content: string; source: string }): Promise<CommentEntity>
    findByPostId(postId: string): Promise<CommentEntity[]>
}
```

#### `src/domain/ports/like.repository.ts`
```typescript
import { LikeEntity } from "../entities/like.entity"

export interface ILikeRepository {
    create(data: { postId: string; reactionType: string; weight: number; source: string }): Promise<LikeEntity>
}
```

#### `src/domain/ports/category.repository.ts`
```typescript
import { CategoryEntity } from "../entities/category.entity"

export interface ICategoryRepository {
    findAll(): Promise<CategoryEntity[]>
}
```

#### `src/domain/ports/prohibited-word.repository.ts`
```typescript
import { ProhibitedWordEntity } from "../entities/prohibited-word.entity"

export interface IProhibitedWordRepository {
    findAll(): Promise<ProhibitedWordEntity[]>
    create(word: string, category: string): Promise<ProhibitedWordEntity>
    delete(id: string): Promise<ProhibitedWordEntity>
}
```

### No debe modificar ningún archivo existente.

---

## Integrante 2 — Capa de Infraestructura (Repositorios Prisma)

### Objetivo: Implementar las interfaces del dominio usando Prisma.
### Dependencias: Debe esperar a que el Integrante 1 termine las interfaces.

### Archivos a crear:

#### `src/infrastructure/persistence/prisma/prisma.service.ts`
Mover y limpiar `src/shared/prisma.service.ts`:
```typescript
import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { Injectable, OnModuleInit } from "@nestjs/common"

const DATABASE_URL = "file:./sqlite.db"

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
    constructor() {
        const adapter = new PrismaLibSql({ url: DATABASE_URL })
        super({ adapter })
    }

    async onModuleInit() {
        await this.$connect()
    }
}
```

#### `src/infrastructure/persistence/prisma/prisma.module.ts`
```typescript
import { Global, Module } from "@nestjs/common"
import { PrismaService } from "./prisma.service"

@Global()
@Module({
    providers: [PrismaService],
    exports: [PrismaService],
})
export class PrismaModule {}
```

#### `src/infrastructure/persistence/prisma/prisma-post.repository.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"
import { PostEntity } from "@/domain/entities/post.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaPostRepository implements IPostRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: { title: string; description: string; imageUrl: string; categoryId?: string }): Promise<PostEntity> {
        const post = await this.prisma.post.create({ data })
        return new PostEntity(post.id, post.title, post.description, post.imageUrl, post.categoryId, post.createdAt, post.updatedAt)
    }

    async findAll(): Promise<PostEntity[]> {
        const posts = await this.prisma.post.findMany({ orderBy: { createdAt: "desc" } })
        return posts.map(p => new PostEntity(p.id, p.title, p.description, p.imageUrl, p.categoryId, p.createdAt, p.updatedAt))
    }

    async findById(id: string): Promise<PostEntity | null> {
        const post = await this.prisma.post.findUnique({ where: { id } })
        if (!post) return null
        return new PostEntity(post.id, post.title, post.description, post.imageUrl, post.categoryId, post.createdAt, post.updatedAt)
    }

    async findWithRelations(categoryId?: string): Promise<any[]> {
        return this.prisma.post.findMany({
            where: categoryId ? { categoryId } : undefined,
            include: { comments: true, likes: true, category: true },
        })
    }
}
```

#### `src/infrastructure/persistence/prisma/prisma-comment.repository.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { ICommentRepository } from "@/domain/ports/comment.repository"
import { CommentEntity } from "@/domain/entities/comment.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaCommentRepository implements ICommentRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: { postId: string; content: string; source: string }): Promise<CommentEntity> {
        const comment = await this.prisma.comment.create({ data })
        return new CommentEntity(comment.id, comment.postId, comment.content, comment.source, comment.createdAt, comment.updatedAt)
    }

    async findByPostId(postId: string): Promise<CommentEntity[]> {
        const comments = await this.prisma.comment.findMany({
            where: { postId },
            orderBy: { createdAt: "desc" },
        })
        return comments.map(c => new CommentEntity(c.id, c.postId, c.content, c.source, c.createdAt, c.updatedAt))
    }
}
```

#### `src/infrastructure/persistence/prisma/prisma-like.repository.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { ILikeRepository } from "@/domain/ports/like.repository"
import { LikeEntity } from "@/domain/entities/like.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaLikeRepository implements ILikeRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: { postId: string; reactionType: string; weight: number; source: string }): Promise<LikeEntity> {
        const like = await this.prisma.like.create({ data })
        return new LikeEntity(like.id, like.postId, like.reactionType, like.weight, like.source, like.createdAt)
    }
}
```

#### `src/infrastructure/persistence/prisma/prisma-category.repository.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { ICategoryRepository } from "@/domain/ports/category.repository"
import { CategoryEntity } from "@/domain/entities/category.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findAll(): Promise<CategoryEntity[]> {
        const categories = await this.prisma.category.findMany({ orderBy: { name: "asc" } })
        return categories.map(c => new CategoryEntity(c.id, c.name, c.slug))
    }
}
```

#### `src/infrastructure/persistence/prisma/prisma-prohibited-word.repository.ts`
```typescript
import { Injectable, NotFoundException } from "@nestjs/common"
import { IProhibitedWordRepository } from "@/domain/ports/prohibited-word.repository"
import { ProhibitedWordEntity } from "@/domain/entities/prohibited-word.entity"
import { PrismaService } from "./prisma.service"

@Injectable()
export class PrismaProhibitedWordRepository implements IProhibitedWordRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findAll(): Promise<ProhibitedWordEntity[]> {
        const words = await this.prisma.prohibitedWord.findMany({ orderBy: { createdAt: "desc" } })
        return words.map(w => new ProhibitedWordEntity(w.id, w.word, w.category, w.createdAt))
    }

    async create(word: string, category: string): Promise<ProhibitedWordEntity> {
        const pw = await this.prisma.prohibitedWord.create({ data: { word, category } })
        return new ProhibitedWordEntity(pw.id, pw.word, pw.category, pw.createdAt)
    }

    async delete(id: string): Promise<ProhibitedWordEntity> {
        try {
            const pw = await this.prisma.prohibitedWord.delete({ where: { id } })
            return new ProhibitedWordEntity(pw.id, pw.word, pw.category, pw.createdAt)
        } catch (err: unknown) {
            if (err instanceof Error && "code" in err && (err as { code: string }).code === "P2025") {
                throw new NotFoundException("Palabra prohibida no encontrada")
            }
            throw err
        }
    }
}
```

### Archivos a eliminar:
- `src/shared/prisma.service.ts`
- `src/shared/prisma.module.ts`

---

## Integrante 3 — Posts: Application + Presentation

### Objetivo: Refactorizar Posts con casos de uso y strategy pattern mejorado.
### Dependencias: Integrantes 1 y 2 (necesita interfaces de dominio y repositorios)

### Archivos a crear:

#### `src/application/posts/create-post.use-case.ts`
```typescript
import { Injectable, BadRequestException } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"

@Injectable()
export class CreatePostUseCase {
    constructor(
        private readonly postRepo: IPostRepository,
        private readonly moderation: ModerateContentUseCase,
    ) {}

    async execute(data: { title: string; description: string; imageUrl: string; categoryId?: string }) {
        const text = `${data.title} ${data.description}`
        const result = await this.moderation.execute(text)
        if (!result.approved) {
            throw new BadRequestException(result.reason ?? "Post bloqueado por moderación")
        }
        return this.postRepo.create(data)
    }
}
```

#### `src/application/posts/list-posts.use-case.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"

@Injectable()
export class ListPostsUseCase {
    constructor(private readonly postRepo: IPostRepository) {}

    async execute() {
        return this.postRepo.findAll()
    }
}
```

#### `src/application/posts/get-feed.use-case.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { IPostRepository } from "@/domain/ports/post.repository"
import { FeedRankingStrategyFactory } from "./feed-ranking/feed-ranking.strategy"

@Injectable()
export class GetFeedUseCase {
    constructor(
        private readonly postRepo: IPostRepository,
        private readonly rankingFactory: FeedRankingStrategyFactory,
    ) {}

    async execute(categoryId?: string, mode: string = "latest") {
        const posts = await this.postRepo.findWithRelations(categoryId)
        const feedPosts = posts.map((post: any) => ({
            id: post.id,
            title: post.title,
            description: post.description,
            imageUrl: post.imageUrl,
            categoryId: post.categoryId,
            category: post.category?.name ?? null,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            likesCount: post.likes.reduce((sum: number, l: any) => sum + l.weight, 0),
            commentsCount: post.comments.length,
            relevanceScore: 0,
        }))
        return this.rankingFactory.forMode(mode).rank(feedPosts)
    }
}
```

#### `src/application/posts/feed-ranking/feed-ranking.strategy.ts`
Refactorizar con registry en lugar de if/else y usar DI:
```typescript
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
        return [...posts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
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
```

### Archivos a modificar:

#### `src/presentation/posts/posts.controller.ts` (NUEVO — mover desde src/posts/)
```typescript
import { Body, Controller, Get, Post, Query } from "@nestjs/common"
import { CreatePostUseCase } from "@/application/posts/create-post.use-case"
import { ListPostsUseCase } from "@/application/posts/list-posts.use-case"
import { GetFeedUseCase } from "@/application/posts/get-feed.use-case"
import { CreatePostDto, FeedQueryDto } from "./posts.dtos"

@Controller("api/posts")
export class PostsController {
    constructor(
        private readonly createPostUseCase: CreatePostUseCase,
        private readonly listPostsUseCase: ListPostsUseCase,
        private readonly getFeedUseCase: GetFeedUseCase,
    ) {}

    @Post()
    async create(@Body() body: CreatePostDto) {
        const created = await this.createPostUseCase.execute(body)
        return { ok: true, payload: created }
    }

    @Get()
    async findAll() {
        const posts = await this.listPostsUseCase.execute()
        return { total: posts.length, items: posts }
    }

    @Get("feed")
    async getFeed(@Query() query: FeedQueryDto) {
        const mode = query.mode ?? "latest"
        const rankedPosts = await this.getFeedUseCase.execute(query.categoryId, mode)
        return { mode, count: rankedPosts.length, rows: rankedPosts }
    }
}
```

#### `src/presentation/posts/posts.dtos.ts` — mover `CreatePostDto` y `FeedQueryDto` aquí (quitar `CreateCommentDto` y `AddLikeDto`)

#### `src/presentation/posts/posts.module.ts` (NUEVO — actualizar)
```typescript
import { Module } from "@nestjs/common"
import { PostsController } from "./posts.controller"
import { CreatePostUseCase } from "@/application/posts/create-post.use-case"
import { ListPostsUseCase } from "@/application/posts/list-posts.use-case"
import { GetFeedUseCase } from "@/application/posts/get-feed.use-case"
import { FeedRankingStrategyFactory, LatestRankingStrategy, MostLikedRankingStrategy, MostCommentedRankingStrategy, RelevanceRankingStrategy } from "@/application/posts/feed-ranking/feed-ranking.strategy"
import { PrismaPostRepository } from "@/infrastructure/persistence/prisma/prisma-post.repository"
import { ModerationModule } from "@/infrastructure/moderation/moderation.module"

@Module({
    imports: [ModerationModule],
    controllers: [PostsController],
    providers: [
        CreatePostUseCase,
        ListPostsUseCase,
        GetFeedUseCase,
        FeedRankingStrategyFactory,
        LatestRankingStrategy,
        MostLikedRankingStrategy,
        MostCommentedRankingStrategy,
        RelevanceRankingStrategy,
        { provide: "IPostRepository", useClass: PrismaPostRepository },
    ],
})
export class PostsModule {}
```

### Archivos a ELIMINAR (después de mover):
- `src/posts/posts.controller.ts`
- `src/posts/posts.service.ts`
- `src/posts/posts.module.ts`
- `src/posts/feed-ranking.strategy.ts`
- `src/posts/posts.dtos.ts`

---

## Integrante 4 — Comments + Likes + Categories: Application + Presentation

### Objetivo: Refactorizar Comments, Likes y Categories con casos de uso.
### Dependencias: Integrantes 1 y 2 (interfaces de dominio + repositorios)

### Archivos a crear:

#### `src/application/comments/create-comment.use-case.ts`
```typescript
import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { ICommentRepository } from "@/domain/ports/comment.repository"
import { IPostRepository } from "@/domain/ports/post.repository"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"

@Injectable()
export class CreateCommentUseCase {
    constructor(
        private readonly commentRepo: ICommentRepository,
        private readonly postRepo: IPostRepository,
        private readonly moderation: ModerateContentUseCase,
    ) {}

    async execute(postId: string, content: string) {
        const post = await this.postRepo.findById(postId)
        if (!post) throw new NotFoundException("Post no encontrado")

        const result = await this.moderation.execute(content)
        if (!result.approved) {
            throw new BadRequestException(result.reason ?? "Comentario bloqueado por moderación")
        }

        return this.commentRepo.create({ postId, content, source: "comments-module" })
    }
}
```

#### `src/application/comments/list-comments.use-case.ts`
```typescript
import { Injectable, NotFoundException } from "@nestjs/common"
import { ICommentRepository } from "@/domain/ports/comment.repository"
import { IPostRepository } from "@/domain/ports/post.repository"

@Injectable()
export class ListCommentsUseCase {
    constructor(
        private readonly commentRepo: ICommentRepository,
        private readonly postRepo: IPostRepository,
    ) {}

    async execute(postId: string) {
        const post = await this.postRepo.findById(postId)
        if (!post) throw new NotFoundException("Post no encontrado")

        const comments = await this.commentRepo.findByPostId(postId)
        return { total_comments: comments.length, comments }
    }
}
```

#### `src/application/likes/add-like.use-case.ts`
```typescript
import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { ILikeRepository } from "@/domain/ports/like.repository"
import { IPostRepository } from "@/domain/ports/post.repository"

@Injectable()
export class AddLikeUseCase {
    constructor(
        private readonly likeRepo: ILikeRepository,
        private readonly postRepo: IPostRepository,
    ) {}

    async execute(postId: string, data: { reactionType?: string; weight?: number }) {
        const post = await this.postRepo.findById(postId)
        if (!post) throw new NotFoundException("Post no encontrado")

        const weight = data.weight ?? 1
        if (weight < 1) throw new BadRequestException("El peso debe ser al menos 1")

        return this.likeRepo.create({
            postId,
            reactionType: data.reactionType ?? "like",
            weight,
            source: "likes-module",
        })
    }
}
```

#### `src/application/categories/list-categories.use-case.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { ICategoryRepository } from "@/domain/ports/category.repository"

@Injectable()
export class ListCategoriesUseCase {
    constructor(private readonly categoryRepo: ICategoryRepository) {}

    async execute() {
        return this.categoryRepo.findAll()
    }
}
```

### Archivos de presentación a crear:

#### `src/presentation/comments/comments.controller.ts`
```typescript
import { Body, Controller, Get, Param, Post } from "@nestjs/common"
import { CreateCommentUseCase } from "@/application/comments/create-comment.use-case"
import { ListCommentsUseCase } from "@/application/comments/list-comments.use-case"
import { CreateCommentDto } from "./comments.dtos"

@Controller("api/posts/:id/comments")
export class CommentsController {
    constructor(
        private readonly createCommentUseCase: CreateCommentUseCase,
        private readonly listCommentsUseCase: ListCommentsUseCase,
    ) {}

    @Get()
    list(@Param("id") postId: string) {
        return this.listCommentsUseCase.execute(postId)
    }

    @Post()
    create(@Param("id") postId: string, @Body() body: CreateCommentDto) {
        return this.createCommentUseCase.execute(postId, body.content)
    }
}
```

#### `src/presentation/comments/comments.dtos.ts`
```typescript
import { IsNotEmpty, IsString, Length, Matches } from "class-validator"

const NO_HTML_PATTERN = /^[^<>]*$/
const NO_HTML_MESSAGE = "No se permiten etiquetas HTML"

export class CreateCommentDto {
    @IsString({ message: "El contenido debe ser un texto" })
    @IsNotEmpty({ message: "El contenido no puede estar vacío" })
    @Length(2, 400, { message: "El contenido debe tener entre 2 y 400 caracteres" })
    @Matches(NO_HTML_PATTERN, { message: NO_HTML_MESSAGE })
    content!: string
}
```

#### `src/presentation/comments/comments.module.ts`
```typescript
import { Module } from "@nestjs/common"
import { CommentsController } from "./comments.controller"
import { CreateCommentUseCase } from "@/application/comments/create-comment.use-case"
import { ListCommentsUseCase } from "@/application/comments/list-comments.use-case"
import { PrismaCommentRepository } from "@/infrastructure/persistence/prisma/prisma-comment.repository"
import { PrismaPostRepository } from "@/infrastructure/persistence/prisma/prisma-post.repository"
import { ModerationModule } from "@/infrastructure/moderation/moderation.module"

@Module({
    imports: [ModerationModule],
    controllers: [CommentsController],
    providers: [
        CreateCommentUseCase,
        ListCommentsUseCase,
        { provide: "ICommentRepository", useClass: PrismaCommentRepository },
        { provide: "IPostRepository", useClass: PrismaPostRepository },
    ],
})
export class CommentsModule {}
```

#### `src/presentation/likes/likes.controller.ts`
```typescript
import { Body, Controller, Param, Post } from "@nestjs/common"
import { AddLikeUseCase } from "@/application/likes/add-like.use-case"
import { AddLikeDto } from "./likes.dtos"

@Controller("api/posts/:id/likes")
export class LikesController {
    constructor(private readonly addLikeUseCase: AddLikeUseCase) {}

    @Post()
    create(@Param("id") postId: string, @Body() body: AddLikeDto) {
        return this.addLikeUseCase.execute(postId, body)
    }
}
```

#### `src/presentation/likes/likes.dtos.ts`
```typescript
import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator"

export class AddLikeDto {
    @IsOptional()
    @IsString({ message: "El tipo de reacción debe ser un texto" })
    @IsIn(["like", "fire", "clap"], { message: "Tipo de reacción no válida (like, fire, clap)" })
    reactionType?: string

    @IsOptional()
    @IsInt({ message: "El peso debe ser un número entero" })
    @Min(1, { message: "El peso debe ser al menos 1" })
    weight?: number
}
```

#### `src/presentation/likes/likes.module.ts`
```typescript
import { Module } from "@nestjs/common"
import { LikesController } from "./likes.controller"
import { AddLikeUseCase } from "@/application/likes/add-like.use-case"
import { PrismaLikeRepository } from "@/infrastructure/persistence/prisma/prisma-like.repository"
import { PrismaPostRepository } from "@/infrastructure/persistence/prisma/prisma-post.repository"

@Module({
    controllers: [LikesController],
    providers: [
        AddLikeUseCase,
        { provide: "ILikeRepository", useClass: PrismaLikeRepository },
        { provide: "IPostRepository", useClass: PrismaPostRepository },
    ],
})
export class LikesModule {}
```

#### `src/presentation/categories/categories.controller.ts`
```typescript
import { Controller, Get } from "@nestjs/common"
import { ListCategoriesUseCase } from "@/application/categories/list-categories.use-case"

@Controller("api/categories")
export class CategoriesController {
    constructor(private readonly listCategoriesUseCase: ListCategoriesUseCase) {}

    @Get()
    findAll() {
        return this.listCategoriesUseCase.execute()
    }
}
```

#### `src/presentation/categories/categories.module.ts`
```typescript
import { Module } from "@nestjs/common"
import { CategoriesController } from "./categories.controller"
import { ListCategoriesUseCase } from "@/application/categories/list-categories.use-case"
import { PrismaCategoryRepository } from "@/infrastructure/persistence/prisma/prisma-category.repository"

@Module({
    controllers: [CategoriesController],
    providers: [
        ListCategoriesUseCase,
        { provide: "ICategoryRepository", useClass: PrismaCategoryRepository },
    ],
})
export class CategoriesModule {}
```

### Archivos a ELIMINAR (después de mover):
- `src/comments/` (todo)
- `src/likes/` (todo)
- `src/categories/` (todo)

---

## Integrante 5 — Moderation + Wiring + Documentación

### Objetivo: Refactorizar moderación, conectar todos los módulos, hacer que tests pasen.
### Dependencias: TODOS los demás integrantes deben terminar primero.

### Archivos a crear:

#### `src/application/moderation/moderate-content.use-case.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { IProhibitedWordRepository } from "@/domain/ports/prohibited-word.repository"
import { ModerationResult } from "@/domain/value-objects/moderation-result"

const buildFuzzyRegex = (word: string) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return new RegExp(escaped.split("").join("[^a-zA-Z0-9]*"), "gi")
}

@Injectable()
export class ModerateContentUseCase {
    constructor(private readonly wordRepo: IProhibitedWordRepository) {}

    async execute(text: string): Promise<ModerationResult> {
        const words = await this.wordRepo.findAll()
        for (const pw of words) {
            const regex = buildFuzzyRegex(pw.word)
            if (regex.test(text)) {
                return new ModerationResult(false, `Contiene palabra prohibida: "${pw.word}"`, pw.category)
            }
        }
        return new ModerationResult(true)
    }
}
```

#### `src/application/moderation/manage-prohibited-words.use-case.ts`
```typescript
import { Injectable } from "@nestjs/common"
import { IProhibitedWordRepository } from "@/domain/ports/prohibited-word.repository"

@Injectable()
export class ManageProhibitedWordsUseCase {
    constructor(private readonly wordRepo: IProhibitedWordRepository) {}

    async findAll() {
        return this.wordRepo.findAll()
    }

    async create(word: string, category: string) {
        return this.wordRepo.create(word, category)
    }

    async delete(id: string) {
        return this.wordRepo.delete(id)
    }
}
```

#### `src/infrastructure/moderation/moderation.module.ts`
```typescript
import { Module } from "@nestjs/common"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"
import { ManageProhibitedWordsUseCase } from "@/application/moderation/manage-prohibited-words.use-case"
import { PrismaProhibitedWordRepository } from "@/infrastructure/persistence/prisma/prisma-prohibited-word.repository"

@Module({
    providers: [
        ModerateContentUseCase,
        ManageProhibitedWordsUseCase,
        { provide: "IProhibitedWordRepository", useClass: PrismaProhibitedWordRepository },
    ],
    exports: [ModerateContentUseCase, ManageProhibitedWordsUseCase],
})
export class ModerationModule {}
```

#### `src/presentation/moderation/moderation.controller.ts`
```typescript
import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common"
import { ManageProhibitedWordsUseCase } from "@/application/moderation/manage-prohibited-words.use-case"
import { CreateProhibitedWordDto } from "./moderation.dtos"

@Controller("api/admin/prohibited-words")
export class ModerationController {
    constructor(private readonly manageWords: ManageProhibitedWordsUseCase) {}

    @Get()
    findAll() {
        return this.manageWords.findAll()
    }

    @Post()
    create(@Body() body: CreateProhibitedWordDto) {
        return this.manageWords.create(body.word, body.category)
    }

    @Delete(":id")
    delete(@Param("id") id: string) {
        return this.manageWords.delete(id)
    }
}
```

#### `src/presentation/moderation/moderation.dtos.ts`
```typescript
import { IsNotEmpty, IsString, Length } from "class-validator"

export class CreateProhibitedWordDto {
    @IsString({ message: "La palabra debe ser un texto" })
    @IsNotEmpty({ message: "La palabra no puede estar vacía" })
    @Length(1, 100, { message: "La palabra debe tener entre 1 y 100 caracteres" })
    word!: string

    @IsString({ message: "La categoría debe ser un texto" })
    @IsNotEmpty({ message: "La categoría no puede estar vacía" })
    @Length(1, 50, { message: "La categoría debe tener entre 1 y 50 caracteres" })
    category!: string
}
```

#### `src/presentation/moderation/moderation.module.ts`
```typescript
import { Module } from "@nestjs/common"
import { ModerationController } from "./moderation.controller"
import { ModerationModule as ModerationCoreModule } from "@/infrastructure/moderation/moderation.module"

@Module({
    imports: [ModerationCoreModule],
    controllers: [ModerationController],
})
export class ModerationPresenterModule {}
```

### Archivo a modificar:

#### `src/app.module.ts` — Actualizar imports:
```typescript
import { Module } from "@nestjs/common"
import { CategoriesModule } from "@/presentation/categories/categories.module"
import { CommentsModule } from "@/presentation/comments/comments.module"
import { LikesModule } from "@/presentation/likes/likes.module"
import { ModerationPresenterModule } from "@/presentation/moderation/moderation.module"
import { PostsModule } from "@/presentation/posts/posts.module"
import { PrismaModule } from "@/infrastructure/persistence/prisma/prisma.module"

@Module({
    imports: [
        PrismaModule,
        CategoriesModule,
        PostsModule,
        CommentsModule,
        LikesModule,
        ModerationPresenterModule,
    ],
})
export class AppModule {}
```

### Archivos a ELIMINAR (después de mover):
- `src/moderation/` (todo)
- `src/shared/prisma.service.ts`
- `src/shared/prisma.module.ts`

### Tarea final: Verificar que pase:
```bash
pnpm run lint
pnpm run format:check
pnpm run build
pnpm run test
```

---

## Resumen de Dependencias Entre Integrantes

```
Integrante 1 (Domain)
    │
    ▼
Integrante 2 (Infrastructure)    Integrante 5 (Moderation Use Cases)
    │                                    │
    └──────────┬─────────────────────────┘
               ▼
    Integrante 3 (Posts Use Cases)
    Integrante 4 (Comments/Likes/Categories Use Cases)
               │
               ▼
    Integrante 5 (Wiring + Tests + Docs)
```

**Orden recomendado de trabajo:**
1. **Día 1:** Integrante 1 termina Domain. Integrante 2 puede empezar Infrastructure en paralelo (con interfaces mock).
2. **Día 2:** Integrantes 1 y 2 terminan. Integrantes 3, 4, 5 pueden empezar.
3. **Día 3:** Todos terminan. Integrante 5 hace wiring final, tests, docs y PR.
