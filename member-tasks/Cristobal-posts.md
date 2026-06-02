# INSTRUCCIONES PARA INTEGRANTE 3 — POSTS (APPLICATION + PRESENTATION)

## Archivos que DEBES CREAR (8 archivos)

### 1. `src/application/posts/create-post.use-case.ts`
### 2. `src/application/posts/list-posts.use-case.ts`
### 3. `src/application/posts/get-feed.use-case.ts`
### 4. `src/application/posts/feed-ranking/feed-ranking.strategy.ts`
### 5. `src/presentation/posts/posts.controller.ts`
### 6. `src/presentation/posts/posts.dtos.ts`
### 7. `src/presentation/posts/posts.module.ts`

## Archivos que DEBES ELIMINAR (5 archivos)

- `src/posts/posts.controller.ts`
- `src/posts/posts.service.ts`
- `src/posts/posts.module.ts`
- `src/posts/feed-ranking.strategy.ts`
- `src/posts/posts.dtos.ts`

## Archivos que DEBES MODIFICAR
- Ninguno.

## Dependencias
- Necesitas que el Integrante 1 haya creado las interfaces en `src/domain/ports/` y entidades.
- Necesitas que el Integrante 2 haya creado `PrismaPostRepository` y `ModerationModule` con `ModerateContentUseCase`.
- Si no existen, debes crearlos provisionalmente.

---

## PROMPT PARA TU IA (copia y pega esto exactamente)

```
Tienes que crear la capa de aplicación y presentación para el módulo de Posts de un proyecto NestJS que estamos refactorizando a Clean Architecture. El proyecto está en: C:\Users\grosa\OneDrive\Escritorio\INFO1156-AC_06-Clean-Architecture-main\INFO1156-AC_06-Clean-Architecture-main

PRIMERO: Verifica si existen estos archivos. Si NO existen debes crearlos primero.

### Archivos de dominio que necesitas (crear si no existen):

src/domain/entities/post.entity.ts:
```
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

src/domain/ports/post.repository.ts:
```
import { PostEntity } from "../entities/post.entity"
export interface IPostRepository {
    create(data: { title: string; description: string; imageUrl: string; categoryId?: string }): Promise<PostEntity>
    findAll(): Promise<PostEntity[]>
    findById(id: string): Promise<PostEntity | null>
    findWithRelations(categoryId?: string): Promise<any[]>
}
```

src/domain/value-objects/moderation-result.ts:
```
export class ModerationResult {
    constructor(
        public readonly approved: boolean,
        public readonly reason?: string,
        public readonly category?: string,
    ) {}
}
```

### Archivos de infraestructura que necesitas (crear si no existen):

src/infrastructure/persistence/prisma/prisma.service.ts:
```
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

src/infrastructure/persistence/prisma/prisma.module.ts:
```
import { Global, Module } from "@nestjs/common"
import { PrismaService } from "./prisma.service"
@Global()
@Module({
    providers: [PrismaService],
    exports: [PrismaService],
})
export class PrismaModule {}
```

src/infrastructure/persistence/prisma/prisma-post.repository.ts:
```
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

src/application/moderation/moderate-content.use-case.ts:
```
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

src/infrastructure/moderation/moderation.module.ts:
```
import { Module } from "@nestjs/common"
import { ModerateContentUseCase } from "@/application/moderation/moderate-content.use-case"
import { PrismaProhibitedWordRepository } from "@/infrastructure/persistence/prisma/prisma-prohibited-word.repository"
@Module({
    providers: [
        ModerateContentUseCase,
        { provide: "IProhibitedWordRepository", useClass: PrismaProhibitedWordRepository },
    ],
    exports: [ModerateContentUseCase],
})
export class ModerationModule {}
```

src/infrastructure/persistence/prisma/prisma-prohibited-word.repository.ts:
```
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

src/domain/ports/prohibited-word.repository.ts:
```
import { ProhibitedWordEntity } from "../entities/prohibited-word.entity"
export interface IProhibitedWordRepository {
    findAll(): Promise<ProhibitedWordEntity[]>
    create(word: string, category: string): Promise<ProhibitedWordEntity>
    delete(id: string): Promise<ProhibitedWordEntity>
}
```

src/domain/entities/prohibited-word.entity.ts:
```
export class ProhibitedWordEntity {
    constructor(
        public readonly id: string,
        public readonly word: string,
        public readonly category: string,
        public readonly createdAt: Date,
    ) {}
}
```

UNA VEZ que existan todos los archivos de dominio e infraestructura (los creaste si no estaban), procede a crear/eliminar los siguientes:

### CREA estos archivos (los de Posts):

### ARCHIVO 1: src/application/posts/feed-ranking/feed-ranking.strategy.ts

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
```

### ARCHIVO 2: src/application/posts/create-post.use-case.ts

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

    async execute(data: {
        title: string
        description: string
        imageUrl: string
        categoryId?: string
    }) {
        const text = `${data.title} ${data.description}`
        const result = await this.moderation.execute(text)

        if (!result.approved) {
            throw new BadRequestException(
                result.reason ?? "Post bloqueado por moderación",
            )
        }

        return this.postRepo.create(data)
    }
}
```

### ARCHIVO 3: src/application/posts/list-posts.use-case.ts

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

### ARCHIVO 4: src/application/posts/get-feed.use-case.ts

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
            likesCount: post.likes.reduce(
                (sum: number, l: any) => sum + l.weight,
                0,
            ),
            commentsCount: post.comments.length,
            relevanceScore: 0,
        }))

        return this.rankingFactory.forMode(mode).rank(feedPosts)
    }
}
```

### ARCHIVO 5: src/presentation/posts/posts.controller.ts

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
        return {
            ok: true,
            payload: created,
        }
    }

    @Get()
    async findAll() {
        const posts = await this.listPostsUseCase.execute()
        return {
            total: posts.length,
            items: posts,
        }
    }

    @Get("feed")
    async getFeed(@Query() query: FeedQueryDto) {
        const mode = query.mode ?? "latest"
        const rankedPosts = await this.getFeedUseCase.execute(
            query.categoryId,
            mode,
        )
        return {
            mode,
            count: rankedPosts.length,
            rows: rankedPosts,
        }
    }
}
```

### ARCHIVO 6: src/presentation/posts/posts.dtos.ts

```typescript
import {
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    Length,
    Matches,
    MaxLength,
} from "class-validator"

const NO_HTML_PATTERN = /^[^<>]*$/
const NO_HTML_MESSAGE = "No se permiten etiquetas HTML"

export class CreatePostDto {
    @IsString({ message: "El título debe ser un texto" })
    @IsNotEmpty({ message: "El título no puede estar vacío" })
    @Length(3, 120, {
        message: "El título debe tener entre 3 y 120 caracteres",
    })
    @Matches(NO_HTML_PATTERN, { message: NO_HTML_MESSAGE })
    title!: string

    @IsString({ message: "La descripción debe ser un texto" })
    @IsNotEmpty({ message: "La descripción no puede estar vacía" })
    @Length(10, 1000, {
        message: "La descripción debe tener entre 10 y 1000 caracteres",
    })
    @Matches(NO_HTML_PATTERN, { message: NO_HTML_MESSAGE })
    description!: string

    @IsString({ message: "La URL de imagen debe ser un texto" })
    @IsNotEmpty({ message: "La URL de imagen no puede estar vacía" })
    @IsUrl(
        { protocols: ["http", "https"], require_protocol: true },
        { message: "La URL de imagen no es válida" },
    )
    @MaxLength(2048, {
        message: "La URL de imagen no puede superar los 2048 caracteres",
    })
    @Matches(NO_HTML_PATTERN, { message: NO_HTML_MESSAGE })
    imageUrl!: string

    @IsOptional()
    @IsString({ message: "La categoría debe ser un texto" })
    categoryId?: string
}

export class FeedQueryDto {
    @IsOptional()
    @IsString({ message: "El modo debe ser un texto" })
    @IsIn(["latest", "mostLiked", "mostCommented", "relevance"], {
        message: "Modo de feed no válido",
    })
    mode?: string

    @IsOptional()
    @IsString({ message: "La categoría debe ser un texto" })
    categoryId?: string
}
```

### ARCHIVO 7: src/presentation/posts/posts.module.ts

```typescript
import { Module } from "@nestjs/common"
import { PostsController } from "./posts.controller"
import { CreatePostUseCase } from "@/application/posts/create-post.use-case"
import { ListPostsUseCase } from "@/application/posts/list-posts.use-case"
import { GetFeedUseCase } from "@/application/posts/get-feed.use-case"
import {
    FeedRankingStrategyFactory,
    LatestRankingStrategy,
    MostLikedRankingStrategy,
    MostCommentedRankingStrategy,
    RelevanceRankingStrategy,
} from "@/application/posts/feed-ranking/feed-ranking.strategy"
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

LUEGO de crear los archivos nuevos, ELIMINA estos 5 archivos viejos:
- src/posts/posts.controller.ts
- src/posts/posts.service.ts
- src/posts/posts.module.ts
- src/posts/feed-ranking.strategy.ts
- src/posts/posts.dtos.ts

Confirma que creaste los 7 archivos con las rutas exactas, eliminaste los 5 archivos viejos, y que los archivos de dependencia existen.
```
