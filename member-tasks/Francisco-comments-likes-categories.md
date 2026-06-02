# INSTRUCCIONES PARA INTEGRANTE 4 — COMMENTS + LIKES + CATEGORIES

## Archivos que DEBES CREAR (12 archivos)

### 1. `src/application/comments/create-comment.use-case.ts`
### 2. `src/application/comments/list-comments.use-case.ts`
### 3. `src/application/likes/add-like.use-case.ts`
### 4. `src/application/categories/list-categories.use-case.ts`
### 5. `src/presentation/comments/comments.controller.ts`
### 6. `src/presentation/comments/comments.dtos.ts`
### 7. `src/presentation/comments/comments.module.ts`
### 8. `src/presentation/likes/likes.controller.ts`
### 9. `src/presentation/likes/likes.dtos.ts`
### 10. `src/presentation/likes/likes.module.ts`
### 11. `src/presentation/categories/categories.controller.ts`
### 12. `src/presentation/categories/categories.module.ts`

## Archivos que DEBES ELIMINAR (9 archivos)

- `src/comments/comments.controller.ts`
- `src/comments/comments.service.ts`
- `src/comments/comments.module.ts`
- `src/likes/likes.controller.ts`
- `src/likes/likes.service.ts`
- `src/likes/likes.module.ts`
- `src/categories/categories.controller.ts`
- `src/categories/categories.service.ts`
- `src/categories/categories.module.ts`

## Archivos que DEBES MODIFICAR
- Ninguno.

## Dependencias
- Necesitas que el Integrante 1 haya creado interfaces y entidades de dominio.
- Necesitas que el Integrante 2 haya creado los repositorios Prisma.
- Si no existen, debes crearlos provisionalmente.

---

## PROMPT PARA TU IA (copia y pega esto exactamente)

```
Tienes que crear la capa de aplicación y presentación para los módulos de Comments, Likes y Categories de un proyecto NestJS que estamos refactorizando a Clean Architecture. El proyecto está en: C:\Users\grosa\OneDrive\Escritorio\INFO1156-AC_06-Clean-Architecture-main\INFO1156-AC_06-Clean-Architecture-main

PRIMERO: Verifica si existen estos archivos. Si NO existen debes crearlos primero.

### Archivos de dominio necesarios (crear si no existen):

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

src/domain/entities/comment.entity.ts:
```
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

src/domain/entities/like.entity.ts:
```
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

src/domain/entities/category.entity.ts:
```
export class CategoryEntity {
    constructor(
        public readonly id: string,
        public readonly name: string,
        public readonly slug: string,
    ) {}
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

src/domain/ports/comment.repository.ts:
```
import { CommentEntity } from "../entities/comment.entity"
export interface ICommentRepository {
    create(data: { postId: string; content: string; source: string }): Promise<CommentEntity>
    findByPostId(postId: string): Promise<CommentEntity[]>
}
```

src/domain/ports/like.repository.ts:
```
import { LikeEntity } from "../entities/like.entity"
export interface ILikeRepository {
    create(data: { postId: string; reactionType: string; weight: number; source: string }): Promise<LikeEntity>
}
```

src/domain/ports/category.repository.ts:
```
import { CategoryEntity } from "../entities/category.entity"
export interface ICategoryRepository {
    findAll(): Promise<CategoryEntity[]>
}
```

### Archivos de infraestructura necesarios (crear si no existen):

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
(crear con el contenido de member-02 o el que ya existe)

src/infrastructure/persistence/prisma/prisma-comment.repository.ts:
```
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

src/infrastructure/persistence/prisma/prisma-like.repository.ts:
```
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

src/infrastructure/persistence/prisma/prisma-category.repository.ts:
```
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

UNA VEZ que todos los archivos de dominio e infraestructura existan, CREA los siguientes 12 archivos y ELIMINA los 9 archivos viejos:

### ARCHIVO 1: src/application/comments/create-comment.use-case.ts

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
        if (!post) {
            throw new NotFoundException("Post no encontrado")
        }

        const result = await this.moderation.execute(content)
        if (!result.approved) {
            throw new BadRequestException(
                result.reason ?? "Comentario bloqueado por moderación",
            )
        }

        return this.commentRepo.create({
            postId,
            content,
            source: "comments-module",
        })
    }
}
```

### ARCHIVO 2: src/application/comments/list-comments.use-case.ts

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
        if (!post) {
            throw new NotFoundException("Post no encontrado")
        }

        const comments = await this.commentRepo.findByPostId(postId)
        return {
            total_comments: comments.length,
            comments,
        }
    }
}
```

### ARCHIVO 3: src/application/likes/add-like.use-case.ts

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

    async execute(
        postId: string,
        data: { reactionType?: string; weight?: number },
    ) {
        const post = await this.postRepo.findById(postId)
        if (!post) {
            throw new NotFoundException("Post no encontrado")
        }

        const weight = data.weight ?? 1
        if (weight < 1) {
            throw new BadRequestException("El peso debe ser al menos 1")
        }

        return this.likeRepo.create({
            postId,
            reactionType: data.reactionType ?? "like",
            weight,
            source: "likes-module",
        })
    }
}
```

### ARCHIVO 4: src/application/categories/list-categories.use-case.ts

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

### ARCHIVO 5: src/presentation/comments/comments.controller.ts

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
    create(
        @Param("id") postId: string,
        @Body() body: CreateCommentDto,
    ) {
        return this.createCommentUseCase.execute(postId, body.content)
    }
}
```

### ARCHIVO 6: src/presentation/comments/comments.dtos.ts

```typescript
import { IsNotEmpty, IsString, Length, Matches } from "class-validator"

const NO_HTML_PATTERN = /^[^<>]*$/
const NO_HTML_MESSAGE = "No se permiten etiquetas HTML"

export class CreateCommentDto {
    @IsString({ message: "El contenido debe ser un texto" })
    @IsNotEmpty({ message: "El contenido no puede estar vacío" })
    @Length(2, 400, {
        message: "El contenido debe tener entre 2 y 400 caracteres",
    })
    @Matches(NO_HTML_PATTERN, { message: NO_HTML_MESSAGE })
    content!: string
}
```

### ARCHIVO 7: src/presentation/comments/comments.module.ts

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
        {
            provide: "ICommentRepository",
            useClass: PrismaCommentRepository,
        },
        {
            provide: "IPostRepository",
            useClass: PrismaPostRepository,
        },
    ],
})
export class CommentsModule {}
```

### ARCHIVO 8: src/presentation/likes/likes.controller.ts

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

### ARCHIVO 9: src/presentation/likes/likes.dtos.ts

```typescript
import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator"

export class AddLikeDto {
    @IsOptional()
    @IsString({ message: "El tipo de reacción debe ser un texto" })
    @IsIn(["like", "fire", "clap"], {
        message: "Tipo de reacción no válida (like, fire, clap)",
    })
    reactionType?: string

    @IsOptional()
    @IsInt({ message: "El peso debe ser un número entero" })
    @Min(1, { message: "El peso debe ser al menos 1" })
    weight?: number
}
```

### ARCHIVO 10: src/presentation/likes/likes.module.ts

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
        {
            provide: "ILikeRepository",
            useClass: PrismaLikeRepository,
        },
        {
            provide: "IPostRepository",
            useClass: PrismaPostRepository,
        },
    ],
})
export class LikesModule {}
```

### ARCHIVO 11: src/presentation/categories/categories.controller.ts

```typescript
import { Controller, Get } from "@nestjs/common"
import { ListCategoriesUseCase } from "@/application/categories/list-categories.use-case"

@Controller("api/categories")
export class CategoriesController {
    constructor(
        private readonly listCategoriesUseCase: ListCategoriesUseCase,
    ) {}

    @Get()
    findAll() {
        return this.listCategoriesUseCase.execute()
    }
}
```

### ARCHIVO 12: src/presentation/categories/categories.module.ts

```typescript
import { Module } from "@nestjs/common"
import { CategoriesController } from "./categories.controller"
import { ListCategoriesUseCase } from "@/application/categories/list-categories.use-case"
import { PrismaCategoryRepository } from "@/infrastructure/persistence/prisma/prisma-category.repository"

@Module({
    controllers: [CategoriesController],
    providers: [
        ListCategoriesUseCase,
        {
            provide: "ICategoryRepository",
            useClass: PrismaCategoryRepository,
        },
    ],
})
export class CategoriesModule {}
```

LUEGO de crear los 12 archivos, ELIMINA estos 9 archivos viejos:
- src/comments/comments.controller.ts
- src/comments/comments.service.ts
- src/comments/comments.module.ts
- src/likes/likes.controller.ts
- src/likes/likes.service.ts
- src/likes/likes.module.ts
- src/categories/categories.controller.ts
- src/categories/categories.service.ts
- src/categories/categories.module.ts

Confirma que creaste los 12 archivos con las rutas exactas y eliminaste los 9 archivos viejos.
```
