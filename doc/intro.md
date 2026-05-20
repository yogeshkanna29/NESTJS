1. Prisma creation [Refer]('https://www.prisma.io/docs/guides/frameworks/nestjs')

2. Read-Eval-Print-Loop (REPL) [Refer]("https://docs.nestjs.com/recipes/repl)

```bash
npm run start -- --entryFile repl
> methods(AppController)
> debug()
```

Watch mode : 

```bash
npm run start -- --watch --entryFile repl
```

3. CRUD generator (TypeScript only)

```bash
nest g resource
nest g resource users
```

```bash
npm run build
```

```bash
npx eslint src/users/users.service.ts src/prisma.service.ts src/posts/posts.service.ts
```





