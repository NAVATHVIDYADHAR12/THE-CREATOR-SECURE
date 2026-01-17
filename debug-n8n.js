
const url = "http://127.0.0.1:5678/webhook/gov-services-chat";
console.log("Testing URL:", url);

async function run() {
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: "Debug Script Test" })
        });
        console.log("Status:", res.status);
        console.log("Response:", await res.text());
    } catch (err) {
        console.error("Fetch failed:", err);
    }
}

run();
