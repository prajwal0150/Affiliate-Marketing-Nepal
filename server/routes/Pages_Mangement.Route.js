import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Get __dirname equivalent in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Homepage
router.get('/', (req, res) => {
    res.sendFile(join(__dirname, "..", "public", "server_status.html"));
});





// 500 Internal Server Error
router.get("/Internal_Server_Error", (req, res) => {
    res.sendFile(join(__dirname, "..", "public", "500.html"));
});


router.get(/.+/, (req, res) => {
    res.sendFile(join(__dirname, "..", "public", "404.html"));

});

export default router;
