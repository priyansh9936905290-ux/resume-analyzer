require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { PDFParse } = require("pdf-parse");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Analysis = require("./models/Analysis");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "default_jwt_secret";

const auth = require("./middleware/auth");

// Connect to MongoDB
const mongoUri = process.env.MONGO_URI;
// Disable command buffering and set a fast timeout so it falls back to local database immediately
mongoose.set("bufferCommands", false);
if (mongoUri) {
  mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 })
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log("MongoDB connection error:", err));
} else {
  console.log("No MONGO_URI found in environment variables. Running without DB persistence.");
}

const localDb = require("./localDb");
const isConnected = () => mongoose.connection.readyState === 1;

// Helper to save analyses dynamically to MongoDB or LocalDB
const saveAnalysis = async (analysisText, resumeText, atsScore, userId) => {
  if (isConnected()) {
    try {
      return await Analysis.create({
        analysis: analysisText,
        resumeText,
        atsScore,
        userId,
      });
    } catch (e) {
      console.warn("MongoDB write failed, saving locally:", e.message);
      return localDb.createAnalysis({
        analysis: analysisText,
        resumeText,
        atsScore,
        userId,
      });
    }
  } else {
    return localDb.createAnalysis({
      analysis: analysisText,
      resumeText,
      atsScore,
      userId,
    });
  }
};

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const upload = multer({ dest: "uploads/" });

// Helper to extract ATS Score from AI text output using regexes
function extractAtsScore(text) {
  const regexes = [
    /(?:ats\s+)?score:?\s*\*?\*?\s*(\d{1,3})\s*\/\s*100/i,
    /(?:ats\s+)?score:?\s*\*?\*?\s*(\d{1,3})/i,
    /(\d{1,3})\s*\/\s*100/
  ];
  
  for (const regex of regexes) {
    const match = text.match(regex);
    if (match) {
      const score = parseInt(match[1], 10);
      if (score >= 0 && score <= 100) {
        return score;
      }
    }
  }
  return 70; // Fallback score
}

// Smart fallback local analysis generator if API key is invalid/missing
function generateMockAnalysis(text) {
  const lowercaseText = text.toLowerCase();
  
  // Detect skills
  const possibleSkills = [
    "javascript", "react", "node", "express", "mongodb", "python", "django", 
    "flask", "java", "spring boot", "c++", "sql", "git", "docker", "aws", 
    "html", "css", "typescript", "tailwind"
  ];
  
  const foundSkills = [];
  possibleSkills.forEach(skill => {
    if (lowercaseText.includes(skill)) {
      foundSkills.push(skill.toUpperCase());
    }
  });

  const missingSkills = possibleSkills
    .filter(skill => !lowercaseText.includes(skill))
    .slice(0, 4)
    .map(s => s.toUpperCase());

  // Calculate score based on keyword presence
  let score = 55; // Base score
  if (lowercaseText.includes("experience") || lowercaseText.includes("work")) score += 15;
  if (lowercaseText.includes("education") || lowercaseText.includes("university") || lowercaseText.includes("college")) score += 10;
  if (foundSkills.length > 5) score += 15;
  if (foundSkills.length > 10) score += 5;
  if (score > 98) score = 98; // Max score for mock

  return `### 📊 Resume Analysis (Demo Fallback Mode)

**ATS Score: ${score}/100**

---

### 🔍 Identified Skills
${foundSkills.length > 0 ? foundSkills.map(s => `- ${s}`).join("\n") : "- No common tech skills detected. Make sure to specify your technical stack!"}

---

### ⚠️ Missing Key Skills (Recommended to add)
${missingSkills.map(s => `- ${s}`).join("\n")}

---

### 📈 Resume Improvements
1. **Quantify achievements:** Try to use bullet points with metrics (e.g., "Improved load time by 30%" or "Led a team of 3 developers").
2. **Add Profile Summary:** Introduce a brief 2-3 sentence summary at the top outlining your career goals and key strengths.
3. **Check formatting:** Ensure you have distinct sections for Education, Experience, Projects, and Skills.

---

### 💡 Suggested Projects to Add
1. **Full-Stack Dashboard:** Build a React application connected to a Node/Express API with secure authentication.
2. **AI-Powered Search Engine:** Create a project that integrates with external APIs to query and filter datasets.`;
}

app.post("/upload", auth, upload.single("resume"), async (req, res) => {
  let tempFilePath = req.file?.path;
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const pdfBuffer = fs.readFileSync(tempFilePath);
    const parser = new PDFParse({ data: pdfBuffer });
    const data = await parser.getText();
    await parser.destroy();

    let analysis = "";
    const apiKey = process.env.GEMINI_API_KEY || "";

    if (apiKey.startsWith("sk-")) {
      // User provided an OpenAI Key! Call OpenAI Chat Completions API (using gpt-4o-mini)
      console.log("OpenAI API key detected. Calling GPT-4o-mini...");
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "user",
                content: `Analyze this resume and provide:
1. ATS Score out of 100
2. Missing Skills
3. Resume Improvements
4. Suggested Projects

Resume:
${data.text}`
              }
            ]
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error?.message || `OpenAI API returned status ${response.status}`);
        }

        const result = await response.json();
        analysis = result.choices[0].message.content;
        const atsScore = extractAtsScore(analysis);
        
        // Save to MongoDB or local storage
        await saveAnalysis(analysis, data.text, atsScore, req.user.userId);
      } catch (openAiError) {
        console.warn("OpenAI API call failed, falling back to local analysis:", openAiError.message);
        analysis = generateMockAnalysis(data.text);
        const atsScore = extractAtsScore(analysis);
        
        // Save fallback to MongoDB or local storage
        await saveAnalysis(analysis, data.text, atsScore, req.user.userId);
      }
    } else if (apiKey.startsWith("AIzaSy")) {
      // User provided a Google Gemini Key! Call Gemini API
      console.log("Google Gemini API key detected. Calling Gemini-1.5-Flash...");
      try {
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
        });

        const prompt = `
Analyze this resume and provide:
1. ATS Score out of 100
2. Missing Skills
3. Resume Improvements
4. Suggested Projects

Resume:
${data.text}
`;
        const result = await model.generateContent(prompt);
        analysis = result.response.text();
        const atsScore = extractAtsScore(analysis);
        
        // Save to MongoDB or local storage
        await saveAnalysis(analysis, data.text, atsScore, req.user.userId);
      } catch (geminiError) {
        console.warn("Gemini API call failed, falling back to local analysis:", geminiError.message);
        analysis = generateMockAnalysis(data.text);
        const atsScore = extractAtsScore(analysis);
        
        // Save fallback to MongoDB or local storage
        await saveAnalysis(analysis, data.text, atsScore, req.user.userId);
      }
    } else {
      console.log("No valid AI key found. Using fallback local analysis.");
      analysis = generateMockAnalysis(data.text);
      const atsScore = extractAtsScore(analysis);
      
      // Save fallback to MongoDB or local storage
      await saveAnalysis(analysis, data.text, atsScore, req.user.userId);
    }

    // Clean up uploaded file
    try {
      fs.unlinkSync(tempFilePath);
    } catch (err) {
      console.error("Failed to delete temp file:", err);
    }

    res.json({
      analysis,
    });
  } catch (error) {
    console.error(error);
    
    // Clean up uploaded file in case of error
    if (tempFilePath) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (err) {}
    }

    res.status(500).json({
      message: "Error parsing PDF",
    });
  }
});

// GET /history endpoint filtered by userId
app.get("/history", auth, async (req, res) => {
  try {
    const analyses = isConnected()
      ? await Analysis.find({ userId: req.user.userId }).sort({ createdAt: -1 })
      : localDb.findAnalysesByUserId(req.user.userId);

    res.json(analyses);
  } catch (error) {
    console.error("Failed to fetch history:", error);
    res.status(500).json({ message: "Error fetching history" });
  }
});

// POST /register endpoint
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = isConnected()
      ? await User.findOne({ email })
      : localDb.findUserByEmail(email);

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    if (isConnected()) {
      await User.create({
        name,
        email,
        password: hashedPassword,
      });
    } else {
      localDb.createUser({
        name,
        email,
        password: hashedPassword,
      });
    }

    res.json({
      message: "Registration successful",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

// POST /login endpoint
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = isConnected()
      ? await User.findOne({ email })
      : localDb.findUserByEmail(email);

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Create and sign JWT token (including user name)
    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

// POST /generate-interview endpoint to generate questions
app.post("/generate-interview", auth, async (req, res) => {
  try {
    const latestAnalysis = isConnected()
      ? await Analysis.findOne({ userId: req.user.userId }).sort({ createdAt: -1 })
      : localDb.findLatestAnalysisByUserId(req.user.userId);

    if (!latestAnalysis) {
      return res.status(400).json({ message: "Please upload a resume first before generating interview questions." });
    }

    const apiKey = process.env.GEMINI_API_KEY || "";
    const prompt = `
Based on this resume analysis, generate a list of 10 interview questions divided into:
- 5 Technical Questions
- 3 HR/Behavioral Questions
- 2 Project-specific Questions (based on their listed projects or experience)

Return the output EXACTLY in the following JSON format:
{
  "technical": ["question 1", "question 2", "question 3", "question 4", "question 5"],
  "hr": ["question 1", "question 2", "question 3"],
  "project": ["question 1", "question 2"]
}

Resume context/analysis:
${latestAnalysis.analysis}
`;

    let questionsText = "";

    try {
      if (apiKey.startsWith("sk-")) {
        // Call OpenAI
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [{ role: "user", content: prompt }]
          })
        });
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error?.message || `OpenAI status ${response.status}`);
        }
        const result = await response.json();
        questionsText = result.choices[0].message.content;
      } else if (apiKey.startsWith("AIzaSy")) {
        // Call Gemini
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        questionsText = result.response.text();
      } else {
        throw new Error("No valid API key provided");
      }
    } catch (apiError) {
      console.warn("AI Question Generation failed, falling back to local questions:", apiError.message);
      // Fallback local questions
      questionsText = JSON.stringify({
        technical: [
          "Explain the difference between let, const, and var in JavaScript.",
          "What is the Virtual DOM in React and how does it work?",
          "How do you handle asynchronous operations in Node.js?",
          "What is the difference between SQL and NoSQL databases?",
          "Explain the purpose of index in database query optimization."
        ],
        hr: [
          "Why do you want to join our team?",
          "Describe a time you faced a difficult technical challenge and how you resolved it.",
          "Where do you see yourself in five years?"
        ],
        project: [
          "Describe the architecture of the most complex project on your resume.",
          "What technologies did you choose for your projects and why (e.g. SQL vs MongoDB)?"
        ]
      });
    }

    const questions = JSON.parse(questionsText);
    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate interview questions" });
  }
});

// POST /evaluate-interview endpoint to evaluate mock interview responses
app.post("/evaluate-interview", auth, async (req, res) => {
  try {
    const { qaList } = req.body;
    if (!qaList || qaList.length === 0) {
      return res.status(400).json({ message: "No answers provided" });
    }

    const apiKey = process.env.GEMINI_API_KEY || "";
    const prompt = `
Evaluate the user's answers to these interview questions. Give them honest, professional feedback for each answer.

Questions and Answers:
${qaList.map((item, idx) => `Q${idx+1}: ${item.question}\nA: ${item.answer}`).join("\n\n")}

Return the output EXACTLY in the following JSON format:
{
  "score": "8/10",
  "generalFeedback": "An overall summary feedback...",
  "strengths": ["overall strength 1", "overall strength 2"],
  "weaknesses": ["overall weakness 1", "overall weakness 2"],
  "suggestions": ["overall suggestion 1", "overall suggestion 2"],
  "detailedFeedback": [
    {
      "question": "The text of question 1",
      "answer": "The text of answer 1",
      "score": "8/10",
      "evaluation": "A specific evaluation and feedback comment for this specific answer"
    }
  ]
}
`;

    let evaluationText = "";

    try {
      if (apiKey.startsWith("sk-")) {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [{ role: "user", content: prompt }]
          })
        });
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error?.message || `OpenAI status ${response.status}`);
        }
        const result = await response.json();
        evaluationText = result.choices[0].message.content;
      } else if (apiKey.startsWith("AIzaSy")) {
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        evaluationText = result.response.text();
      } else {
        throw new Error("No valid API key provided");
      }
    } catch (apiError) {
      console.warn("AI Mock Interview Evaluation failed, falling back to local scoring:", apiError.message);
      // Fallback local evaluation
      evaluationText = JSON.stringify({
        score: "7/10",
        generalFeedback: "Overall, you demonstrated good foundational knowledge, but some answers could benefit from more detailed explanations and specific metrics.",
        strengths: [
          "Good understanding of fundamental concepts.",
          "Clear explanation of project architectures."
        ],
        weaknesses: [
          "Some answers were brief and could use more technical detail.",
          "HR answers could be structured better using the STAR method."
        ],
        suggestions: [
          "Expand on specific React lifecycle or hook details in technical answers.",
          "Provide concrete metrics when describing your project outcomes."
        ],
        detailedFeedback: qaList.map(item => ({
          question: item.question,
          answer: item.answer,
          score: item.answer.length > 50 ? "8/10" : "6/10",
          evaluation: item.answer.length > 50 
            ? "Solid response. You addressed the core query with relevant technical keywords." 
            : "The answer is too brief. Try to elaborate on the concepts and provide real-world examples."
        }))
      });
    }

    const evaluation = JSON.parse(evaluationText);
    res.json(evaluation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to evaluate interview" });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});