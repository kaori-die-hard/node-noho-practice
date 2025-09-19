-- CreateTable
CREATE TABLE "public"."ToDo" (
    "id" SERIAL NOT NULL,
    "todo" TEXT NOT NULL,

    CONSTRAINT "ToDo_pkey" PRIMARY KEY ("id")
);
