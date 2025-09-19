import { serve } from '@hono/node-server';
// import { PrismaClient } from '@prisma/client';
import { PrismaClient } from "../src/generated/prisma/index.js";
import { OpenAPIHono } from '@hono/zod-openapi';
import { z } from 'zod';

const app = new OpenAPIHono()
const prisma = new PrismaClient()

// ===============================
// Zod Schemas
// ===============================
const ToDoSchema = z.object({
  id: z.number().int(),
  todo: z.string(),
})

const CreateToDoSchema = z.object({
  todo: z.string().min(1, "ToDo is required"),
})


// ===============================
// Routes
// ===============================
// タスク一覧取得
app.openapi({
  method: 'get',
  path: '/todos',
  responses: {
    200: {
      description: 'タスク一覧',
      content: {
        'application/json': {
          schema: z.array(ToDoSchema),
        },
      },
    },
  },
}, async (c) => {
  const toDoList = await prisma.toDo.findMany();
  return c.json(toDoList);
})

// タスク詳細取得
app.openapi({
  method: 'get',
  path: '/todos/:id',
  responses: {
    200: {
      description: 'タスク詳細',
      content: {
        'application/json': {
          schema: ToDoSchema,
        },
      },
    },
  },
}, async (c) => {
  const todoId = Number(c.req.param('id'));
  const todo = await prisma.toDo.findUnique({where: {id: todoId}});

  // TODO: 指定したIDが存在しない場合は例外エラー

  return c.json({id: todo.id, todo: todo.todo});
});

// タスク新規登録
app.openapi({
  method: 'post',
  path: '/todos',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateToDoSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: '新規登録されたToDoタスク',
      content: {
        'application/json': {
          schema: ToDoSchema,
        },
      },
    },
  },
}, async (c) => {
  const body = c.req.valid('json');
  const newToDo = await prisma.toDo.create({data: {todo: body.todo}});
  return c.json(newToDo);
});

// タスク更新
app.openapi({
  method: 'put',
  path: '/todos/:id',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateToDoSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: '更新されたToDoタスク',
      content: {
        'application/json': {
          schema: ToDoSchema,
        },
      },
    },
  },
}, async (c) => {
  const todoId = Number(c.req.param('id'));
  const body = c.req.valid('json');

  // TODO: 指定したIDが存在しない場合は例外エラー

  const updateToDo = await prisma.toDo.update({
    where: {id: todoId},
    data: {todo: body.todo}
  });

  return c.json(updateToDo);
});

// タスク削除
app.openapi({
  method: 'delete',
  path: '/todos/:id',
  responses: {
    200: {
      description: '削除されたToDoタスク',
      content: {
        'application/json': {
          schema: ToDoSchema,
        },
      },
    },
  },
}, async (c) => {
  const todoId = Number(c.req.param('id'));
  const deleteToDo = await prisma.toDo.delete({where: {id: todoId}});

  return c.json(deleteToDo);
});


// ===============================
// OpenAPI ドキュメント出力
// ===============================
app.doc('/doc', {
  openapi: '3.0.0',
  info: {
    title: 'MY API',
    version: '1.0.0',
  },
});


// ===============================
// サーバー起動
// ===============================
serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`);
});
