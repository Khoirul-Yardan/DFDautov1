export function generateMermaid(dfdModel: any) {
  const result: any = {
    level0: generateLevel(dfdModel.level0),
    level1: generateLevel(dfdModel.level1)
  };
  
  if (dfdModel.level2) {
    result.level2 = generateLevel(dfdModel.level2);
  }
  
  return result;
}

function generateLevel(level: any): string {
  let diagram = `graph TB\n`;
  diagram += `    classDef process fill:#4A90E2,stroke:#2E5C8A,stroke-width:2px,color:#fff,font-size:12px\n`;
  diagram += `    classDef datastore fill:#F5A623,stroke:#D68910,stroke-width:2px,color:#fff,font-size:12px\n`;
  diagram += `    classDef external fill:#7ED321,stroke:#5FA818,stroke-width:2px,color:#000,font-size:12px\n\n`;

  // Create nodes with proper escaping
  level.entities.forEach((entity: any) => {
    const safeName = sanitizeText(entity.name);
    const safeDesc = sanitizeText(entity.description || "");

    switch (entity.type) {
      case "process":
        diagram += `    ${entity.id}["Process<br/><b>${safeName}</b><br/><small>${safeDesc}</small>"]:::process\n`;
        break;
      case "data_store":
        diagram += `    ${entity.id}["Data Store<br/><b>${safeName}</b><br/><small>${safeDesc}</small>"]:::datastore\n`;
        break;
      case "external_entity":
        diagram += `    ${entity.id}["External<br/><b>${safeName}</b><br/><small>${safeDesc}</small>"]:::external\n`;
        break;
    }
  });

  diagram += "\n";

  // Create flows with proper formatting
  level.flows.forEach((flow: any) => {
    const safeLabel = sanitizeText(flow.label);
    const dataItems = flow.data ? flow.data.map(d => sanitizeText(d)).join(", ") : "";
    const flowLabel = dataItems ? `${safeLabel}<br/>Data: ${dataItems}` : safeLabel;
    
    diagram += `    ${flow.from} -->|${flowLabel}| ${flow.to}\n`;
  });

  return diagram;
}

// Sanitize text to avoid Mermaid parse errors
function sanitizeText(text: string): string {
  return text
    .replace(/[\\]/g, "")
    .replace(/"/g, "'")
    .replace(/\n/g, " ")
    .trim();
}