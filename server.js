const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());

const captions = require("./data.json");

// 🔥 Helper: fallback language
const getLanguageData = (categoryData, lang) => {
    // direct match
    if (categoryData[lang]) return categoryData[lang];

    // fallback order
    if (categoryData["en"]) return categoryData["en"];
    if (categoryData["bn"]) return categoryData["bn"];

    // last fallback: first available language
    return Object.values(categoryData)[0];
};

// 👉 Get captions (category + language)
app.get("/captions", (req, res) => {
    const { category, lang } = req.query;

    if (!category || !lang) {
        return res.status(400).json({ error: "Provide category & lang" });
    }

    const categoryData = captions[category];

    if (!categoryData) {
        return res.status(404).json({ error: "Category not found" });
    }

    const data = getLanguageData(categoryData, lang);

    res.json({
        category,
        lang,
        total: data.length,
        data,
    });
});

// 👉 Get random caption (🔥 FIXED)
app.get("/random", (req, res) => {
    const { category, lang } = req.query;

    if (!category || !lang) {
        return res.status(400).json({ caption: null, error: "Missing params" });
    }

    const categoryData = captions[category];

    if (!categoryData) {
        return res.status(404).json({ caption: null, error: "Invalid category" });
    }

    const data = getLanguageData(categoryData, lang);

    if (!data || data.length === 0) {
        return res.json({ caption: null });
    }

    const random = data[Math.floor(Math.random() * data.length)];

    res.json({
        caption: random,
        category,
        lang,
    });
});

// 👉 Health check (optional but useful)
app.get("/", (req, res) => {
    res.send("API is running 🚀");
});

// 🔥 IMPORTANT (mobile access fix)
app.listen(3000, "0.0.0.0", () => {
    console.log("🚀 Server running on http://0.0.0.0:3000");
});