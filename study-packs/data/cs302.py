COURSE = {
    "code": "CS302",
    "slug": "Digital-Logic-Design",
    "title": "Digital Logic Design",
    "semester_line": "Semester 3  ·  BS Computer Science  ·  3 credit hours (CS302P lab runs alongside)",
    "tagline": "Number systems to state machines, with the design questions VU keeps asking.",
    "pages_estimate": "Pack 2 of 4  ·  CS301, CS302, MTH301, STA301",

    "cover_items": [
        "The paper you are sitting",
        "Marks, time and the midterm/final split, and how to use the four layers of this pack.",
        "Where to get the material",
        "The official handout, Floyd and Maini as VU prescribes them, and free legal alternatives.",
        "Syllabus map",
        "All 45 lectures in order, tagged Mid or Final, with tick boxes for your own revision.",
        "Topic summaries",
        "Ten modules, from binary arithmetic to ADC and DAC, condensed to what must be rebuildable.",
        "Important questions, with answers",
        "14 one-mark MCQs, 8 three-mark shorts and 6 five-mark design questions with solution outlines.",
        "Strategy and sprint plan",
        "The mistakes that cost marks in design questions, and a seven-day plan for lectures 1-22.",
    ],

    "handout_note":
        "CS302 handout: 45 lectures, 453 pages, 6.7 MB. Download it from VULMS -> CS302 -> Downloads "
        "with your student ID; the same official PDF is mirrored at "
        "vulms.vu.edu.pk/Courses/CS302/Downloads (some filenames need a login) and at "
        "vubuddy.com/courses/cs302. Unlike CS301, this handout is far more useful than the textbook, "
        "because the exam follows its worked examples and its exact device numbers - 74XX138, "
        "GAL16V8, the 555 timer - which differ from book to book.",

    "books": [
        {"title": "Digital Fundamentals",
         "author": "Thomas L. Floyd, 10th ed.",
         "ed": "ISBN 978-0-13-235923-8",
         "use": "The main prescribed reference. Best on number systems, gates, K-maps and flip-flops. The handout's diagrams are redrawn from it, so examples line up."},
        {"title": "Digital Electronics: Principles, Devices and Applications",
         "author": "Anil K. Maini",
         "ed": "Wiley, 2007",
         "use": "Second prescribed reference. Stronger on real devices, memory and logic families. VU's own courseware page links an online copy."},
        {"title": "Digital Design",
         "author": "M. Morris Mano, 3rd/4th ed.",
         "ed": "Prentice Hall",
         "use": "Not prescribed, but the clearest treatment of sequential design - state tables, state assignment and flip-flop equations. Use it for lectures 31-33."},
        {"title": "Digital Systems: Principles and Applications",
         "author": "Tocci and Widmer, 10th ed.",
         "ed": "Pearson",
         "use": "Good on counters, shift registers and troubleshooting. Read only if a counter design is not clicking."},
    ],

    "free": [
        {"name": "Lessons In Electric Circuits, Volume IV - Digital",
         "url": "allaboutcircuits.com/textbook/digital/",
         "note": "Free, openly licensed book (Tony Kuphaldt). Covers gates, Boolean algebra, K-maps, latches and counters with clear figures."},
        {"name": "Neso Academy - Digital Electronics",
         "url": "youtube.com (Neso Academy playlist)",
         "note": "Short, exam-shaped videos on K-maps, adders, MUX, flip-flops and counters. The fastest fix for one weak lecture."},
        {"name": "Falstad circuit simulator",
         "url": "falstad.com/circuit/",
         "note": "Free browser simulator. Build a latch or a counter and watch it in time - this is what makes sequential logic finally make sense."},
        {"name": "VU's own video lectures",
         "url": "VULMS -> CS302 -> Lectures",
         "note": "45 lectures by the course author, worked device by device. Matches the handout exactly."},
    ],

    "modules": [
        {"title": "Digital versus analogue, and number systems", "lec": "1-3",
         "summary":
             "Digital quantities take a limited set of values (usually two), analogue quantities vary "
             "continuously; digital is preferred for storage, noise immunity and processing, at the "
             "cost of needing conversion at both ends. Everything else in the course rests on number "
             "systems: binary weights, decimal-to-binary by repeated division by 2, fractions by "
             "repeated multiplication by 2, and the same two methods for octal (base 8) and "
             "hexadecimal (base 16). Signed numbers are represented in sign-magnitude, 1's complement "
             "or 2's complement, and 2's complement wins because it has a single zero and turns "
             "subtraction into addition. Clock the ranges: an n-bit 2's complement number runs from "
             "-2^(n-1) to +2^(n-1) - 1.",
         "weight": "Very high. Conversions appear as MCQs in every paper and as the opening step of many long questions."},

        {"title": "Codes", "lec": "4",
         "summary":
             "A code is an agreed mapping from symbols to bit patterns. BCD encodes each decimal digit "
             "separately in four bits, which is why 9 + 1 in BCD is 0001 0000 not 0000 1010. Excess-3 "
             "and Gray code reorder the patterns; Gray's defining property is that adjacent values "
             "differ in exactly one bit, which is why it is used in K-map ordering and in mechanical "
             "encoders where a single bit cannot glitch. Alphanumeric data uses ASCII (7 bits, plus a "
             "parity bit for error detection) and EBCDIC. The parity method adds one redundant bit so "
             "the count of 1s is always even (or odd), which detects - but cannot correct - a single "
             "bit error.",
         "weight": "High for BCD and Gray, both of which are recurring one-mark questions."},

        {"title": "Logic gates and their electrical behaviour", "lec": "5-7",
         "summary":
             "The five basics are AND, OR, NOT, NAND and NOR, with XOR and XNOR added for arithmetic "
             "and parity. NAND and NOR are called universal because either alone can build every other "
             "gate. Lectures 6 and 7 move from truth tables to reality: voltage thresholds, noise "
             "margins, propagation delay, power dissipation, fan-out, and the difference between TTL "
             "and CMOS families. This material is usually one or two MCQs, not a long question - but "
             "the definitions of propagation delay and fan-out are worth memorising.",
         "weight": "Medium. Expect 1-2 MCQs on universality, XOR behaviour and family characteristics."},

        {"title": "Boolean algebra and simplification", "lec": "8-11",
         "summary":
             "Boolean algebra gives the identities used to shrink circuits: A + A'B = A + B, "
             "A + AB = A, A + A' = 1, plus De Morgan's theorems (A + B)' = A'B' and (AB)' = A' + B', "
             "which let you convert between AND/OR and NAND/NOR forms. Expressions are put into "
             "standard SOP (sum of minterms) or POS (product of maxterms) form, then simplified. The "
             "Karnaugh map does the same job visually: lay cells in Gray-code order, group 1s in "
             "blocks of 1, 2, 4, 8 or 16 (edges wrap), take the largest blocks possible, and read one "
             "term per block. Don't-care conditions can be grouped as either 0 or 1 to make blocks "
             "bigger. Beyond five variables the map becomes hard and the tabular Quine-McCluskey "
             "method is used instead.",
         "weight": "Very high. A K-map simplification is the single most likely 5-mark question in the midterm."},

        {"title": "Combinational functional devices", "lec": "12-15",
         "summary":
             "These are the standard building blocks built from gates. A comparator outputs equality "
             "or magnitude by comparing bit pairs from the most significant end. An odd-prime detector "
             "is a K-map design over a small number range. A parity generator is an XOR tree: cascade "
             "XOR gates and the output is 1 when the count of 1s is odd. A half adder adds two bits "
             "and produces sum = A XOR B and carry = AB; a full adder adds three bits (A, B and carry "
             "in), so it can be built from two half adders plus an OR, and parallel adders chain full "
             "adders with ripple carry - the reason carry propagation delay matters. A BCD adder adds "
             "in binary and then adds 0110 whenever the sum exceeds 9 or a carry out occurs. The ALU "
             "wraps adders and logic into one selectable unit.",
         "weight": "Very high. Adder and BCD adder designs are classic long questions; half/full adder facts are MCQs."},

        {"title": "MSI devices: decoders, encoders, multiplexers", "lec": "16-19",
         "summary":
             "An n-to-2^n decoder activates exactly one output for each input code, so it is a "
             "minterm generator - feed its outputs into a NAND or AND gate and you have implemented a "
             "Boolean function directly. The 74XX138 is the standard 3-to-8 decoder with active-low "
             "outputs and enable pins, and BCD-to-7-segment decoders drive displays. Encoders do the "
             "reverse, with priority encoders resolving simultaneous inputs. A multiplexer selects one "
             "of 2^n data inputs using n select lines, which means a MUX is also a universal logic "
             "element: tie the select lines to your variables and put 0, 1 or a fifth variable on "
             "each data input. A demultiplexer routes one input to one of many outputs and is "
             "structurally the same as a decoder with an enable.",
         "weight": "Very high. Implement-a-function-with-a-decoder or with-a-MUX are both frequent 5-mark questions."},

        {"title": "Programmable logic and ABEL", "lec": "20-22",
         "summary":
             "Programmable logic devices replace custom wiring with a programmable array. PROM has a "
             "fixed AND array and programmable OR array; PLA has both programmable; PAL has a "
             "programmable AND array and fixed OR, and GAL adds erasable, reconfigurable outputs. The "
             "GAL16V8 and GAL22V10 are the devices used here, with output logic macro cells that can "
             "be combinational or registered. ABEL is the hardware description language used to write "
             "these designs: equations, truth tables and test vectors, compiled to a fuse map. Treat "
             "this as a definitions-and-diagram module; it rarely carries a long question.",
         "weight": "Medium. One MCQ on PROM/PLA/PAL differences or on what a GAL is; sometimes a short definition question."},

        {"title": "Latches, flip-flops and timing devices", "lec": "23-26",
         "summary":
             "A latch is level-sensitive and transparent while enabled; a flip-flop is edge-triggered "
             "and changes only on the clock edge, which is what makes synchronous design possible. The "
             "S-R latch (NAND or NOR based) is the primitive; the gated S-R and gated D latches add "
             "control; the edge-triggered D flip-flop simply copies D at the clock edge and is the "
             "workhorse of the course; the J-K flip-flop removes the invalid state and toggles when "
             "J = K = 1; master-slave construction is what originally produced edge behaviour. "
             "Asynchronous preset and clear override the clock. The monostable multivibrator produces "
             "one pulse per trigger, and the 555 timer is its standard implementation - use it to "
             "explain how R and C set the pulse width.",
         "weight": "Very high. Distinguishing latch from flip-flop, and J-K behaviour including toggle, are perennial MCQs."},

        {"title": "Counters and synchronous design", "lec": "27-33",
         "summary":
             "An asynchronous (ripple) counter clocks each flip-flop from the previous one, so the "
             "outputs settle only after the delays accumulate; a synchronous counter clocks all "
             "flip-flops together and is limited by one gate delay. A mod-n counter counts n states, "
             "so a mod-16 needs four flip-flops and a mod-10 needs decade logic to reset at 1010. "
             "Up/down and cascaded counters extend this. The design procedure for any synchronous "
             "sequence is the examination core: draw the state diagram, write the present-state / "
             "next-state table, assign binary codes to states, derive each flip-flop input with a "
             "K-map, then draw the circuit. The digital clock example chains a mod-10 and mod-6 "
             "counter to count seconds and minutes.",
         "weight": "Very high. A mod-n synchronous counter design, or a state table from a state diagram, is worth 5 marks and appears repeatedly."},

        {"title": "Shift registers, memory, and conversion", "lec": "34-45",
         "summary":
             "A shift register moves bits one position per clock, giving four modes - serial in/serial "
             "out, serial in/parallel out, parallel in/serial out and parallel in/parallel out - with "
             "uses in delay lines, serial-to-parallel conversion, ring counters and multiplication by "
             "2. The design examples for an elevator and a traffic signal show the full "
             "state-machine procedure applied to a real specification. Memory then divides into RAM "
             "(volatile, SRAM from flip-flops, DRAM from capacitors needing refresh) and ROM, with "
             "address decoding selecting a word and read/write cycles controlled by chip enables "
             "timing; FLASH is non-volatile and block-erasable. The course ends with FPGAs as arrays "
             "of configurable logic blocks, and with data conversion: an ADC quantises an analogue "
             "input, with resolution = Vref / 2^n (an 8-bit converter on 5 V steps by 19.6 mV), and a "
             "DAC rebuilds a waveform from codes.",
         "weight": "High for the final term: shift register modes, memory types and ADC resolution all recur."},
    ],

    "lectures": [
        (1, "Overview of digital logic; analogue versus digital; number systems", "Mid"),
        (2, "Number systems continued; binary, decimal and conversions", "Mid"),
        (3, "Number systems continued; signed numbers and 2's complement", "Mid"),
        (4, "Number systems and codes: octal, hex, BCD, Gray, ASCII, parity", "Mid"),
        (5, "Logic gates: AND, OR, NOT, NAND, NOR", "Mid"),
        (6, "Logic gates and operational characteristics; XOR and XNOR; TTL and CMOS", "Mid"),
        (7, "Digital circuits and operational characteristics; IC technologies", "Mid"),
        (8, "Boolean algebra and logic simplification: laws, rules, De Morgan", "Mid"),
        (9, "Boolean algebra continued: standard SOP and POS, minterms and maxterms", "Mid"),
        (10, "Karnaugh map: 3 and 4 variables, grouping, simplification of SOP", "Mid"),
        (11, "Karnaugh map continued: 5 variables, don't cares, 7-segment display", "Mid"),
        (12, "Comparator; equality and magnitude comparison; Quine-McCluskey method", "Mid"),
        (13, "Odd-prime number detector: a K-map design example", "Mid"),
        (14, "Odd-parity generator circuit; XOR and XNOR applications", "Mid"),
        (15, "BCD adder; carry propagation; arithmetic and logic unit", "Mid"),
        (16, "16-bit ALU; comparators as MSI devices", "Mid"),
        (17, "The 74XX138 3-to-8 decoder; BCD to 7-segment decoding", "Mid"),
        (18, "Multiplexer; 2-input and 4-bit multiplexers; applications", "Mid"),
        (19, "Demultiplexer and applications; implementing constants 0 and 1", "Mid"),
        (20, "Programmable logic devices: PROM, PLA, PAL, GAL", "Mid"),
        (21, "The GAL16V8; ABEL; Boolean operations and test vectors", "Mid"),
        (22, "ABEL input file for a quad 1-of-4 multiplexer", "Mid"),
        (23, "Latches and flip-flops: NAND and NOR based S-R latch", "Final"),
        (24, "Gated latches; edge-triggered S-R, D and J-K flip-flops", "Final"),
        (25, "Master-slave flip-flops; asynchronous preset and clear inputs", "Final"),
        (26, "One-shot monostable multivibrator; the 555 timer", "Final"),
        (27, "Counters: asynchronous (ripple) counters; mod-n counters", "Final"),
        (28, "Down counters; synchronous counters; timing of a decade counter", "Final"),
        (29, "Mod-n synchronous counters; cascading counters", "Final"),
        (30, "Up/down counters; digital clock as a counter application", "Final"),
        (31, "Design procedure for synchronous counters; next-state tables", "Final"),
        (32, "D flip-flop based implementation of a counter", "Final"),
        (33, "State assignment and reduced input logic", "Final"),
        (34, "Shift registers: serial and parallel modes", "Final"),
        (35, "Applications of shift registers; ring counters and multiplication", "Final"),
        (36, "Programmable sequential logic; design example: elevator control", "Final"),
        (37, "Design example: traffic signal control system", "Final"),
        (38, "Equation definition and verification of a sequential design", "Final"),
        (39, "Memory: RAM, ROM and memory organisation", "Final"),
        (40, "Decoding large memories; address decoders", "Final"),
        (41, "Read and write cycles; special types of memory", "Final"),
        (42, "FLASH memory array", "Final"),
        (43, "Last-in-first-out memory; the logic block; introduction to FPGAs", "Final"),
        (44, "Analogue to digital conversion; resolution and quantisation", "Final"),
        (45, "Successive-approximation ADC; digital to analogue conversion", "Final"),
    ],

    "mcq": [
        ("The decimal number 45 in binary is",
         ["101101", "110101", "101011", "100101"], 0, "32+8+4+1 - L2."),
        ("The 2's complement of the 8-bit number 01101100 is",
         ["10010011", "10010100", "01101100", "10010101"], 1, "Invert to 10010011, then add 1 - L3."),
        ("The hexadecimal number 2A9 equals which decimal value?",
         ["681", "649", "553", "729"], 0, "2x256 + 10x16 + 9 = 681 - L3/L4."),
        ("In the BCD code, each decimal digit is represented by",
         ["3 bits", "4 bits", "7 bits", "8 bits"], 1, "One nibble per decimal digit - L4."),
        ("The defining property of the Gray code is that adjacent code words differ by",
         ["one bit", "two bits", "the MSB only", "a fixed number of bits"], 0, "Single-bit change prevents glitches - L4."),
        ("According to De Morgan's theorem, (A + B)' equals",
         ["A' + B'", "A'B'", "AB", "A + B"], 1, "Break the bar and change the operator - L8."),
        ("The expression A + AB simplifies to",
         ["A", "B", "A + B", "AB"], 0, "Absorption law - L8."),
        ("A four-variable Karnaugh map contains",
         ["8 cells", "12 cells", "16 cells", "32 cells"], 2, "2^4 = 16 - L10."),
        ("A 3-to-8 decoder has",
         ["3 inputs and 8 outputs", "8 inputs and 3 outputs", "4 inputs and 8 outputs", "3 inputs and 3 outputs"], 0, "Every input code activates one output - L17."),
        ("A 4-to-1 multiplexer requires how many select lines?",
         ["1", "2", "3", "4"], 1, "2^n data inputs need n select lines - L18."),
        ("A full adder has",
         ["2 inputs and 2 outputs", "3 inputs and 2 outputs", "3 inputs and 1 output", "2 inputs and 1 output"], 1, "A, B and carry in give sum and carry out - L14/L15."),
        ("In a D flip-flop, the output after a clock edge is",
         ["the complement of D", "the value of D at the clock edge", "always 1", "toggled from before"], 1, "D is copied on the triggering edge - L24."),
        ("A J-K flip-flop with J = K = 1 will",
         ["set", "reset", "toggle", "hold"], 2, "Both inputs high gives the toggle state - L24."),
        ("An 8-bit ADC with a 5 V reference has a resolution of about",
         ["5 mV", "19.6 mV", "39 mV", "1.25 V"], 1, "5 / 256 = 0.0195 V - L44."),
    ],

    "shorts": [
        ("Convert the decimal number 2096 to hexadecimal by repeated division.",
         "Divide by 16 repeatedly and read the remainders bottom-up: 2096 / 16 = 131 remainder 0; 131 / 16 = 8 remainder 3; 8 / 16 = 0 remainder 8. Answer 830 in hex. Show the table of quotients and remainders - the method earns the marks, not the answer."),
        ("Differentiate the 1's and 2's complement of a binary number, with an example on 4 bits.",
         "1's complement flips every bit; 2's complement flips and adds 1. For 0101 (5): 1's complement 1010, 2's complement 1011. 2's complement is preferred because it has a single representation of zero and subtraction becomes addition with no end-around carry."),
        ("Using a K-map, simplify F(A, B, C) = sum of minterms 1, 3, 5, 7.",
         "Plot the four 1s; they form a block of four along the C = 1 columns, so F = C. State the grouping rule: largest possible blocks of 1, 2, 4 or 8, and edges wrap."),
        ("Differentiate combinational and sequential circuits with one example of each.",
         "Combinational output depends only on present inputs (adder, MUX, decoder) and needs no memory. Sequential output depends on inputs and on stored state, and therefore needs a clock and flip-flops (counter, shift register, sequence detector)."),
        ("Why is a flip-flop described as edge-triggered while a latch is level-sensitive?",
         "A latch is transparent for the whole time its enable is high, so the output can follow the input repeatedly. A flip-flop samples only at the rising or falling clock edge, which removes the race and enables predictable synchronous design; master-slave construction is how that edge behaviour is obtained."),
        ("Differentiate a decoder from a demultiplexer.",
         "Both can be the same circuit. A decoder takes an n-bit input code and activates one of 2^n outputs - it has no data input. A demultiplexer takes one data input and routes it to one of 2^n outputs selected by the address lines, so it is a decoder with a data enable."),
        ("Differentiate PROM, PLA and PAL.",
         "PROM: fixed AND array, programmable OR array - good for lookup tables. PLA: both AND and OR arrays programmable - most flexible. PAL: programmable AND, fixed OR - fast and cheap. GAL is an erasable, reconfigurable PAL with configurable output logic."),
        ("Explain the difference between a ripple (asynchronous) counter and a synchronous counter.",
         "In a ripple counter each flip-flop is clocked by the previous stage's output, so the count settles only after all propagation delays accumulate - the reason it is limited at high frequency and gives glitches. A synchronous counter clocks all flip-flops together, so the settling time is one gate delay plus one flip-flop delay."),
    ],

    "longs": [
        ("Design a full adder: truth table, simplified expressions, and implementation using two half adders.",
         "Truth table for A, B, Cin. Sum = A XOR B XOR Cin; Cout = AB + BCin + ACin (a K-map gives that as the minimal SOP). Implementation: half adder 1 produces S1 = A XOR B and C1 = AB; half adder 2 takes S1 and Cin, giving Sum = S1 XOR Cin and C2 = S1Cin; Cout = C1 + C2. Draw both blocks and the OR gate."),
        ("Design a BCD adder that adds two BCD digits.",
         "Add the two 4-bit digits with a 4-bit binary adder. The correction condition is Cout = 1 or the sum exceeds 9, i.e. C = K + Z8Z4 + Z8Z2 for the binary sum Z8 Z4 Z2 Z1. When C = 1, add 0110 with a second 4-bit adder; its carry out is the BCD carry to the next digit. Show the block diagram, the K-map for the correction term and one worked example such as 7 + 6."),
        ("Design a modulo-6 synchronous counter using D flip-flops.",
         "States 000 to 101, with 110 and 111 as don't-care states. Write the present-state / next-state table: 000-001, 001-010, 010-011, 011-100, 100-101, 101-000. D2 is 1 for present states 011 and 100, which with the don't-cares groups to D2 = Q1Q0 + Q2Q0'. D1 is 1 for 001 and 010, so D1 = Q2'(Q1 XOR Q0). D0 is 1 for 000, 010 and 100, so D0 = Q0'. Draw the state diagram, the three K-maps and the circuit. Mention the alternative: run a mod-8 counter and clear it at 110."),
        ("Implement F(A, B, C, D) = sum of minterms 0, 1, 2, 5, 8, 9, 10 using a 74XX138 3-to-8 decoder.",
         "The 74XX138 has active-low outputs, so use the most significant variable A to select between two banks via the enable inputs, or expand with two decoders. Feed the required active-low outputs into a NAND gate (equivalently an AND of the active-high outputs), so F appears when any listed minterm is active. Show the connection list and note that a decoder implements standard SOP form directly."),
        ("Design a synchronous sequence detector that outputs 1 whenever the pattern 101 is detected.",
         "Choose Moore or Mealy and say which. Moore states: S0 (nothing), S1 (saw 1), S2 (saw 10), S3 (saw 101). Write the state table with next states for input 0 and 1, assign codes, derive next-state K-maps, then the flip-flop inputs for D or J-K, and draw the circuit. For a Mealy machine the output appears on the transition, needing one state fewer."),
        ("Explain the four modes of a shift register and draw the timing diagram for loading 1011 serially.",
         "SISO: data enters and leaves one bit per clock. SIPO: enters serially, all bits available in parallel after n clocks. PISO: loaded in parallel, shifted out serially. PIPO: both parallel. For 1011 clocked in LSB first, show four clock pulses with the register contents Q3..Q0 becoming 1, 01, 101, 1011 after each edge."),
    ],

    "traps": [
        ("Answering a design question with a circuit but no table",
         "Sequential design marks are awarded for the state diagram, the state table and the K-maps before the circuit. Show the working in that order."),
        ("Treating a K-map as a truth table",
         "Cells must be in Gray-code order, and groups must be 1, 2, 4, 8 or 16 - not three cells in an L shape. Simplify to the largest blocks you can find."),
        ("Forgetting active-low outputs",
         "The 74XX138 family drives outputs low. Saying 'the output is active low, so the gate is NAND' is itself worth a mark."),
        ("Confusing decoder, demultiplexer and encoder",
         "One line each: decoder selects an output from a code, demultiplexer routes data, encoder produces a code from an active input."),
        ("Mixing up latch and flip-flop behaviour",
         "Latch = level-sensitive and transparent; flip-flop = edge-triggered. This distinction is asked in almost every paper."),
        ("Leaving BCD correction logic blank",
         "For a BCD adder, the correction term and the second adder are the whole answer. Practise until you can write the condition without a hint."),
    ],

    "plan": [
        ("1", "Lectures 1-3: number systems, binary arithmetic, signed numbers", "Twenty conversions done by hand, both directions"),
        ("2", "Lecture 4: BCD, Gray, Excess-3, ASCII, parity", "A table of each code with one worked example"),
        ("3", "Lectures 5-7: gates, XOR/XNOR, TTL and CMOS characteristics", "Truth tables for all seven gates plus universality proof"),
        ("4", "Lectures 8-9: Boolean laws, De Morgan, SOP and POS", "Five expressions simplified algebraically"),
        ("5", "Lectures 10-11: K-maps, don't cares, 5-variable maps", "Six K-map simplifications, timed at five minutes each"),
        ("6", "Lectures 12-15: comparators, parity, half and full adders, BCD adder", "Long questions 1 and 2 written out in full"),
        ("7", "Lectures 16-19: decoders, MUX, DEMUX; redo all MCQs closed-book", "Long question 4 plus every wrong MCQ traced"),
    ],

    "facts": [
        ("An n-bit 2's complement number ranges from -2^(n-1) to 2^(n-1) - 1.", "L3"),
        ("BCD uses 4 bits per decimal digit; Gray code changes exactly one bit between adjacent values.", "L4"),
        ("De Morgan: (A + B)' = A'B' and (AB)' = A' + B'. Break the bar, change the operator.", "L8"),
        ("K-map groups are 1, 2, 4, 8 or 16 cells, edges wrap, and don't-cares may be grouped or ignored.", "L10-L11"),
        ("A decoder has n inputs and 2^n outputs; an n-select multiplexer has 2^n data inputs.", "L17-L18"),
        ("A full adder has 3 inputs and 2 outputs: sum = A XOR B XOR Cin, carry = AB + BCin + ACin.", "L14-L15"),
        ("A latch is level-sensitive; a flip-flop is edge-triggered. This distinction is asked every term.", "L23-L24"),
        ("A J-K flip-flop toggles when J = K = 1.", "L24"),
        ("A mod-n counter needs ceil(log2 n) flip-flops; ripple counters accumulate propagation delay.", "L27-L29"),
        ("ADC resolution is Vref / 2^n, so an 8-bit converter on 5 V steps by about 19.6 mV.", "L44"),
    ],

    "sources": [
        ("VU Open Courseware - CS302 reference books (Floyd, Maini)", "ocw.vu.edu.pk/ReferenceBooks.aspx?cat=Computer Science/Information Technology &course=CS302"),
        ("VU Open Courseware - CS302 course overview and 45-lecture calendar", "ocw.vu.edu.pk/CourseOverview.aspx?cat=Computer Science/Information Technology &course=CS302"),
        ("Official CS302 handout (45 lectures, 453 pages)", "VULMS -> CS302 -> Downloads; mirror at vubuddy.com/courses/cs302"),
        ("VU paper pattern notices", "vu.edu.pk -> NewsDetails; recent summary at vubuddy.com/guide/vu-paper-pattern"),
    ],
}
