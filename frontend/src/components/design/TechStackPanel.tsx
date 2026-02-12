import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TechStack } from '@/types';
import {
  Monitor,
  Server,
  Database,
  Cloud,
  Activity,
  Shield,
  GitBranch,
} from 'lucide-react';

interface TechStackPanelProps {
  techStack: TechStack;
}

export function TechStackPanel({ techStack }: TechStackPanelProps) {
  if (!techStack) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No tech stack data available.
      </p>
    );
  }

  const items = [
    { icon: Monitor, label: 'Frontend', value: techStack.frontend },
    { icon: Server, label: 'Backend', value: techStack.backend },
    { icon: Database, label: 'Databases', value: techStack.databases },
    { icon: Cloud, label: 'Infrastructure', value: techStack.infrastructure },
    { icon: Activity, label: 'Monitoring & Observability', value: techStack.monitoring },
    { icon: Shield, label: 'Security', value: techStack.security },
    { icon: GitBranch, label: 'CI/CD & Deployment', value: techStack.cicd },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {items
          .filter((item) => item.value)
          .map((item) => (
            <Card key={item.label}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <item.icon className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm">{item.label}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.value}</p>
              </CardContent>
            </Card>
          ))}
      </div>

      {techStack.reasoning && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Why This Stack?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {techStack.reasoning}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
