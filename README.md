# Backend-Core

The Backend-Core is the micro-serives to providing all the data to the flutter front-end.

Example:
This project is a NestJS backend service used for managing users with CRUD operations, email, email queue, email job, notification sockets, chat discussion with multiple user and instant alert, logger(in progress), authentication, scheduling the tasks & postgre database connection with Prisma.

---

# Table of Contents

1. Project Overview
2. Features
3. Tech Stack
4. Project Architecture
5. Folder Structure
6. Installation
7. Environment Variables
8. Running the Project
9. API Documentation
10. Authentication
11. Database Setup
12. Queue / Background Jobs
13. Socket Integration
14. Deployment
15. Troubleshooting
16. Scripts
17. Future Improvements
18. Author

---

# 1. Project Overview

Explain:

- Why this project was created
> To explore the Nest JS architecture and services layer.
- What business problem it solves
> Majorly we solves the instant notification alert, email queueing techniques & scheduler and all help us to improve the ERP system more engaging with the users.
- Main modules available
These are the below 5 main modules,
1. User management
2. Real-time notifications
3. Email queue processing
4. User authentication

Built using NestJS with PostgreSQL and Prisma ORM.

---

# 2. Features

## Core Features

- User Login & Authentication
- JWT Token Security
- User Management
- Notification System
- Socket.IO Real-time Events
- Email Queue
- Database viewer

---

# 3. Tech Stack

| Technology | Purpose |
|---|---|
| NestJS | Backend Framework |
| TypeScript | Programming Language |
| Prisma ORM | Database ORM |
| PostgreSQL | Database |
| JWT | Authentication |
| BullMQ | Queue Management |
| Socket.IO | Real-time Communication |
| SendGrid | Email Service |

---

# 4. Project Architecture

Explaining the architecture flow.

1. Email Module

Email Queue

Email Processor

Email Service

Email Worker

Email Scheduler

2. Prisma Module

3. User Module

User Module

User Services

User Controller

4. Logger Module

5. Queue Module

6. Notification Module

Notification module

Notification Services

Notification Controller

Notifcation Gateway

7. Auth Module

Auth Module

Auth Services

Auth Controller

Auth Guard

Auth Strategy

8. Schedule Module

9. Sendgrid Module

Sendgrid Services

---

# 5. Folder Structure

```bash
src/
│
├── auth/
├── email/
├── generated/
├── logger/
├── notification/
├── prisma/
├── queue/
├── sendgrid/
├── user/
│
├── app.module.ts
└── main.ts

6. 