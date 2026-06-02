# INSTRUCCIONES PARA INTEGRANTE 2 — INFRAESTRUCTURA (REPOSITORIOS PRISMA)

## Archivos que DEBES CREAR (9 archivos)

### 1. `src/infrastructure/persistence/prisma/prisma.service.ts`
### 2. `src/infrastructure/persistence/prisma/prisma.module.ts`
### 3. `src/infrastructure/persistence/prisma/prisma-post.repository.ts`
### 4. `src/infrastructure/persistence/prisma/prisma-comment.repository.ts`
### 5. `src/infrastructure/persistence/prisma/prisma-like.repository.ts`
### 6. `src/infrastructure/persistence/prisma/prisma-category.repository.ts`
### 7. `src/infrastructure/persistence/prisma/prisma-prohibited-word.repository.ts`
### 8. `src/infrastructure/moderation/moderation.module.ts`
### 9. `src/application/moderation/moderate-content.use-case.ts`

## Archivos que DEBES ELIMINAR (2 archivos)
- `src/shared/prisma.service.ts`
- `src/shared/prisma.module.ts`

## Archivos que DEBES MODIFICAR
- Ninguno.

## Dependencias
- Necesitas que el Integrante 1 haya creado las interfaces en `src/domain/ports/` y las entidades en `src/domain/entities/`.
- También necesitas `src/domain/value-objects/moderation-result.ts`.

---

## PROMPT PARA TU IA (copia y pega esto exactamente)

```
Tienes que crear la capa de infraestructura y un caso de uso de moderación para un proyecto NestJS que estamos refactorizando a Clean Architecture. El proyecto está en la carpeta: C:\Users\grosa\OneDrive\Escritorio\INFO1156-AC_06-Clean-Architecture-main\INFO1156-AC_06-Clean-Architecture-main

PRIMERO: Espera a que existan estos archivos (si no existen, crealos tu también):
- src/domain/entities/post.entity.ts
- src/domain/entities/comment.entity.ts
- src/domain/entities/like.entity.ts
- src/domain/entities/category.entity.ts
- src/domain/entities/prohibited-word.entity.ts
- src/domain/value-objects/moderation-result.ts
- src/domain/ports/post.repository.ts
- src/domain/ports/comment.repository.ts
- src/domain/ports/like.repository.ts
- src/domain/ports/category.repository.ts
- src/domain/ports/prohibited-word.repository.ts

Si no existen, CREALOS usando este contenido exacto:

### src/domain/entities/post.entity.ts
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

### src/domain/entities/comment.entity.ts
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

### src/domain/entities/like.entity.ts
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

### src/domain/entities/category.entity.ts
```
export class CategoryEntity {
    constructor(
        public readonly id: string,
        public readonly name: string,
        public readonly slug: string,
    ) {}
}
```

### src/domain/entities/prohibited-word.entity.ts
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

### src/domain/value-objects/moderation-result.ts
```
export class ModerationResult {
    constructor(
        public readonly approved: boolean,
        public readonly reason?: string,
        public readonly category?: string,
    ) {}
}
```

### src/domain/ports/post.repository.ts
```
import { PostEntity } from "../entities/post.entity"

export interface IPostRepository {
    create(data: { title: string; description: string; imageUrl: string; categoryId?: string }): Promise<PostEntity>
    findAll(): Promise<PostEntity[]>
    findById(id: string): Promise<PostEntity | null>
    findWithRelations(categoryId?: string): Promise<any[]>
}
```

### src/domain/ports/comment.repository.ts
```
import { CommentEntity } from "../entities/comment.entity"

export interface ICommentRepository {
    create(data: { postId: string; content: string; source: string }): Promise<CommentEntity>
    findByPostId(postId: string): Promise<CommentEntity[]>
}
```

### src/domain/ports/like.repository.ts
```
import { LikeEntity } from "../entities/like.entity"

export interface ILikeRepository {
    create(data: { postId: string; reactionType: string; weight: number; source: string }): Promise<LikeEntity>
}
```

### src/domain/ports/category.repository.ts
```
import { CategoryEntity } from "../entities/category.entity"

export interface ICategoryRepository {
    findAll(): Promise<CategoryEntity[]>
}
```

### src/domain/ports/prohibited-word.repository.ts
```
import { ProhibitedWordEntity } from "../entities/prohibited-word.entity"

export interface IProhibitedWordRepository {
    findAll(): Promise<ProhibitedWordEntity[]>
    create(word: string, category: string): Promise<ProhibitedWordEntity>
    delete(id: string): Promise<ProhibitedWordEntity>
}
```

LUEGO de crear los archivos de dominio, crea los siguientes archivos:

### ARCHIVO 1: src/infrastructure/persistence/prisma/prisma.service.ts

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

### ARCHIVO 2: src/infrastructure/persistence/prisma/prisma.module.ts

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

### ARCHIVO 3: src/infrastructure/persistence/prisma/prisma-post.repository.ts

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

### ARCHIVO 4: src/infrastructure/persistence/prisma/prisma-comment.repository.ts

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

### ARCHIVO 5: src/infrastructure/persistence/prisma/prisma-like.repository.ts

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

### ARCHIVO 6: src/infrastructure/persistence/prisma/prisma-category.repository.ts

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

### ARCHIVO 7: src/infrastructure/persistence/prisma/prisma-prohibited-word.repository.ts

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

### ARCHIVO 8: src/infrastructure/moderation/moderation.module.ts

```typescript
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

### ARCHIVO 9: src/application/moderation/moderate-content.use-case.ts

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

LUEGO de crear los archivos, ELIMINA estos 2 archivos:
- src/shared/prisma.service.ts
- src/shared/prisma.module.ts

Confirma que creaste todos los archivos con las rutas exactas y eliminaste los archivos viejos.
```
