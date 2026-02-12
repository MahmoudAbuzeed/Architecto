import type { Design } from '@/types';

export function useExportDesign() {
  const exportAsMarkdown = (design: Design, title: string): string => {
    const lines: string[] = [];

    lines.push(`# ${title} - System Architecture`);
    lines.push('');
    lines.push('## Executive Summary');
    lines.push(design.summary);
    lines.push('');

    // Components
    if (design.components?.length) {
      lines.push('## Components & Services');
      lines.push('');
      for (const comp of design.components) {
        lines.push(`### ${comp.name}`);
        lines.push(`- **Type:** ${comp.type}`);
        lines.push(`- **Technology:** ${comp.technology}`);
        lines.push(`- **Description:** ${comp.description}`);
        if (comp.responsibilities?.length) {
          lines.push('- **Responsibilities:**');
          comp.responsibilities.forEach((r) => lines.push(`  - ${r}`));
        }
        if (comp.scalingApproach) {
          lines.push(`- **Scaling Approach:** ${comp.scalingApproach}`);
        }
        if (comp.failureMode) {
          lines.push(`- **Failure Mode:** ${comp.failureMode}`);
        }
        if (comp.communicatesWith?.length) {
          lines.push(
            `- **Communicates with:** ${comp.communicatesWith.join(', ')}`,
          );
        }
        lines.push('');
      }
    }

    // Diagrams
    if (design.diagrams) {
      lines.push('## Architecture Diagrams');
      lines.push('');
      if (design.diagrams.architecture) {
        lines.push('### System Architecture');
        lines.push('```mermaid');
        lines.push(design.diagrams.architecture);
        lines.push('```');
        lines.push('');
      }
      if (design.diagrams.sequence) {
        lines.push('### Sequence Diagram');
        lines.push('```mermaid');
        lines.push(design.diagrams.sequence);
        lines.push('```');
        lines.push('');
      }
      if (design.diagrams.dataFlow) {
        lines.push('### Data Flow');
        lines.push('```mermaid');
        lines.push(design.diagrams.dataFlow);
        lines.push('```');
        lines.push('');
      }
    }

    // Database Design
    if (design.databaseDesign) {
      lines.push('## Database Architecture');
      lines.push('');
      if (design.databaseDesign.recommendation) {
        lines.push(design.databaseDesign.recommendation);
        lines.push('');
      }
      if (design.databaseDesign.databases?.length) {
        for (const db of design.databaseDesign.databases) {
          lines.push(`### ${db.name} (${db.type})`);
          lines.push(`- **Purpose:** ${db.purpose}`);
          if (db.schema) lines.push(`- **Schema:** ${db.schema}`);
          if (db.scalingStrategy)
            lines.push(`- **Scaling Strategy:** ${db.scalingStrategy}`);
          if (db.backupStrategy)
            lines.push(`- **Backup Strategy:** ${db.backupStrategy}`);
          lines.push('');
        }
      }
    }

    // API Contracts
    if (design.apiContracts?.length) {
      lines.push('## API Contracts');
      lines.push('');
      for (const api of design.apiContracts) {
        lines.push(`### ${api.method} ${api.endpoint}`);
        lines.push(`- **Service:** ${api.service}`);
        lines.push(`- **Description:** ${api.description}`);
        if (api.authentication)
          lines.push(`- **Authentication:** ${api.authentication}`);
        if (api.requestBody) lines.push(`- **Request:** ${api.requestBody}`);
        if (api.responseBody)
          lines.push(`- **Response:** ${api.responseBody}`);
        if (api.errorCases)
          lines.push(`- **Error Cases:** ${api.errorCases}`);
        lines.push('');
      }
    }

    // Scaling Notes
    if (design.scalingNotes) {
      lines.push('## Scaling Strategy');
      lines.push('');
      if (design.scalingNotes.strategy) {
        lines.push(`**Strategy:** ${design.scalingNotes.strategy}`);
        lines.push('');
      }
      if (design.scalingNotes.bottlenecks?.length) {
        lines.push('### Potential Bottlenecks');
        design.scalingNotes.bottlenecks.forEach((b) => lines.push(`- ${b}`));
        lines.push('');
      }
      if (design.scalingNotes.caching) {
        lines.push(`**Caching:** ${design.scalingNotes.caching}`);
        lines.push('');
      }
      if (design.scalingNotes.loadBalancing) {
        lines.push(`**Load Balancing:** ${design.scalingNotes.loadBalancing}`);
        lines.push('');
      }
      if (design.scalingNotes.estimatedCapacity) {
        lines.push(
          `**Estimated Capacity:** ${design.scalingNotes.estimatedCapacity}`,
        );
        lines.push('');
      }
      if (design.scalingNotes.growthPath) {
        lines.push(`**Growth Path (10x/100x):** ${design.scalingNotes.growthPath}`);
        lines.push('');
      }
    }

    // Tradeoffs
    if (design.tradeoffs?.length) {
      lines.push('## Tradeoff Analysis');
      lines.push('');
      for (const t of design.tradeoffs) {
        lines.push(`### ${t.decision}`);
        lines.push(`- **Reasoning:** ${t.reasoning}`);
        if (t.alternatives?.length) {
          lines.push(
            `- **Alternatives considered:** ${t.alternatives.join(', ')}`,
          );
        }
        if (t.risks) lines.push(`- **Risks:** ${t.risks}`);
        if (t.reversibility)
          lines.push(`- **Reversibility:** ${t.reversibility}`);
        lines.push('');
      }
    }

    // Tech Stack
    if (design.techStack) {
      lines.push('## Recommended Tech Stack');
      lines.push('');
      const ts = design.techStack;
      if (ts.frontend) lines.push(`- **Frontend:** ${ts.frontend}`);
      if (ts.backend) lines.push(`- **Backend:** ${ts.backend}`);
      if (ts.databases) lines.push(`- **Databases:** ${ts.databases}`);
      if (ts.infrastructure)
        lines.push(`- **Infrastructure:** ${ts.infrastructure}`);
      if (ts.monitoring) lines.push(`- **Monitoring:** ${ts.monitoring}`);
      if (ts.security) lines.push(`- **Security:** ${ts.security}`);
      if (ts.cicd) lines.push(`- **CI/CD:** ${ts.cicd}`);
      lines.push('');
      if (ts.reasoning) {
        lines.push(`**Reasoning:** ${ts.reasoning}`);
        lines.push('');
      }
    }

    return lines.join('\n');
  };

  const downloadMarkdown = (design: Design, title: string) => {
    const content = exportAsMarkdown(design, title);
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}_architecture.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJson = (design: Design, title: string) => {
    const content = JSON.stringify(design, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}_architecture.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return { exportAsMarkdown, downloadMarkdown, downloadJson };
}
