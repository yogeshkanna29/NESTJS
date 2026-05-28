2. Decorators

```typescript
@ClassDecorator()
class MyClass {
  @MethodDecorator('arg 1', 'arg 2')
  myMethod(@ArgDecorator() myArgs: string) {
    // method implementation
  }
}
```

3. Modules

> nest generate module episodes
> nest generate module topics
> nest generate module config

4. Controller

```typescript
@Controller('my-app')
export class AppController {
  @Get('Hello')
  hello() {
    return 'Hello World!';
  }
}
```
