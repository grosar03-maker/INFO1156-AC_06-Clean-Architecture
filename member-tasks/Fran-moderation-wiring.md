# INSTRUCCIONES PARA INTEGRANTE 5 — MODERATION + WIRING + FINAL INTEGRATION

## Archivos que DEBES CREAR (5 archivos)

### 1. `src/application/moderation/manage-prohibited-words.use-case.ts`
### 2. `src/presentation/moderation/moderation.controller.ts`
### 3. `src/presentation/moderation/moderation.dtos.ts`
### 4. `src/presentation/moderation/moderation.module.ts`

## Archivos que DEBES MODIFICAR (1 archivo)

### 5. `src/app.module.ts`

## Archivos que DEBES ELIMINAR (5 archivos)

- `src/moderation/moderation.controller.ts`
- `src/moderation/moderation.service.ts`
- `src/moderation/moderation.module.ts`
- `src/moderation/moderation.dtos.ts`
- `src/shared/prisma.service.ts` (si el Integrante 2 no lo eliminó)
- `src/shared/prisma.module.ts` (si el Integrante 2 no lo eliminó)

## Dependencias
- Necesitas que los Integrantes 1, 2, 3 y 4 hayan terminado.
- Eres el/la encargado/a de integrar todo y verificar que funcione.

---

## PROMPT PARA TU IA (copia y pega esto exactamente)

```
Tienes que crear los archivos finales de moderación, actualizar el AppModule, y verificar que todo compile y los tests pasen para un proyecto NestJS que estamos refactorizando a Clean Architecture.

El proyecto está en: C:\Users\grosa\OneDrive\Escritorio\INFO1156-AC_06-Clean-Architecture-main\INFO1156-AC_06-Clean-Architecture-main

PRIMERO: Verifica que TODOS los archivos de dominio, infraestructura, aplicación y presentación existen. Si falta alguno, créalo con el contenido adecuado basado en lo siguiente:

### ARCHIVOS DE DOMINIO (deben existir en src/domain/):

entities/post.entity.ts, entities/comment.entity.ts, entities/like.entity.ts, entities/category.entity.ts, entities/prohibited-word.entity.ts, value-objects/moderation-result.ts, ports/post.repository.ts, ports/comment.repository.ts, ports/like.repository.ts, ports/category.repository.ts, ports/prohibited-word.repository.ts

### ARCHIVOS DE INFRAESTRUCTURA (deben existir en src/infrastructure/):

persistence/prisma/prisma.service.ts, persistence/prisma/prisma.module.ts, persistence/prisma/prisma-post.repository.ts, persistence/prisma/prisma-comment.repository.ts, persistence/prisma/prisma-like.repository.ts, persistence/prisma/prisma-category.repository.ts, persistence/prisma/prisma-prohibited-word.repository.ts, moderation/moderation.module.ts

### ARCHIVOS DE APLICACIÓN (deben existir en src/application/):

moderation/moderate-content.use-case.ts, posts/create-post.use-case.ts, posts/list-posts.use-case.ts, posts/get-feed.use-case.ts, posts/feed-ranking/feed-ranking.strategy.ts, comments/create-comment.use-case.ts, comments/list-comments.use-case.ts, likes/add-like.use-case.ts, categories/list-categories.use-case.ts

### ARCHIVOS DE PRESENTACIÓN (deben existir en src/presentation/):

posts/posts.controller.ts, posts/posts.dtos.ts, posts/posts.module.ts, comments/comments.controller.ts, comments/comments.dtos.ts, comments/comments.module.ts, likes/likes.controller.ts, likes/likes.dtos.ts, likes/likes.module.ts, categories/categories.controller.ts, categories/categories.module.ts

Si falta alguno, CREALO con contenido básico funcional. Luego procede con estos pasos:

### PASO 1: CREA src/application/moderation/manage-prohibited-words.use-case.ts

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

### PASO 2: CREA src/presentation/moderation/moderation.controller.ts

```typescript
import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common"
import { ManageProhibitedWordsUseCase } from "@/application/moderation/manage-prohibited-words.use-case"
import { CreateProhibitedWordDto } from "./moderation.dtos"

@Controller("api/admin/prohibited-words")
export class ModerationController {
    constructor(
        private readonly manageWords: ManageProhibitedWordsUseCase,
    ) {}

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

### PASO 3: CREA src/presentation/moderation/moderation.dtos.ts

```typescript
import { IsNotEmpty, IsString, Length } from "class-validator"

export class CreateProhibitedWordDto {
    @IsString({ message: "La palabra debe ser un texto" })
    @IsNotEmpty({ message: "La palabra no puede estar vacía" })
    @Length(1, 100, {
        message: "La palabra debe tener entre 1 y 100 caracteres",
    })
    word!: string

    @IsString({ message: "La categoría debe ser un texto" })
    @IsNotEmpty({ message: "La categoría no puede estar vacía" })
    @Length(1, 50, {
        message: "La categoría debe tener entre 1 y 50 caracteres",
    })
    category!: string
}
```

### PASO 4: CREA src/presentation/moderation/moderation.module.ts

```typescript
import { Module } from "@nestjs/common"
import { ModerationController } from "./moderation.controller"
import { ManageProhibitedWordsUseCase } from "@/application/moderation/manage-prohibited-words.use-case"
import { PrismaProhibitedWordRepository } from "@/infrastructure/persistence/prisma/prisma-prohibited-word.repository"
import { ModerationModule as ModerationInfraModule } from "@/infrastructure/moderation/moderation.module"

@Module({
    imports: [ModerationInfraModule],
    controllers: [ModerationController],
    providers: [
        ManageProhibitedWordsUseCase,
        {
            provide: "IProhibitedWordRepository",
            useClass: PrismaProhibitedWordRepository,
        },
    ],
})
export class ModerationPresenterModule {}
```

### PASO 5: ACTUALIZA src/app.module.ts

REEMPLAZA TODO el contenido de src/app.module.ts con:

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

### PASO 6: ACTUALIZA el archivo de tests

El archivo tests/posts.integration.spec.ts importa PrismaService desde la ruta vieja. Debes CAMBIAR esta línea:

Línea actual en tests/posts.integration.spec.ts:4:
```
import { PrismaService } from "@/shared/prisma.service"
```

DEBE CAMBIAR a:
```
import { PrismaService } from "@/infrastructure/persistence/prisma/prisma.service"
```

Además, en la línea 3 importa `import { AppModule } from "@/app.module"` — esa línea NO cambia porque AppModule sigue en la misma ruta.

### PASO 7: ELIMINA los archivos viejos

Elimina estos archivos:
- src/moderation/moderation.controller.ts
- src/moderation/moderation.service.ts
- src/moderation/moderation.module.ts
- src/moderation/moderation.dtos.ts
- src/shared/prisma.service.ts
- src/shared/prisma.module.ts

### PASO 8: VERIFICAR

Ejecuta estos comandos en orden y corrige cualquier error:

```
pnpm run build
pnpm run lint
pnpm run format:check
pnpm run test
```

Si hay errores de lint, corrigelos automáticamente con:
```
pnpm run lint
```

Si hay errores de formato, corrigelos con:
```
pnpm run format
```

Si hay errores de compilación, lee el mensaje de error y corrige los archivos correspondientes.

Si los tests fallan, lee el error y corrige.

Confirma que todos los comandos pasaron exitosamente.
```
