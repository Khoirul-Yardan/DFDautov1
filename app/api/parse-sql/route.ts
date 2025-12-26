import { NextResponse } from "next/server";
import { parseSQL } from "../../../lib/sqlParser";
import { mapToDFD } from "../../../lib/dfdMapper";
import { generateMermaid } from "../../../lib/mermaidGenerator";
import { generateVBS } from "../../../lib/vbsGenerator";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("sql") as File;
    
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const sql = await file.text();
    
    if (!sql.trim()) {
      return NextResponse.json({ error: "SQL file is empty" }, { status: 400 });
    }

    const schema = parseSQL(sql);
    
    if (!schema.tables || schema.tables.length === 0) {
      return NextResponse.json({ error: "No tables found in SQL" }, { status: 400 });
    }

    const dfdModel = mapToDFD(schema);
    const mermaid = generateMermaid(dfdModel);
    const vbs = generateVBS(dfdModel);

    return NextResponse.json({
      success: true,
      system: dfdModel.systemName,
      tables: schema.tables,
      dfdModel,
      mermaid,
      vbs
    });
  } catch (error: any) {
    console.error("Error processing SQL:", error);
    return NextResponse.json(
      { error: "Failed to process SQL file: " + (error.message || "Unknown error") },
      { status: 500 }
    );
  }
}