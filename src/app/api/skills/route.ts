import { NextRequest, NextResponse } from 'next/server';
import { db, skills, NewSkill } from '@/lib/db';
import { eq, desc, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';

// ─── Schemas ───

const createSkillSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  skillMarkdown: z.string().min(1),
  promptTemplate: z.string().min(1),
  toolRequirements: z.object({
    tools: z.array(z.string()),
    permissions: z.array(z.string()),
    envVars: z.array(z.string()),
  }).optional(),
  inputSchema: z.object({
    fields: z.array(z.object({
      name: z.string(),
      type: z.enum(['text', 'number', 'boolean', 'select', 'textarea']),
      label: z.string(),
      required: z.boolean(),
      default: z.string().optional(),
      options: z.array(z.string()).optional(),
      placeholder: z.string().optional(),
    })),
  }).optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  icon: z.string().optional(),
  isPublic: z.boolean().default(false),
  modelOverride: z.string().optional(),
  thinkingLevel: z.string().optional(),
  maxTokenBudget: z.number().int().optional(),
});

// ─── GET: List Skills ───

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    let query = db.select().from(skills);

    // Filters would be applied here with proper Drizzle syntax
    const skillList = await db.select()
      .from(skills)
      .orderBy(desc(skills.createdAt))
      .limit(limit)
      .offset(offset);

    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(skills);

    return NextResponse.json({
      skills: skillList,
      total: Number(countResult?.count ?? 0),
      limit,
      offset,
    });
  } catch (error) {
    console.error('[API] Error listing skills:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ─── POST: Create Skill ───

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createSkillSchema.parse(body);

    // TODO: Get user from session
    const userId = 'system';

    // Check slug uniqueness
    const [existing] = await db.select()
      .from(skills)
      .where(eq(skills.slug, data.slug))
      .limit(1);

    if (existing) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
    }

    const newSkill: NewSkill = {
      userId: userId as any,
      name: data.name,
      slug: data.slug,
      description: data.description,
      skillMarkdown: data.skillMarkdown,
      promptTemplate: data.promptTemplate,
      toolRequirements: data.toolRequirements,
      inputSchema: data.inputSchema,
      category: data.category,
      tags: data.tags,
      icon: data.icon,
      isPublic: data.isPublic,
      modelOverride: data.modelOverride,
      thinkingLevel: data.thinkingLevel,
      maxTokenBudget: data.maxTokenBudget,
    };

    const [created] = await db.insert(skills).values(newSkill).returning();

    return NextResponse.json({ skill: created }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error creating skill:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
