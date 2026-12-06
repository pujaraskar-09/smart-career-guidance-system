package com.smartcareer.backend.service.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Component;

import com.smartcareer.backend.dto.career.CareerMatchResponseDto;
import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.dto.career.RoadmapStepDto;
import com.smartcareer.backend.dto.career.SkillGapItemDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Student;

@Component
public class ContextualFallbackLlmProvider {

    public String generateContextualResponse(StudentCareerContext ctx, String userMessage) {
        String msg = userMessage != null ? userMessage.toLowerCase(Locale.ROOT) : "";
        Student s = ctx.getStudent();
        Career c = ctx.getTargetCareer();
        SkillGapResponseDto gap = ctx.getSkillGap();
        Assessment a = ctx.getAssessment();
        List<CareerMatchResponseDto> recs = ctx.getRecommendations();
        List<RoadmapStepDto> roadmap = ctx.getRoadmap();
        List<LearningResourceDto> resources = ctx.getResources();

        String careerTitle = c != null ? c.getTitle() : "Software Engineering";
        String studentName = s != null && s.getName() != null ? s.getName() : "Student";

        // Check Domain Boundary: Out of domain queries (weather, sports, politics, etc.)
        if (isOutOfDomain(msg)) {
            return "I am your dedicated **AI Career Assistant**, focused on IT careers, technical skills, skill gap analysis, learning roadmaps, projects, and interview preparation.\n\n" +
                   "Please feel free to ask me any question about your target career (" + careerTitle + "), what technologies to learn next, or how to prepare for jobs!";
        }

        // 1. Marathi language queries or Marathi mixed
        if (isMarathiQuery(msg)) {
            return handleMarathiQuery(msg, ctx, careerTitle, studentName);
        }

        // 2. Career Suitability & Recommendation queries
        if (msg.contains("suitable") || msg.contains("which career") || msg.contains("recommend") || msg.contains("why was") || msg.contains("alternative")) {
            StringBuilder sb = new StringBuilder();
            if (recs != null && !recs.isEmpty()) {
                CareerMatchResponseDto top = recs.get(0);
                sb.append("### 🎯 Recommended Career: ").append(top.getTitle()).append(" (").append(top.getMatchPercentage()).append("% Match)\n\n");
                sb.append(top.getExplanation()).append("\n\n");

                if (recs.size() > 1) {
                    sb.append("**Top Alternatives for your profile:**\n");
                    for (int i = 1; i < Math.min(3, recs.size()); i++) {
                        CareerMatchResponseDto alt = recs.get(i);
                        sb.append("- **").append(alt.getTitle()).append("** (").append(alt.getMatchPercentage()).append("% Match)\n");
                    }
                    sb.append("\n");
                }
            } else {
                sb.append("To receive personalized career recommendations, make sure to take your **Career Assessment** and add your verified skills to your profile!\n\n");
            }

            if (c != null) {
                sb.append("Your current active target career is **").append(c.getTitle()).append("**. ")
                  .append(c.getWhatTheyDo() != null ? c.getWhatTheyDo() : "")
                  .append("\n\n**Typical Salary Spectrum:** ").append(c.getSalaryRange() != null ? c.getSalaryRange() : "Competitive industry pay");
            }
            return sb.toString();
        }

        // 3. Skill Gap & "What should I learn first" / "Which skills to improve"
        if (msg.contains("learn first") || msg.contains("skills should i improve") || msg.contains("skill gap") || msg.contains("missing skill") || msg.contains("which skills")) {
            StringBuilder sb = new StringBuilder();
            sb.append("### 📊 Skill Priority for ").append(careerTitle).append("\n\n");

            if (gap != null) {
                sb.append("Your current career readiness score is **").append(gap.getReadinessPercentage()).append("%**.\n\n");

                if (gap.getMissingSkills() != null && !gap.getMissingSkills().isEmpty()) {
                    SkillGapItemDto topMissing = gap.getMissingSkills().get(0);
                    sb.append("Based on your verified skills and target role, **").append(topMissing.getSkillName())
                      .append("** is your highest priority missing skill (").append(topMissing.getImportance()).append(" priority).\n\n");

                    sb.append("**High-Priority Gaps to Tackle:**\n");
                    for (SkillGapItemDto item : gap.getMissingSkills()) {
                        sb.append("- **").append(item.getSkillName()).append("** (").append(item.getSkillType())
                          .append(" • ").append(item.getImportance()).append(" Priority)\n");
                    }
                    sb.append("\n");
                }

                if (gap.getStrongSkills() != null && !gap.getStrongSkills().isEmpty()) {
                    List<String> strongNames = new ArrayList<>();
                    for (SkillGapItemDto item : gap.getStrongSkills()) strongNames.add(item.getSkillName());
                    sb.append("✅ **Already Strong:** You have already validated ").append(String.join(", ", strongNames)).append(".\n\n");
                }
            } else {
                sb.append("Focus on foundational languages like **Python**, **Java**, or **SQL**, accompanied by essential developer tools like **Git**.\n\n");
            }

            sb.append("**Recommended Next Action:** Complete the missing high-priority skills on your roadmap, then apply them in a hands-on project.");
            return sb.toString();
        }

        // 4. Tools, Technologies, Git & GitHub, Docker, Cloud
        if (msg.contains("git") || msg.contains("github") || msg.contains("docker") || msg.contains("tool") || msg.contains("cloud") || msg.contains("aws") || msg.contains("technology")) {
            StringBuilder sb = new StringBuilder();
            if (msg.contains("git") || msg.contains("github")) {
                sb.append("### 🛠️ Git vs GitHub in Your Career\n\n");
                sb.append("- **Git** is a command-line *Version Control System (VCS)* that tracks changes in your source code locally.\n");
                sb.append("- **GitHub** is a cloud-based *hosting platform* for Git repositories, collaboration, CI/CD, and showcasing your project portfolio to tech recruiters.\n\n");
                sb.append("**Do you need them for ").append(careerTitle).append("?**\n");
                sb.append("Yes, absolutely. 100% of modern IT engineering teams require Git for branch management, code reviews, and production deployments.");
                return sb.toString();
            }

            if (msg.contains("docker")) {
                sb.append("### 🐳 Is Docker Necessary for ").append(careerTitle).append("?\n\n");
                sb.append("**Docker** is a containerization engine that packages an application with all its libraries and dependencies so it runs identically across dev, staging, and cloud environments.\n\n");
                sb.append("- For **Backend, Full Stack, Cloud/DevOps, and ML Engineers**, Docker is highly recommended and widely expected in technical interviews.\n");
                sb.append("- Start by containerizing a simple backend app (e.g., Spring Boot or FastAPI with PostgreSQL) using a `Dockerfile` and `docker-compose.yml`.");
                return sb.toString();
            }

            sb.append("### 🛠️ Key Tools & Technologies for ").append(careerTitle).append("\n\n");
            sb.append("To excel in this role, prioritize mastering these categories:\n");
            sb.append("1. **Core Language & Framework**: Specific to your domain (e.g., Java/Spring Boot or Python/FastAPI or React).\n");
            sb.append("2. **Database**: Relational (PostgreSQL, MySQL) and NoSQL (MongoDB, Redis).\n");
            sb.append("3. **Developer Tools**: Git, GitHub, VS Code / IntelliJ, Postman for API testing.\n");
            sb.append("4. **Deployment**: Docker, CI/CD pipelines (GitHub Actions), and basic cloud services (AWS or GCP).");
            return sb.toString();
        }

        // 5. Roadmap queries
        if (msg.contains("roadmap") || msg.contains("what should i learn after") || msg.contains("next step") || msg.contains("phase")) {
            StringBuilder sb = new StringBuilder();
            sb.append("### 🗺️ Your Personalized 7-Phase Roadmap for ").append(careerTitle).append("\n\n");
            if (roadmap != null && !roadmap.isEmpty()) {
                RoadmapStepDto currentPhase = null;
                for (RoadmapStepDto step : roadmap) {
                    if (!"COMPLETED".equalsIgnoreCase(step.getStatus())) {
                        currentPhase = step;
                        break;
                    }
                }

                if (currentPhase != null) {
                    sb.append("📍 **Current Priority Phase: Phase ").append(currentPhase.getPhaseNumber()).append(" — ").append(currentPhase.getTitle()).append("**\n");
                    sb.append(currentPhase.getDescription()).append("\n\n");
                    sb.append("**Key Competencies in this Phase:**\n");
                    for (String comp : currentPhase.getSkillsCovered()) {
                        sb.append("- ").append(comp).append("\n");
                    }
                    if (currentPhase.getMilestoneProject() != null) {
                        sb.append("\n🎯 **Milestone Project:** ").append(currentPhase.getMilestoneProject()).append("\n");
                    }
                } else {
                    sb.append("🎉 All 7 curriculum phases have been validated! Focus on advanced interview prep and capstone deployment.\n");
                }
            } else {
                sb.append("Your 7-phase roadmap covers: **1. CS Foundations → 2. Core Programming → 3. Frameworks → 4. Tools → 5. Milestone Projects → 6. Cloud & CI/CD → 7. Interview Readiness**.");
            }
            return sb.toString();
        }

        // 6. Resources queries
        if (msg.contains("resource") || msg.contains("where should i learn") || msg.contains("course") || msg.contains("tutorial") || msg.contains("book")) {
            StringBuilder sb = new StringBuilder();
            sb.append("### 📖 Recommended Learning Resources for ").append(careerTitle).append("\n\n");
            if (resources != null && !resources.isEmpty()) {
                sb.append("Here are authentic, high-yield educational resources curated in your system:\n\n");
                for (int i = 0; i < Math.min(4, resources.size()); i++) {
                    LearningResourceDto res = resources.get(i);
                    sb.append("- **[").append(res.getTitle()).append("](").append(res.getUrl()).append(")**\n")
                      .append("  • Provider: ").append(res.getProvider()).append(" | Category: ").append(res.getCategory())
                      .append(" | Level: ").append(res.getDifficulty()).append("\n")
                      .append("  • ").append(res.getDescription()).append("\n");
                }
            } else {
                sb.append("We recommend starting with official documentation (e.g., [MDN Web Docs](https://developer.mozilla.org), [Spring.io](https://spring.io), or [Python.org](https://python.org)) and interactive practice on freeCodeCamp or LeetCode.");
            }
            return sb.toString();
        }

        // 7. Project Guidance
        if (msg.contains("project") || msg.contains("portfolio") || msg.contains("build")) {
            StringBuilder sb = new StringBuilder();
            sb.append("### 🚀 Recommended Projects for ").append(careerTitle).append("\n\n");
            sb.append("Recruiters evaluate technical problem-solving through clean, well-architected projects on GitHub:\n\n");
            sb.append("1. **Beginner Milestone:** Build a modular CLI or single-page CRUD application featuring clean separation of concerns and input validation.\n");
            sb.append("2. **Intermediate Milestone:** Build a full-stack system with JWT authentication, relational database (PostgreSQL), and RESTful API endpoints.\n");
            sb.append("3. **Advanced Capstone:** Add containerization (Docker), write unit tests (>80% coverage), configure a GitHub Actions CI pipeline, and deploy live to cloud.");
            return sb.toString();
        }

        // 8. Interview Preparation
        if (msg.contains("interview") || msg.contains("prepare") || msg.contains("hr") || msg.contains("questions")) {
            StringBuilder sb = new StringBuilder();
            sb.append("### 🎤 Interview Preparation for ").append(careerTitle).append("\n\n");
            sb.append("To stand out in technical and behavioral rounds:\n\n");
            sb.append("1. **Data Structures & Problem Solving:** Practice array manipulation, hash maps, binary trees, and SQL queries on LeetCode/HackerRank.\n");
            sb.append("2. **Core Technical Concepts:** Be prepared to explain OOP principles, database indexing/normalization, and RESTful API design.\n");
            sb.append("3. **System Architecture:** Understand the end-to-end data flow of your project (client → reverse proxy → backend API → database).\n");
            sb.append("4. **Behavioral (STAR Method):** Prepare structured stories detailing technical obstacles you encountered, how you debugged them, and what you learned.");
            return sb.toString();
        }

        // 9. General Career Advice fallback
        StringBuilder sb = new StringBuilder();
        sb.append("Hello ").append(studentName).append("! As your AI Career Assistant for **").append(careerTitle).append("**:\n\n");
        sb.append("- **Career Readiness:** ").append(gap != null ? gap.getReadinessPercentage() + "%" : "Ready to analyze").append("\n");
        if (gap != null && gap.getMissingSkills() != null && !gap.getMissingSkills().isEmpty()) {
            sb.append("- **Immediate Focus:** Master ").append(gap.getMissingSkills().get(0).getSkillName()).append(" to bridge your top skill gap.\n");
        }
        sb.append("- **Action Plan:** Progress through your 7-phase roadmap, build portfolio projects, and verify your skills with practical exercises.\n\n");
        sb.append("What specific aspect of your career preparation would you like to explore? (Skills, Roadmap, Resources, or Interview prep)");
        return sb.toString();
    }

    private boolean isMarathiQuery(String msg) {
        return msg.contains("मला") || msg.contains("आहे") || msg.contains("करावी") || msg.contains("शिकायला") ||
               msg.contains("फरक") || msg.contains("पुढचा") || msg.contains("कसे") || msg.contains("शकतो") ||
               msg.contains("आवश्यक") || msg.contains("माझ्या");
    }

    private String handleMarathiQuery(String msg, StudentCareerContext ctx, String careerTitle, String studentName) {
        if (msg.contains("coding") && msg.contains("mathematics")) {
            return "### 💡 Data Science आणि Mathematics बद्दल मार्गदर्शन\n\n" +
                   "जर तुम्हाला **Coding आवडते** पण **Mathematics कमकुवत** असेल, तरीही घाबरण्याचे कारण नाही:\n\n" +
                   "1. **Software Engineering / Full Stack Development:** येथे ॲडव्हान्स मॅथेमॅटिक्सची फारशी गरज नसते. लॉजिकल थिंकिंग आणि कोडिंग कौशल्ये पुरेशी असतात. तुमच्यासाठी हा पर्याय सर्वोत्तम असू शकतो.\n" +
                   "2. **Data Science / AI:** यासाठी बेसिक Statistics आणि Linear Algebra आवश्यक असतात. पण तुम्ही अप्लाइड पद्धतीने (Python लायब्ररीज जसे की Pandas, Scikit-learn वापरून) गणित शिकू शकता.\n\n" +
                   "**माझा सल्ला:** सुरुवातीला Full Stack Developer किंवा Data Analyst म्हणून सुरुवात करा, आणि सोबत बेसिक स्टॅटिस्टिक्स मजबूत करा!";
        }

        if (msg.contains("ai") && (msg.contains("शिकायला") || msg.contains("career"))) {
            return "### 🤖 AI मध्ये करिअर करण्यासाठी काय शिकावे?\n\n" +
                   "AI मध्ये करिअर करण्यासाठी पुढील क्रम फॉलो करा:\n\n" +
                   "1. **Python Programming:** Loops, Functions, OOPs संकल्पना.\n" +
                   "2. **Mathematics & Stats:** Descriptive Statistics, Probability, Matrices.\n" +
                   "3. **Data Libraries:** NumPy, Pandas, Matplotlib.\n" +
                   "4. **Machine Learning:** Scikit-learn, Regression, Classification.\n" +
                   "5. **Deep Learning & GenAI:** PyTorch, Hugging Face, LLMs, Prompt Engineering.\n\n" +
                   "तुमच्या रोडमॅपवर जाऊन तुम्ही स्टेप-बाय-स्टेप प्रोग्रेस पाहू शकता.";
        }

        if (msg.contains("git") && msg.contains("github")) {
            return "### 🛠️ Git आणि GitHub मधील फरक\n\n" +
                   "- **Git:** हे एक व्हर्जन कंट्रोल सॉफ्टवेअर आहे जे तुमच्या कॉम्प्युटरवर कोडमधील बदल ट्रॅक करते.\n" +
                   "- **GitHub:** ही एक क्लाउड वेबसाईट आहे जिथे तुम्ही Git रिपॉझिटरी सेव्ह करू शकता, इतरांसोबत प्रोजेक्ट शेअर करू शकता आणि टीममध्ये काम करू शकता.\n\n" +
                   "**IT करिअरसाठी दोन्ही आवश्यक आहेत का?**\n" +
                   "होय, कोणत्याही सॉफ्टवेअर किंवा AI कंपनीमध्ये Git आणि GitHub वापरणे बंधनकारक असते.";
        }

        if (msg.contains("पुढचा") || msg.contains("roadmap")) {
            return "### 🗺️ तुमच्या रोडमॅपमधील पुढील टप्पा\n\n" +
                   "तुमच्या सक्रिय करिअर (**" + careerTitle + "**) नुसार:\n" +
                   "- जर तुम्ही प्रोग्रॅमिंगची भाषा पूर्ण केली असेल, तर पुढील टप्पा **Frameworks आणि Tools** (जसे की Spring Boot / React / Docker) चा आहे.\n" +
                   "- कृपया रोडमॅप टॅब उघडून तुमचा सध्याचा प्रोग्रेस चेक करा!";
        }

        return "### 🎓 करिअर सहाय्यक\n\n" +
               "नमस्कार " + studentName + "! मी तुमचा करिअर गाईड आहे. तुमच्या **" + careerTitle + "** या ध्येयानुसार:\n" +
               "- तुमच्या प्रोफाइलमधील स्किल्स तपासा.\n" +
               "- स्किल गॅप भरून काढण्यासाठी योग्य कोर्सेस व प्रोजेक्ट्स पूर्ण करा.\n\n" +
               "तुम्हाला स्किल्स, रोडमॅप किंवा प्रोजेक्ट्सबद्दल काहीही विचारायचे असल्यास विचारू शकता!";
    }

    private boolean isOutOfDomain(String msg) {
        String[] outOfDomainKeywords = {
            "weather", "forecast", "cricket score", "ipl score", "movie review",
            "recipe", "cooking", "capital of", "president of", "prime minister",
            "joke", "horoscope", "astrology", "song lyrics"
        };
        for (String kw : outOfDomainKeywords) {
            if (msg.contains(kw)) return true;
        }
        return false;
    }
}
