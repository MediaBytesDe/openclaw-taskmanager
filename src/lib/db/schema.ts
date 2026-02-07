import { pgTable, uuid, text, timestamp, boolean, jsonb, integer, pgEnum, serial } from 'drizzle-orm/pg-core';

// ─── Enums ───
export const taskStatusEnum = pgEnum('task_status', [
  'draft', 'pending', 'running', 'completed', 'failed', 'paused', 'cancelled'
]);

export const taskTypeEnum = pgEnum('task_type', [
  'one_time', 'recurring', 'event_triggered'
]);

export const scheduleTypeEnum = pgEnum('schedule_type', [
  'immediate', 'scheduled', 'cron', 'webhook'
]);

// ─── Users ───
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').unique().notNull(),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  passwordHash: text('password_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── Skills (Eigene Fähigkeiten / Abläufe) ───
export const skills = pgTable('skills', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  description: text('description'),
  
  // Skill-Definition als SKILL.md-kompatibles Format
  skillMarkdown: text('skill_markdown').notNull(),
  
  // Konfiguration: Welche Tools/Permissions benötigt der Skill
  toolRequirements: jsonb('tool_requirements').$type<{
    tools: string[];
    permissions: string[];
    envVars: string[];
  }>(),
  
  // Eingabe-Schema (was der Nutzer beim Task-Erstellen ausfüllt)
  inputSchema: jsonb('input_schema').$type<{
    fields: Array<{
      name: string;
      type: 'text' | 'number' | 'boolean' | 'select' | 'textarea';
      label: string;
      required: boolean;
      default?: string;
      options?: string[];
      placeholder?: string;
    }>;
  }>(),
  
  // Prompt-Template mit Platzhaltern
  promptTemplate: text('prompt_template').notNull(),
  
  // Metadaten
  category: text('category'),
  tags: jsonb('tags').$type<string[]>().default([]),
  icon: text('icon'),
  isPublic: boolean('is_public').default(false),
  isActive: boolean('is_active').default(true),
  version: integer('version').default(1),
  
  // OpenClaw-spezifisch
  openclawSkillId: text('openclaw_skill_id'),
  modelOverride: text('model_override'),
  thinkingLevel: text('thinking_level'),
  maxTokenBudget: integer('max_token_budget'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── Workflows (Mehrstufige Abläufe) ───
export const workflows = pgTable('workflows', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  
  name: text('name').notNull(),
  description: text('description'),
  
  // Schritte als geordnete Kette
  steps: jsonb('steps').$type<Array<{
    order: number;
    skillId: string;
    inputMapping: Record<string, string>;
    condition?: string;
    onFailure: 'stop' | 'skip' | 'retry';
    retryCount?: number;
  }>>(),
  
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── Tasks (Aufgaben) ───
export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  
  // Was soll getan werden
  title: text('title').notNull(),
  description: text('description'),
  prompt: text('prompt').notNull(),
  
  // Typ & Scheduling
  type: taskTypeEnum('type').notNull().default('one_time'),
  scheduleType: scheduleTypeEnum('schedule_type').notNull().default('immediate'),
  cronExpression: text('cron_expression'),
  cronTimezone: text('cron_timezone'),
  scheduledAt: timestamp('scheduled_at'),
  webhookTrigger: text('webhook_trigger'),
  
  // Skill/Workflow-Zuordnung
  skillId: uuid('skill_id').references(() => skills.id),
  workflowId: uuid('workflow_id').references(() => workflows.id),
  skillInputs: jsonb('skill_inputs').$type<Record<string, any>>(),
  
  // Status
  status: taskStatusEnum('status').notNull().default('draft'),
  priority: integer('priority').default(0),
  
  // OpenClaw-Referenzen
  openclawCronJobId: text('openclaw_cron_job_id'),
  openclawSessionId: text('openclaw_session_id'),
  
  // Konfiguration
  config: jsonb('config').$type<{
    deliveryChannel?: string;
    deliveryTarget?: string;
    sessionMode: 'main' | 'isolated';
    wakeMode: 'now' | 'next-heartbeat';
    deleteAfterRun: boolean;
    modelOverride?: string;
  }>(),
  
  // Metadaten
  tags: jsonb('tags').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  lastRunAt: timestamp('last_run_at'),
  nextRunAt: timestamp('next_run_at'),
});

// ─── Task Executions (Ausführungshistorie) ───
export const taskExecutions = pgTable('task_executions', {
  id: uuid('id').defaultRandom().primaryKey(),
  taskId: uuid('task_id').references(() => tasks.id).notNull(),
  
  status: taskStatusEnum('status').notNull().default('running'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
  durationMs: integer('duration_ms'),
  
  // Ergebnis
  result: jsonb('result').$type<{
    success: boolean;
    output?: string;
    error?: string;
    tokensUsed?: number;
    costUsd?: number;
    modelUsed?: string;
  }>(),
  
  // Agent-Konversation (Transcript)
  transcript: jsonb('transcript').$type<Array<{
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    timestamp: string;
    toolCalls?: Array<{
      name: string;
      input: any;
      output: any;
    }>;
  }>>(),
  
  // Workflow-Step-Tracking
  workflowStepIndex: integer('workflow_step_index'),
  workflowStepResults: jsonb('workflow_step_results'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── Skill Templates (Vorgefertigte Vorlagen) ───
export const skillTemplates = pgTable('skill_templates', {
  id: uuid('id').defaultRandom().primaryKey(),
  
  name: text('name').notNull(),
  description: text('description'),
  category: text('category').notNull(),
  icon: text('icon'),
  
  // Vorbefüllte Werte
  defaultSkillMarkdown: text('default_skill_markdown').notNull(),
  defaultPromptTemplate: text('default_prompt_template').notNull(),
  defaultInputSchema: jsonb('default_input_schema'),
  defaultToolRequirements: jsonb('default_tool_requirements'),
  
  popularity: integer('popularity').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Skill = typeof skills.$inferSelect;
export type NewSkill = typeof skills.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type TaskExecution = typeof taskExecutions.$inferSelect;
export type Workflow = typeof workflows.$inferSelect;
