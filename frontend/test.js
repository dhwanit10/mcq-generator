import { SarvamAIClient } from "sarvamai";

const client = new SarvamAIClient({
    apiSubscriptionKey: "sk_3c01d8op_IIg6apFaV6gyH9OLF7g7nkxI",
});

async function main() {
    const response = await client.chat.completions({
        model: "sarvam-105b",
        messages: [
            {
                role: "user",
                content: "Explain the economic impact of GST implementation in India.",
            },
        ],
        temperature: 0.5,
        top_p: 1,
        // max_tokens: 2000,
        reasoning_effort: null
    });

    console.log( JSON.stringify(response.choices[0].message, null, 2));
}

main();
