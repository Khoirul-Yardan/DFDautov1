export interface DFDEntity {
  id: string;
  name: string;
  description?: string;
  type?: string;
}

export interface DFDFlow {
  from: string;
  to: string;
  label: string;
  data?: string[];
}

export interface DFDLevel {
  level: number;
  title: string;
  entities: DFDEntity[];
  flows: DFDFlow[];
}

export interface DFDModel {
  systemName: string;
  level0: DFDLevel;
  level1: DFDLevel;
  level2?: DFDLevel;
}

export function mapToDFD(schema: any): DFDModel {
  const tables = schema.tables || [];
  
  // Level 0 - Context Diagram
  const level0: DFDLevel = {
    level: 0,
    title: "Context Diagram (Level 0)",
    entities: [
      {
        id: "E0",
        name: "System",
        type: "process",
        description: `Database Management System`
      },
      {
        id: "EE1",
        name: "User/Administrator",
        type: "external_entity",
        description: "System user"
      }
    ],
    flows: [
      {
        from: "EE1",
        to: "E0",
        label: "Data Input Requests",
        data: ["create", "read", "update", "delete"]
      },
      {
        from: "E0",
        to: "EE1",
        label: "Data Output Response",
        data: ["records", "status", "reports"]
      }
    ]
  };

  // Level 1 - Detailed Diagram
  const processes: DFDEntity[] = tables.map((t: any, i: number) => ({
    id: `P${i + 1}`,
    name: `Process ${t.name}`,
    type: "process",
    description: `Handle ${t.name} operations`
  }));

  const datastores: DFDEntity[] = tables.map((t: any) => ({
    id: `D${t.name.charAt(0).toUpperCase() + t.name.slice(1)}`,
    name: t.name,
    type: "data_store",
    description: `Storage: ${t.name} table`
  }));

  const externalEntities: DFDEntity[] = [
    {
      id: "EE2",
      name: "User/Administrator",
      type: "external_entity",
      description: "System user"
    }
  ];

  const flows: DFDFlow[] = [];

  // Data flows between external entity and processes
  tables.forEach((t: any, i: number) => {
    const tableName = t.name;
    const storeId = `D${t.name.charAt(0).toUpperCase() + t.name.slice(1)}`;
    
    flows.push(
      {
        from: "EE2",
        to: `P${i + 1}`,
        label: `Request ${tableName}`,
        data: ["SELECT", "INSERT", "UPDATE", "DELETE"]
      },
      {
        from: `P${i + 1}`,
        to: "EE2",
        label: `Return ${tableName}`,
        data: ["result", "response"]
      },
      {
        from: `P${i + 1}`,
        to: storeId,
        label: `Write ${tableName}`,
        data: ["INSERT", "UPDATE", "DELETE"]
      },
      {
        from: storeId,
        to: `P${i + 1}`,
        label: `Query ${tableName}`,
        data: ["SELECT"]
      }
    );
  });

  const level1: DFDLevel = {
    level: 1,
    title: "Detailed Diagram (Level 1)",
    entities: [...externalEntities, ...processes, ...datastores],
    flows
  };

  // Level 2 - More detailed with field level data flows (optional)
  const level2: DFDLevel = {
    level: 2,
    title: "Detailed Fields Diagram (Level 2)",
    entities: [...externalEntities, ...processes, ...datastores],
    flows: flows.map(flow => ({
      ...flow,
      label: `${flow.label} - Fields`
    }))
  };

  return {
    systemName: "Database Management System",
    level0,
    level1,
    level2
  };
}