# GUÍA DE COORDINACIÓN DEL EQUIPO

## Orden de Trabajo

Para evitar conflictos de merge, sigan este orden:

```
Paso 1: Integrante 1  (Dominio)     → 11 archivos nuevos
          |
Paso 2: Integrante 2  (Infraestructura) → 9 archivos nuevos, 2 eliminados
          |
Paso 3: Integrantes 3 y 4 en PARALELO
          |       |
          |       +-- Integrante 4 (Comments/Likes/Categories) → 12 archivos nuevos, 9 eliminados
          |
          +-- Integrante 3 (Posts) → 7 archivos nuevos, 5 eliminados
          |
Paso 4: Integrante 5 (Moderation + Wiring) → 4 archivos nuevos, 1 modificado, 6 eliminados
          |
Paso 5: Integrante 5 ejecuta: build, lint, format:check, test
```

## Reglas para Evitar Conflictos

1. **Trabajar en paralelo pero con comunicación**: Los integrantes 3 y 4 pueden trabajar al mismo tiempo porque tocan módulos diferentes (Posts vs Comments/Likes/Categories).

2. **No modificar el mismo archivo**: Si dos personas necesitan tocar el mismo archivo, coordinen quién lo hace primero.

3. **Commits frecuentes**: Cada integrante debe hacer commit de sus archivos ANTES de que el siguiente integrante empiece.

4. **El Integrante 5 es el coordinador**: Revisa que todo esté bien y hace el merge final.

## Resumen de Archivos por Integrante

| # | Crea | Elimina | Modifica | Total neto |
|---|------|---------|----------|------------|
| 1 | 11 | 0 | 0 | +11 |
| 2 | 9 | 2 | 0 | +7 |
| 3 | 7 | 5 | 0 | +2 |
| 4 | 12 | 9 | 0 | +3 |
| 5 | 4 | 6 | 1 | -1 |

## Estructura Final del Proyecto

```
src/
├── app.module.ts                          ← MODIFICADO
├── main.ts                                ← SIN CAMBIOS
├── domain/
│   ├── entities/
│   │   ├── post.entity.ts
│   │   ├── comment.entity.ts
│   │   ├── like.entity.ts
│   │   ├── category.entity.ts
│   │   └── prohibited-word.entity.ts
│   ├── value-objects/
│   │   └── moderation-result.ts
│   └── ports/
│       ├── post.repository.ts
│       ├── comment.repository.ts
│       ├── like.repository.ts
│       ├── category.repository.ts
│       └── prohibited-word.repository.ts
├── application/
│   ├── posts/
│   │   ├── create-post.use-case.ts
│   │   ├── list-posts.use-case.ts
│   │   ├── get-feed.use-case.ts
│   │   └── feed-ranking/
│   │       └── feed-ranking.strategy.ts
│   ├── comments/
│   │   ├── create-comment.use-case.ts
│   │   └── list-comments.use-case.ts
│   ├── likes/
│   │   └── add-like.use-case.ts
│   ├── categories/
│   │   └── list-categories.use-case.ts
│   └── moderation/
│       ├── moderate-content.use-case.ts
│       └── manage-prohibited-words.use-case.ts
├── infrastructure/
│   ├── persistence/
│   │   └── prisma/
│   │       ├── prisma.service.ts
│   │       ├── prisma.module.ts
│   │       ├── prisma-post.repository.ts
│   │       ├── prisma-comment.repository.ts
│   │       ├── prisma-like.repository.ts
│   │       ├── prisma-category.repository.ts
│   │       └── prisma-prohibited-word.repository.ts
│   └── moderation/
│       └── moderation.module.ts
├── presentation/
│   ├── posts/
│   │   ├── posts.controller.ts
│   │   ├── posts.dtos.ts
│   │   └── posts.module.ts
│   ├── comments/
│   │   ├── comments.controller.ts
│   │   ├── comments.dtos.ts
│   │   └── comments.module.ts
│   ├── likes/
│   │   ├── likes.controller.ts
│   │   ├── likes.dtos.ts
│   │   └── likes.module.ts
│   ├── categories/
│   │   ├── categories.controller.ts
│   │   └── categories.module.ts
│   └── moderation/
│       ├── moderation.controller.ts
│       ├── moderation.dtos.ts
│       └── moderation.module.ts
└── shared/                               ← ELIMINADO (completamente)

Archivos eliminados del proyecto original:
- src/posts/*                            → migrado a application/posts/ + presentation/posts/
- src/comments/*                         → migrado a application/comments/ + presentation/comments/
- src/likes/*                            → migrado a application/likes/ + presentation/likes/
- src/categories/*                       → migrado a application/categories/ + presentation/categories/
- src/moderation/*                       → migrado a application/moderation/ + presentation/moderation/
- src/shared/prisma.service.ts           → migrado a infrastructure/persistence/prisma/
- src/shared/prisma.module.ts            → migrado a infrastructure/persistence/prisma/
```

## Verificación Final (la hace el Integrante 5)

```bash
cd "C:\Users\grosa\OneDrive\Escritorio\INFO1156-AC_06-Clean-Architecture-main\INFO1156-AC_06-Clean-Architecture-main"
pnpm run build
pnpm run lint
pnpm run format:check
pnpm run test
```

Todos estos comandos deben pasar sin errores.
