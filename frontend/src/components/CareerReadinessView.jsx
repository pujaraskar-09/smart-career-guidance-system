import React, { useState, useMemo } from "react";

export default function CareerReadinessView({
  profile,
  assessmentData,
  progressGapData,
  careerMatches = [],
  selectedCareerId,
  onNavigateSection,
  onSelectCareer,
}) {
  // Navigation inside Career Readiness: 'overview' | 'technical' | 'hr' | 'personality' | 'mock'
  const [currentView, setCurrentView] = useState("overview");

  // Active guide modal: null | 'technical' | 'hr' | 'personality' | 'mock'
  const [activeGuide, setActiveGuide] = useState(null);

  // Derive target career
  const targetCareerTitle = useMemo(() => {
    if (selectedCareerId) {
      const found = careerMatches.find(
        (c) => c.id === selectedCareerId || c.careerId === selectedCareerId
      );
      if (found) return found.name || found.title;
    }
    if (careerMatches.length > 0 && careerMatches[0]?.name) {
      return careerMatches[0].name;
    }
    if (profile?.careerGoal) {
      return profile.careerGoal;
    }
    return "Software Engineer / Tech Professional";
  }, [careerMatches, profile, selectedCareerId]);

  // Extract student's registered skills
  const studentSkills = useMemo(() => {
    if (Array.isArray(profile?.skillsList) && profile.skillsList.length > 0) {
      return profile.skillsList.map((s) => s.name);
    }
    if (typeof profile?.skills === "string") {
      return profile.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }, [profile]);

  // ====================================================
  // 1. TECHNICAL INTERVIEW STATE & QUESTION BANK
  // ====================================================
  const [techTopic, setTechTopic] = useState("ALL");
  const [techDifficulty, setTechDifficulty] = useState("ALL");
  const [expandedAnswers, setExpandedAnswers] = useState({});

  const toggleAnswer = (id) => {
    setExpandedAnswers((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const TECHNICAL_QUESTIONS = useMemo(() => [
    // JAVA
    {
      id: "java-1",
      topic: "Java",
      difficulty: "Beginner",
      question: "What is the difference between an Array and an ArrayList in Java?",
      explanation:
        "An Array is a fixed-length data structure that can hold both primitives and objects, whereas an ArrayList is a dynamic, resizable collection part of the Java Collections Framework that can only store objects (via autoboxing).",
      concepts: [
        "Memory allocation: Arrays are statically sized; ArrayList reallocates internal array when capacity is exceeded.",
        "Performance: Arrays have less memory overhead; ArrayList provides built-in methods (add, remove, contains).",
        "Type support: Arrays support primitives directly; ArrayList requires Wrapper classes (e.g. Integer).",
      ],
      example:
        "// Array\nint[] arr = new int[5];\n// ArrayList\nList<Integer> list = new ArrayList<>();\nlist.add(10);",
    },
    {
      id: "java-2",
      topic: "Java",
      difficulty: "Intermediate",
      question: "Explain the OOP principles in Java and how polymorphism works.",
      explanation:
        "Java OOP is founded on Encapsulation (data hiding), Abstraction (hiding implementation details), Inheritance (reusability), and Polymorphism (ability to take multiple forms). Polymorphism is achieved via Compile-time (Method Overloading) and Runtime (Method Overriding using Dynamic Method Dispatch).",
      concepts: [
        "Encapsulation: private fields with public getters/setters.",
        "Abstraction: abstract classes and interfaces defining contracts.",
        "Method Overloading: same name, different parameters in the same class.",
        "Method Overriding: subclass provides specific implementation of parent method annotated with @Override.",
      ],
      example:
        "class Animal { void sound() { System.out.println(\"Animal sound\"); } }\nclass Dog extends Animal { @Override void sound() { System.out.println(\"Bark\"); } }",
    },
    {
      id: "java-3",
      topic: "Java",
      difficulty: "Intermediate",
      question: "How does HashMap work internally in Java 8?",
      explanation:
        "HashMap is an array of Node buckets (Node<K,V>[]). When a key-value pair is put, hashCode() determines the bucket index. Collisions are handled via LinkedList. In Java 8+, once a bucket reaches TREEIFY_THRESHOLD (8 elements) and array length >= 64, it transforms into a Red-Black Tree for O(log n) lookup instead of O(n).",
      concepts: [
        "Hashing & Index calculation: index = (n - 1) & hash.",
        "equals() and hashCode() contract: if two objects are equal, their hashCodes must match.",
        "Treeification: improves worst-case collision lookup from O(n) to O(log n).",
      ],
      example:
        "Map<String, Integer> map = new HashMap<>();\nmap.put(\"Java\", 100); // calculates hash of \"Java\" and assigns bucket",
    },
    {
      id: "java-4",
      topic: "Java",
      difficulty: "Advanced",
      question: "What is the difference between String, StringBuilder, and StringBuffer?",
      explanation:
        "String is immutable; any modification creates a new object in the String Constant Pool. StringBuilder is mutable and not thread-safe, making it the fastest choice for single-threaded concatenation. StringBuffer is mutable and synchronized (thread-safe), making it safe for multi-threaded operations at a minor performance cost.",
      concepts: [
        "Immutability: ensures security, caching, and thread safety for String.",
        "Thread Safety: StringBuffer methods use synchronized keyword; StringBuilder does not.",
        "Heap vs Pool: string literals use String Constant Pool; 'new String()' allocates in general heap.",
      ],
      example:
        "StringBuilder sb = new StringBuilder();\nsb.append(\"Hello\").append(\" \").append(\"World\");",
    },

    // PYTHON
    {
      id: "py-1",
      topic: "Python",
      difficulty: "Beginner",
      question: "What is the difference between a List and a Tuple in Python?",
      explanation:
        "Lists are mutable sequences defined with square brackets [], meaning items can be added, removed, or changed in-place. Tuples are immutable sequences defined with parentheses (), meaning their elements cannot be modified once initialized. Tuples consume less memory and can be used as dictionary keys if all elements are hashable.",
      concepts: [
        "Mutability: Lists can be modified; Tuples are read-only.",
        "Memory & Performance: Tuples are faster and require less memory allocation.",
        "Use cases: Lists for dynamic homogeneous collections; Tuples for fixed heterogeneous records.",
      ],
      example:
        "my_list = [1, 2, 3]; my_list[0] = 99 # Valid\nmy_tuple = (1, 2, 3); # my_tuple[0] = 99 raises TypeError",
    },
    {
      id: "py-2",
      topic: "Python",
      difficulty: "Intermediate",
      question: "How do Python Generators and the 'yield' keyword work?",
      explanation:
        "A Generator is a special type of iterator that yields items one at a time using the 'yield' keyword instead of returning a complete list. It maintains state between invocations and computes values on-demand (lazy evaluation), which saves vast amounts of memory when processing large datasets or streams.",
      concepts: [
        "Lazy Evaluation: elements computed on the fly via next().",
        "State Preservation: local variables are remembered between yields.",
        "Memory Efficiency: O(1) memory space compared to O(N) for a loaded list.",
      ],
      example:
        "def count_up_to(max_val):\n    n = 1\n    while n <= max_val:\n        yield n\n        n += 1\n# Consumed with for x in count_up_to(1000):",
    },
    {
      id: "py-3",
      topic: "Python",
      difficulty: "Advanced",
      question: "What is the Global Interpreter Lock (GIL) in CPython?",
      explanation:
        "The GIL is a mutex that prevents multiple native threads from executing Python bytecodes simultaneously in CPython. It is designed to simplify CPython's memory management and reference counting. While it limits CPU-bound multi-threading to a single core, I/O-bound tasks still benefit from threading, and CPU-bound concurrency is achieved via multiprocessing.",
      concepts: [
        "Mutex protection: ensures thread safety for Python's reference-counting garbage collector.",
        "CPU-bound vs I/O-bound: use multiprocessing for CPU tasks; threading or asyncio for I/O tasks.",
        "Alternative implementations: Jython and IronPython do not have a GIL.",
      ],
      example:
        "from multiprocessing import Pool\nwith Pool(processes=4) as pool:\n    results = pool.map(heavy_computation, data_chunks)",
    },

    // JAVASCRIPT
    {
      id: "js-1",
      topic: "JavaScript",
      difficulty: "Beginner",
      question: "What is the difference between var, let, and const in JavaScript?",
      explanation:
        "var is function-scoped (or globally scoped) and hoisted with an initial value of undefined. let and const are block-scoped ({}) and hoisted into a Temporal Dead Zone (TDZ) where accessing them before declaration throws a ReferenceError. const also prevents reassignment of the variable identifier.",
      concepts: [
        "Scope: var has function scope; let/const have lexical block scope.",
        "Hoisting: var initializes to undefined; let/const remain uninitialized in TDZ.",
        "Reassignment: let can be reassigned; const identifier cannot be reassigned (though internal properties of objects/arrays remain mutable).",
      ],
      example:
        "if (true) {\n  var a = 1; // accessible outside\n  let b = 2; // only accessible inside\n  const c = [1]; c.push(2); // valid mutation\n}",
    },
    {
      id: "js-2",
      topic: "JavaScript",
      difficulty: "Intermediate",
      question: "What is a Closure in JavaScript and why is it useful?",
      explanation:
        "A closure is the combination of a function bundled together with references to its surrounding lexical environment. It gives an inner function access to an outer function's scope even after the outer function has finished executing.",
      concepts: [
        "Lexical Scoping: functions retain access to their outer parent scope.",
        "Data Privacy: emulates private variables and encapsulation.",
        "Stateful factories: creating functions configured with specific parameters.",
      ],
      example:
        "function createCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst counter = createCounter();\nconsole.log(counter()); // 1\nconsole.log(counter()); // 2",
    },
    {
      id: "js-3",
      topic: "JavaScript",
      difficulty: "Advanced",
      question: "Explain the JavaScript Event Loop, Call Stack, and Microtask Queue.",
      explanation:
        "JavaScript is single-threaded with a single Call Stack. Synchronous code executes first on the stack. Asynchronous callbacks are delegated to browser/Node APIs. When ready, Promise resolutions and queueMicrotask callbacks go to the Microtask Queue, while setTimeout and setInterval go to the Macrotask (Callback) Queue. The Event Loop prioritizes draining all Microtasks before taking the next Macrotask.",
      concepts: [
        "Call Stack: LIFO execution of active stack frames.",
        "Microtask Queue: Promises, MutationObserver; takes priority.",
        "Macrotask Queue: setTimeout, setInterval, setImmediate, UI events.",
        "Non-blocking I/O: enables high concurrency despite single thread.",
      ],
      example:
        "console.log('1');\nsetTimeout(() => console.log('2'), 0); // Macrotask\nPromise.resolve().then(() => console.log('3')); // Microtask\nconsole.log('4');\n// Output order: 1, 4, 3, 2",
    },

    // SQL
    {
      id: "sql-1",
      topic: "SQL",
      difficulty: "Beginner",
      question: "What is the difference between INNER JOIN and LEFT JOIN?",
      explanation:
        "An INNER JOIN returns only records that have matching values in both tables. A LEFT JOIN (or LEFT OUTER JOIN) returns all records from the left table, along with matching records from the right table; if no match exists on the right, NULL values are returned for the right table's columns.",
      concepts: [
        "INNER JOIN: Intersection of both tables based on join condition.",
        "LEFT JOIN: Complete preservation of left table rows, with NULL fallbacks.",
        "Filter placement: condition in WHERE vs ON can change OUTER JOIN behavior.",
      ],
      example:
        "SELECT u.name, o.order_id\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id;",
    },
    {
      id: "sql-2",
      topic: "SQL",
      difficulty: "Intermediate",
      question: "What is database Indexing and how does a B-Tree index accelerate queries?",
      explanation:
        "An index is a data structure (commonly a self-balancing B-Tree) that improves data retrieval speed on a table at the cost of additional storage and slower write operations (INSERT/UPDATE/DELETE). A B-Tree allows searching, sequential access, insertions, and deletions in logarithmic time O(log n) by maintaining sorted keys with multiple children per node.",
      concepts: [
        "Full Table Scan vs Index Scan: O(n) vs O(log n).",
        "Clustered vs Non-Clustered: clustered physically orders table data (one per table, usually Primary Key); non-clustered holds pointers to data rows.",
        "Composite Indexes: index on multiple columns following the leftmost prefix rule.",
      ],
      example:
        "CREATE INDEX idx_student_email ON students(email);\n-- Speeds up queries like: SELECT * FROM students WHERE email = 'priya@example.com';",
    },
    {
      id: "sql-3",
      topic: "SQL",
      difficulty: "Intermediate",
      question: "What is the difference between WHERE and HAVING clauses?",
      explanation:
        "WHERE filters rows before any groupings are made, evaluating individual row conditions. HAVING filters groups after the GROUP BY clause has aggregated the records, allowing filtering based on aggregate functions like COUNT(), SUM(), AVG().",
      concepts: [
        "Execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.",
        "Aggregates: WHERE cannot use aggregate functions; HAVING can.",
        "Performance: filter as early as possible in WHERE before aggregating.",
      ],
      example:
        "SELECT department, COUNT(*)\nFROM employees\nWHERE salary > 50000\nGROUP BY department\nHAVING COUNT(*) >= 5;",
    },

    // REACT
    {
      id: "react-1",
      topic: "React",
      difficulty: "Beginner",
      question: "What is the difference between Props and State in React?",
      explanation:
        "Props (short for properties) are read-only inputs passed from a parent component to a child component to configure it. State is an internal data store managed within the component itself that can change over time in response to user actions or network events, triggering a re-render when updated.",
      concepts: [
        "Direction: Props flow unidirectionally (top-down); State is local to the component.",
        "Mutability: Props are immutable in the receiver; State is updated via setter functions (e.g. setState, useState).",
        "Re-rendering: Changes to either props or state cause React to schedule a component re-render.",
      ],
      example:
        "function UserCard({ name }) { // prop\n  const [liked, setLiked] = useState(false); // state\n  return <button onClick={() => setLiked(!liked)}>{name}: {liked ? '❤️' : '🤍'}</button>;\n}",
    },
    {
      id: "react-2",
      topic: "React",
      difficulty: "Intermediate",
      question: "How does the Virtual DOM work and what is Reconciliation?",
      explanation:
        "The Virtual DOM is a lightweight in-memory representation of the real DOM. When state changes, React creates a new Virtual DOM tree, compares it to the previous tree using a diffing algorithm (Reconciliation), calculates the minimum required changes, and batch updates only those elements in the real DOM.",
      concepts: [
        "Diffing Algorithm: heuristic O(n) algorithm comparing elements of different types or with keys.",
        "Key Prop: helps React identify which items in a list have changed, been added, or removed.",
        "Batching: multiple state updates are grouped together to prevent unnecessary layout thrashing.",
      ],
      example:
        "// Using stable unique keys in lists prevents unnecessary re-rendering of siblings:\nitems.map(item => <ItemCard key={item.id} data={item} />);",
    },

    // SPRING BOOT
    {
      id: "sb-1",
      topic: "Spring Boot",
      difficulty: "Intermediate",
      question: "What is Dependency Injection and how does Inversion of Control (IoC) work in Spring?",
      explanation:
        "Inversion of Control (IoC) is a software design principle where the control of object creation and lifecycle is inverted from the application code to an IoC Container. Dependency Injection (DI) is the concrete pattern implementing IoC, where the Spring container automatically provides dependent objects (beans) to a class rather than the class instantiating them via 'new'.",
      concepts: [
        "IoC Container: ApplicationContext responsible for managing bean lifecycles.",
        "Constructor Injection: recommended approach ensuring immutability and ease of unit testing.",
        "Annotations: @Component, @Service, @Repository, @Autowired.",
      ],
      example:
        "@Service\npublic class StudentService {\n  private final StudentRepository repository;\n  // Constructor Injection\n  public StudentService(StudentRepository repository) {\n    this.repository = repository;\n  }\n}",
    },
    {
      id: "sb-2",
      topic: "Spring Boot",
      difficulty: "Intermediate",
      question: "What is the difference between @RestController and @Controller in Spring Boot?",
      explanation:
        "@Controller is traditional Spring MVC annotation used to return views (like Thymeleaf or JSP templates). @RestController is a convenience combination of @Controller and @ResponseBody, which automatically serializes return values directly into JSON or XML response bodies for RESTful APIs.",
      concepts: [
        "@ResponseBody: informs Spring that returned objects should be written directly to HTTP response stream.",
        "HttpMessageConverter: converts Java DTOs to JSON (using Jackson by default).",
        "Status codes: used alongside ResponseEntity<T> for full HTTP control.",
      ],
      example:
        "@RestController\n@RequestMapping(\"/api/students\")\npublic class StudentController {\n  @GetMapping(\"/{id}\")\n  public ResponseEntity<StudentDto> getStudent(@PathVariable Long id) { ... }\n}",
    },

    // DSA
    {
      id: "dsa-1",
      topic: "DSA",
      difficulty: "Beginner",
      question: "What is the difference between an Array and a Singly Linked List?",
      explanation:
        "Arrays store elements in contiguous memory locations, granting instant O(1) random access by index but requiring O(n) time for arbitrary insertions and deletions due to shifting. Linked Lists store nodes connected by pointers anywhere in memory, requiring O(n) sequential traversal to access an index, but allowing O(1) insertion or deletion once the node position is known.",
      concepts: [
        "Access Time: Array is O(1); Linked List is O(n).",
        "Insertion/Deletion at head: Array is O(n); Linked List is O(1).",
        "Memory overhead: Linked Lists require additional pointer memory for each node.",
      ],
      example:
        "// Array: arr[3] -> direct offset calculation\n// Linked List: head -> next -> next -> next -> node",
    },
    {
      id: "dsa-2",
      topic: "DSA",
      difficulty: "Intermediate",
      question: "Explain Time and Space Complexity (Big-O Notation) and compare Binary Search to Linear Search.",
      explanation:
        "Big-O notation describes the upper bound limiting behavior of an algorithm as the input size N grows toward infinity. Linear Search checks elements sequentially, taking O(N) time. Binary Search repeatedly divides a sorted collection in half, achieving logarithmic O(log N) time because the search space shrinks exponentially by half each step.",
      concepts: [
        "Prerequisite: Binary search strictly requires a sorted dataset.",
        "Big-O hierarchy: O(1) < O(log N) < O(N) < O(N log N) < O(N^2) < O(2^N).",
        "Space Complexity: iterative binary search uses O(1) auxiliary memory; recursive binary search uses O(log N) call stack space.",
      ],
      example:
        "// Binary Search: search 1,000,000 items in <= 20 comparisons (log2(1000000) ~ 19.9)",
    },
  ], []);

  // Filtered technical questions
  const filteredTechQuestions = useMemo(() => {
    return TECHNICAL_QUESTIONS.filter((q) => {
      const matchTopic = techTopic === "ALL" || q.topic === techTopic;
      const matchDiff = techDifficulty === "ALL" || q.difficulty === techDifficulty;
      return matchTopic && matchDiff;
    });
  }, [TECHNICAL_QUESTIONS, techTopic, techDifficulty]);

  // Unique topics
  const techTopicsList = useMemo(() => {
    const list = ["ALL", "Java", "Python", "JavaScript", "SQL", "React", "Spring Boot", "DSA"];
    return list;
  }, []);

  // ====================================================
  // 2. HR INTERVIEW STATE & DATA
  // ====================================================
  const [activeHrQuestionIndex, setActiveHrQuestionIndex] = useState(0);
  const [hrNotes, setHrNotes] = useState({});

  const HR_QUESTIONS = useMemo(() => [
    {
      id: 1,
      question: "Tell me about yourself.",
      category: "Personal & Professional Overview",
      interviewerWants:
        "The interviewer wants a concise, structured elevator pitch (1–2 minutes) showcasing your academic trajectory, technical strengths, relevant practical projects, and enthusiasm for this role. They evaluate communication clarity and self-awareness.",
      howToAnswer:
        "Start with your present degree and focus area, highlight 2–3 core technical competencies, briefly introduce your most impressive project, and conclude with why you are eager to contribute to their specific engineering team. Avoid reciting your entire resume line-by-line or diving into unrelated personal history.",
      structure: [
        "Education & Current Focus",
        "Core Technical Skills",
        "Key Project / Practical Milestone",
        "Distinct Strengths",
        "Career Goal & Fit for the Role",
      ],
      framework: "Present → Past Projects → Future Alignment",
    },
    {
      id: 2,
      question: "Why should we hire you?",
      category: "Value Proposition",
      interviewerWants:
        "The recruiter wants to see if you understand the requirements of the role and whether your skillset, work ethic, and problem-solving mindset make you a high-value asset over other candidates.",
      howToAnswer:
        "Connect your verified skills directly to the role requirements. Mention your quick learning agility, your hands-on project implementations, and your track record of following through to completion. Focus on how your contribution will solve real problems for the team.",
      structure: [
        "Direct Skill Match with Job Requirements",
        "Demonstrated Problem-Solving (Project Evidence)",
        "Work Ethic & Team Collaboration",
        "Commitment to Long-Term Learning & Impact",
      ],
      framework: "Skill Match + Project Evidence + Enthusiasm",
    },
    {
      id: 3,
      question: "What are your greatest strengths?",
      category: "Self-Awareness",
      interviewerWants:
        "They want to gauge whether your self-perception matches your actual capabilities, and if your strengths align with what an engineering environment requires.",
      howToAnswer:
        "Pick 2–3 relevant strengths (e.g. analytical problem-solving, structured debugging, clear technical documentation). Crucially, back each strength with a concrete, brief example from an academic project, hackathon, or coursework.",
      structure: [
        "State the Strength Clearly",
        "Provide Concrete Context / Situation",
        "Describe Action Taken & Outcome",
      ],
      framework: "Strength Claim + Concrete Example = Credibility",
    },
    {
      id: 4,
      question: "What is your greatest weakness?",
      category: "Growth Mindset",
      interviewerWants:
        "They want to test your honesty, maturity, and whether you possess a genuine growth mindset. They dislike humblebrags like 'I work too hard' or fatal flaws like 'I miss deadlines'.",
      howToAnswer:
        "Choose a genuine, manageable professional area (e.g., getting overly fixated on early optimization, hesitation in speaking up during initial group brainstorming, or learning public speaking). Emphasize the concrete, proactive steps you are actively taking to improve.",
      structure: [
        "Honest, Non-Fatal Professional Weakness",
        "Impact Awareness",
        "Actionable Remediation / Current Improvement Process",
        "Positive Progress Made",
      ],
      framework: "Authentic Weakness + Active Remediation System",
    },
    {
      id: 5,
      question: "Why do you want this job / join our company?",
      category: "Motivation & Company Fit",
      interviewerWants:
        "They want to verify that you did research on the organization and aren't sending out generic applications. They evaluate whether your career interests align with their tech stack and mission.",
      howToAnswer:
        "Cite specific details about the company's product, tech stack, or engineering culture that inspire you. Explain how this environment provides the exact platform for you to apply your current skills and grow into a strong engineer.",
      structure: [
        "Specific Aspect of the Company / Product Researched",
        "Alignment with Your Career Goal",
        "How You Envision Contributing from Day One",
      ],
      framework: "Company Research + Role Alignment + Mutual Growth",
    },
    {
      id: 6,
      question: "Where do you see yourself in five years?",
      category: "Ambition & Stability",
      interviewerWants:
        "The interviewer wants to see if you have realistic career ambitions and whether you plan to build stability and mastery in this field rather than jumping ship immediately.",
      howToAnswer:
        "Frame your response around skill mastery, taking ownership of complete system modules, mentoring junior developers, and evolving into a reliable technical lead. Keep it grounded in engineering growth.",
      structure: [
        "First 1–2 Years: Deep technical competence & domain mastery",
        "Years 3–4: Leading feature development & system design",
        "Year 5: Mentorship, architecture contributions, and cross-functional leadership",
      ],
      framework: "Craft Mastery → Increased Ownership → Leadership & Mentorship",
    },
    {
      id: 7,
      question: "Tell me about a challenging situation you faced and how you handled it.",
      category: "Resilience & Problem Solving",
      interviewerWants:
        "They want to evaluate how you handle roadblocks, ambiguity, and technical setbacks. Do you panic, blame others, or systematically resolve issues?",
      howToAnswer:
        "Use the STAR method. Describe a real technical bug, tight deadline, or group project conflict. Focus 70% of your answer on YOUR specific actions and the measurable positive outcome.",
      structure: [
        "Situation: Brief background context",
        "Task: The specific challenge or obstacle",
        "Action: Your systematic steps and logical reasoning",
        "Result: Measurable outcome and lesson learned",
      ],
      framework: "STAR Method (Situation → Task → Action → Result)",
    },
    {
      id: 8,
      question: "How do you handle pressure and tight deadlines?",
      category: "Composure & Organization",
      interviewerWants:
        "They want to know if you maintain composure, prioritize effectively, and communicate early when timelines are at risk.",
      howToAnswer:
        "Explain your workflow: breaking large tasks into manageable milestones, prioritizing by impact, eliminating distractions, and proactively keeping team members informed of progress.",
      structure: [
        "Initial Mindset: Stay calm and assess the scope",
        "Prioritization: Triage critical path vs secondary items",
        "Communication: Proactive updates to mentors/peers",
        "Real Example: Brief memory of handling exam/project crunch successfully",
      ],
      framework: "Calm Assessment + Prioritization + Transparent Communication",
    },
    {
      id: 9,
      question: "How do you work in a team and handle disagreements?",
      category: "Collaboration & Emotional Intelligence",
      interviewerWants:
        "Software development is a team sport. They evaluate whether you are collaborative, open to feedback, and capable of separating technical opinions from personal ego.",
      howToAnswer:
        "Emphasize active listening, data-driven technical decision making (benchmarks, trade-offs), and respect for team consensus once a direction is decided ('disagree and commit').",
      structure: [
        "Active Listening & Understanding Alternative Views",
        "Objective Evaluation: Compare trade-offs with facts/data",
        "Constructive Resolution & Commitment to Team Decision",
      ],
      framework: "Active Listening → Data-Driven Trade-offs → Unified Execution",
    },
    {
      id: 10,
      question: "Why should we select you over other candidates?",
      category: "Closing Value Summary",
      interviewerWants:
        "A crisp, confident closing statement summarizing your distinct edge, enthusiasm, and reliability as an early-career engineer.",
      howToAnswer:
        "Combine your solid technical foundation with your hunger to learn and adapt quickly. Reiterate that you bring both technical competence and a proactive, collaborative attitude.",
      structure: [
        "Solid Foundation in Target Technologies",
        "Demonstrated Ability to Learn & Build Autonomously",
        "High Energy, Discipline, and Team Alignment",
      ],
      framework: "Technical Readiness + Quick Adaptability + Cultural Contribution",
    },
  ], []);

  // ====================================================
  // 3. MOCK INTERVIEW STATE & FLOW
  // ====================================================
  const [mockStep, setMockStep] = useState(0); // 0..N-1
  const [mockAnswers, setMockAnswers] = useState({});
  const [mockCompleted, setMockCompleted] = useState(false);
  const [mockError, setMockError] = useState("");

  // Dynamic mock questions tailored to target career & student skills
  const mockQuestions = useMemo(() => {
    const primarySkill = studentSkills[0] || "Software Engineering";
    const career = targetCareerTitle;

    return [
      {
        id: 1,
        stage: "Introduction",
        prompt: `Hello! Welcome to your interview for the ${career} position. To get started, could you walk me through your background, your technical focus, and what drew you to this career path?`,
        hint: "Outline your education, 2–3 key skills, and what excites you about software engineering.",
      },
      {
        id: 2,
        stage: "Technical Fundamentals",
        prompt: `In your preparation as a ${career}, you've worked with ${primarySkill}. How would you explain its core strengths and architectural model to a junior developer?`,
        hint: "Discuss memory management, paradigms, key design patterns, or framework advantages.",
      },
      {
        id: 3,
        stage: "Project Architecture",
        prompt: `Tell me about a significant software project you built. What was the core problem, what technical stack did you choose, and what was the most difficult bug or design hurdle you resolved?`,
        hint: "Structure with: Goal → Architecture → Difficult Bug → Root Cause & Fix → Outcome.",
      },
      {
        id: 4,
        stage: "Problem Solving & Debugging",
        prompt: `Imagine you push a service to production and users suddenly report severe response latency and occasional 500 errors. Walk me through your step-by-step troubleshooting methodology.`,
        hint: "Cover logs, metrics/APM, database query times, reproducing in staging, and rollback strategies.",
      },
      {
        id: 5,
        stage: "Behavioral & Teamwork",
        prompt: `Describe a situation where you collaborated on a project and encountered conflicting technical opinions or tight deadline pressure. How did you resolve the situation?`,
        hint: "Use the STAR method. Focus on data-driven trade-offs, respectful communication, and team results.",
      },
      {
        id: 6,
        stage: "Career Aspirations",
        prompt: `Looking ahead over the next 2–3 years, what technical domains or responsibilities do you hope to master as a ${career}?`,
        hint: "Mention specific technologies, system architecture, leadership, or mentoring goals.",
      },
    ];
  }, [studentSkills, targetCareerTitle]);

  const currentMockQuestion = mockQuestions[mockStep];

  const handleMockAnswerChange = (val) => {
    setMockAnswers((prev) => ({
      ...prev,
      [currentMockQuestion.id]: val,
    }));
    if (mockError && val.trim().length > 0) {
      setMockError("");
    }
  };

  const handleSubmitMock = () => {
    // 1. Check current question
    const currentAnswer = (mockAnswers[currentMockQuestion.id] || "").trim();
    if (!currentAnswer) {
      setMockError("Please answer this question before continuing.");
      return;
    }

    // 2. Validate all questions across the interview
    for (let i = 0; i < mockQuestions.length; i++) {
      const q = mockQuestions[i];
      const ans = (mockAnswers[q.id] || "").trim();
      if (!ans) {
        setMockError(`Please answer all interview questions before submitting. Question ${q.id} is unanswered.`);
        setMockStep(i);
        return;
      }
    }

    setMockError("");
    setMockCompleted(true);
  };

  const handleNextMock = () => {
    const currentAnswer = (mockAnswers[currentMockQuestion.id] || "").trim();
    if (!currentAnswer) {
      setMockError("Please answer this question before continuing.");
      return;
    }
    setMockError("");
    if (mockStep < mockQuestions.length - 1) {
      setMockStep((prev) => prev + 1);
    } else {
      handleSubmitMock();
    }
  };

  const handlePrevMock = () => {
    setMockError("");
    if (mockStep > 0) {
      setMockStep((prev) => prev - 1);
    }
  };

  const handleRestartMock = () => {
    setMockStep(0);
    setMockAnswers({});
    setMockError("");
    setMockCompleted(false);
  };

  // Qualitative review derived strictly from actual answer characteristics
  const mockQualitativeFeedback = useMemo(() => {
    const answeredCount = Object.values(mockAnswers).filter(
      (a) => typeof a === "string" && a.trim().length > 0
    ).length;

    const totalWords = Object.values(mockAnswers)
      .map((a) => (typeof a === "string" ? a.trim().split(/\s+/).filter(Boolean).length : 0))
      .reduce((sum, len) => sum + len, 0);

    const strongAreas = [];
    const improvementAreas = [];
    const nextSteps = [];

    if (answeredCount >= 5) {
      strongAreas.push("Comprehensive endurance: successfully addressed the full interview spectrum from introductions to architecture.");
    }
    if (totalWords >= 180) {
      strongAreas.push("Thorough technical depth: provided substantial explanations rather than superficial single-sentence answers.");
    } else {
      improvementAreas.push("Elaboration required: several responses are brief; expand your answers with concrete examples and tools.");
    }

    // Check project response
    const projectAns = mockAnswers[3] || "";
    if (projectAns.length > 50) {
      strongAreas.push("Practical project demonstration: successfully articulated hands-on project work.");
    } else {
      improvementAreas.push("Sharpen project storytelling: outline the specific architecture and measurable metrics of your projects.");
    }

    // Next steps
    nextSteps.push("Review technical fundamentals for your primary language in the Technical Interview section.");
    nextSteps.push("Practice articulating project architecture out loud to build natural pacing.");
    nextSteps.push("Incorporate specific quantifiable metrics (e.g. 'reduced latency by 20%', 'handled 500 records').");

    return {
      answeredCount,
      totalQuestions: mockQuestions.length,
      strongAreas,
      improvementAreas,
      nextSteps,
    };
  }, [mockAnswers, mockQuestions]);

  // ====================================================
  // RENDER MODAL PREPARATION GUIDES
  // ====================================================
  const renderGuideModal = () => {
    if (!activeGuide) return null;

    let guideTitle = "";
    let guideContent = null;

    if (activeGuide === "technical") {
      guideTitle = "📄 Technical Interview Preparation Guide";
      guideContent = (
        <div className="guide-modal-body">
          <h4>1. Technical Interview Mindset</h4>
          <p>
            Technical interviews evaluate your problem-solving process, computer science fundamentals, and communication under pressure—not merely whether you have memorized every syntax nuance.
          </p>

          <h4>2. The 5-Step Problem Solving Framework</h4>
          <ol>
            <li><strong>Clarify Constraints:</strong> Ask questions about edge cases, input size, null values, and expected time/space constraints before writing a single line of code.</li>
            <li><strong>Think Out Loud:</strong> Verbalize your thought process. Explain candidate approaches and their respective Big-O trade-offs.</li>
            <li><strong>Start with a Working Solution:</strong> Formulate a clean brute-force approach first, then discuss bottlenecks.</li>
            <li><strong>Optimize Systematically:</strong> Look for duplicated work, hash table opportunities, or two-pointer simplifications.</li>
            <li><strong>Dry Run & Test:</strong> Walk through your solution with sample inputs and boundary cases (empty, single-item, large values).</li>
          </ol>

          <h4>3. Core Competency Checklist</h4>
          <ul>
            <li><strong>Data Structures:</strong> Arrays, Strings, HashMaps, LinkedLists, Trees, and Heaps.</li>
            <li><strong>System Fundamentals:</strong> OOP design, RESTful APIs, relational schema design, and caching.</li>
            <li><strong>Clean Code:</strong> Meaningful variable names, modular methods, and error handling.</li>
          </ul>
        </div>
      );
    } else if (activeGuide === "hr") {
      guideTitle = "📄 HR & Behavioral Interview Guide";
      guideContent = (
        <div className="guide-modal-body">
          <h4>1. Understanding Behavioral Interviews</h4>
          <p>
            Recruiters use behavioral questions because past behavior is the strongest predictor of future workplace success. They seek cultural fit, high ownership, emotional intelligence, and resilience.
          </p>

          <h4>2. Mastering the STAR Method</h4>
          <ul>
            <li><strong>Situation (15%):</strong> Set the scene briefly with essential context.</li>
            <li><strong>Task (15%):</strong> Define the clear responsibility or conflict you had to resolve.</li>
            <li><strong>Action (55%):</strong> Detail the specific steps <em>you</em> personally took, tools used, and decisions made.</li>
            <li><strong>Result (15%):</strong> Share the measurable outcome and the lasting lesson learned.</li>
          </ul>

          <h4>3. Essential Preparation Checklist</h4>
          <ul>
            <li>Prepare 3–4 versatile stories (1 technical bug, 1 team disagreement, 1 leadership/ownership moment).</li>
            <li>Never speak negatively about past professors, teammates, or employers.</li>
            <li>Always prepare 2–3 insightful questions for the interviewer at the end.</li>
          </ul>
        </div>
      );
    } else if (activeGuide === "personality") {
      guideTitle = "📄 Professional Behaviour & Interview Etiquette Guide";
      guideContent = (
        <div className="guide-modal-body">
          <h4>1. First Impressions & Non-Verbal Presence</h4>
          <p>
            Over 50% of human communication is non-verbal. Solid eye contact (or looking directly into the webcam for virtual calls), an upright posture, and an attentive smile build immediate trust.
          </p>

          <h4>2. Virtual & In-Person Etiquette</h4>
          <ul>
            <li><strong>Punctuality:</strong> Join virtual links 5 minutes early; arrive 15 minutes early in person.</li>
            <li><strong>Environment:</strong> Ensure a quiet room, clean background, and test your microphone and camera ahead of time.</li>
            <li><strong>Active Listening:</strong> Take brief notes, nod to acknowledge questions, and pause for 2 seconds before answering.</li>
          </ul>

          <h4>3. Handling Difficult Questions</h4>
          <p>
            When you don't know an answer, never pretend or fabricate facts. Say: <em>"I haven't had the opportunity to work directly with that specific tool yet, but based on my knowledge of [related concept], I would approach it by..."</em>
          </p>
        </div>
      );
    } else if (activeGuide === "mock") {
      guideTitle = "📄 Mock Interview Practice Guide";
      guideContent = (
        <div className="guide-modal-body">
          <h4>1. Maximizing Your Mock Sessions</h4>
          <p>
            Treat mock interviews as live auditions. Rehearse answering out loud with a timer to build natural verbal cadence and eliminate nervous fillers.
          </p>

          <h4>2. Structuring Your Rehearsal</h4>
          <ul>
            <li><strong>Time limits:</strong> Aim for 1.5 to 2 minutes per behavioral question; 3 to 4 minutes for architecture walk-throughs.</li>
            <li><strong>Recording:</strong> Periodically record yourself on video to identify posture and speech habits.</li>
            <li><strong>Iterative Review:</strong> Focus on refining one weakness per practice run (e.g. quantifying project results).</li>
          </ul>
        </div>
      );
    }

    return (
      <div className="readiness-modal-backdrop" onClick={() => setActiveGuide(null)}>
        <div className="readiness-modal-card card" onClick={(e) => e.stopPropagation()}>
          <div className="readiness-modal-header">
            <h3>{guideTitle}</h3>
            <button
              type="button"
              className="readiness-close-btn"
              onClick={() => setActiveGuide(null)}
              aria-label="Close guide"
            >
              ✕
            </button>
          </div>
          {guideContent}
          <div className="readiness-modal-footer">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => window.print()}
            >
              🖨️ Print / Save Guide
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setActiveGuide(null)}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ====================================================
  // SUBVIEW 1: TECHNICAL INTERVIEW
  // ====================================================
  const renderTechnicalView = () => {
    return (
      <div className="readiness-subview">
        {/* SUBVIEW HEADER */}
        <div className="readiness-header-row">
          <div>
            <button
              type="button"
              className="readiness-back-link"
              onClick={() => setCurrentView("overview")}
            >
              ← Back to Career Readiness Overview
            </button>
            <h2 className="module-title" style={{ marginTop: "8px" }}>
              💻 Technical Interview Preparation
            </h2>
            <p className="module-subtitle">
              Practice core technical questions related to your skills and target career ({targetCareerTitle}).
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setActiveGuide("technical")}
          >
            📄 Preparation Guide
          </button>
        </div>

        {/* TOP FILTER BAR */}
        <div className="filter-card" style={{ marginTop: "16px", marginBottom: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", marginBottom: "4px", display: "block" }}>
                Skill / Topic
              </label>
              <select
                className="admin-settings-input"
                value={techTopic}
                onChange={(e) => setTechTopic(e.target.value)}
              >
                {techTopicsList.map((t) => (
                  <option key={t} value={t}>
                    {t === "ALL" ? "All Skills & Topics" : t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", marginBottom: "4px", display: "block" }}>
                Difficulty Level
              </label>
              <select
                className="admin-settings-input"
                value={techDifficulty}
                onChange={(e) => setTechDifficulty(e.target.value)}
              >
                <option value="ALL">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        {/* QUESTIONS ACCORDION LIST */}
        <div className="readiness-q-list">
          {filteredTechQuestions.length === 0 ? (
            <div className="card empty-state-box" style={{ padding: "40px 20px", textAlign: "center" }}>
              <p style={{ margin: 0, color: "#64748b" }}>
                No questions found matching your filter. Try selecting "All Skills & Topics".
              </p>
            </div>
          ) : (
            filteredTechQuestions.map((q, idx) => {
              const isOpen = Boolean(expandedAnswers[q.id]);
              return (
                <div key={q.id} className="card readiness-q-card" style={{ marginBottom: "14px" }}>
                  <div className="readiness-q-header">
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "6px" }}>
                      <span className="badge badge-platform">{q.topic}</span>
                      <span
                        className="badge"
                        style={{
                          background:
                            q.difficulty === "Beginner"
                              ? "#ecfdf5"
                              : q.difficulty === "Intermediate"
                              ? "#eff6ff"
                              : "#fef2f2",
                          color:
                            q.difficulty === "Beginner"
                              ? "#059669"
                              : q.difficulty === "Intermediate"
                              ? "#2563eb"
                              : "#dc2626",
                          border: "1px solid currentColor",
                        }}
                      >
                        {q.difficulty}
                      </span>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>#{idx + 1}</span>
                    </div>

                    <h4 style={{ margin: "0 0 10px 0", fontSize: "15.5px", fontWeight: "700", color: "#1e293b", lineHeight: "1.4" }}>
                      {q.question}
                    </h4>

                    <button
                      type="button"
                      className={`btn btn-sm ${isOpen ? "btn-outline" : "btn-primary"}`}
                      onClick={() => toggleAnswer(q.id)}
                    >
                      {isOpen ? "Hide Answer ▲" : "Show Answer ▼"}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="readiness-answer-box" style={{ marginTop: "14px", paddingTop: "14px", borderTop: "1px solid #f1f5f9" }}>
                      <div style={{ marginBottom: "10px" }}>
                        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#059669" }}>
                          Clear Explanation
                        </span>
                        <p style={{ margin: "4px 0 0 0", fontSize: "13.5px", color: "#334155", lineHeight: "1.55" }}>
                          {q.explanation}
                        </p>
                      </div>

                      {q.concepts && q.concepts.length > 0 && (
                        <div style={{ marginBottom: "10px" }}>
                          <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#2563eb" }}>
                            Expected Core Concepts
                          </span>
                          <ul style={{ margin: "4px 0 0 0", paddingLeft: "18px", fontSize: "13px", color: "#475569" }}>
                            {q.concepts.map((c, i) => (
                              <li key={i} style={{ marginBottom: "3px" }}>
                                {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {q.example && (
                        <div>
                          <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#64748b" }}>
                            Syntax / Code Example
                          </span>
                          <pre
                            style={{
                              margin: "4px 0 0 0",
                              padding: "10px 14px",
                              background: "#0f172a",
                              color: "#f8fafc",
                              borderRadius: "6px",
                              fontSize: "12.5px",
                              fontFamily: "monospace",
                              overflowX: "auto",
                            }}
                          >
                            {q.example}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // ====================================================
  // SUBVIEW 2: HR INTERVIEW
  // ====================================================
  const renderHrView = () => {
    const currentQ = HR_QUESTIONS[activeHrQuestionIndex];

    return (
      <div className="readiness-subview">
        {/* SUBVIEW HEADER */}
        <div className="readiness-header-row">
          <div>
            <button
              type="button"
              className="readiness-back-link"
              onClick={() => setCurrentView("overview")}
            >
              ← Back to Career Readiness Overview
            </button>
            <h2 className="module-title" style={{ marginTop: "8px" }}>
              👔 HR & Behavioral Interview Preparation
            </h2>
            <p className="module-subtitle">
              Learn how to structure authentic, compelling answers for behavioral and cultural fit interviews.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setActiveGuide("hr")}
          >
            📄 HR Interview Guide
          </button>
        </div>

        {/* QUESTION SELECTOR TABS */}
        <div className="hr-question-nav" style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "10px", margin: "16px 0" }}>
          {HR_QUESTIONS.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              className={`sec-tab ${activeHrQuestionIndex === idx ? "active" : ""}`}
              style={{ whiteSpace: "nowrap", padding: "6px 14px", fontSize: "13px" }}
              onClick={() => setActiveHrQuestionIndex(idx)}
            >
              Q{idx + 1}: {q.question.length > 22 ? q.question.slice(0, 22) + "..." : q.question}
            </button>
          ))}
        </div>

        {/* ACTIVE HR QUESTION CARD */}
        <div className="card readiness-hr-card" style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
            <span className="badge badge-platform">{currentQ.category}</span>
            <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
              Question {activeHrQuestionIndex + 1} of {HR_QUESTIONS.length}
            </span>
          </div>

          <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: "800", color: "#1e293b" }}>
            "{currentQ.question}"
          </h3>

          <div className="hr-guide-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "16px" }}>
            {/* WHAT INTERVIEWER WANTS */}
            <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
              <span style={{ fontSize: "11.5px", fontWeight: "700", textTransform: "uppercase", color: "#0284c7", display: "block", marginBottom: "4px" }}>
                🎯 What the Interviewer Wants to Know
              </span>
              <p style={{ margin: 0, fontSize: "13px", color: "#334155", lineHeight: "1.5" }}>
                {currentQ.interviewerWants}
              </p>
            </div>

            {/* HOW TO ANSWER */}
            <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
              <span style={{ fontSize: "11.5px", fontWeight: "700", textTransform: "uppercase", color: "#059669", display: "block", marginBottom: "4px" }}>
                💡 How to Answer
              </span>
              <p style={{ margin: 0, fontSize: "13px", color: "#334155", lineHeight: "1.5" }}>
                {currentQ.howToAnswer}
              </p>
            </div>
          </div>

          {/* SUGGESTED STRUCTURE */}
          <div style={{ background: "rgba(99, 102, 241, 0.05)", border: "1px solid rgba(99, 102, 241, 0.2)", padding: "14px", borderRadius: "8px", marginBottom: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "6px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "#4f46e5" }}>
                📌 Suggested Answer Structure
              </span>
              <span style={{ fontSize: "11.5px", fontWeight: "700", color: "#6366f1" }}>
                {currentQ.framework}
              </span>
            </div>

            <div className="structure-step-row" style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              {currentQ.structure.map((step, sIdx) => (
                <React.Fragment key={sIdx}>
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      padding: "6px 12px",
                      fontSize: "12.5px",
                      fontWeight: "600",
                      color: "#1e293b",
                    }}
                  >
                    <span style={{ color: "var(--primary)", marginRight: "4px" }}>{sIdx + 1}.</span>
                    {step}
                  </div>
                  {sIdx < currentQ.structure.length - 1 && (
                    <span style={{ color: "#94a3b8", fontWeight: "800" }}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* STUDENT ANSWER SCRATCHPAD */}
          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", marginBottom: "4px", display: "block" }}>
              📝 Your Personal Answer Bullet Points
            </label>
            <textarea
              className="admin-send-textarea"
              rows={3}
              placeholder="Outline your bullet points using the suggested structure above (e.g. 1. BCA student at Pune Univ, 2. Built hospital management in Java Spring Boot...)"
              value={hrNotes[currentQ.id] || ""}
              onChange={(e) =>
                setHrNotes({ ...hrNotes, [currentQ.id]: e.target.value })
              }
            />
          </div>

          {/* PAGINATION BUTTONS */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "16px" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={activeHrQuestionIndex === 0}
              onClick={() => setActiveHrQuestionIndex((prev) => prev - 1)}
            >
              ← Previous Question
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={activeHrQuestionIndex === HR_QUESTIONS.length - 1}
              onClick={() => setActiveHrQuestionIndex((prev) => prev + 1)}
            >
              Next Question →
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ====================================================
  // SUBVIEW 3: PERSONALITY GUIDANCE
  // ====================================================
  const renderPersonalityView = () => {
    return (
      <div className="readiness-subview">
        {/* SUBVIEW HEADER */}
        <div className="readiness-header-row">
          <div>
            <button
              type="button"
              className="readiness-back-link"
              onClick={() => setCurrentView("overview")}
            >
              ← Back to Career Readiness Overview
            </button>
            <h2 className="module-title" style={{ marginTop: "8px" }}>
              🧠 Professional Behaviour & Personality Guidance
            </h2>
            <p className="module-subtitle">
              Actionable communication, confidence, and workplace etiquette guidance for interviews.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setActiveGuide("personality")}
          >
            📄 Professional Behaviour Guide
          </button>
        </div>

        {/* GUIDANCE OVERVIEW BANNER */}
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 18px", margin: "18px 0 22px 0" }}>
          <p style={{ margin: 0, fontSize: "13.5px", color: "#475569", lineHeight: "1.6" }}>
            💡 <strong>Interview Standard:</strong> Technical skill secures the interview, but communication, non-verbal presence, and professional conduct determine hiring decisions. Review and practice the 7 key behavioral areas below.
          </p>
        </div>

        {/* 7 PRACTICAL GUIDANCE CARDS GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px", marginBottom: "24px" }}>
          {/* 1. COMMUNICATION */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#2563eb", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🗣️</span>
              <span>Communication</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Clear articulation:</strong> Speak at a steady, moderate pace and articulate technical concepts without rushing.</li>
              <li><strong>Direct answers first:</strong> Answer the core question directly in your opening sentence before adding context.</li>
              <li><strong>Structured signposting:</strong> Use signposts (e.g. <em>"There are two primary trade-offs to consider..."</em>) to prevent rambling.</li>
              <li><strong>Active listening:</strong> Allow the interviewer to finish speaking completely and confirm requirements before answering.</li>
            </ul>
          </div>

          {/* 2. CONFIDENCE */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#059669", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>💪</span>
              <span>Confidence</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Poise under pressure:</strong> Take a comfortable 2-second breath before answering rather than nervously rushing.</li>
              <li><strong>Eliminate filler words:</strong> Practice replacing fillers like <em>'um'</em>, <em>'like'</em>, and <em>'you know'</em> with deliberate silent pauses.</li>
              <li><strong>Rehearse self-intro pitch:</strong> Practice your 60-second background summary until it flows naturally and authentically.</li>
              <li><strong>Conviction with openness:</strong> Confidently defend architectural choices with data while staying receptive to feedback.</li>
            </ul>
          </div>

          {/* 3. PROFESSIONAL BEHAVIOUR */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#7c3aed", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🤝</span>
              <span>Professional Behaviour</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Punctuality & readiness:</strong> Join virtual meeting links 5 minutes early; ensure audio, camera, and tools are functional.</li>
              <li><strong>Accountability:</strong> Take full ownership of mistakes; explain how you resolved them without blaming tools or peers.</li>
              <li><strong>Team recognition:</strong> Freely credit collaborators for their contributions and highlight how you assist teammates.</li>
              <li><strong>Constructive attitude:</strong> Treat critical pushback or alternative code ideas as collaborative problem solving.</li>
            </ul>
          </div>

          {/* 4. INTERVIEW ETIQUETTE */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#db2777", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>👔</span>
              <span>Interview Etiquette</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Respectful greeting:</strong> Welcome panel members warmly by name with professional courtesy and positive energy.</li>
              <li><strong>Admitting unknown concepts:</strong> Never fabricate answers. Say: <em>"I haven't worked with X yet, but based on Y, I would approach it by..."</em></li>
              <li><strong>Insightful closing questions:</strong> Always prepare 2–3 questions regarding system architecture, team challenges, and engineering culture.</li>
              <li><strong>Post-interview follow-up:</strong> Send a concise, polite appreciation email within 24 hours of completing your round.</li>
            </ul>
          </div>

          {/* 5. BODY LANGUAGE */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#ea580c", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🧍</span>
              <span>Body Language</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Upright posture:</strong> Sit upright with shoulders open, avoiding slouching or leaning back passively.</li>
              <li><strong>Eye contact & camera alignment:</strong> Position your camera at eye level and look directly into the lens when delivering key points.</li>
              <li><strong>Attentive facial cues:</strong> Nod naturally to demonstrate understanding and maintain an engaged, friendly expression.</li>
              <li><strong>Natural hand gestures:</strong> Use controlled hand gestures to visually describe relationships, flows, and architectures.</li>
            </ul>
          </div>

          {/* 6. PROJECT EXPLANATION */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#0891b2", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>📐</span>
              <span>Project Explanation</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Problem statement first:</strong> Define the real-world problem and user motivation in 1–2 clear opening sentences.</li>
              <li><strong>Architectural rationale:</strong> Explain why specific technologies, databases, and libraries were selected over alternatives.</li>
              <li><strong>Your direct contribution:</strong> Clearly specify the exact modules, APIs, and features that you personally implemented.</li>
              <li><strong>Hardest bug resolved:</strong> Walk through a challenging obstacle, your systematic root-cause diagnosis, and the lasting fix.</li>
            </ul>
          </div>

          {/* 7. PROFESSIONAL COMMUNICATION */}
          <div className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: "15px", fontWeight: "700", color: "#4f46e5", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>💼</span>
              <span>Professional Communication</span>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6", flex: 1 }}>
              <li><strong>Written precision:</strong> Compose concise, well-structured emails, status updates, and pull request descriptions.</li>
              <li><strong>Proactive communication:</strong> Promptly raise technical blockers, trade-offs, and estimated resolution timelines.</li>
              <li><strong>Objective discourse:</strong> Support engineering suggestions with benchmarks, metrics, and requirements rather than subjective opinion.</li>
              <li><strong>Constructive code reviews:</strong> Provide respectful, actionable feedback focused on system quality, maintainability, and testing.</li>
            </ul>
          </div>
        </div>
      </div>
    );
  };

  // ====================================================
  // SUBVIEW 4: MOCK INTERVIEW
  // ====================================================
  const renderMockView = () => {
    return (
      <div className="readiness-subview">
        {/* SUBVIEW HEADER */}
        <div className="readiness-header-row">
          <div>
            <button
              type="button"
              className="readiness-back-link"
              onClick={() => setCurrentView("overview")}
            >
              ← Back to Career Readiness Overview
            </button>
            <h2 className="module-title" style={{ marginTop: "8px" }}>
              🎤 Mock Interview Practice
            </h2>
            <p className="module-subtitle">
              Simulate an end-to-end interview tailored to your target career ({targetCareerTitle}).
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setActiveGuide("mock")}
          >
            📄 Mock Interview Guide
          </button>
        </div>

        {!mockCompleted ? (
          /* ACTIVE INTERVIEW QUESTION CARD */
          <div className="card readiness-mock-card" style={{ marginTop: "16px" }}>
            {/* QUESTION STEP PILLS */}
            <div className="mock-step-indicator-bar">
              {mockQuestions.map((q, idx) => {
                const isAnswered = (mockAnswers[q.id] || "").trim().length > 0;
                const isCurrent = mockStep === idx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`mock-step-pill ${isCurrent ? "current" : ""} ${isAnswered ? "answered" : ""}`}
                    onClick={() => {
                      const currentAnswer = (mockAnswers[currentMockQuestion.id] || "").trim();
                      if (idx > mockStep && !currentAnswer) {
                        setMockError("Please answer this question before continuing.");
                        return;
                      }
                      setMockError("");
                      setMockStep(idx);
                    }}
                    title={`Question ${q.id}: ${q.stage}`}
                  >
                    <span>Q{q.id}</span>
                    {isAnswered && <span>✓</span>}
                  </button>
                );
              })}
            </div>

            {/* PROGRESS BAR */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "700", color: "#64748b", marginBottom: "4px" }}>
                <span>STAGE: {currentMockQuestion.stage.toUpperCase()}</span>
                <span>Question {mockStep + 1} of {mockQuestions.length}</span>
              </div>
              <div className="progress-summary-bar-bg">
                <div
                  className="progress-summary-bar-fill fill-readiness"
                  style={{ width: `${((mockStep + 1) / mockQuestions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* INTERVIEWER SPEECH BUBBLE */}
            <div className="mock-interviewer-bubble">
              <div className="interviewer-avatar">
                <span>🤖</span>
              </div>
              <div className="interviewer-speech">
                <span className="interviewer-label">Interviewer (CareerGuide)</span>
                <p className="interviewer-text">{currentMockQuestion.prompt}</p>
                <div className="interviewer-hint">
                  <strong>💡 Answering Tip:</strong> {currentMockQuestion.hint}
                </div>
              </div>
            </div>

            {/* STUDENT ANSWER AREA */}
            <div style={{ marginTop: "20px" }}>
              <label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", marginBottom: "6px", display: "block" }}>
                Your Answer: <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <textarea
                className="admin-send-textarea"
                rows={7}
                placeholder="Type your structured answer here. Speak as if talking directly to your interviewer..."
                value={mockAnswers[currentMockQuestion.id] || ""}
                onChange={(e) => handleMockAnswerChange(e.target.value)}
              />

              {/* INLINE VALIDATION ERROR */}
              {mockError && (
                <div className="mock-inline-error" role="alert">
                  <span style={{ fontSize: "16px" }}>⚠️</span>
                  <span>{mockError}</span>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px", fontSize: "12px", color: "#94a3b8" }}>
                <span>
                  Words: {(mockAnswers[currentMockQuestion.id] || "").trim().split(/\s+/).filter(Boolean).length}
                </span>
                <span>Target role: {targetCareerTitle}</span>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
              <button
                type="button"
                className="btn btn-outline"
                disabled={mockStep === 0}
                onClick={handlePrevMock}
              >
                ← Previous
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={mockStep === mockQuestions.length - 1 ? handleSubmitMock : handleNextMock}
              >
                {mockStep === mockQuestions.length - 1 ? "Submit Interview 🏁" : "Next Question →"}
              </button>
            </div>
          </div>
        ) : (
          /* MOCK INTERVIEW SUMMARY & QUALITATIVE REVIEW */
          <div className="card readiness-summary-card" style={{ marginTop: "16px" }}>
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div style={{ fontSize: "40px", marginBottom: "8px" }}>🎉</div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "20px", fontWeight: "800", color: "#1e293b" }}>
                Mock Interview Complete!
              </h3>
              <p style={{ margin: 0, fontSize: "13.5px", color: "#64748b" }}>
                You completed {mockQualitativeFeedback.answeredCount} of {mockQualitativeFeedback.totalQuestions} questions for the{" "}
                <strong>{targetCareerTitle}</strong> track.
              </p>
            </div>

            {/* QUALITATIVE FEEDBACK SECTIONS */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "20px" }}>
              {/* STRONG AREAS */}
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "16px" }}>
                <h4 style={{ margin: "0 0 10px 0", fontSize: "14.5px", fontWeight: "700", color: "#166534", display: "flex", alignItems: "center", gap: "6px" }}>
                  <span>✓</span>
                  <span>Strong Areas</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#14532d", lineHeight: "1.6" }}>
                  {mockQualitativeFeedback.strongAreas.length > 0 ? (
                    mockQualitativeFeedback.strongAreas.map((sa, i) => <li key={i}>{sa}</li>)
                  ) : (
                    <li>Keep practicing to build your verbal fluency and confidence.</li>
                  )}
                </ul>
              </div>

              {/* NEEDS IMPROVEMENT */}
              <div style={{ background: "#fffbeb", border: "1px solid #fef3c7", borderRadius: "8px", padding: "16px" }}>
                <h4 style={{ margin: "0 0 10px 0", fontSize: "14.5px", fontWeight: "700", color: "#92400e", display: "flex", alignItems: "center", gap: "6px" }}>
                  <span>⚠️</span>
                  <span>Areas for Improvement</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#78350f", lineHeight: "1.6" }}>
                  {mockQualitativeFeedback.improvementAreas.length > 0 ? (
                    mockQualitativeFeedback.improvementAreas.map((ia, i) => <li key={i}>{ia}</li>)
                  ) : (
                    <li>Maintain strong consistency and clear transitions across all questions.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* RECOMMENDED NEXT STEPS */}
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px", marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0", fontSize: "14.5px", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "6px" }}>
                <span>📋</span>
                <span>Recommended Next Steps</span>
              </h4>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569", lineHeight: "1.6" }}>
                {mockQualitativeFeedback.nextSteps.map((ns, i) => <li key={i}>{ns}</li>)}
              </ul>
            </div>

            {/* ACTION BUTTONS */}
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRestartMock}
              >
                🔄 Restart Interview
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setCurrentView("overview")}
              >
                ← Return to Overview
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ====================================================
  // MAIN LANDING: 2x2 CARD GRID OVERVIEW
  // ====================================================
  const renderOverview = () => {
    return (
      <div className="career-readiness-container module-container">
        {/* HEADER BANNER */}
        <div className="module-header-banner">
          <div>
            <div className="progress-header-badge">PLACEMENT & INTERVIEW HUB</div>
            <h2 className="module-title">🏆 Career Readiness</h2>
            <p className="module-subtitle">
              Prepare for technical, HR and professional interviews tailored to your target career.
            </p>
          </div>
        </div>

        {/* TARGET ROLE BENCHMARK BANNER */}
        <div className="card readiness-target-banner" style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--primary)" }}>
                INTERVIEW PREPARATION BENCHMARK
              </span>
              <h3 style={{ margin: "3px 0 0 0", fontSize: "17px", fontWeight: "800", color: "#1e293b" }}>
                🎯 Target Career: {targetCareerTitle}
              </h3>
              <p style={{ margin: "2px 0 0 0", fontSize: "12.5px", color: "#64748b" }}>
                Interview simulations and technical question banks are synchronized with this career track.
              </p>
            </div>

            {onNavigateSection && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => onNavigateSection("recommendation")}
              >
                Switch Target Career →
              </button>
            )}
          </div>
        </div>

        {/* 2x2 CORE CARD GRID */}
        <div className="readiness-grid-2x2">
          {/* CARD 1: TECHNICAL INTERVIEW */}
          <div className="card readiness-feature-card">
            <div className="readiness-card-top">
              <span className="readiness-card-icon">💻</span>
              <span className="badge badge-platform">Core Skills</span>
            </div>
            <h3 className="readiness-card-title">Technical Interview</h3>
            <p className="readiness-card-desc">
              Practice technical questions based on your skills and target role, complete with clear explanations, expected concepts, and syntax examples.
            </p>
            <div className="readiness-card-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentView("technical")}
              >
                Start Technical Practice →
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveGuide("technical")}
              >
                📄 Preparation Guide
              </button>
            </div>
          </div>

          {/* CARD 2: HR INTERVIEW */}
          <div className="card readiness-feature-card">
            <div className="readiness-card-top">
              <span className="readiness-card-icon">👔</span>
              <span className="badge badge-platform">Behavioral</span>
            </div>
            <h3 className="readiness-card-title">HR Interview</h3>
            <p className="readiness-card-desc">
              Prepare for common HR and behavioral questions. Understand what recruiters evaluate, study proven answer structures (like the STAR method), and outline your responses.
            </p>
            <div className="readiness-card-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentView("hr")}
              >
                Practice HR Questions →
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveGuide("hr")}
              >
                📄 HR Guide
              </button>
            </div>
          </div>

          {/* CARD 3: PERSONALITY GUIDANCE */}
          <div className="card readiness-feature-card">
            <div className="readiness-card-top">
              <span className="readiness-card-icon">🧠</span>
              <span className="badge badge-platform">Etiquette</span>
            </div>
            <h3 className="readiness-card-title">Personality Guidance</h3>
            <p className="readiness-card-desc">
              Improve communication, confidence, workplace teamwork, and interview etiquette. Take an optional self-assessment to discover your primary personal focus areas.
            </p>
            <div className="readiness-card-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentView("personality")}
              >
                View Guidance →
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveGuide("personality")}
              >
                📄 Professional Guide
              </button>
            </div>
          </div>

          {/* CARD 4: MOCK INTERVIEW */}
          <div className="card readiness-feature-card">
            <div className="readiness-card-top">
              <span className="readiness-card-icon">🎤</span>
              <span className="badge badge-platform">Interactive</span>
            </div>
            <h3 className="readiness-card-title">Mock Interview</h3>
            <p className="readiness-card-desc">
              Simulate a full, question-by-question interview for your target role. Receive grounded qualitative feedback on your strengths, improvement areas, and next steps.
            </p>
            <div className="readiness-card-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentView("mock")}
              >
                Start Mock Interview →
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveGuide("mock")}
              >
                📄 Preparation Guide
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="career-readiness-wrapper">
      {renderGuideModal()}
      {currentView === "overview" && renderOverview()}
      {currentView === "technical" && renderTechnicalView()}
      {currentView === "hr" && renderHrView()}
      {currentView === "personality" && renderPersonalityView()}
      {currentView === "mock" && renderMockView()}
    </div>
  );
}
