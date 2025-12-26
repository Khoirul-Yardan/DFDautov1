export function generateVBS(dfdModel: any) {
  const result: any = {
    level0: generateVBSLevel(dfdModel.level0),
    level1: generateVBSLevel(dfdModel.level1)
  };
  
  if (dfdModel.level2) {
    result.level2 = generateVBSLevel(dfdModel.level2);
  }
  
  return result;
}

function generateVBSLevel(level: any): string {
  let vbs = `' PowerDesigner DFD Script - ${level.title}\n`;
  vbs += `' Generated automatically from SQL Database Schema\n`;
  vbs += `' DFD Level: ${level.level}\n`;
  vbs += `' Description: Represents data flow and processes\n\n`;

  vbs += `' ===========================================\n`;
  vbs += `' ENTITIES DEFINITION\n`;
  vbs += `' ===========================================\n\n`;

  // Create entities
  level.entities.forEach((entity: any) => {
    let objectType = "";
    let typeDesc = "";
    
    switch (entity.type) {
      case "process":
        objectType = "Process";
        typeDesc = "Performs data manipulation and processing";
        break;
      case "data_store":
        objectType = "DataStore";
        typeDesc = "Stores and retrieves data";
        break;
      case "external_entity":
        objectType = "ExternalEntity";
        typeDesc = "External user or system";
        break;
    }

    if (objectType) {
      vbs += `' ${entity.id} - ${entity.name}\n`;
      vbs += `Set ${entity.id} = CurrentModel.CreateObject("PdPDM.${objectType}")\n`;
      vbs += `${entity.id}.Name = "${sanitizeVBSString(entity.name)}"\n`;
      vbs += `${entity.id}.Comment = "${sanitizeVBSString(entity.description || "")}"\n`;
      vbs += `${entity.id}.Type = "${typeDesc}"\n\n`;
    }
  });

  vbs += `\n' ===========================================\n`;
  vbs += `' DATA FLOWS DEFINITION\n`;
  vbs += `' ===========================================\n\n`;

  // Create data flows
  level.flows.forEach((flow: any, index: number) => {
    const flowData = flow.data ? flow.data.join(", ") : "data";
    const flowId = `Flow_${index}`;
    
    vbs += `' ${flowId} - ${flow.label}\n`;
    vbs += `Set ${flowId} = CurrentModel.CreateObject("PdPDM.DataFlow")\n`;
    vbs += `${flowId}.FromObject = ${flow.from}\n`;
    vbs += `${flowId}.ToObject = ${flow.to}\n`;
    vbs += `${flowId}.Name = "${sanitizeVBSString(flow.label)}"\n`;
    vbs += `${flowId}.Comment = "Data Elements: ${sanitizeVBSString(flowData)}"\n\n`;
  });

  vbs += `\n' ===========================================\n`;
  vbs += `' SUMMARY\n`;
  vbs += `' ===========================================\n`;
  vbs += `' Total Entities: ${level.entities.length}\n`;
  vbs += `' Total Data Flows: ${level.flows.length}\n`;
  vbs += `' DFD Level: ${level.level}\n`;

  return vbs;
}

function sanitizeVBSString(str: string): string {
  return str
    .replace(/"/g, '""')
    .replace(/\n/g, " ")
    .replace(/'/g, "")
    .trim();
}