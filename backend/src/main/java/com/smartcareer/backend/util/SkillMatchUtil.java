package com.smartcareer.backend.util;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/**
 * Utility for normalizing and matching skill names accurately.
 * Prevents false substring matches (e.g., 'Java' matching 'JavaScript' or 'C' matching 'CSS')
 * while correctly mapping industry-standard synonyms and abbreviations (e.g., 'React' == 'React.js').
 */
public final class SkillMatchUtil {

    private static final Map<String, String> CANONICAL_MAP;

    static {
        Map<String, String> map = new HashMap<>();

        // Frontend & Web
        addEquivalence(map, "react", "react.js", "reactjs", "react js");
        addEquivalence(map, "node", "node.js", "nodejs", "node js");
        addEquivalence(map, "vue", "vue.js", "vuejs", "vue js");
        addEquivalence(map, "angular", "angular.js", "angularjs", "angular js");
        addEquivalence(map, "nextjs", "next.js", "next js");
        addEquivalence(map, "express", "express.js", "expressjs", "express js");
        addEquivalence(map, "javascript", "js", "vanilla js", "es6", "ecmascript");
        addEquivalence(map, "typescript", "ts");
        addEquivalence(map, "html", "html5");
        addEquivalence(map, "css", "css3");
        addEquivalence(map, "tailwind", "tailwind css", "tailwindcss");
        addEquivalence(map, "bootstrap", "bootstrap5", "bootstrap 5");

        // Backend & Programming Languages
        addEquivalence(map, "springboot", "spring boot", "spring-boot");
        addEquivalence(map, "spring", "spring framework");
        addEquivalence(map, "golang", "go programming", "go lang");
        addEquivalence(map, "csharp", "c#", "c sharp");
        addEquivalence(map, "cpp", "c++", "c plus plus");
        addEquivalence(map, "python", "python3", "python 3", "py");
        addEquivalence(map, "django", "django framework");
        addEquivalence(map, "flask", "flask framework");
        addEquivalence(map, "dotnet", ".net", ".net core", "dotnet core");

        // Databases
        addEquivalence(map, "postgres", "postgresql", "postgres sql");
        addEquivalence(map, "mongo", "mongodb", "mongo db");
        addEquivalence(map, "mysql", "my sql");
        addEquivalence(map, "mssql", "sql server", "ms sql", "microsoft sql server");

        // DevOps, Cloud & Tools
        addEquivalence(map, "k8s", "kubernetes");
        addEquivalence(map, "docker", "docker container", "docker containers");
        addEquivalence(map, "cicd", "ci/cd", "continuous integration", "ci cd");
        addEquivalence(map, "aws", "amazon web services");
        addEquivalence(map, "gcp", "google cloud platform", "google cloud");
        addEquivalence(map, "azure", "microsoft azure");
        addEquivalence(map, "git", "git vcs", "version control");

        // Architecture & AI / Data
        addEquivalence(map, "rest", "rest api", "restful api", "rest apis", "restful apis");
        addEquivalence(map, "graphql", "graph ql");
        addEquivalence(map, "ml", "machine learning");
        addEquivalence(map, "ai", "artificial intelligence");
        addEquivalence(map, "nlp", "natural language processing");

        CANONICAL_MAP = Collections.unmodifiableMap(map);
    }

    private SkillMatchUtil() {
    }

    private static void addEquivalence(Map<String, String> map, String canonical, String... aliases) {
        String canonLower = canonical.toLowerCase();
        map.put(canonLower, canonLower);
        for (String alias : aliases) {
            map.put(alias.toLowerCase(), canonLower);
        }
    }

    /**
     * Canonicalizes a skill name for robust equality comparison.
     */
    public static String canonicalize(String skill) {
        if (skill == null) return "";
        String s = skill.trim().toLowerCase();
        if (s.isEmpty()) return "";

        // Direct lookup
        if (CANONICAL_MAP.containsKey(s)) {
            return CANONICAL_MAP.get(s);
        }

        // Clean punctuation like dots, dashes, extra spaces (preserve + and #)
        String cleaned = s.replaceAll("[._\\-\\s]+", " ").trim();
        if (CANONICAL_MAP.containsKey(cleaned)) {
            return CANONICAL_MAP.get(cleaned);
        }

        // Check trailing 'js' (e.g. 'reactjs' -> 'react')
        if (cleaned.endsWith("js") && cleaned.length() > 4) {
            String withoutJs = cleaned.substring(0, cleaned.length() - 2).trim();
            if (CANONICAL_MAP.containsKey(withoutJs)) {
                return CANONICAL_MAP.get(withoutJs);
            }
        }

        return cleaned;
    }

    /**
     * Checks whether two skill names represent the same technology.
     * Prevents false positive substring matches (e.g., 'java' != 'javascript').
     */
    public static boolean isMatch(String skill1, String skill2) {
        if (skill1 == null || skill2 == null) return false;
        String s1 = skill1.trim().toLowerCase();
        String s2 = skill2.trim().toLowerCase();
        if (s1.equals(s2)) return true;

        String c1 = canonicalize(s1);
        String c2 = canonicalize(s2);

        return !c1.isEmpty() && c1.equals(c2);
    }
}
