
import dotenv from "dotenv";
dotenv.config();

const testSearchAPI = async () => {
    try {
        const apiKey = process.env.CURRENTS_API_KEY;

        if (!apiKey) {
            throw new Error("Currents API key is missing");
        }

        const url = new URL(
            "https://api.currentsapi.services/v1/search"
        );

        url.searchParams.set("keywords", "artificial intelligence");
        url.searchParams.set("language", "en");
        url.searchParams.set("page_size", "5");

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "User-Agent": "DailyDigest/1.0"
            }
        });

        const data = await response.json();

        console.log("HTTP Status:", response.status);
        console.log("API Status:", data.status);

        if (!response.ok) {
            console.log("API Error:", data);
            return;
        }

        console.log("Total Articles:", data.news?.length ?? 0);

        data.news?.forEach((article, index) => {
            console.log(`\nArticle ${index + 1}:`);
            console.log("Title:", article.title);
            console.log("Description:", article.description);
            console.log("Categories:", article.category);
        });

    } catch (error) {
        console.error("Search Error:", error.message);
    }
};

testSearchAPI();
