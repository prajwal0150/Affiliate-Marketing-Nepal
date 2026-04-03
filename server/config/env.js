import dotenv from "dotenv"; // Loads environment variables from .env file

import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const envPath = join(__dirname, "../.env");
dotenv.config({ path: envPath, quiet: true });
