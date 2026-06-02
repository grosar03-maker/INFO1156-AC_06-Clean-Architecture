# INF-1156 - AC_06: Clean Architecture

## Integrantes

- **Integrante 1** — Capa de Dominio (Entities + Ports)
- **Integrante 2** — Infrastructure: Repositorios Prisma
- **Integrante 3** — Application: Posts + Feed Ranking
- **Integrante 4** — Application: Comments + Likes + Categories
- **Integrante 5** — Application: Moderation + Wiring + Documentación

---

## Problemas Identificados en el Código Original

### 1. Ausencia de Capa de Dominio

El código original no define entidades de dominio ni objetos de valor. Las reglas de negocio estaban dispersas en los servicios de NestJS sin una representación explícita de los conceptos del negocio.

**Ejemplo:** `ModerationResult` era un tipo alojado dentro de `moderation.service.ts` en lugar de ser un objeto de valor en la capa de dominio.

```typescript
// ❌ ANTES: Lógica de dominio mezclada con infraestructura
// src/moderation/moderation.service.ts
export type ModerationResult = {
    approved: boolean
    reason?: string
    category?: string
}
```

### 2. Violación del Principio de Inversión de Dependencias (DIP)

Todos los servicios dependían directamente de `PrismaService` (implementación concreta de base de datos). Esto significa que un cambio de base de datos (SQLite → PostgreSQL) obligaría a modificar todos los servicios.

```typescript
// ❌ ANTES: Dependencia directa de infraestructura
// src/posts/posts.service.ts
export class PostsService {
    constructor(
        private readonly prisma: PrismaService, // ← Dependencia concreta
        private readonly moderationService: ModerationService,
    ) {}
}
```

### 3. Ausencia del Patrón Repositorio

No existían interfaces de repositorio. Los servicios accedían directamente a la base de datos usando Prisma, mezclando lógica de negocio con persistencia.

```typescript
// ❌ ANTES: Llamadas directas a Prisma en servicios
// src/posts/posts.service.ts
findAll() {
    return this.prisma.post.findMany({ orderBy: { createdAt: "desc" } })
}
```

### 4. DTOs en Módulos Incorrectos (Alto Acoplamiento)

`CreateCommentDto`, `AddLikeDto` y `FeedQueryDto` estaban definidos en `src/posts/posts.dtos.ts`, creando dependencias innecesarias. Los módulos de Comments y Likes importaban DTOs desde Posts.

```typescript
// ❌ ANTES: DTOs fuera de su módulo
// src/likes/likes.controller.ts
import { AddLikeDto } from "@/posts/posts.dtos"  // ← Dependencia cruzada

// src/comments/comments.controller.ts
import { CreateCommentDto } from "@/posts/posts.dtos"  // ← Dependencia cruzada
```

### 5. Mezcla de Responsabilidades (SRP)

Los servicios actuaban como controladores + casos de uso + repositorios + formateadores de respuesta simultáneamente.

```typescript
// ❌ ANTES: Servicio con múltiples responsabilidades
// src/posts/posts.service.ts:42-54
async getFeedPosts(categoryId?: string) {
    // DB access
    const posts = await this.prisma.post.findMany({ ... })
    // Response formatting (debería estar en el controller)
    return posts.map((post) => ({
        id: post.id,
        // ... formateo de respuesta
        likesCount: post.likes.reduce((sum, l) => sum + l.weight, 0),
        commentsCount: post.comments.length,
        relevanceScore: 0,
    }))
}
```

### 6. Strategy Pattern Mal Implementado

El `FeedRankingStrategyFactory` usaba una cadena de `if/else` en lugar de un mapa/registry, y las estrategias se instanciaban manualmente sin usar el contenedor DI de NestJS.

```typescript
// ❌ ANTES: if/else en lugar de registry y creación manual
forMode(mode: string): FeedRankingStrategy {
    if (mode === "mostLiked") {
        return this.mostLiked
    }
    if (mode === "mostCommented") {
        return this.mostCommented
    }
    // ...
}
```

### 7. Hardcoded Values

Los valores `source: "likes-module"` y `source: "comments-module"` estaban hardcodeados.

### 8. Formateo de Respuesta en la Capa Incorrecta

Los servicios devolvían objetos con formato de respuesta (`{ total_comments, comments }`), lo cual es responsabilidad de la capa de presentación (controllers).

---

## Solución: Clean Architecture

### Estructura de Capas

```
┌──────────────────────────────────────────────────────────────┐
│                     Presentation                              │
│  (Controllers, DTOs, Request/Response)                       │
│  Depende de → Application                                    │
├──────────────────────────────────────────────────────────────┤
│                     Application                               │
│  (Use Cases, Orquestación)                                   │
│  Depende de → Domain (interfaces/ports)                      │
├──────────────────────────────────────────────────────────────┤
│                     Domain                                    │
│  (Entities, Value Objects, Repository Ports)                 │
│  ⚠ Capa más interna — sin dependencias externas              │
├──────────────────────────────────────────────────────────────┤
│                     Infrastructure                            │
│  (Prisma Repositorios, Moderation Service)                   │
│  Implementa → Domain (ports)                                 │
└──────────────────────────────────────────────────────────────┘
```

**Regla de Dependencia:** Las dependencias siempre apuntan hacia adentro. La capa externa depende de la capa interna, nunca al revés.

---

### Diagrama de Clases

```
┌─────────────────────────────────────────────────────────────────────┐
│                        DOMAIN LAYER                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────┐                    │
│  │      PostEntity     │  │    CommentEntity    │                    │
│  ├─────────────────────┤  ├─────────────────────┤                    │
│  │ +id: string         │  │ +id: string         │                    │
│  │ +title: string      │  │ +postId: string     │                    │
│  │ +description: string│  │ +content: string     │                    │
│  │ +imageUrl: string   │  │ +createdAt: Date     │                    │
│  │ +categoryId: string?│  └─────────────────────┘                    │
│  │ +createdAt: Date    │                                             │
│  │ +updatedAt: Date    │  ┌─────────────────────┐                    │
│  └─────────────────────┘  │     LikeEntity      │                    │
│                           ├─────────────────────┤                    │
│  ┌─────────────────────┐  │ +id: string         │                    │
│  │   CategoryEntity    │  │ +postId: string     │                    │
│  ├─────────────────────┤  │ +reactionType: string│                   │
│  │ +id: string         │  │ +weight: number      │                    │
│  │ +name: string       │  │ +source: string      │                    │
│  │ +slug: string       │  └─────────────────────┘                    │
│  └─────────────────────┘                                             │
│                           ┌─────────────────────┐                    │
│  ┌─────────────────────┐  │ ProhibitedWordEntity │                    │
│  │  ModerationResult   │  ├─────────────────────┤                    │
│  │  (Value Object)     │  │ +id: string         │                    │
│  ├─────────────────────┤  │ +word: string       │                    │
│  │ +approved: boolean  │  │ +category: string   │                    │
│  │ +reason: string?    │  │ +createdAt: Date    │                    │
│  │ +category: string?  │  └─────────────────────┘                    │
│  └─────────────────────┘                                             │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    PORTS (Interfaces)                          │  │
│  ├────────────────────────────────────────────────────────────────┤  │
│  │ <<interface>> IPostRepository                                 │  │
│  │ +create(data): Promise<PostEntity>                            │  │
│  │ +findAll(): Promise<PostEntity[]>                             │  │
│  │ +findById(id): Promise<PostEntity | null>                     │  │
│  │ +findWithRelations(categoryId?): Promise<PostEntity[]>        │  │
│  │                                                               │  │
│  │ <<interface>> ICommentRepository                              │  │
│  │ +create(data): Promise<CommentEntity>                         │  │
│  │ +findByPostId(postId): Promise<CommentEntity[]>               │  │
│  │                                                               │  │
│  │ <<interface>> ILikeRepository                                 │  │
│  │ +create(data): Promise<LikeEntity>                            │  │
│  │                                                               │  │
│  │ <<interface>> ICategoryRepository                             │  │
│  │ +findAll(): Promise<CategoryEntity[]>                         │  │
│  │                                                               │  │
│  │ <<interface>> IProhibitedWordRepository                       │  │
│  │ +findAll(): Promise<ProhibitedWordEntity[]>                   │  │
│  │ +create(word, category): Promise<ProhibitedWordEntity>        │  │
│  │ +delete(id): Promise<ProhibitedWordEntity>                    │  │
│  └────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              ▲
                              │ implementa
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                              │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐ │
│  │  PrismaPostRepository       │  │  PrismaCommentRepository     │ │
│  │  implements IPostRepository  │  │  implements ICommentRepository│ │
│  ├──────────────────────────────┤  ├──────────────────────────────┤ │
│  │  +constructor(prisma)       │  │  +constructor(prisma)        │ │
│  └──────────────────────────────┘  └──────────────────────────────┘ │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐ │
│  │  PrismaLikeRepository       │  │  PrismaCategoryRepository    │ │
│  │  implements ILikeRepository  │  │  implements ICategoryRepos.. │ │
│  ├──────────────────────────────┤  ├──────────────────────────────┤ │
│  │  +constructor(prisma)       │  │  +constructor(prisma)        │ │
│  └──────────────────────────────┘  └──────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  PrismaProhibitedWordRepository                              │  │
│  │  implements IProhibitedWordRepository                        │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │  +constructor(prisma)                                       │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              ▲
                              │ inyecta dependencias
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER (Use Cases)                     │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────┐  ┌──────────────────────────────┐     │
│  │  CreatePostUseCase      │  │  GetFeedUseCase              │     │
│  ├──────────────────────────┤  ├──────────────────────────────┤     │
│  │  -postRepo: IPostRepos.. │  │  -postRepo: IPostRepository │     │
│  │  -moderation: IModera..  │  │  -rankingFactory: FeedRank..│     │
│  │  +execute(dto)           │  │  +execute(query)            │     │
│  └──────────────────────────┘  └──────────────────────────────┘     │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐     │
│  │  CreateCommentUseCase   │  │  AddLikeUseCase              │     │
│  ├──────────────────────────┤  ├──────────────────────────────┤     │
│  │  -commentRepo: IComme.. │  │  -likeRepo: ILikeRepository  │     │
│  │  -postRepo: IPostRepo.. │  │  -postRepo: IPostRepository  │     │
│  │  -moderation: IModera.. │  │  +execute(postId, dto)       │     │
│  │  +execute(postId, dto)  │  └──────────────────────────────┘     │
│  └──────────────────────────┘                                       │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐     │
│  │  ModerateContentUseCase │  │  ManageProhibitedWordsUseCase│     │
│  ├──────────────────────────┤  ├──────────────────────────────┤     │
│  │  -wordRepo: IProhibite.. │  │  -wordRepo: IProhibitedW..  │     │
│  │  +execute(text)          │  │  +create(word, cat)         │     │
│  └──────────────────────────┘  │  +findAll()                  │     │
│                                 │  +delete(id)                 │     │
│                                 └──────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
                              ▲
                              │ llama
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                                │
├─────────────────────────────────────────────────────────────────────┤
│  ┌───────────────────────┐  ┌──────────────────────────────────┐    │
│  │  PostsController     │  │  CommentsController              │    │
│  ├───────────────────────┤  ├──────────────────────────────────┤    │
│  │  -createPostUseCase  │  │  -createCommentUseCase           │    │
│  │  -listPostsUseCase   │  │  -listCommentsUseCase            │    │
│  │  -getFeedUseCase     │  └──────────────────────────────────┘    │
│  └───────────────────────┘  ┌──────────────────────────────────┐    │
│  ┌───────────────────────┐  │  LikesController                │    │
│  │  CategoriesController │  ├──────────────────────────────────┤    │
│  ├───────────────────────┤  │  -addLikeUseCase                │    │
│  │  -listCategoriesUse.. │  └──────────────────────────────────┘    │
│  └───────────────────────┘  ┌──────────────────────────────────┐    │
│                             │  ModerationController            │    │
│                             ├──────────────────────────────────┤    │
│                             │  -manageProhibitedWordsUseCase   │    │
│                             │  -moderateContentUseCase         │    │
│                             └──────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

---

### Flujo de Datos (ejemplo: Crear Post)

```
POST /api/posts
    │
    ▼
[PostsController.create(body)]              ← Presentation
    │  valida el body con DTO
    ▼
[CreatePostUseCase.execute(dto)]            ← Application
    │  llama a ModerateContentUseCase
    │  llama a postRepo.create()
    ▼
[IPostRepository.create(data)]              ← Domain (port)
    ▲
    │ implementa
[PrismaPostRepository.create(data)]         ← Infrastructure
    │
    ▼
[PrismaService → SQLite DB]
```

---

## Estrategia de Refactorización

### 1. Crear Capa de Dominio (Integrante 1)
- Definir entidades (PostEntity, CommentEntity, LikeEntity, CategoryEntity, ProhibitedWordEntity)
- Definir objetos de valor (ModerationResult)
- Definir interfaces de repositorio (IPostRepository, ICommentRepository, ILikeRepository, ICategoryRepository, IProhibitedWordRepository)

### 2. Crear Capa de Infraestructura (Integrante 2)
- Mover y refactorizar PrismaService a `infrastructure/persistence/prisma/`
- Implementar todas las interfaces de repositorio usando Prisma
- Configurar PrismaModule como módulo global

### 3. Crear Capa de Aplicación — Posts (Integrante 3)
- Implementar CreatePostUseCase, ListPostsUseCase, GetFeedUseCase
- Refactorizar FeedRankingStrategyFactory con registry/map y DI
- Refactorizar PostsController para que use casos de uso

### 4. Crear Capa de Aplicación — Comments, Likes, Categories (Integrante 4)
- Implementar CreateCommentUseCase, ListCommentsUseCase
- Implementar AddLikeUseCase
- Implementar ListCategoriesUseCase
- Mover DTOs a sus respectivos módulos de presentación

### 5. Integración Final y Documentación (Integrante 5)
- Implementar casos de uso de moderación
- Refactorizar ModerationController
- Actualizar AppModule con la nueva estructura
- Verificar lint, format y tests

---

## Decisiones Arquitectónicas (ADR)

| Decisión | Opción Elegida | Alternativas | Justificación |
|----------|---------------|--------------|---------------|
| Framework | NestJS + Prisma | Express + TypeORM | NestJS soporta DI nativo y separación en módulos |
| Inyección de Dependencias | NestJS DI con `@Injectable()` | Sin DI | Clean Architecture + NestJS DI permiten invertir dependencias limpiamente |
| Persistencia | Patrón Repositorio con interfaces | Data Mapper (Prisma directo) | Desacopla dominio de infraestructura |
| Estrategia de Ranking | Registry map con instancias únicas | if/else | Más mantenible, escalable y testeable |
| Capa de Presentación | Controllers delgados + Use Cases | Controllers gordos | SRP: controllers solo manejan HTTP, use cases tienen lógica |

---

## Verificación

El proyecto debe pasar los siguientes checks:

```bash
pnpm run lint            # ESLint
pnpm run format:check    # Prettier
pnpm run build            # Compilación TypeScript
pnpm run test             # Tests de integración
```
