
const testSummarize = async () => {
    try {
        const response = await fetch(
           "http://127.0.0.1:5000/api/news/summarize",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: "Artificial Intelligence Transforming Education",
                    description:
                        "Artificial intelligence is changing education through personalized learning, automated assessments, and intelligent tutoring systems. Schools and universities are adopting AI tools to improve student learning experiences."
                })
            }
        );

        const data = await response.json();

        console.log("HTTP Status:", response.status);
        console.log("\nSummarization Result:\n");
        console.log(JSON.stringify(data, null, 2));

  } catch (error) {
    console.error("Test Error:", error);
    console.error("Error Cause:", error.cause);
}
};

testSummarize();
