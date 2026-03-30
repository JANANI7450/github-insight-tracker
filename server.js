const express = require("express");
const axios = require("axios");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(__dirname));

const FILE = "repos.json";

// Get all repos
app.get("/repos", (req, res) => {
    const data = JSON.parse(fs.readFileSync(FILE));
    res.json(data);
});

// Add repo
app.post("/repos", (req, res) => {
    const repos = JSON.parse(fs.readFileSync(FILE));
    repos.push(req.body);
    fs.writeFileSync(FILE, JSON.stringify(repos, null, 2));
    res.json({message:"Repo added"});
});

// Delete repo
app.delete("/repos/:name", (req, res) => {
    let repos = JSON.parse(fs.readFileSync(FILE));
    repos = repos.filter(r => r.repo !== req.params.name);
    fs.writeFileSync(FILE, JSON.stringify(repos, null, 2));
    res.json({message:"Repo deleted"});
});
app.put("/repos/:name", async (req, res) => {

    let repos = JSON.parse(fs.readFileSync(FILE));

    const repo = repos.find(r => r.repo === req.params.name);

    if(!repo){
        return res.json({message:"Repo not found"});
    }

    try {
        const response = await axios.get(
            `https://api.github.com/repos/${repo.owner}/${repo.repo}`
        );

        const updatedData = {
            name: response.data.name,
            stars: response.data.stargazers_count,
            forks: response.data.forks_count,
            issues: response.data.open_issues_count
        };

        res.json(updatedData);

    } catch {
        res.status(500).json({message:"Error updating repo"});
    }

});
// Get repo insights from GitHub
app.get("/repo/:owner/:repo", async (req, res) => {

    try {
        const response = await axios.get(
            `https://api.github.com/repos/${req.params.owner}/${req.params.repo}`
        );

        res.json({
            name: response.data.name,
            stars: response.data.stargazers_count,
            forks: response.data.forks_count,
            issues: response.data.open_issues_count
        });

    } catch {
        res.status(500).json({message:"Error"});
    }

});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});