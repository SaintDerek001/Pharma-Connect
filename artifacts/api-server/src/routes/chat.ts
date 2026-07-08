import { Router, type IRouter } from "express";
import { eq, and, gt, ne } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db, conversationsTable, messagesTable } from "@workspace/db";
import {
  CreateConversationBody,
  UpdateConversationBody,
  GetConversationParams,
  UpdateConversationParams,
  GetConversationMessagesParams,
  GetConversationMessagesQueryParams,
  SendMessageParams,
  SendMessageBody,
  MarkConversationReadParams,
  MarkConversationReadBody,
  GetUnreadCountQueryParams,
  ListConversationsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/conversations/unread-count", async (req, res): Promise<void> => {
  const parsed = GetUnreadCountQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { userId } = parsed.data;

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messagesTable)
    .innerJoin(conversationsTable, eq(messagesTable.conversationId, conversationsTable.id))
    .where(
      and(
        eq(messagesTable.isRead, false),
        ne(messagesTable.senderId, userId)
      )
    );

  res.json({ count: row?.count ?? 0 });
});

router.get("/conversations", async (req, res): Promise<void> => {
  const parsed = ListConversationsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let query = db.select().from(conversationsTable).$dynamic();
  const conditions = [];
  if (params.patientId) conditions.push(eq(conversationsTable.patientId, params.patientId));
  if (params.pharmacistId) conditions.push(eq(conversationsTable.pharmacistId, params.pharmacistId));
  if (params.status) conditions.push(eq(conversationsTable.status, params.status));

  if (conditions.length > 0) {
    const { and } = await import("drizzle-orm");
    query = query.where(and(...conditions));
  }

  const conversations = await query.orderBy(sql`${conversationsTable.lastMessageAt} DESC`);
  res.json(conversations.map(formatConversation));
});

router.post("/conversations", async (req, res): Promise<void> => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [conversation] = await db
    .insert(conversationsTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(formatConversation(conversation));
});

router.get("/conversations/:id", async (req, res): Promise<void> => {
  const params = GetConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [conversation] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, params.data.id));
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.json(formatConversation(conversation));
});

router.patch("/conversations/:id", async (req, res): Promise<void> => {
  const params = UpdateConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [conversation] = await db
    .update(conversationsTable)
    .set(parsed.data)
    .where(eq(conversationsTable.id, params.data.id))
    .returning();
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.json(formatConversation(conversation));
});

router.get("/conversations/:id/messages", async (req, res): Promise<void> => {
  const params = GetConversationMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const queryParsed = GetConversationMessagesQueryParams.safeParse(req.query);
  const since = queryParsed.success ? queryParsed.data.since : undefined;

  let query = db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, params.data.id))
    .$dynamic();

  if (since) {
    query = query.where(
      and(
        eq(messagesTable.conversationId, params.data.id),
        gt(messagesTable.id, since)
      )
    );
  }

  const messages = await query.orderBy(messagesTable.createdAt);
  res.json(messages.map(formatMessage));
});

router.post("/conversations/:id/messages", async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [message] = await db
    .insert(messagesTable)
    .values({ ...parsed.data, conversationId: params.data.id })
    .returning();

  // Update lastMessageAt on conversation
  await db
    .update(conversationsTable)
    .set({ lastMessageAt: new Date() })
    .where(eq(conversationsTable.id, params.data.id));

  res.status(201).json(formatMessage(message));
});

router.post("/conversations/:id/read", async (req, res): Promise<void> => {
  const params = MarkConversationReadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = MarkConversationReadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const result = await db
    .update(messagesTable)
    .set({ isRead: true })
    .where(
      and(
        eq(messagesTable.conversationId, params.data.id),
        ne(messagesTable.senderId, parsed.data.userId)
      )
    )
    .returning();

  res.json({ updated: result.length });
});

function formatConversation(c: typeof conversationsTable.$inferSelect) {
  return {
    ...c,
    lastMessageAt: c.lastMessageAt.toISOString(),
    createdAt: c.createdAt.toISOString(),
  };
}

function formatMessage(m: typeof messagesTable.$inferSelect) {
  return {
    ...m,
    createdAt: m.createdAt.toISOString(),
  };
}

export default router;
