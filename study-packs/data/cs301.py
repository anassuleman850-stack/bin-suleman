COURSE = {
    "code": "CS301",
    "slug": "Data-Structures",
    "title": "Data Structures",
    "semester_line": "Semester 3  ·  BS Computer Science  ·  3 credit hours (CS301P lab runs alongside)",
    "tagline": "Every lecture, the books worth opening, and the questions VU actually asks.",
    "pages_estimate": "Pack 1 of 4  ·  CS301, CS302, MTH301, STA301",

    "cover_items": [
        "The paper you are sitting",
        "Marks, time and the midterm/final split, and how to use the four layers of this pack.",
        "Where to get the material",
        "The official handout, the books VU prescribes, what each one is good for, and free legal alternatives.",
        "Syllabus map",
        "All 45 lectures in order, tagged Mid or Final, with tick boxes for your own revision.",
        "Topic summaries",
        "Eleven modules condensed to what you must be able to rebuild from memory.",
        "Important questions, with answers",
        "14 one-mark MCQs, 8 three-mark shorts and 6 five-mark longs, each with the key or solution outline.",
        "Strategy and sprint plan",
        "Where marks are actually lost, and a seven-day plan for lectures 1-22.",
    ],

    "handout_note":
        "CS301 handout: 45 lectures, 505 pages, 3.4 MB. Download it from VULMS -> CS301 -> Downloads "
        "(sign in with your student ID); if the LMS is down, the same official PDF is mirrored at "
        "vubuddy.com/courses/cs301 and genrica.com. Every lecture in the handout opens with a "
        "'Reading Material' line naming the exact chapter and section of Weiss to read - that line is "
        "the single most useful thing in the document, because it tells you which four pages of a "
        "600-page textbook the lecture came from.",

    "books": [
        {"title": "Data Structures and Algorithm Analysis in C++",
         "author": "Mark Allen Weiss, 2nd ed.",
         "ed": "ISBN 0-201-36122-1",
         "use": "The prescribed reference. The handout cites Chapter 3 for lists and stacks. Read the section named in each lecture, not the chapter."},
        {"title": "Data Structures and Algorithms in C++",
         "author": "Adam Drozdek, 4th ed.",
         "ed": "Cengage",
         "use": "Best explanations of AVL rotations if the handout's diagrams confuse you. Not prescribed, so read it only for the topic that is failing."},
        {"title": "Fundamentals of Data Structures in C++",
         "author": "Horowitz, Sahni and Anderson-Freed, 2nd ed.",
         "ed": "Universities Press",
         "use": "The classic Pakistani-university text. Good on disjoint sets and skip lists, which most other books rush."},
        {"title": "Data Structures and Algorithms Made Easy",
         "author": "Narasimha Karumanchi",
         "ed": "CareerMonk",
         "use": "Pure exam practice: hundreds of short problems with solutions. Use it for drilling, never as your first read."},
        {"title": "Introduction to Algorithms (CLRS)",
         "author": "Cormen, Leiserson, Rivest, Stein, 3rd ed.",
         "ed": "MIT Press",
         "use": "For proofs and asymptotic notation. Overkill for a 30-mark paper - dip in only if a complexity argument is asked."},
    ],

    "free": [
        {"name": "Open Data Structures (in C++)",
         "url": "opendatastructures.org",
         "note": "Free, open-licence textbook by Pat Morin. Covers lists, trees, heaps, hashing, graphs at exactly the right level for this course."},
        {"name": "VisuAlgo",
         "url": "visualgo.net",
         "note": "Animated AVL rotations, BST operations, heap operations and hash tables. Watch a rotation here, then draw it on paper."},
        {"name": "VU's own video lectures",
         "url": "VULMS -> CS301 -> Lectures",
         "note": "45 recorded lectures by the course author. The fastest way to cover a topic you missed, at 1.5x speed."},
        {"name": "MIT OCW 6.006",
         "url": "ocw.mit.edu",
         "note": "Deeper algorithms course. Useful only if you plan to take CS502 next semester; skip it during exam weeks."},
    ],

    "modules": [
        {"title": "Lists and the ADT idea", "lec": "1-4",
         "summary":
             "A data structure is judged on three costs: space, time per operation and programming "
             "effort. The List ADT fixes the operations (create, insert, remove, get, update, find, "
             "length) and leaves the representation open. An array-based list gives O(1) get and "
             "update by index but O(n) insert and remove in the middle, because every later element "
             "must shift. A linked list stores each element in a node with a pointer, so insert and "
             "remove become O(1) once you are standing at the position, but get(i) becomes O(n) "
             "because you must walk. Doubly linked lists add a previous pointer so you can delete "
             "given a node in O(1); circular lists remove the null termination and make the Josephus "
             "problem one line of pointer work.",
         "weight": "Very high. The array-vs-linked cost table is asked as an MCQ in almost every paper, and appears inside long questions about list implementation."},

        {"title": "Stacks and expression processing", "lec": "5-8",
         "summary":
             "A stack is a LIFO collection with push, pop, top and isEmpty. Array implementation is "
             "simple but fixed capacity - overflow is a real state you must check. Linked "
             "implementation grows on demand but costs a pointer per element. The examinable "
             "applications are all about expressions: converting infix to postfix (output operands "
             "immediately, push operators, pop while the stack top has higher or equal precedence), "
             "evaluating postfix (push operands, pop two on an operator) and checking balanced "
             "brackets. The handout also uses the stack to explain what a process's memory looks "
             "like when a function is called - activation records, and why recursion costs stack "
             "space.",
         "weight": "Very high. One conversion or one postfix evaluation is close to guaranteed as a short question."},

        {"title": "Queues and priority queues", "lec": "9-11",
         "summary":
             "A queue is FIFO with enqueue at the rear and dequeue at the front. A naive array queue "
             "wastes space as the front creeps forward, so the course uses a circular array where "
             "rear = (rear + 1) mod N; with a separate count, full means count == N. A priority "
             "queue ignores arrival order and always returns the highest-priority element, so it "
             "cannot be a plain circular array - it is implemented with a heap (later in the course) "
             "or with a sorted/unsorted list, and the handout compares the costs of those choices.",
         "weight": "High. Circular queue conditions and the full test are standard one-mark MCQs."},

        {"title": "Binary trees and traversals", "lec": "12-15",
         "summary":
             "A binary tree is a hierarchy where each node has at most two children; height, level, "
             "leaf, sibling and subtree are all examinable vocabulary. It is usually implemented with "
             "left/right pointers rather than an array. The four traversals are the heart of the "
             "topic: preorder (node, left, right), inorder (left, node, right), postorder (left, "
             "right, node) and level order (a queue, level by level). Recursion is what makes the "
             "first three one-liners, and the handout spends a lecture on how recursive calls unwind. "
             "A binary search tree adds the ordering rule that everything left is smaller and "
             "everything right is larger, which makes inorder traversal output sorted keys.",
         "weight": "Very high. Draw-a-tree-and-write-four-traversals is a classic 5-mark question."},

        {"title": "BST operations, deletion and degeneration", "lec": "16-19",
         "summary":
             "Searching a BST compares at each level, so cost equals the height: O(log n) when "
             "balanced, O(n) when the tree degenerates into a chain - which is exactly what happens "
             "if you insert already-sorted keys. Insertion follows the search path to a null slot. "
             "Deletion has three cases: a leaf is simply removed; a node with one child is spliced "
             "out; a node with two children is replaced by its inorder successor (or predecessor) "
             "and the successor is then deleted from its old position. The lectures on reference "
             "variables and the const keyword are about passing pointers into these routines safely "
             "in C++ - they are more likely to appear in the lab than in the theory paper.",
         "weight": "High. The three deletion cases, and why sorted insertion degenerates a BST, are frequent short questions."},

        {"title": "AVL trees and rotations", "lec": "20-23",
         "summary":
             "An AVL tree is a BST in which every node satisfies |height(left) - height(right)| <= 1, "
             "which keeps height O(log n). After each insertion you walk back up, find the first node "
             "that breaks the rule, and fix it with one of four rotations: LL (single right "
             "rotation), RR (single left rotation), LR (left then right) and RL (right then left). "
             "Rotation is a constant-time pointer shuffle that preserves inorder order. Deletion uses "
             "the same four cases and may need several rotations on the way up. The lecture set walks "
             "through each case and then re-implements the tree with height bookkeeping.",
         "weight": "Very high and very rewarding: rotations are worth 5 marks and are pure procedure. Learn to draw the four shapes without thinking."},

        {"title": "Trees in use: expressions, Huffman, threaded trees", "lec": "24-28",
         "summary":
             "Expression trees store operators in internal nodes and operands in leaves, so postfix "
             "becomes a postorder walk and evaluation is a bottom-up recursion. Huffman coding builds "
             "an optimal prefix-free code by repeatedly merging the two lowest-frequency nodes - the "
             "result is a tree whose weighted path length is minimum, which is why no codeword is a "
             "prefix of another. The lecture on properties covers the standard counting results "
             "(a tree with L leaves and all internal nodes having two children has L - 1 internal "
             "nodes; a binary tree of height h holds at most 2^h - 1 nodes). Threaded trees replace "
             "null pointers with links to inorder predecessors and successors so traversal needs no "
             "stack.",
         "weight": "Medium to high. Huffman is a favourite 5-mark question because it is a procedure you can mark step by step."},

        {"title": "Heaps", "lec": "29-33",
         "summary":
             "A heap is a complete binary tree with the heap-order property - every parent is smaller "
             "than its children for a min-heap - so the minimum is always at the root. Completeness "
             "means it can live in a plain array with no pointers, and the arithmetic is the "
             "examinable part: for 1-based indexing the children of i are 2i and 2i+1 and the parent "
             "is i/2. Insert appends and sifts up; deleteMin moves the last element to the root and "
             "sifts down. Both are O(log n) and buildHeap from an arbitrary array is O(n). This is "
             "the structure behind the priority queue and behind heap sort.",
         "weight": "Very high. Index arithmetic and a deleteMin trace are standard questions, and the heap is reused in graph algorithms next semester."},

        {"title": "Disjoint sets (union-find)", "lec": "33-37",
         "summary":
             "The disjoint-set ADT maintains a collection of non-overlapping sets supporting union and "
             "find, which answers 'are these two elements in the same set'. It is the natural tool "
             "for equivalence relations and for the dynamic equivalence problem where sets merge over "
             "time. With union by size (or rank) plus path compression, a sequence of operations "
             "costs almost constant amortised time. The course uses two striking applications: image "
             "segmentation, where neighbouring pixels of similar colour are unioned, and maze "
             "generation, where walls are removed between cells that are not yet connected.",
         "weight": "Medium. Usually one MCQ on complexity, occasionally a short question on the two optimisations."},

        {"title": "Tables, search and hashing", "lec": "38-43",
         "summary":
             "The Table ADT supports insert, find and remove by key. Sorted-array binary search gives "
             "O(log n) find but O(n) insert. A skip list adds express lanes of pointers for expected "
             "O(log n) operations without rebalancing. Hashing goes further: a hash function maps a "
             "key to a bucket, so the average cost depends on the load factor alpha = n / tableSize, "
             "not on n. Collisions are handled by separate chaining (a list per bucket) or open "
             "addressing (linear probing, quadratic probing, double hashing). Open addressing needs "
             "tombstones for deletion and degrades badly above alpha around 0.5; chaining tolerates "
             "higher load factors.",
         "weight": "High. Load factor, the two collision families and a small insertion trace are recurring questions."},

        {"title": "Sorting and course wrap-up", "lec": "44-45",
         "summary":
             "The course closes with the comparison sorts and their costs: insertion sort O(n^2) but "
             "excellent on nearly-sorted data, selection sort O(n^2) with the fewest swaps, merge sort "
             "O(n log n) always with O(n) extra space, quicksort O(n log n) average and O(n^2) worst "
             "case with median-of-three or random pivot to make the bad case unlikely, heap sort "
             "O(n log n) in place, and the lower bound argument that no comparison sort can beat "
             "O(n log n). Merge sort is stable; quicksort and heap sort are not.",
         "weight": "Medium. Costs and the O(n log n) lower bound are MCQ material; a hand-traced sort is occasionally a long question."},
    ],

    "lectures": [
        (1, "Introduction to data structures; selecting a structure; goals of the course", "Mid"),
        (2, "List implementation: add, next, remove, find; analysis of the array list", "Mid"),
        (3, "Linked list inside computer memory; linked list operations in C++", "Mid"),
        (4, "Methods of linked list; doubly and circularly linked lists; Josephus problem", "Mid"),
        (5, "ADT and stack; push, pop, top; stack using arrays", "Mid"),
        (6, "Uses of stack; balanced brackets; expressions", "Mid"),
        (7, "Infix, prefix and postfix notation; conversion using a stack", "Mid"),
        (8, "Evaluating postfix expressions; stack implementation review", "Mid"),
        (9, "Queues; circular array implementation; front, rear and count", "Mid"),
        (10, "Priority queues; implementation choices and their costs", "Mid"),
        (11, "Binary tree terminology; array and pointer representations", "Mid"),
        (12, "Operations on a binary tree; preorder, inorder, postorder traversal", "Mid"),
        (13, "Binary search tree; searching and the cost of search", "Mid"),
        (14, "Recursion; recursive calls and how they unwind", "Mid"),
        (15, "Level-order traversal using a queue", "Mid"),
        (16, "Deleting a node from a BST: the three cases", "Mid"),
        (17, "Reference variables in C++ and why the routines use them", "Mid"),
        (18, "Usage of the const keyword in tree and list code", "Mid"),
        (19, "Degenerate BST; why sorted insertion destroys the log cost", "Mid"),
        (20, "AVL tree: height balance and the balance factor (part 1)", "Mid"),
        (21, "AVL tree: insertion and height bookkeeping (part 2)", "Mid"),
        (22, "AVL rotations: LL and RR single rotations", "Mid"),
        (23, "AVL rotations: LR and RL double rotations", "Final"),
        (24, "Uses of binary trees; expression trees", "Final"),
        (25, "Expression tree evaluation and construction from postfix", "Final"),
        (26, "Huffman encoding; building an optimal prefix-free code", "Final"),
        (27, "Properties of binary trees; internal nodes, leaves and height", "Final"),
        (28, "Inorder traversal in threaded trees", "Final"),
        (29, "Heap: the heap-order property and completeness (part 1)", "Final"),
        (30, "Heap: array representation and index arithmetic (part 2)", "Final"),
        (31, "Implementation of a heap in C++", "Final"),
        (32, "Methods of heap: insert, deleteMin, sift up and sift down", "Final"),
        (33, "Uses of heap; buildHeap cost; introduction to the disjoint set ADT", "Final"),
        (34, "Equivalence relations and equivalence classes", "Final"),
        (35, "The dynamic equivalence problem", "Final"),
        (36, "Union and find operations; union by size and path compression", "Final"),
        (37, "Image segmentation and maze generation with disjoint sets", "Final"),
        (38, "Table ADT; operations and implementation choices", "Final"),
        (39, "Searching an array: binary search and its cost", "Final"),
        (40, "Skip list: express lanes and expected search cost", "Final"),
        (41, "Skip list continued; introduction to hashing", "Final"),
        (42, "Collision resolution: separate chaining and open addressing", "Final"),
        (43, "Applications of hashing; load factor and rehashing", "Final"),
        (44, "Sorting: insertion, selection, merge and quick sort compared", "Final"),
        (45, "Sorting continued; lower bounds; course overview", "Final"),
    ],

    "mcq": [
        ("In a singly linked list, which operation is O(n) in the worst case?",
         ["Insert a node at the head", "Remove the first node", "Search for a given value", "Return the size when a count is maintained"],
         2, "Search must walk the chain - L2."),
        ("Evaluate the postfix expression: 5 1 2 + 4 * + 3 -",
         ["14", "16", "12", "20"], 0, "1+2=3, 3*4=12, 12+5=17, 17-3=14 - L8."),
        ("Convert the infix expression A + B * C to postfix.",
         ["A B C * +", "A B + C *", "A B C + *", "* + A B C"], 0, "Operand, operand, operand, then * binds tighter, then + - L7."),
        ("A stack receives push(1), push(2), push(3), pop(), push(4), pop(), pop(). What is on top afterwards?",
         ["1", "2", "3", "4"], 0, "Sequence leaves only 1 in the stack - L5/L6."),
        ("A circular queue of capacity N keeps a separate count variable. It is full when",
         ["front == rear", "count == N", "(rear + 1) % N == front", "rear == N - 1"], 1, "With a count you may use every slot, so full is count == N - L9."),
        ("In a binary tree where every internal node has exactly two children and there are L leaves, the number of internal nodes is",
         ["L", "L - 1", "L + 1", "2L - 1"], 1, "Every internal node with two children adds one leaf beyond the first - L27."),
        ("Inorder traversal of a binary search tree prints the keys",
         ["in insertion order", "in ascending order", "in descending order", "level by level"], 1, "Left, node, right gives sorted order - L12/L13."),
        ("The worst-case height of a binary search tree with n nodes is",
         ["log n", "n / 2", "n - 1", "2^n"], 2, "A degenerate chain: one node per level - L19."),
        ("The AVL balance condition is that for every node",
         ["height(left) == height(right)", "|height(left) - height(right)| <= 1", "|height(left) - height(right)| <= 2", "the tree is complete"], 1, "Balance factor must be -1, 0 or +1 - L20."),
        ("A Huffman code is built so that it minimises",
         ["the number of distinct symbols", "the weighted path length", "the height of every leaf", "the number of bits per symbol equally"], 1, "Frequency-weighted path length is what the greedy merge minimises - L26."),
        ("In a min-heap stored in an array with 1-based indexing, the children of node i are at",
         ["i+1 and i+2", "2i and 2i+1", "2i-1 and 2i", "i/2 and i/2+1"], 1, "Parent is i/2, children are 2i and 2i+1 - L30."),
        ("With load factor alpha and uniform hashing, the expected time for an unsuccessful search in a hash table is",
         ["O(1)", "O(1 + alpha)", "O(log n)", "O(n alpha)"], 1, "Cost grows with the load factor, not with n directly - L42."),
        ("Which statement about sorting is correct?",
         ["Merge sort is O(n log n) in the worst case and is stable", "Quicksort is O(n log n) in the worst case", "Heap sort needs O(n) extra space", "Selection sort is stable"], 0, "Merge sort guarantees n log n and keeps equal keys in order - L44."),
        ("With union by size and path compression, a sequence of m union-find operations costs",
         ["O(m log n)", "O(m n)", "almost O(m), amortised", "O(m^2)"], 2, "Inverse-Ackermann factor, effectively constant - L36."),
    ],

    "shorts": [
        ("Define an abstract data type and state the ADT operations of a List.",
         "ADT = logical model: the data plus the allowed operations, with the representation hidden. List operations: createList, insert(X, position), remove(position), get(position), update(X, position), find(X), length. One line on why hiding the representation lets you swap array for linked list."),
        ("Differentiate singly, doubly and circularly linked lists and give one use of each.",
         "Singly: one next pointer, forward only, cheapest memory. Doubly: next and prev, O(1) delete given a node, used in LRU caches. Circular: last node points to first, no NULL, natural for round-robin scheduling and the Josephus problem."),
        ("Convert A + B * C - D / E to postfix, showing the stack at each step.",
         "Answer: A B C * + D E / -. Show the stack column: push +, then * on top (higher precedence), pop * then + when - arrives, similarly / then - at the end."),
        ("Evaluate the postfix expression 6 2 3 + - 3 8 2 / + * and show the stack after each token.",
         "Answer 7. 2+3=5; 6-5=1; 8/2=4; 3+4=7; 1*7=7 - stack finally holds 7."),
        ("What determines the cost of search in a BST, what makes a BST degenerate, and how does an AVL tree prevent it?",
         "Cost equals the height h: O(log n) when balanced, O(n) when a chain. Inserting sorted keys always goes one way, producing a chain. AVL enforces |bf| <= 1 at every node and repairs with rotations after each insert, keeping h = O(log n)."),
        ("State the four AVL rotation cases and the shape that triggers each.",
         "LL: insertion in the left subtree of the left child, fix with a single right rotation. RR: right of right, single left rotation. LR: left then right, left-rotate the child then right-rotate the node. RL: right then left, mirror of LR. Rotations preserve inorder order."),
        ("Explain Huffman coding and why the code must be prefix-free.",
         "Repeatedly merge the two lowest-frequency nodes; assign 0/1 to the two edges at each merge. Prefix-free means no codeword is a prefix of another, which is what makes decoding unambiguous without separators, and the tree guarantees minimum weighted path length."),
        ("Compare separate chaining and open addressing for collision resolution.",
         "Chaining: each bucket holds a list; deletions are simple; tolerates load factor above 1 but costs pointers and cache locality. Open addressing: probe the table itself; no pointers, better locality, but alpha must stay below roughly 0.5, deletion needs tombstones, and clustering hurts linear probing."),
    ],

    "longs": [
        ("Insert 3, 2, 1, 4, 5, 6, 7 into an initially empty AVL tree, showing every rotation.",
         "After 1: LL at 3, right-rotate, root 2 (1, 3). After 5: RR at 3, left-rotate, giving 2 with right child 4 (3, 5). After 6: node 2 unbalanced (bf -2) with right-right shape, left-rotate at 2, giving 4 (2 with 1 and 3, 5 with 6). After 7: node 5 unbalanced with right-right shape, left-rotate at 5. Final tree: root 4, left subtree 2 (1, 3), right subtree 6 (5, 7). Name each rotation and draw the tree after each insert."),
        ("Build a BST from 50, 30, 70, 20, 40, 60, 80 and write all four traversals.",
         "Preorder 50 30 20 40 70 60 80. Inorder 20 30 40 50 60 70 80. Postorder 20 40 30 60 80 70 50. Level order 50 30 70 20 40 60 80. Inorder is sorted because it is a BST - say so, it earns the reasoning mark."),
        ("In the BST above, delete 30 and then delete 50, explaining the cases used.",
         "30 has two children -> replace with inorder successor 40, then remove 40 from its old place (it was a leaf). 50 is the root with two children -> replace with inorder successor 60. State the three cases explicitly: leaf, one child, two children."),
        ("Build a min-heap by inserting 10, 12, 6, 8, 4, 20, then perform deleteMin twice.",
         "After all inserts: 4 6 10 8 12 20. First deleteMin: move 20 to root, sift down past 6 then 8 -> 6 8 10 20 12. Second deleteMin: move 12 to root, sift down past 8 -> 8 12 10 20. Show the array after each swap."),
        ("Insert keys 12, 22, 32, 42 into a hash table of size 10 with h(k) = k mod 10, using (a) separate chaining and (b) linear probing. Compute the load factor.",
         "(a) all four collide at index 2 and form one chain of length 4. (b) they occupy 2, 3, 4, 5. Load factor alpha = 4/10 = 0.4. Add one line: probing gives better locality but clustering grows as alpha rises, while chaining degrades linearly."),
        ("Sort 8, 3, 5, 1, 9, 2 with merge sort and with quicksort (last element as pivot), showing the passes.",
         "Merge sort: [8,3][5,1][9,2] -> [3,8][1,5][2,9] -> [1,3,5,8] and [2,9] -> [1,2,3,5,8,9]. Quicksort with pivot 2: partition into [1] 2 [8,5,9,3]; recurse on the right with pivot 3 -> [ ] 3 [8,5,9]; pivot 9 -> [8,5] 9; pivot 5 -> [ ] 5 [8]. Final 1 2 3 5 8 9. Note the worst case O(n^2) occurs when the pivot is always the smallest or largest."),
    ],

    "traps": [
        ("Memorising C++ code instead of costs",
         "The paper asks what an operation costs and why, far more often than it asks you to write a class. Learn the array-versus-linked cost table cold."),
        ("Confusing a BST with a heap",
         "A BST orders left versus right for fast search; a heap orders parent versus children for fast minimum. Only the BST gives sorted traversal."),
        ("Saying O(n) with no working",
         "One line of justification - how many elements are touched - is often worth a mark on its own."),
        ("Leaving out AVL rotations",
         "Rotations are a 5-mark procedural question that appears almost every term. If you can draw the four shapes you have those marks."),
        ("Reading postfix left to right like infix",
         "Postfix needs a stack: push operands, and on an operator pop two and push the result. Practise five by hand."),
        ("Forgetting the heap is zero-cost to store",
         "Because a heap is complete, it needs no pointers - the array index arithmetic is the point of the whole topic."),
    ],

    "plan": [
        ("1", "Lectures 1-4: the List ADT, array versus linked lists, circular lists", "A one-page cost table you wrote yourself, plus 10 MCQs"),
        ("2", "Lectures 5-8: stacks, infix to postfix, postfix evaluation", "Ten expressions converted and evaluated by hand"),
        ("3", "Lectures 9-11: queues, circular queue conditions, priority queues", "Circular queue full/empty conditions written from memory"),
        ("4", "Lectures 12-15: tree vocabulary, four traversals, level order", "Five trees drawn with all traversals written out"),
        ("5", "Lectures 16-19: BST search, insert, the three delete cases, degeneration", "Long questions 2 and 3 done closed-book"),
        ("6", "Lectures 20-23: AVL balance, LL/RR/LR/RL rotations", "Long question 1 redone from scratch, no notes"),
        ("7", "All MCQs and shorts in this pack, closed-book; revise the cost table", "Every wrong answer traced to its lecture and re-read"),
    ],

    "facts": [
        ("Array list: get and update are O(1); insert and remove are O(n) because later elements shift.", "L2"),
        ("Linked list: insert or remove at a position is O(1), but get(i) is O(n) because you must walk.", "L3"),
        ("Stack is LIFO with push, pop, top, isEmpty; queue is FIFO with enqueue at the rear.", "L5, L9"),
        ("Postfix evaluation: push operands, pop two on an operator, push the result.", "L8"),
        ("Inorder traversal of a binary search tree outputs the keys in ascending order.", "L12"),
        ("BST search cost equals the height: O(log n) balanced, O(n) when degenerate.", "L19"),
        ("AVL condition |height(left) - height(right)| <= 1, repaired by LL, RR, LR or RL rotations.", "L20-L23"),
        ("Heap in an array: children of i are 2i and 2i+1, parent is i/2; insert and deleteMin are O(log n).", "L30-L32"),
        ("Hash table: expected search O(1 + alpha), where alpha = n / tableSize.", "L42"),
        ("Merge sort is O(n log n) worst case and stable; quicksort is O(n^2) worst, O(n log n) average.", "L44"),
    ],

    "sources": [
        ("VU Open Courseware - CS301 reference books", "ocw.vu.edu.pk/ReferenceBooks.aspx?cat=Computer Science/Information Technology &course=CS301"),
        ("VU Open Courseware - CS301 course overview and 45-lecture calendar", "ocw.vu.edu.pk/CourseOverview.aspx?cat=Computer Science/Information Technology &course=CS301"),
        ("Official CS301 handout (45 lectures, 505 pages)", "VULMS -> CS301 -> Downloads; mirror at vubuddy.com/courses/cs301"),
        ("VU paper pattern notices", "vu.edu.pk -> NewsDetails (Spring 2023 final-term pattern); recent summary at vubuddy.com/guide/vu-paper-pattern"),
    ],
}
