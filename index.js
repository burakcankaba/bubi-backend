import express from "express";
import cors from "cors";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/validateAnswer", async (req, res) => {
  const { question, answer } = req.body;

  if (!question || !answer) {
    return res.status(400).json({ error: "Eksik parametreler" });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `Sen bir doğruluk kontrolü yapan yardımcı botsun.
Sana bir soru ve cevap verilecek.
CEVAP SADECE TÜRKÇE OLMALI.
Eğer cevap İngilizce veya başka bir dildeyse HAYIR döndür.
Eğer cevap, kültürel olarak yaygın kabul edilen Türkçe bir isimse EVET döndür.
Sadece "EVET" veya "HAYIR" yaz.
Hiçbir açıklama yapma.`
        },
        {
          role: "user",
          content: `Soru: ${question}\nCevap: ${answer}`
        }
      ],
      temperature: 0,
    });

    const result = completion.choices[0].message.content.trim().toUpperCase();
    console.log("GPT cevabı:", result);
    res.json({ result });
  } catch (error) {
    console.error("OpenAI hatası:", error);
    res.status(500).json({ error: "OpenAI hatası" });
  }
});

app.listen(port, () => {
  console.log(`✅ Sunucu çalışıyor: http://localhost:${port}`);
});
