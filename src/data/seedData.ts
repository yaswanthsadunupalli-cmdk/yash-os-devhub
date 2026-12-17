import type {
  AppId,
  Course,
  DsaProblem,
  NoteItem,
  RadarItem,
  RoutineBlock,
  WindowState,
} from '../types/os';

export interface AppMeta {
  id: AppId;
  name: string;
  subtitle: string;
  shortLabel: string;
  accentGradient: string;
  glowColor: string;
}

export const APPS: AppMeta[] = [
  {
    id: 'arena',
    name: 'Arena',
    subtitle: 'Unified DSA & Java IDE',
    shortLabel: 'Arena',
    accentGradient: 'from-amber-400 via-orange-500 to-rose-500',
    glowColor: 'rgba(249, 115, 22, 0.4)',
  },
  {
    id: 'schedule',
    name: 'Schedule',
    subtitle: 'Daily Routine & Pomodoro',
    shortLabel: 'Schedule',
    accentGradient: 'from-sky-400 via-blue-500 to-indigo-600',
    glowColor: 'rgba(59, 130, 246, 0.4)',
  },
  {
    id: 'courses',
    name: 'Courses',
    subtitle: '2nd-Yr B.Tech CSE',
    shortLabel: 'Courses',
    accentGradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    glowColor: 'rgba(20, 184, 166, 0.4)',
  },
  {
    id: 'radar',
    name: 'AI Radar',
    subtitle: 'Live HN & arXiv Feed',
    shortLabel: 'AI Radar',
    accentGradient: 'from-violet-400 via-purple-500 to-fuchsia-600',
    glowColor: 'rgba(168, 85, 247, 0.4)',
  },
  {
    id: 'notes',
    name: 'Notes',
    subtitle: 'Scratchpad',
    shortLabel: 'Notes',
    accentGradient: 'from-yellow-300 via-amber-400 to-orange-500',
    glowColor: 'rgba(251, 191, 36, 0.35)',
  },
];

export const DEFAULT_WINDOWS: Record<AppId, WindowState> = {
  arena: {
    id: 'arena',
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex: 10,
    geometry: { x: 64, y: 28, width: 1020, height: 610 },
  },
  schedule: {
    id: 'schedule',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 9,
    geometry: { x: 112, y: 44, width: 920, height: 590 },
  },
  courses: {
    id: 'courses',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 8,
    geometry: { x: 96, y: 38, width: 980, height: 605 },
  },
  radar: {
    id: 'radar',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 7,
    geometry: { x: 130, y: 46, width: 940, height: 595 },
  },
  notes: {
    id: 'notes',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 6,
    geometry: { x: 148, y: 56, width: 880, height: 575 },
  },
};

export const INITIAL_DSA_PROBLEMS: DsaProblem[] = [
  {
    id: 'dsa-1',
    title: 'Two Sum',
    platform: 'LeetCode',
    topic: 'Arrays',
    pattern: 'HashMap Complement',
    difficulty: 'Easy',
    status: 'Solved',
    url: 'https://leetcode.com/problems/two-sum/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    notes: 'Store num -> index in a HashMap while iterating. Before inserting, check if (target - nums[i]) already exists.',
    javaCode: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
  },
  {
    id: 'dsa-2',
    title: "Maximum Subarray (Kadane's Algorithm)",
    platform: 'Striver A2Z',
    topic: 'Arrays',
    pattern: "Kadane's",
    difficulty: 'Medium',
    status: 'Solved',
    url: 'https://takeuforward.org/data-structure/kadanes-algorithm-maximum-subarray-sum-in-an-array/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Maintain current running sum; reset curr = 0 whenever curr drops below 0 after updating best.',
    javaCode: `class Solution {
    public int maxSubArray(int[] nums) {
        int best = nums[0];
        int curr = 0;
        for (int x : nums) {
            curr = Math.max(x, curr + x);
            best = Math.max(best, curr);
        }
        return best;
    }
}`,
  },
  {
    id: 'dsa-3',
    title: 'Sort Colors (0s, 1s, 2s)',
    platform: 'Striver A2Z',
    topic: 'Arrays',
    pattern: 'Dutch National Flag',
    difficulty: 'Medium',
    status: 'Revise',
    url: 'https://leetcode.com/problems/sort-colors/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Three pointers: low, mid, high. Swap nums[mid] == 0 with low++, advance mid++ on 1, swap 2 with high-- without advancing mid.',
    javaCode: `class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low++, mid++);
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high--);
            }
        }
    }

    private void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}`,
  },
  {
    id: 'dsa-4',
    title: 'Best Time to Buy and Sell Stock',
    platform: 'Apna College',
    topic: 'Arrays',
    pattern: 'Running Minimum',
    difficulty: 'Easy',
    status: 'Solved',
    url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Track minimum buy price seen so far and update maxProfit = Math.max(maxProfit, price - minBuy).',
    javaCode: `class Solution {
    public int maxProfit(int[] prices) {
        int minBuy = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int p : prices) {
            minBuy = Math.min(minBuy, p);
            maxProfit = Math.max(maxProfit, p - minBuy);
        }
        return maxProfit;
    }
}`,
  },
  {
    id: 'dsa-5',
    title: 'Product of Array Except Self',
    platform: 'LeetCode',
    topic: 'Arrays',
    pattern: 'Prefix & Suffix',
    difficulty: 'Medium',
    status: 'Todo',
    url: 'https://leetcode.com/problems/product-of-array-except-self/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'First pass writes prefix products into ans[]. Second pass multiplies by running suffix product from right to left.',
    javaCode: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        int prefix = 1;
        for (int i = 0; i < n; i++) {
            ans[i] = prefix;
            prefix *= nums[i];
        }
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            ans[i] *= suffix;
            suffix *= nums[i];
        }
        return ans;
    }
}`,
  },
  {
    id: 'dsa-6',
    title: 'Trapping Rain Water',
    platform: 'Apna College',
    topic: 'Two Pointers',
    pattern: 'Two Pointers',
    difficulty: 'Hard',
    status: 'Revise',
    url: 'https://leetcode.com/problems/trapping-rain-water/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Maintain leftMax and rightMax. Advance the smaller side because water trapped is bounded by the shorter wall.',
    javaCode: `class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] <= height[r]) {
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l++];
            } else {
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r--];
            }
        }
        return water;
    }
}`,
  },
  {
    id: 'dsa-7',
    title: 'Container With Most Water',
    platform: 'LeetCode',
    topic: 'Two Pointers',
    pattern: 'Greedy Two Pointers',
    difficulty: 'Medium',
    status: 'Solved',
    url: 'https://leetcode.com/problems/container-with-most-water/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Start at widest bounds (0, n-1). Always move the pointer with the smaller height inward.',
    javaCode: `class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            int h = Math.min(height[l], height[r]);
            best = Math.max(best, h * (r - l));
            if (height[l] < height[r]) l++;
            else r--;
        }
        return best;
    }
}`,
  },
  {
    id: 'dsa-8',
    title: '3Sum',
    platform: 'Striver A2Z',
    topic: 'Two Pointers',
    pattern: 'Sort + Two Pointers',
    difficulty: 'Medium',
    status: 'Todo',
    url: 'https://leetcode.com/problems/3sum/',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1)',
    notes: 'Sort array first, fix i (skip duplicates), then run standard two-pointer scan on [i+1, n-1] skipping duplicate pairs.',
    javaCode: `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];
                if (sum == 0) {
                    res.add(Arrays.asList(nums[i], nums[l++], nums[r--]));
                    while (l < r && nums[l] == nums[l - 1]) l++;
                    while (l < r && nums[r] == nums[r + 1]) r--;
                } else if (sum < 0) l++;
                else r--;
            }
        }
        return res;
    }
}`,
  },
  {
    id: 'dsa-9',
    title: 'Move Zeroes',
    platform: 'Striver A2Z',
    topic: 'Two Pointers',
    pattern: 'Fast & Slow Pointers',
    difficulty: 'Easy',
    status: 'Solved',
    url: 'https://leetcode.com/problems/move-zeroes/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Keep insertPos pointer for next non-zero element; swap whenever fast pointer encounters non-zero.',
    javaCode: `class Solution {
    public void moveZeroes(int[] nums) {
        int pos = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] != 0) {
                int tmp = nums[pos];
                nums[pos++] = nums[i];
                nums[i] = tmp;
            }
        }
    }
}`,
  },
  {
    id: 'dsa-10',
    title: 'Remove Duplicates from Sorted Array',
    platform: 'LeetCode',
    topic: 'Two Pointers',
    pattern: 'In-Place Dedup',
    difficulty: 'Easy',
    status: 'Solved',
    url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Write pointer k starts at 1; copy nums[i] whenever nums[i] != nums[k - 1].',
    javaCode: `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int k = 1;
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] != nums[k - 1]) {
                nums[k++] = nums[i];
            }
        }
        return k;
    }
}`,
  },
  {
    id: 'dsa-11',
    title: 'Valid Palindrome',
    platform: 'Apna College',
    topic: 'Strings',
    pattern: 'Two Pointers',
    difficulty: 'Easy',
    status: 'Solved',
    url: 'https://leetcode.com/problems/valid-palindrome/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Skip non-alphanumeric chars on both ends using Character.isLetterOrDigit before comparing lowercase chars.',
    javaCode: `class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                return false;
            }
            l++;
            r--;
        }
        return true;
    }
}`,
  },
  {
    id: 'dsa-12',
    title: 'Valid Anagram',
    platform: 'LeetCode',
    topic: 'Strings',
    pattern: 'Frequency Array',
    difficulty: 'Easy',
    status: 'Solved',
    url: 'https://leetcode.com/problems/valid-anagram/',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Use int[26] frequency balance: increment for s, decrement for t, verify all 26 buckets equal zero.',
    javaCode: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
            freq[t.charAt(i) - 'a']--;
        }
        for (int count : freq) {
            if (count != 0) return false;
        }
        return true;
    }
}`,
  },
  {
    id: 'dsa-13',
    title: 'Longest Palindromic Substring',
    platform: 'Striver A2Z',
    topic: 'Strings',
    pattern: 'Expand Around Center',
    difficulty: 'Medium',
    status: 'Todo',
    url: 'https://leetcode.com/problems/longest-palindromic-substring/',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1)',
    notes: 'Expand from each index i for odd (i, i) and even (i, i+1) palindrome centers, tracking best [start, end].',
    javaCode: `class Solution {
    public String longestPalindrome(String s) {
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            int len = Math.max(expand(s, i, i), expand(s, i, i + 1));
            if (len > end - start + 1) {
                start = i - (len - 1) / 2;
                end = i + len / 2;
            }
        }
        return s.substring(start, end + 1);
    }

    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--;
            r++;
        }
        return r - l - 1;
    }
}`,
  },
  {
    id: 'dsa-14',
    title: 'Chef and Happy String (HAPPYSTR)',
    platform: 'CodeChef',
    topic: 'Strings',
    pattern: 'Contiguous Streak',
    difficulty: 'Easy',
    status: 'Todo',
    url: 'https://www.codechef.com/problems/HAPPYSTR',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Scan string once and count consecutive vowels; if streak > 2 at any point, output HAPPY else SAD.',
    javaCode: `import java.util.*;

class Codechef {
    public static boolean isHappy(String s) {
        int streak = 0;
        for (char c : s.toCharArray()) {
            if ("aeiou".indexOf(c) >= 0) {
                if (++streak > 2) return true;
            } else {
                streak = 0;
            }
        }
        return false;
    }
}`,
  },
  {
    id: 'dsa-15',
    title: 'Chef and String (XYSTR)',
    platform: 'CodeChef',
    topic: 'Two Pointers',
    pattern: 'Greedy Adjacent Pairs',
    difficulty: 'Easy',
    status: 'Todo',
    url: 'https://www.codechef.com/problems/XYSTR',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    notes: 'Walk index i from 0 to n-2; whenever s[i] != s[i+1], form a pair and jump i += 2, else i += 1.',
    javaCode: `class Codechef {
    public static int maxPairs(String s) {
        int pairs = 0;
        for (int i = 0; i < s.length() - 1; ) {
            if (s.charAt(i) != s.charAt(i + 1)) {
                pairs++;
                i += 2;
            } else {
                i += 1;
            }
        }
        return pairs;
    }
}`,
  },
];

export const INITIAL_ROUTINE: RoutineBlock[] = [
  {
    id: 'rt-1',
    time: '06:00',
    endTime: '07:30',
    title: 'Morning DSA / Java Practice',
    category: 'DSA',
    completed: false,
    notes: 'Solve 2–3 Arena problems in Java and document optimal time/space notes.',
  },
  {
    id: 'rt-2',
    time: '08:00',
    endTime: '15:00',
    title: 'College Classes (RVR CSE)',
    category: 'CSE',
    completed: false,
    notes: '2nd-year B.Tech CSE lectures & labs (DAA, OOPJ, COA, DM, P&S, ML).',
  },
  {
    id: 'rt-3',
    time: '16:00',
    endTime: '18:00',
    title: 'Rest & Snacks',
    category: 'Health',
    completed: false,
    notes: 'Recharge post-college before evening workout.',
  },
  {
    id: 'rt-4',
    time: '18:00',
    endTime: '19:30',
    title: 'Running & Workout',
    category: 'Health',
    completed: false,
    notes: 'Cardio + strength session.',
  },
  {
    id: 'rt-5',
    time: '19:30',
    endTime: '20:10',
    title: 'Dinner & Shower',
    category: 'Health',
    completed: false,
    notes: 'Fuel up and reset for deep evening work.',
  },
  {
    id: 'rt-6',
    time: '20:10',
    endTime: '23:00',
    title: 'Deep Study (Coursework + ML + LeetCode)',
    category: 'Build',
    completed: false,
    notes: 'Check AI Radar updates, revise CSE modules, and upsolve tough LeetCode problems.',
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'daa',
    code: 'DAA',
    name: 'Design & Analysis of Algorithms',
    credits: 4,
    attendance: 92,
    nextDeadline: 'Lab 5: Divide & Conquer + Greedy · Fri',
    accent: 'from-amber-400 to-orange-500',
    modules: [
      { id: 'm1', title: 'Asymptotic Notation & Master Theorem', done: true },
      { id: 'm2', title: 'Divide & Conquer (Merge, Quick, Strassen)', done: true },
      { id: 'm3', title: 'Greedy Methods (Kruskal, Prim, Huffman)', done: false },
      { id: 'm4', title: 'Dynamic Programming & Backtracking', done: false },
    ],
    examNotes:
      '• Master Theorem: T(n) = aT(n/b) + f(n) — compare n^(log_b a) vs f(n).\n• Greedy proof technique: Exchange argument / stays ahead.\n• Dijkstra fails on negative edges; use Bellman-Ford O(VE).',
  },
  {
    id: 'oopj',
    code: 'OOPJ',
    name: 'OOP with Java',
    credits: 4,
    attendance: 94,
    nextDeadline: 'Collections & Streams Assignment · Mon',
    accent: 'from-sky-400 to-blue-500',
    modules: [
      { id: 'm1', title: 'Classes, Constructors & Encapsulation', done: true },
      { id: 'm2', title: 'Inheritance, Polymorphism & Interfaces', done: true },
      { id: 'm3', title: 'Exception Handling & Generics', done: true },
      { id: 'm4', title: 'Collections Framework & Multithreading', done: false },
    ],
    examNotes:
      '• Overloading = compile-time (different params); Overriding = runtime (same signature).\n• HashMap allows one null key; ConcurrentHashMap does not.\n• Always override hashCode() when overriding equals().',
  },
  {
    id: 'coa',
    code: 'COA',
    name: 'Computer Organization',
    credits: 3,
    attendance: 86,
    nextDeadline: 'Pipelining & Cache Quiz · Wed',
    accent: 'from-violet-400 to-purple-500',
    modules: [
      { id: 'm1', title: 'Number Systems, IEEE-754 & ALU Design', done: true },
      { id: 'm2', title: 'Instruction Cycle & Addressing Modes', done: true },
      { id: 'm3', title: '5-Stage Pipelining & Data/Control Hazards', done: false },
      { id: 'm4', title: 'Cache Mapping & Virtual Memory', done: false },
    ],
    examNotes:
      '• Speedup = k / (1 + stalls per instruction).\n• Direct-mapped cache: Block index = (Block Addr) mod (# lines).\n• Write-back reduces bus traffic using dirty bit.',
  },
  {
    id: 'dm',
    code: 'DM',
    name: 'Discrete Mathematics',
    credits: 3,
    attendance: 90,
    nextDeadline: 'Problem Set 4: Graph Theory · Tue',
    accent: 'from-pink-400 to-rose-500',
    modules: [
      { id: 'm1', title: 'Propositional Logic & Quantifiers', done: true },
      { id: 'm2', title: 'Relations, Functions & Posets', done: true },
      { id: 'm3', title: 'Recurrence Relations & Pigeonhole Principle', done: false },
      { id: 'm4', title: 'Graph Theory, Euler & Hamilton Paths', done: false },
    ],
    examNotes:
      '• Euler circuit exists iff connected & every vertex has even degree.\n• Planar graph: V - E + F = 2, and E <= 3V - 6 (simple).\n• Equivalence relation = reflexive + symmetric + transitive.',
  },
  {
    id: 'ps',
    code: 'P&S',
    name: 'Probability & Statistics',
    credits: 3,
    attendance: 88,
    nextDeadline: 'Distributions & Hypothesis Lab · Thu',
    accent: 'from-emerald-400 to-teal-500',
    modules: [
      { id: 'm1', title: 'Conditional Probability & Bayes Theorem', done: true },
      { id: 'm2', title: 'Random Variables, PMF, PDF & CDF', done: true },
      { id: 'm3', title: 'Binomial, Poisson & Normal Distributions', done: false },
      { id: 'm4', title: 'Central Limit Theorem & Hypothesis Testing', done: false },
    ],
    examNotes:
      '• Bayes: P(A|B) = P(B|A)P(A) / P(B).\n• Var(X) = E[X^2] - (E[X])^2.\n• Poisson approximates Binomial when n is large and p is small (lambda = np).',
  },
  {
    id: 'mlf',
    code: 'MLF',
    name: 'Machine Learning Foundations',
    credits: 4,
    attendance: 91,
    nextDeadline: 'Gradient Descent & Logistic Reg Notebook · Sat',
    accent: 'from-cyan-400 to-indigo-500',
    modules: [
      { id: 'm1', title: 'Linear Regression & Gradient Descent', done: true },
      { id: 'm2', title: 'Logistic Regression & Regularization (L1/L2)', done: true },
      { id: 'm3', title: 'Decision Trees, Random Forests & SVM', done: false },
      { id: 'm4', title: 'Bias-Variance Tradeoff & Cross-Validation', done: false },
    ],
    examNotes:
      '• L2 (Ridge) shrinks weights smoothly; L1 (Lasso) drives sparse weights to 0.\n• High bias = underfitting; high variance = overfitting.\n• Precision = TP/(TP+FP), Recall = TP/(TP+FN).',
  },
];

export const FALLBACK_RADAR_ITEMS: RadarItem[] = [
  {
    id: 'fb-news-1',
    title: 'Open-Source LLM Inference Optimization & Quantization Benchmarks',
    url: 'https://news.ycombinator.com/',
    source: 'Hacker News',
    publishedAt: 'Cached Fallback',
    summary: 'Live Hacker News AI/ML stories will appear here automatically when connected.',
    kind: 'news',
    tag: 'AI',
  },
  {
    id: 'fb-paper-1',
    title: 'Efficient Test-Time Compute Scaling in Reasoning Language Models',
    url: 'https://arxiv.org/list/cs.AI/recent',
    source: 'arXiv cs.AI',
    publishedAt: 'Cached Fallback',
    summary: 'Latest cs.LG / cs.AI preprints will load directly from arXiv / OpenAlex.',
    kind: 'paper',
    tag: 'cs.AI',
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Java DSA Quick Snippets',
    content: `# Java Competitive & Interview Snippets\n\n- Sort int[] descending? Convert or sort ascending and reverse with two pointers.\n- Frequency map for lowercase strings: int[] freq = new int[26];\n- Fast I/O for CodeChef: BufferedReader + StringTokenizer.\n- Always guard against integer overflow with long when summing subarrays!`,
    tags: ['java', 'dsa'],
    pinned: true,
    updatedAt: 'Today, 06:45 AM',
  },
  {
    id: 'note-2',
    title: 'RVR CSE Semester Revision',
    content: `## Weekly Focus\n\n1. Finish DAA Greedy proofs & DP transitions.\n2. Implement Java Threads producer-consumer for OOPJ lab.\n3. Practice Bayes & Normal distribution problems for P&S.`,
    tags: ['cse', 'exams'],
    pinned: true,
    updatedAt: 'Yesterday, 10:15 PM',
  },
];
