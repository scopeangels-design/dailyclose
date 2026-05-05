import { elizaLogger } from "@elizaos/core";
import { startAgent } from "@elizaos/core";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  try {
    elizaLogger.log("Starting Daily Close KOL Agent...");
    
    await startAgent({
      characterPath: "./characters/dailyclose.character.json"
    });
    
  } catch (error) {
    elizaLogger.error("Failed to start agent:", error);
    process.exit(1);
  }
}

main();
