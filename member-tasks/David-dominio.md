# INSTRUCCIONES PARA INTEGRANTE 1 — CAPA DE DOMINIO

## Archivos que DEBES CREAR (11 archivos)

### 1. `src/domain/entities/post.entity.ts`
### 2. `src/domain/entities/comment.entity.ts`
### 3. `src/domain/entities/like.entity.ts`
### 4. `src/domain/entities/category.entity.ts`
### 5. `src/domain/entities/prohibited-word.entity.ts`
### 6. `src/domain/value-objects/moderation-result.ts`
### 7. `src/domain/ports/post.repository.ts`
### 8. `src/domain/ports/comment.repository.ts`
### 9. `src/domain/ports/like.repository.ts`
### 10. `src/domain/ports/category.repository.ts`
### 11. `src/domain/ports/prohibited-word.repository.ts`

## Archivos que DEBES MODIFICAR
- Ninguno. Solo creas archivos nuevos.

## Archivos que DEBES ELIMINAR
- Ninguno.

## Dependencias
- No dependes de nadie. Eres la capa más interna.
- Los demás integrantes esperan tus interfaces para implementarlas.

---

## PROMPT PARA TU IA (copia y pega esto exactamente)

```
Tienes que crear la capa de dominio para un proyecto NestJS que estamos refactorizando a Clean Architecture. El proyecto está en la carpeta: C:\Users\grosa\OneDrive\Escritorio\INFO1156-AC_06-Clean-Architecture-main\INFO1156-AC_06-Clean-Architecture-main

Debes crear 11 archivos. Son entidades puras de TypeScript sin decoradores de NestJS ni dependencias externas. Tampoco uses decoradores @Injectable ni @Module ni nada de NestJS. Son clases planas y archivos de interfaz.

IMPORTANTE: No uses prettier ni formatees el código de manera especial. Solo código funcional.

### ARCHIVO 1: src/domain/entities/post.entity.ts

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

### ARCHIVO 2: src/domain/entities/comment.entity.ts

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

### ARCHIVO 3: src/domain/entities/like.entity.ts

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

### ARCHIVO 4: src/domain/entities/category.entity.ts

```typescript
export class CategoryEntity {
    constructor(
        public readonly id: string,
        public readonly name: string,
        public readonly slug: string,
    ) {}
}
```

### ARCHIVO 5: src/domain/entities/prohibited-word.entity.ts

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

### ARCHIVO 6: src/domain/value-objects/moderation-result.ts

```typescript
export class ModerationResult {
    constructor(
        public readonly approved: boolean,
        public readonly reason?: string,
        public readonly category?: string,
    ) {}
}
```

### ARCHIVO 7: src/domain/ports/post.repository.ts

```typescript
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
```

### ARCHIVO 8: src/domain/ports/comment.repository.ts

```typescript
import { CommentEntity } from "../entities/comment.entity"

export interface ICommentRepository {
    create(data: {
        postId: string
        content: string
        source: string
    }): Promise<CommentEntity>

    findByPostId(postId: string): Promise<CommentEntity[]>
}
```

### ARCHIVO 9: src/domain/ports/like.repository.ts

```typescript
import { LikeEntity } from "../entities/like.entity"

export interface ILikeRepository {
    create(data: {
        postId: string
        reactionType: string
        weight: number
        source: string
    }): Promise<LikeEntity>
}
```

### ARCHIVO 10: src/domain/ports/category.repository.ts

```typescript
import { CategoryEntity } from "../entities/category.entity"

export interface ICategoryRepository {
    findAll(): Promise<CategoryEntity[]>
}
```

### ARCHIVO 11: src/domain/ports/prohibited-word.repository.ts

```typescript
import { ProhibitedWordEntity } from "../entities/prohibited-word.entity"

export interface IProhibitedWordRepository {
    findAll(): Promise<ProhibitedWordEntity[]>

    create(word: string, category: string): Promise<ProhibitedWordEntity>

    delete(id: string): Promise<ProhibitedWordEntity>
}
```

Confirma que creaste los 11 archivos con las rutas exactas indicadas.
```
