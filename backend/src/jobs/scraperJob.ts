import cron from "node-cron";
import { spawn } from "child_process";
import path from "path";

/**
 * Starts the cron job for the Python scraper
 * Scheduled for 2:00 AM on the 1st of every month
 */
export const startScraperCron = () => {
  cron.schedule("0 2 1 * *", () => {
    console.log("[Cron Job] Starting scheduled scraper execution...");
    
    // Path to the scraper main.py relative to the project root
    const scraperPath = path.resolve(__dirname, "../../../scraper/main.py");
    
    // Use spawn to run the Python script
    const pythonProcess = spawn("python3", [scraperPath, "--source", "all"]);

    pythonProcess.stdout.on("data", (data) => {
      console.log(`[Scraper Output] ${data}`);
    });

    pythonProcess.stderr.on("data", (data) => {
      console.error(`[Scraper Error] ${data}`);
    });

    pythonProcess.on("close", (code) => {
      console.log(`[Cron Job] Scraper execution finished with exit code ${code}`);
    });
  });
  
  console.log("[Cron Job] Scraper scheduler initialized (1st of month at 2am)");
};
