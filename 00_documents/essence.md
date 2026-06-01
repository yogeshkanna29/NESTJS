# Installation

```bash
npm i --save @nestjs/microservices
npm i --save amqplib amqp-connection-manager
```

# Setup Url

```bash
amqp://localhost:5672
```

# Rabbit MQ local host

```bash
http://localhost:15672/
```

# Controller APIs call for Postman

```bash
POST localhost:3000/orders/place-order
body : 
{
    "email": "yogeshkannasj8@gmail.com",
    "productName": "YK",
    "quantity": 10
}

GET localhost:3000/orders
```

