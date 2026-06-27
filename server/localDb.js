const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "users-db.json");
const ANALYSES_FILE = path.join(__dirname, "analyses-db.json");

const readJson = (file) => {
  try {
    if (!fs.existsSync(file)) return [];
    const data = fs.readFileSync(file, "utf8");
    return JSON.parse(data || "[]");
  } catch (e) {
    console.error("LocalDB read error:", e);
    return [];
  }
};

const writeJson = (file, data) => {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("LocalDB write error:", e);
  }
};

module.exports = {
  findUserByEmail: (email) => {
    const users = readJson(USERS_FILE);
    return users.find(u => u.email === email);
  },
  createUser: (user) => {
    const users = readJson(USERS_FILE);
    const newUser = { _id: "local_" + Date.now().toString() + Math.random().toString(36).substr(2, 5), ...user };
    users.push(newUser);
    writeJson(USERS_FILE, users);
    return newUser;
  },
  createAnalysis: (analysis) => {
    const analyses = readJson(ANALYSES_FILE);
    const newAnalysis = {
      _id: "local_" + Date.now().toString() + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      ...analysis
    };
    analyses.push(newAnalysis);
    writeJson(ANALYSES_FILE, analyses);
    return newAnalysis;
  },
  findAnalysesByUserId: (userId) => {
    const analyses = readJson(ANALYSES_FILE);
    return analyses
      .filter(a => a.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  findLatestAnalysisByUserId: (userId) => {
    const analyses = readJson(ANALYSES_FILE);
    const userAnalyses = analyses.filter(a => a.userId === userId);
    if (userAnalyses.length === 0) return null;
    return userAnalyses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  }
};
