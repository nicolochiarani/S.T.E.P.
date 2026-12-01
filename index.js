import "dotenv/config";
import express from "express";
import mongoose from "mongoose";

const app = express();
const port = process.env.PORT || 3000;
const dbUrl = process.env.DB_URL;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

async function start() {
  try {
    if (dbUrl) {
      await mongoose.connect(dbUrl);
      console.log("Connesso a MongoDB");
    } else {
      console.warn("DB_URL non definito nelle variabili d'ambiente.");
    }

    app.listen(port, () => {
      console.log(`Server S.T.E.P. in ascolto sulla porta ${port}`);
    });
  } catch (error) {
    console.error("Errore durante l'avvio del server:", error);
    process.exit(1);
  }
}

start();