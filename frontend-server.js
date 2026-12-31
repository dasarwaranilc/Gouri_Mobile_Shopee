const express = require("express");
const path = require("path");

const app = express();
const appDirectory = path.join(__dirname, "App");
const port = process.env.PORT || 3001;

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/index.html", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/bill_template.html", (req, res) => {
    res.sendFile(path.join(__dirname, "bill_template.html"));
});

app.get("/lord.png", (req, res) => {
    res.sendFile(path.join(__dirname, "lord.png"));
});

app.use("/vendor/html2canvas", express.static(
    path.join(__dirname, "node_modules", "html2canvas", "dist")
));
app.use("/App", express.static(appDirectory));
app.use(express.static(appDirectory, { index: false }));

app.use((req, res) => {
    res.status(404).type("text").send("Frontend page not found.");
});

app.listen(port, () => {
    console.log(`Gouri Mobile Shopee frontend is running on port ${port}`);
});
