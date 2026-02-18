const express = require('express');
const router = express.Router();
let pipeline;

// Initialize the pipeline
async function initializeModel() {
    if (!pipeline) {
        const transformers = await import('@huggingface/transformers');
        pipeline = transformers.pipeline;
    }
    return pipeline;
}

let generator = null;

async function getGenerator() {
    if (!generator) {
        console.log("Loading Llama-3.2-1B Clinical Engine...");
        const transformers = await import('@huggingface/transformers');
        const { pipeline, env } = transformers;

        // Configure local cache
        env.allowLocalModels = true;
        env.cacheDir = './models';

        // Using Llama-3.2-1B-Instruct for superior medical reasoning
        generator = await pipeline('text-generation', 'Xenova/Llama-3.2-1B-Instruct');
        console.log("Llama-3.2 Model loaded successfully");
    }
    return generator;
}

// Initial load disabled to prevent startup crashes if models are corrupted.
// Model will load on-demand during the first request to /ai/generate.
// getGenerator().catch(err => console.error("Error loading model:", err));

router.post('/generate', async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) {
            return res.status(400).json({ error: "Prompt is required" });
        }

        const gen = await getGenerator();
        const output = await gen(prompt, {
            max_new_tokens: 100,
            temperature: 0.7,
            repetition_penalty: 1.2
        });

        res.json({ result: output[0].generated_text });
    } catch (error) {
        console.error("AI Generation Error:", error);
        res.status(500).json({ error: "Failed to generate AI response" });
    }
});

module.exports = { router, getGenerator };
