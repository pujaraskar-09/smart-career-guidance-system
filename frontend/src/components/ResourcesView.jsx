import React, { useState, useEffect, useMemo } from 'react';
import { getApiBaseUrl } from '../config';

export default function ResourcesView({
  studentId,
  token,
  selectedCareerId,
  filterSkill,
  onClearSkillFilter
}) {
  const [activeCategory, setActiveCategory] = useState('ALL'); // 'ALL' | 'PRACTICE' | 'YOUTUBE' | 'COURSES' | 'PLATFORMS'
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState(filterSkill || 'ALL');
  const [pricingFilter, setPricingFilter] = useState('ALL'); // 'ALL' | 'Free' | 'Freemium'
  const [searchQuery, setSearchQuery] = useState('');

  // Target Career & Skill Gap states
  const [currentCareerId, setCurrentCareerId] = useState(selectedCareerId || localStorage.getItem('selectedCareerId') || '');
  const [careerDetail, setCareerDetail] = useState(null);
  const [skillGapData, setSkillGapData] = useState(null);
  const [filterGapOnly, setFilterGapOnly] = useState(false);

  // Sync prop changes for filterSkill
  useEffect(() => {
    if (filterSkill) {
      setSkillFilter(filterSkill);
    }
  }, [filterSkill]);

  // Sync prop changes for selectedCareerId
  useEffect(() => {
    if (selectedCareerId) {
      setCurrentCareerId(selectedCareerId);
    }
  }, [selectedCareerId]);

  // Fetch Career Detail and Skill Gap when currentCareerId is present
  useEffect(() => {
    if (!currentCareerId) return;

    let isMounted = true;
    const fetchCareerAndGap = async () => {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      try {
        const careerRes = await fetch(`${getApiBaseUrl()}/api/careers/${currentCareerId}`, { headers });
        if (careerRes.ok && isMounted) {
          const cData = await careerRes.json();
          setCareerDetail(cData);
        }
      } catch (err) {
        console.warn('Could not fetch career details in ResourcesView:', err);
      }

      if (studentId) {
        try {
          const gapRes = await fetch(`${getApiBaseUrl()}/api/skill-gap/detailed/${studentId}/${currentCareerId}`, { headers });
          if (gapRes.ok && isMounted) {
            const gData = await gapRes.json();
            setSkillGapData(gData);
          }
        } catch (err) {
          console.warn('Could not fetch skill gap in ResourcesView:', err);
        }
      }
    };

    fetchCareerAndGap();
    return () => { isMounted = false; };
  }, [currentCareerId, studentId, token]);

  // =========================================================================
  // 100% REAL, VERIFIED CURATED RESOURCES ORGANIZED INTO 4 CLEAR CATEGORIES
  // =========================================================================
  const CURATED_RESOURCES = useMemo(() => [
    // -----------------------------------------------------------------------
    // CATEGORY A: CODING & PROBLEM-SOLVING PRACTICE
    // -----------------------------------------------------------------------
    {
      id: 'prac-leetcode-top150',
      name: 'LeetCode — Top Interview 150',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Data Structures & Algorithms',
      skill: 'DSA',
      description: 'Practice 150 essential coding interview problems covering arrays, two-pointers, trees, and dynamic programming.',
      pricingLabel: '✓ Free Practice',
      pricingType: 'free',
      url: 'https://leetcode.com/studyplan/top-interview-150/'
    },
    {
      id: 'prac-leetcode-sql50',
      name: 'LeetCode — Top SQL 50',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'SQL & Databases',
      skill: 'SQL',
      description: 'Solve 50 real-world SQL challenges covering joins, subqueries, aggregates, and window functions.',
      pricingLabel: '✓ Free Practice',
      pricingType: 'free',
      url: 'https://leetcode.com/studyplan/top-sql-50/'
    },
    {
      id: 'prac-gfg-portal',
      name: 'GeeksforGeeks — DSA Practice Portal',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Data Structures & Algorithms',
      skill: 'DSA',
      description: 'Solve topic-wise coding challenges, problem of the day, and company-specific interview archives.',
      pricingLabel: '✓ 100% Free',
      pricingType: 'free',
      url: 'https://practice.geeksforgeeks.org/'
    },
    {
      id: 'prac-hr-algo',
      name: 'HackerRank — Problem Solving & Algorithms',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Data Structures & Algorithms',
      skill: 'DSA',
      description: 'Earn skill verification badges solving problems in recursion, sorting, search algorithms, and logic.',
      pricingLabel: '✓ 100% Free',
      pricingType: 'free',
      url: 'https://www.hackerrank.com/domains/algorithms'
    },
    {
      id: 'prac-hr-python',
      name: 'HackerRank — Python Practice Track',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Python, Java, C & C++',
      skill: 'Python',
      description: 'Solve modular Python challenges: data types, comprehensions, regex, and built-in standard libraries.',
      pricingLabel: '✓ 100% Free',
      pricingType: 'free',
      url: 'https://www.hackerrank.com/domains/python'
    },
    {
      id: 'prac-hr-sql',
      name: 'HackerRank — SQL Practice Domain',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'SQL & Databases',
      skill: 'SQL',
      description: 'Execute queries against live database instances to practice aggregation, joins, and data retrieval.',
      pricingLabel: '✓ 100% Free',
      pricingType: 'free',
      url: 'https://www.hackerrank.com/domains/sql'
    },
    {
      id: 'prac-hr-java',
      name: 'HackerRank — Java Practice Domain',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Python, Java, C & C++',
      skill: 'Java',
      description: 'Solve core Java challenges covering OOP, inheritance, interfaces, exception handling, and collections.',
      pricingLabel: '✓ 100% Free',
      pricingType: 'free',
      url: 'https://www.hackerrank.com/domains/java'
    },
    {
      id: 'prac-fcc-js',
      name: 'freeCodeCamp — JavaScript Algorithms',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'JavaScript',
      description: 'Master JavaScript programming fundamentals, ES6+ features, functional programming, and coding tasks.',
      pricingLabel: '✓ 100% Free',
      pricingType: 'free',
      url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/'
    },
    {
      id: 'prac-portswigger',
      name: 'PortSwigger — Web Security Academy Labs',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Cybersecurity & Networking',
      skill: 'Web Security',
      description: 'Free interactive browser labs covering SQL injection, XSS, CSRF, and API vulnerability exploitation.',
      pricingLabel: '✓ 100% Free Labs',
      pricingType: 'free',
      url: 'https://portswigger.net/web-security'
    },
    {
      id: 'prac-tryhackme',
      name: 'TryHackMe — Pre-Security Path',
      category: 'PRACTICE',
      categoryLabel: 'Practice',
      typeLabel: 'Practice',
      subject: 'Cybersecurity & Networking',
      skill: 'Cybersecurity',
      description: 'Hands-on browser rooms covering network fundamentals, Linux terminal, cryptography, and defense.',
      pricingLabel: '✓ Free Practice Rooms',
      pricingType: 'free',
      url: 'https://tryhackme.com/path/outline/pre-security'
    },

    // -----------------------------------------------------------------------
    // CATEGORY B: YOUTUBE VIDEO TUTORIALS
    // -----------------------------------------------------------------------
    {
      id: 'yt-py',
      name: 'freeCodeCamp — Python Full Course for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Python, Java, C & C++',
      skill: 'Python',
      description: '4.5-hour complete tutorial covering Python variables, loops, lists, dictionaries, and functions.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=rfscVS0vtbw'
    },
    {
      id: 'yt-java',
      name: 'freeCodeCamp — Java Full Course for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Python, Java, C & C++',
      skill: 'Java',
      description: '9.5-hour in-depth Java tutorial from syntax and OOP concepts to collections, streams, and file I/O.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=A74TOX803D0'
    },
    {
      id: 'yt-react',
      name: 'freeCodeCamp — React Course: Beginner to Advanced',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'React',
      description: '12-hour video tutorial building modern single-page apps with React components, hooks, and context.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=bMknfKXIFA8'
    },
    {
      id: 'yt-html',
      name: 'freeCodeCamp — HTML & CSS Full Course',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'HTML/CSS',
      description: '11-hour structured video tutorial covering responsive layout, Flexbox, CSS Grid, and modern design.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=mU6anWqZJcc'
    },
    {
      id: 'yt-cpp',
      name: 'freeCodeCamp — C++ Tutorial for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Python, Java, C & C++',
      skill: 'C++',
      description: '4-hour video tutorial covering C++ syntax, pointers, memory management, classes, and templates.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=vLnPwxZdW4Y'
    },
    {
      id: 'yt-c',
      name: 'freeCodeCamp — C Programming Tutorial for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Python, Java, C & C++',
      skill: 'C',
      description: '4-hour video course on C syntax, pointers, memory addressing, arrays, and standard libraries.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=KJgsSFOSQv0'
    },
    {
      id: 'yt-dsa',
      name: 'freeCodeCamp — Algorithms & Data Structures',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Data Structures & Algorithms',
      skill: 'DSA',
      description: '5.5-hour deep dive into arrays, linked lists, trees, graphs, sorting, and Big-O runtime analysis.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=8hly31xKli0'
    },
    {
      id: 'yt-sql',
      name: 'freeCodeCamp — SQL Database Course for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'SQL & Databases',
      skill: 'SQL',
      description: '4.5-hour relational database course covering schema design, CRUD, joins, and aggregate queries.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY'
    },
    {
      id: 'yt-spring',
      name: 'freeCodeCamp — Spring Boot Tutorial for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Python, Java, C & C++',
      skill: 'Spring Boot',
      description: '2-hour end-to-end tutorial covering Spring Boot architecture, dependency injection, and REST APIs.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=9SGDpanrc8U'
    },
    {
      id: 'yt-ds',
      name: 'freeCodeCamp — Data Science for Beginners',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Data Science, AI & ML',
      skill: 'Data Science',
      description: '6-hour video guide covering data science workflow, exploratory analysis, statistics, and modeling.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=ua-CiDNNj30'
    },
    {
      id: 'yt-aws',
      name: 'freeCodeCamp — AWS Cloud Practitioner Full Course',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'Cloud Computing',
      skill: 'AWS',
      description: '13-hour video course covering cloud infrastructure, virtualization, VPC networking, and storage.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=SOTamWNgDKc'
    },
    {
      id: 'yt-devops',
      name: 'freeCodeCamp — DevOps Engineering Full Course',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'DevOps',
      skill: 'DevOps',
      description: '3-hour video guide to CI/CD pipelines, container orchestration, infrastructure as code, and deploy.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=j5Zsa_eOXeY'
    },
    {
      id: 'yt-git',
      name: 'freeCodeCamp — Git & GitHub Crash Course',
      category: 'YOUTUBE',
      categoryLabel: 'Video Tutorial',
      typeLabel: 'YouTube',
      subject: 'DevOps',
      skill: 'Git',
      description: '1-hour fast-paced tutorial on Git branching, commits, pull requests, and collaborative workflows.',
      pricingLabel: '✓ 100% Free Video',
      pricingType: 'free',
      url: 'https://www.youtube.com/watch?v=RGOj5yH7evk'
    },

    // -----------------------------------------------------------------------
    // CATEGORY C: STRUCTURED COURSES — COURSERA (VERIFIED FREE AUDIT ACCESS ONLY)
    // -----------------------------------------------------------------------
    {
      id: 'coursera-python',
      name: 'Coursera — Programming for Everybody (Python)',
      category: 'COURSES',
      categoryLabel: 'Free Audit Course',
      typeLabel: 'Free Course',
      subject: 'Python, Java, C & C++',
      skill: 'Python',
      description: 'University course covering Python fundamentals. All video lectures and readings free to audit.',
      pricingLabel: '⚡ Free to Audit (Cert Paid)',
      pricingType: 'freemium',
      url: 'https://www.coursera.org/learn/python'
    },
    {
      id: 'coursera-ml',
      name: 'Coursera — Supervised Machine Learning',
      category: 'COURSES',
      categoryLabel: 'Free Audit Course',
      typeLabel: 'Free Course',
      subject: 'Data Science, AI & ML',
      skill: 'Machine Learning',
      description: 'Stanford & DeepLearning.AI course on linear regression, classification, and neural nets. All lectures free to audit.',
      pricingLabel: '⚡ Free to Audit (Cert Paid)',
      pricingType: 'freemium',
      url: 'https://www.coursera.org/learn/machine-learning'
    },
    {
      id: 'coursera-web',
      name: 'Coursera — HTML, CSS, and Javascript for Web Developers',
      category: 'COURSES',
      categoryLabel: 'Free Audit Course',
      typeLabel: 'Free Course',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'HTML/CSS',
      description: 'Johns Hopkins University course on responsive web design and JavaScript basics. All lectures free to audit.',
      pricingLabel: '⚡ Free to Audit (Cert Paid)',
      pricingType: 'freemium',
      url: 'https://www.coursera.org/learn/html-css-javascript-for-web-developers'
    },
    {
      id: 'coursera-sql',
      name: 'Coursera — SQL for Data Science',
      category: 'COURSES',
      categoryLabel: 'Free Audit Course',
      typeLabel: 'Free Course',
      subject: 'SQL & Databases',
      skill: 'SQL',
      description: 'UC Davis course covering relational queries, filtering, sorting, joins, and aggregates. Free to audit.',
      pricingLabel: '⚡ Free to Audit (Cert Paid)',
      pricingType: 'freemium',
      url: 'https://www.coursera.org/learn/sql-for-data-science'
    },
    {
      id: 'coursera-ibm-web',
      name: 'Coursera — Introduction to Web Development (IBM)',
      category: 'COURSES',
      categoryLabel: 'Free Audit Course',
      typeLabel: 'Free Course',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'Frontend',
      description: 'IBM developer course on responsive web interfaces, DOM manipulation, and modern web apps. Free to audit.',
      pricingLabel: '⚡ Free to Audit (Cert Paid)',
      pricingType: 'freemium',
      url: 'https://www.coursera.org/learn/introduction-to-web-development-with-html-css-javascript'
    },

    // -----------------------------------------------------------------------
    // CATEGORY D: SUBJECT TUTORIALS & DOCUMENTATION (W3Schools, GFG, Official Docs)
    // -----------------------------------------------------------------------
    {
      id: 'w3-py',
      name: 'W3Schools — Python Tutorial & Online Sandbox',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Python, Java, C & C++',
      skill: 'Python',
      description: 'Beginner-friendly Python tutorial with live in-browser compiler, code examples, and practice exercises.',
      pricingLabel: '✓ 100% Free Tutorial',
      pricingType: 'free',
      url: 'https://www.w3schools.com/python/'
    },
    {
      id: 'w3-sql',
      name: 'W3Schools — SQL Tutorial & Database Sandbox',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'SQL & Databases',
      skill: 'SQL',
      description: 'Interactive SQL tutorial with live query execution against sample relational database tables.',
      pricingLabel: '✓ 100% Free Tutorial',
      pricingType: 'free',
      url: 'https://www.w3schools.com/sql/'
    },
    {
      id: 'w3-html',
      name: 'W3Schools — HTML & CSS Tutorials',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'HTML/CSS',
      description: 'Hands-on web development notes, interactive editors, color pickers, and responsive CSS guides.',
      pricingLabel: '✓ 100% Free Tutorial',
      pricingType: 'free',
      url: 'https://www.w3schools.com/html/'
    },
    {
      id: 'w3-js',
      name: 'W3Schools — JavaScript Tutorial',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'JavaScript',
      description: 'Step-by-step clientside JavaScript guide with live editor examples covering DOM, functions, and events.',
      pricingLabel: '✓ 100% Free Tutorial',
      pricingType: 'free',
      url: 'https://www.w3schools.com/js/'
    },
    {
      id: 'w3-java',
      name: 'W3Schools — Java Tutorial',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Python, Java, C & C++',
      skill: 'Java',
      description: 'Beginner-friendly Java tutorial covering syntax, methods, OOP classes, and live code examples.',
      pricingLabel: '✓ 100% Free Tutorial',
      pricingType: 'free',
      url: 'https://www.w3schools.com/java/'
    },
    {
      id: 'gfg-cs',
      name: 'GeeksforGeeks — Computer Science Tutorials',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Data Structures & Algorithms',
      skill: 'DSA',
      description: 'In-depth computer science tutorials covering algorithms, data structures, DBMS, OS, and networking.',
      pricingLabel: '✓ 100% Free Tutorial',
      pricingType: 'free',
      url: 'https://www.geeksforgeeks.org/'
    },
    {
      id: 'doc-react',
      name: 'React.dev — Official Documentation & Tutorial',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'React',
      description: 'The authoritative interactive React documentation covering component hierarchy, state, and hooks.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://react.dev/learn'
    },
    {
      id: 'doc-python',
      name: 'Python.org — Official Python 3 Tutorial',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Python, Java, C & C++',
      skill: 'Python',
      description: 'Authoritative guide from the Python Software Foundation covering syntax, modules, and standard library.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://docs.python.org/3/tutorial/'
    },
    {
      id: 'doc-java',
      name: 'Oracle Dev.java — Official Java Tutorials',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Python, Java, C & C++',
      skill: 'Java',
      description: 'Official Oracle developer portal covering object-oriented programming, streams, and modern Java features.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://dev.java/learn/'
    },
    {
      id: 'doc-postgres',
      name: 'PostgreSQL.org — Official Documentation',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'SQL & Databases',
      skill: 'SQL',
      description: 'Official PostgreSQL manual covering relational tables, SQL queries, joins, aggregates, and indexing.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://www.postgresql.org/docs/current/tutorial.html'
    },
    {
      id: 'doc-docker',
      name: 'Docker Docs — Official Get Started Guide',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'DevOps',
      skill: 'Docker',
      description: 'Official hands-on guide explaining containerization, Dockerfiles, images, containers, and Compose.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://docs.docker.com/get-started/'
    },
    {
      id: 'doc-git',
      name: 'Git SCM — Pro Git Book',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'DevOps',
      skill: 'Git',
      description: 'Complete official book on Git version control: branching strategies, merging, remotes, and workflows.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://git-scm.com/book/en/v2'
    },
    {
      id: 'doc-linux',
      name: 'Linux Journey — Grasshopper to Guru',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'DevOps',
      skill: 'Linux',
      description: 'Interactive guide covering command line basics, navigation, permissions, and process management.',
      pricingLabel: '✓ 100% Free Guide',
      pricingType: 'free',
      url: 'https://linuxjourney.com/'
    },
    {
      id: 'doc-spring',
      name: 'Spring.io — Spring Boot Official Guides',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Python, Java, C & C++',
      skill: 'Spring Boot',
      description: 'Official step-by-step guides to building production-ready REST APIs and microservices with Spring Boot.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://spring.io/quickstart'
    },
    {
      id: 'doc-aws',
      name: 'AWS Skill Builder — Cloud Practitioner Training',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Cloud Computing',
      skill: 'AWS',
      description: 'Official digital training on fundamental AWS cloud concepts, core services (EC2, S3), and architecture.',
      pricingLabel: '✓ Official Free Training',
      pricingType: 'free',
      url: 'https://explore.skillbuilder.aws/learn'
    },
    {
      id: 'doc-azure',
      name: 'Microsoft Learn — Azure Fundamentals (AZ-900)',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Cloud Computing',
      skill: 'Azure',
      description: 'Official interactive learning modules covering Azure cloud concepts, architecture, and compute.',
      pricingLabel: '✓ Official Free Modules',
      pricingType: 'free',
      url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-az-900/'
    },
    {
      id: 'doc-owasp',
      name: 'OWASP Foundation — Top 10 Security Risks',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Cybersecurity & Networking',
      skill: 'Cybersecurity',
      description: 'Globally recognized standard awareness document describing the top 10 web application vulnerabilities.',
      pricingLabel: '✓ Official Free Guidelines',
      pricingType: 'free',
      url: 'https://owasp.org/www-project-top-ten/'
    },
    {
      id: 'doc-cisco',
      name: 'Cisco Skills for All — Networking Basics',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'Cybersecurity & Networking',
      skill: 'Networking',
      description: 'Official foundational Cisco course on network protocols, IP addressing, subnets, routers, and switches.',
      pricingLabel: '✓ Official Free Course',
      pricingType: 'free',
      url: 'https://skillsforall.com/course/networking-basics'
    },
    {
      id: 'doc-mdn-html',
      name: 'MDN Web Docs — Structuring the Web with HTML',
      category: 'PLATFORMS',
      categoryLabel: 'Documentation',
      typeLabel: 'Documentation',
      subject: 'HTML, CSS, JavaScript & React',
      skill: 'HTML/CSS',
      description: 'Authoritative reference guide covering semantic HTML tags, document structure, and accessibility.',
      pricingLabel: '✓ Official Free Docs',
      pricingType: 'free',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content'
    }
  ], []);

  // Canonical subject list for filter dropdown
  const SUBJECTS_LIST = [
    'ALL',
    'HTML, CSS, JavaScript & React',
    'Python, Java, C & C++',
    'Data Structures & Algorithms',
    'Data Science, AI & ML',
    'SQL & Databases',
    'Cloud Computing',
    'DevOps',
    'Cybersecurity & Networking'
  ];

  // Distinct skills for filter dropdown
  const uniqueSkills = useMemo(() => {
    const set = new Set(CURATED_RESOURCES.map((r) => r.skill));
    return Array.from(set).sort();
  }, [CURATED_RESOURCES]);

  // Skill Gap chips if target career & student assessment data exists
  const skillGapList = useMemo(() => {
    if (!skillGapData) return [];
    const list = [];
    if (skillGapData.missingSkills) {
      skillGapData.missingSkills.forEach((s) => {
        list.push({ name: s.skillName, type: 'MISSING', label: `${s.skillName} (Missing)` });
      });
    }
    if (skillGapData.improveSkills) {
      skillGapData.improveSkills.forEach((s) => {
        list.push({ name: s.skillName, type: 'IMPROVE', label: `${s.skillName} (Needs Practice)` });
      });
    }
    return list;
  }, [skillGapData]);

  // Filtering logic
  const filteredResources = useMemo(() => {
    return CURATED_RESOURCES.filter((r) => {
      // 1. Category tab filter
      if (activeCategory !== 'ALL' && r.category !== activeCategory) return false;

      // 2. Subject filter
      if (selectedSubject !== 'ALL' && r.subject !== selectedSubject) return false;

      // 3. Skill filter
      if (skillFilter !== 'ALL') {
        const q = skillFilter.toLowerCase().trim();
        const matchSkill = r.skill.toLowerCase().includes(q) || q.includes(r.skill.toLowerCase());
        const matchName = (r.name || '').toLowerCase().includes(q);
        const matchDesc = r.description.toLowerCase().includes(q);
        if (!matchSkill && !matchName && !matchDesc) return false;
      }

      // 4. Target Career Gap only toggle
      if (filterGapOnly && skillGapList.length > 0) {
        const gapNames = skillGapList.map((g) => g.name.toLowerCase());
        const matchesAnyGap = gapNames.some((gn) =>
          r.skill.toLowerCase().includes(gn) || gn.includes(r.skill.toLowerCase()) || (r.name || '').toLowerCase().includes(gn)
        );
        if (!matchesAnyGap) return false;
      }

      // 5. Pricing filter
      if (pricingFilter !== 'ALL') {
        if (pricingFilter === 'Free' && r.pricingType !== 'free') return false;
        if (pricingFilter === 'Freemium' && r.pricingType !== 'freemium') return false;
      }

      // 6. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (r.name || '').toLowerCase().includes(q);
        const matchDesc = r.description.toLowerCase().includes(q);
        const matchSkill = r.skill.toLowerCase().includes(q);
        const matchSubject = r.subject.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchSkill && !matchSubject) return false;
      }

      return true;
    });
  }, [CURATED_RESOURCES, activeCategory, selectedSubject, skillFilter, filterGapOnly, skillGapList, pricingFilter, searchQuery]);

  // Category metadata
  const CATEGORY_META = {
    PRACTICE: {
      title: '⚡ Coding & Problem-Solving Practice',
      subtitle: 'Hands-on practice on LeetCode, HackerRank, GeeksforGeeks, and interactive security labs.'
    },
    YOUTUBE: {
      title: '📺 YouTube Video Tutorials',
      subtitle: 'Verified full-length courses and tutorial tracks from reputable educational channels.'
    },
    COURSES: {
      title: '🎓 Structured Courses — Coursera (Free Access Only)',
      subtitle: 'Individual university courses with verified free audit access to video lectures, readings, and course materials.',
      disclosure: '💡 Coursera Free Audit Notice: All individual Coursera courses listed here offer 100% free access to video lectures, reading materials, and un-graded quizzes via the "Audit Course" option. Graded assignments and completion certificates are optional and paid.'
    },
    PLATFORMS: {
      title: '🌐 Subject Tutorials & Documentation',
      subtitle: 'Interactive tutorials on W3Schools, computer science guides on GeeksforGeeks, and official technology documentation.'
    },
  };

  // Grouping for 'ALL' view
  const groupedSections = useMemo(() => {
    if (activeCategory !== 'ALL') {
      return [{ key: activeCategory, ...CATEGORY_META[activeCategory], items: filteredResources }];
    }
    return [
      { key: 'PRACTICE', ...CATEGORY_META.PRACTICE, items: filteredResources.filter((r) => r.category === 'PRACTICE') },
      { key: 'YOUTUBE', ...CATEGORY_META.YOUTUBE, items: filteredResources.filter((r) => r.category === 'YOUTUBE') },
      { key: 'COURSES', ...CATEGORY_META.COURSES, items: filteredResources.filter((r) => r.category === 'COURSES') },
      { key: 'PLATFORMS', ...CATEGORY_META.PLATFORMS, items: filteredResources.filter((r) => r.category === 'PLATFORMS') },
    ];
  }, [activeCategory, filteredResources]);

  return (
    <div className="resources-page-container module-container">
      {/* 1. PAGE HEADER */}
      <div className="module-header-banner">
        <div>
          <div className="progress-header-badge">CURATED LEARNING HUB</div>
          <h2 className="module-title">📖 Learning Resources</h2>
          <p className="module-subtitle">
            Curated coding practice, video tutorials, free-access structured courses, and official documentation matched to college student career goals.
          </p>
        </div>
      </div>

      {/* 2. TARGET CAREER & SKILL GAP CONTEXT BANNER */}
      {careerDetail && (
        <div className="target-career-status-banner" style={{
          background: 'linear-gradient(135deg, #fdf2f6 0%, #fce7f3 100%)',
          border: '1px solid #fbcfe8',
          borderRadius: '12px',
          padding: '16px 20px',
          marginTop: '16px',
          marginBottom: '16px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px' }}>🎯</span>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#89003b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Active Target Career Preparation
              </span>
            </div>
            <h4 style={{ margin: '4px 0 0 0', fontSize: '16px', fontWeight: '800', color: '#1e293b' }}>
              {careerDetail.title || careerDetail.name}
            </h4>
            {skillGapList.length > 0 && (
              <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Identified Skill Gaps:</span>
                {skillGapList.map((gap) => (
                  <button
                    key={gap.name}
                    type="button"
                    onClick={() => {
                      setSkillFilter(gap.name);
                      setFilterGapOnly(false);
                    }}
                    style={{
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      border: skillFilter.toLowerCase() === gap.name.toLowerCase() ? '1px solid #89003b' : '1px solid #cbd5e1',
                      background: skillFilter.toLowerCase() === gap.name.toLowerCase() ? '#89003b' : '#ffffff',
                      color: skillFilter.toLowerCase() === gap.name.toLowerCase() ? '#ffffff' : (gap.type === 'MISSING' ? '#be123c' : '#c2410c'),
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title={`Filter learning resources for ${gap.name}`}
                  >
                    {gap.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {skillGapList.length > 0 && (
              <button
                type="button"
                className={`btn btn-sm ${filterGapOnly ? 'btn-primary' : 'btn-outline'}`}
                style={{ fontSize: '12px', padding: '6px 14px' }}
                onClick={() => setFilterGapOnly(!filterGapOnly)}
              >
                {filterGapOnly ? '✓ Showing Gap Skills Only' : 'Filter by My Gap Skills'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. ACTIVE SKILL GAP NOTIFICATION */}
      {skillFilter !== 'ALL' && (
        <div className="filter-active-notification" style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          padding: '12px 18px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '13.5px', color: '#334155' }}>
              🎯 Targeting learning resources for skill: <strong style={{ color: '#89003b' }}>"{skillFilter}"</strong>
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            style={{ fontSize: '12px' }}
            onClick={() => {
              setSkillFilter('ALL');
              if (onClearSkillFilter) onClearSkillFilter();
            }}
          >
            Clear Skill Filter ✕
          </button>
        </div>
      )}

      {/* 4. FOUR CLEAR CATEGORY TABS */}
      <div className="resources-section-tabs">
        <button
          type="button"
          className={`sec-tab ${activeCategory === 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveCategory('ALL')}
        >
          🌟 All Categories
        </button>
        <button
          type="button"
          className={`sec-tab ${activeCategory === 'PRACTICE' ? 'active' : ''}`}
          onClick={() => setActiveCategory('PRACTICE')}
        >
          ⚡ Coding Practice
        </button>
        <button
          type="button"
          className={`sec-tab ${activeCategory === 'YOUTUBE' ? 'active' : ''}`}
          onClick={() => setActiveCategory('YOUTUBE')}
        >
          📺 Video Tutorials
        </button>
        <button
          type="button"
          className={`sec-tab ${activeCategory === 'COURSES' ? 'active' : ''}`}
          onClick={() => setActiveCategory('COURSES')}
        >
          🎓 Free Courses (Coursera)
        </button>
        <button
          type="button"
          className={`sec-tab ${activeCategory === 'PLATFORMS' ? 'active' : ''}`}
          onClick={() => setActiveCategory('PLATFORMS')}
        >
          🌐 Tutorials & Docs
        </button>
      </div>

      {/* 5. MULTI-CRITERIA FILTER BAR */}
      <div className="filter-card" style={{ marginTop: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', alignItems: 'center' }}>

          {/* Subject Filter */}
          <div className="admin-settings-field">
            <label style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px', display: 'block' }}>
              Subject Area
            </label>
            <select
              className="admin-settings-input"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              {SUBJECTS_LIST.map((subj) => (
                <option key={subj} value={subj}>
                  {subj === 'ALL' ? 'All Subject Areas' : subj}
                </option>
              ))}
            </select>
          </div>

          {/* Skill Filter Dropdown */}
          <div className="admin-settings-field">
            <label style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px', display: 'block' }}>
              Skill Topic
            </label>
            <select
              className="admin-settings-input"
              value={skillFilter}
              onChange={(e) => {
                setSkillFilter(e.target.value);
                if (e.target.value === 'ALL' && onClearSkillFilter) {
                  onClearSkillFilter();
                }
              }}
            >
              <option value="ALL">All Skills</option>
              {uniqueSkills.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Pricing Model Dropdown */}
          <div className="admin-settings-field">
            <label style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px', display: 'block' }}>
              Access / Pricing
            </label>
            <select
              className="admin-settings-input"
              value={pricingFilter}
              onChange={(e) => setPricingFilter(e.target.value)}
            >
              <option value="ALL">All Access Types</option>
              <option value="Free">100% Free Resources</option>
              <option value="Freemium">Free to Audit Courses</option>
            </select>
          </div>

          {/* Search Box */}
          <div className="admin-settings-field">
            <label style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px', display: 'block' }}>
              Search Keywords
            </label>
            <div className="filter-search-wrapper" style={{ margin: 0 }}>
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="filter-search-input"
                placeholder="Search LeetCode, Python, W3Schools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="filter-clear-btn"
                  onClick={() => setSearchQuery('')}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 6. RENDER CLEAN, SIMPLIFIED CARDS BY CATEGORY */}
      {filteredResources.length === 0 ? (
        <div className="empty-state-box" style={{
          padding: '48px 24px',
          textAlign: 'center',
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          margin: '24px 0'
        }}>
          <div className="empty-icon" style={{ fontSize: '42px', marginBottom: '12px' }}>📖</div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
            No learning resources are available for this skill yet.
          </h3>
          <p style={{ margin: '0 auto', maxWidth: '520px', fontSize: '13.5px', color: '#64748b', lineHeight: '1.5' }}>
            {skillFilter !== 'ALL'
              ? `We currently don't have verified resources in our catalog for "${skillFilter}". Rather than showing mismatched content, you can reset your filters to explore verified tracks.`
              : 'Try adjusting your subject or category filters to view available learning tracks.'}
          </p>
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSkillFilter('ALL');
                setSelectedSubject('ALL');
                setPricingFilter('ALL');
                setSearchQuery('');
                setActiveCategory('ALL');
                setFilterGapOnly(false);
                if (onClearSkillFilter) onClearSkillFilter();
              }}
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        groupedSections.map((group) => {
          if (group.items.length === 0) return null;
          return (
            <section key={group.key} className="resource-category-section" style={{ marginBottom: '32px' }}>
              <div className="resource-section-header">
                <div>
                  <h3 className="resource-section-title">{group.title}</h3>
                  <p className="resource-section-sub">{group.subtitle}</p>
                </div>
                <span className="resource-section-count">
                  {group.items.length} {group.items.length === 1 ? 'Resource' : 'Resources'}
                </span>
              </div>

              {/* COURSERA DISCLOSURE NOTE IF IN COURSES CATEGORY */}
              {group.disclosure && (
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  margin: '12px 0 16px 0',
                  fontSize: '12.5px',
                  color: '#475569',
                  lineHeight: '1.5'
                }}>
                  {group.disclosure}
                </div>
              )}

              <div className="resources-grid">
                {group.items.map((res) => (
                  <div key={res.id} className="resource-card">
                    {/* 1. RESOURCE NAME & TYPE BADGE */}
                    <div className="res-card-top">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <h4 className="res-card-name">{res.name}</h4>
                        <span className="res-type-badge">{res.typeLabel}</span>
                      </div>
                      <div className="res-sub-meta">
                        <span className="res-card-skill-tag">{res.skill}</span>
                        <span className="res-category-tag">• {res.categoryLabel}</span>
                      </div>
                    </div>

                    {/* 2. ONE SHORT DESCRIPTION (MAX 2 LINES) */}
                    <p className="res-card-short-desc">{res.description}</p>

                    {/* 3. VERIFIED FREE/PAID LABEL & ONE BUTTON */}
                    <div className="res-card-bottom">
                      <span className={`res-pricing-label pricing-${res.pricingType}`}>
                        {res.pricingLabel}
                      </span>

                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="res-open-btn"
                        title={`Open ${res.name}`}
                      >
                        Open Resource ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
