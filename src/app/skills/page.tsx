'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

// Placeholder skills - will be loaded from API later
const placeholderSkills = [
  {
    id: '1',
    name: 'Daily Report Generator',
    slug: 'daily-report',
    description: 'Generates a daily summary report of activities and metrics',
    category: 'Reports',
    icon: '📊',
    isActive: true,
  },
  {
    id: '2',
    name: 'Lead Researcher',
    slug: 'lead-researcher',
    description: 'Researches and qualifies potential business leads',
    category: 'Sales',
    icon: '🔍',
    isActive: true,
  },
  {
    id: '3',
    name: 'Email Responder',
    slug: 'email-responder',
    description: 'Drafts professional email responses based on context',
    category: 'Communication',
    icon: '✉️',
    isActive: false,
  },
];

export default function SkillsPage() {
  const [search, setSearch] = useState('');
  const skills = placeholderSkills.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">← Back</Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Skills</h1>
              <p className="text-muted-foreground">Custom agent capabilities</p>
            </div>
          </div>
          <Link href="/skills/new">
            <Button>+ New Skill</Button>
          </Link>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => (
            <Card key={skill.id} className="hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{skill.icon}</span>
                    <div>
                      <CardTitle className="text-lg">{skill.name}</CardTitle>
                      <Badge variant="outline" className="mt-1">{skill.category}</Badge>
                    </div>
                  </div>
                  <Badge variant={skill.isActive ? 'default' : 'secondary'}>
                    {skill.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>{skill.description}</CardDescription>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1">Edit</Button>
                  <Button variant="outline" size="sm" className="flex-1">Test</Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Empty state / Add new */}
          <Card className="border-dashed hover:border-primary transition-colors cursor-pointer flex items-center justify-center min-h-[200px]">
            <Link href="/skills/new" className="text-center p-6">
              <div className="text-4xl mb-2">➕</div>
              <p className="font-medium">Create New Skill</p>
              <p className="text-sm text-muted-foreground">Build a custom agent capability</p>
            </Link>
          </Card>
        </div>

        {/* Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>What are Skills?</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <p>Skills are reusable agent capabilities that define how OpenClaw handles specific tasks. Each skill includes:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><strong>Prompt Template:</strong> The instructions sent to the agent</li>
              <li><strong>Input Schema:</strong> What data the skill needs to run</li>
              <li><strong>Tool Requirements:</strong> Which tools the agent can use</li>
              <li><strong>Model Settings:</strong> Optional model and thinking level overrides</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
