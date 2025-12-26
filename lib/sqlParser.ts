import { Parser } from "node-sql-parser";

export interface Column {
  name: string;
  type: string;
  nullable?: boolean;
  isPrimaryKey?: boolean;
}

export interface Table {
  name: string;
  columns: Column[];
}

export function parseSQL(sql: string) {
  const parser = new Parser();
  const statements = sql.split(';').filter(s => s.trim());
  const tables: Table[] = [];

  statements.forEach((stmt) => {
    try {
      const ast = parser.astify(stmt.trim(), { database: "MySQL" });
      
      if (Array.isArray(ast)) {
        ast.forEach(parseStatement);
      } else if (ast) {
        parseStatement(ast);
      }
    } catch (e) {
      console.error('Parse error:', e);
    }
  });

  function parseStatement(stmt: any) {
    if (stmt.type === "create" && stmt.keyword === "table") {
      const tableName = stmt.table[0].table;
      const columns: Column[] = [];

      if (stmt.create_definitions) {
        stmt.create_definitions.forEach((def: any) => {
          if (def.resource === "column") {
            const colName = def.name;
            const colType = def.definition?.dataType || "VARCHAR";
            const isPrimaryKey = def.constraint?.some((c: any) => c.type === "PRIMARY KEY");
            
            columns.push({
              name: colName,
              type: colType,
              nullable: !def.constraint?.some((c: any) => c.type === "NOT NULL"),
              isPrimaryKey: !!isPrimaryKey
            });
          }
        });
      }

      tables.push({
        name: tableName,
        columns: columns.length > 0 ? columns : [{ name: "id", type: "INT", isPrimaryKey: true }]
      });
    }
  }

  return { tables };
}