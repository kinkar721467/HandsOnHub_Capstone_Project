/* ══════════════════════════════════════════════════════════════
   COURSE MOCK DATABASE  (replace with API later)
══════════════════════════════════════════════════════════════ */
export const COURSE_DB = {
  1: {
    id: 1,
    title: "Data Structures & Algorithms",
    subtitle: "Arrays · Trees · Graphs · Dynamic Programming",
    category: "DSA",
    instructor: { name: "Dr. Arjun Mehta", role: "Senior SDE, Google", avatar: null },
    totalChapters: 8,
    gradient: "linear-gradient(135deg,#4338ca,#7c3aed)",
    chapters: [
      {
        id: 1, title: "Introduction to DSA",
        duration: "18:30", completed: true, locked: false,
        notes: "DSA forms the foundation of programming. In this chapter we cover Big-O notation, time complexity analysis, and why choosing the right data structure dramatically changes the performance of your code.\n\nKey concepts:\n• Big-O, Big-Ω, Big-Θ notation\n• Time vs Space trade-offs\n• Amortised analysis\n• Recursion fundamentals",
        resources: [
          { title: "Big-O Cheat Sheet PDF",    type: "pdf",  url: "#" },
          { title: "Complexity Reference",      type: "pdf",  url: "#" },
          { title: "Recursion Visual Guide",    type: "link", url: "#" },
        ],
        quiz: [
          { q: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 1 },
          { q: "Which notation gives worst-case complexity?",    options: ["Big-Ω", "Big-Θ", "Big-O", "None"],  answer: 2 },
        ],
      },
      {
        id: 2, title: "Arrays & Strings",
        duration: "24:15", completed: true, locked: false,
        notes: "Arrays are the most fundamental data structure. Strings are essentially character arrays. Together they cover the majority of interview problems.\n\nKey patterns:\n• Two pointers technique\n• Sliding window\n• Prefix sums\n• Kadane's algorithm",
        resources: [
          { title: "Array Problems — LeetCode List", type: "link", url: "#" },
          { title: "String Manipulation Patterns",   type: "pdf",  url: "#" },
        ],
        quiz: [
          { q: "Sliding window is useful for?",  options: ["Trees", "Subarray problems", "Graphs", "Sorting"], answer: 1 },
          { q: "Kadane's algo solves?",           options: ["Longest path", "Max subarray sum", "Sorting", "DFS"], answer: 1 },
        ],
      },
      {
        id: 3, title: "Linked Lists",
        duration: "21:00", completed: false, locked: false,
        notes: "Linked lists give you dynamic memory allocation. Mastering pointer manipulation here will make trees and graphs trivial.\n\nTopics covered:\n• Singly & Doubly linked lists\n• Reversal patterns\n• Cycle detection (Floyd's algorithm)\n• Merge two sorted lists\n• Find the middle node",
        resources: [
          { title: "Linked List Visual Playground", type: "link", url: "#" },
          { title: "Top 15 Linked List Problems",   type: "pdf",  url: "#" },
        ],
        quiz: [
          { q: "Floyd's algorithm detects?", options: ["Duplicates", "Cycles", "Length", "Null"], answer: 1 },
          { q: "Doubly linked list has?",     options: ["1 pointer", "2 pointers", "3 pointers", "None"], answer: 1 },
        ],
      },
      {
        id: 4, title: "Stacks & Queues",
        duration: "19:45", completed: false, locked: false,
        notes: "Stacks (LIFO) and Queues (FIFO) are the backbone of BFS/DFS and expression parsing.\n\nPatterns:\n• Monotonic stack\n• Implement queue using stacks\n• BFS with queue\n• Valid parentheses",
        resources: [
          { title: "Monotonic Stack Explained", type: "pdf",  url: "#" },
          { title: "BFS vs DFS Comparison",     type: "link", url: "#" },
        ],
        quiz: [
          { q: "Stack uses which principle?", options: ["FIFO", "LIFO", "Random", "FILO"], answer: 1 },
          { q: "BFS uses?",                   options: ["Stack", "Queue", "Heap", "Tree"], answer: 1 },
        ],
      },
      {
        id: 5, title: "Trees & Binary Search Trees",
        duration: "28:20", completed: false, locked: true,
        notes: "Trees are hierarchical structures. BSTs allow O(log n) search. Mastering traversals unlocks most tree problems.",
        resources: [],
        quiz: [],
      },
      {
        id: 6, title: "Heaps & Priority Queues",
        duration: "22:10", completed: false, locked: true,
        notes: "Heaps enable O(log n) insertions and O(1) peek for min/max — critical for scheduling and Dijkstra's.",
        resources: [],
        quiz: [],
      },
      {
        id: 7, title: "Graphs & Shortest Paths",
        duration: "35:00", completed: false, locked: true,
        notes: "Graph traversal, BFS/DFS, Dijkstra, Bellman-Ford and Union-Find — the hardest and most rewarding section.",
        resources: [],
        quiz: [],
      },
      {
        id: 8, title: "Dynamic Programming",
        duration: "40:00", completed: false, locked: true,
        notes: "DP = recursion + memoization. Identify overlapping subproblems and optimal substructure to master this.",
        resources: [],
        quiz: [],
      },
    ],
    discussion: [
      { id: 1, name: "Rahul Sharma",   time: "2h ago",  text: "The Big-O section is extremely clear. Best explanation I've seen!", replies: 3 },
      { id: 2, name: "Priya Nair",     time: "5h ago",  text: "Can you please add more DP problems? The current set is great but I want harder ones.", replies: 7 },
      { id: 3, name: "Amit Verma",     time: "1d ago",  text: "Floyd's cycle detection was tricky at first but the visual helped a lot. Thanks!", replies: 2 },
    ],
  },

  2: {
    id: 2, title: "Full-Stack Web Development", subtitle: "React · Node · MongoDB",
    category: "Web Dev", instructor: { name: "Neha Kapoor", role: "Lead Engineer, Swiggy", avatar: null },
    totalChapters: 6, gradient: "linear-gradient(135deg,#0369a1,#4f46e5)",
    chapters: [
      { id:1, title:"HTML & CSS Foundations",     duration:"20:00", completed:true,  locked:false, notes:"Web fundamentals: semantic HTML, box model, flexbox, grid.", resources:[{title:"CSS Grid Guide",type:"pdf",url:"#"}], quiz:[{q:"Flexbox direction default?",options:["column","row","wrap","reverse"],answer:1}] },
      { id:2, title:"JavaScript Essentials",      duration:"28:00", completed:true,  locked:false, notes:"ES6+, closures, promises, async/await.", resources:[{title:"JS Cheat Sheet",type:"pdf",url:"#"}], quiz:[{q:"typeof null?",options:["null","object","undefined","string"],answer:1}] },
      { id:3, title:"React & Component Design",   duration:"35:00", completed:false, locked:false, notes:"JSX, hooks, state management, performance.", resources:[], quiz:[] },
      { id:4, title:"Node.js & Express API",      duration:"30:00", completed:false, locked:false, notes:"REST API, middleware, authentication.", resources:[], quiz:[] },
      { id:5, title:"MongoDB & Mongoose",         duration:"25:00", completed:false, locked:true,  notes:"Schema design, CRUD, aggregations.", resources:[], quiz:[] },
      { id:6, title:"Deployment & CI/CD",         duration:"18:00", completed:false, locked:true,  notes:"Docker, GitHub Actions, Vercel, Railway.", resources:[], quiz:[] },
    ],
    discussion: [
      { id:1, name:"Kavya R.",    time:"3h ago", text:"Node.js auth section is 🔥. Very practical!", replies:4 },
      { id:2, name:"Siddharth P.",time:"1d ago", text:"Could you add WebSocket content? Would love real-time features.", replies:2 },
    ],
  },
};

// Fallback for courses without full data
export function getCourse(id) {
  return COURSE_DB[id] ?? COURSE_DB[1];
}
