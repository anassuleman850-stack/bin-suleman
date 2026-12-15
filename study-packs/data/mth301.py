COURSE = {
    "code": "MTH301",
    "slug": "Calculus-II",
    "title": "Calculus II",
    "semester_line": "Semester 3  ·  BS Computer Science  ·  3 credit hours",
    "tagline": "Multivariable calculus, vectors and transforms, worked the way the paper asks for them.",
    "pages_estimate": "Pack 3 of 4  ·  CS301, CS302, MTH301, STA301",

    "cover_items": [
        "The paper you are sitting",
        "Marks, time and the midterm/final split, and how to use the four layers of this pack.",
        "Where to get the material",
        "The official handout, Anton and Stroud as VU prescribes them, and free legal alternatives.",
        "Syllabus map",
        "All 45 lectures in order, tagged Mid or Final, with tick boxes for your own revision.",
        "Topic summaries",
        "Twelve modules from limits of two variables to Laplace transforms, in plain language.",
        "Important questions, with answers",
        "14 one-mark MCQs, 8 three-mark shorts and 6 five-mark questions with solution outlines.",
        "Strategy and sprint plan",
        "Why calculus papers are lost on method presentation, and a seven-day plan for lectures 1-22.",
    ],

    "handout_note":
        "MTH301 handout: 45 lectures, 233 pages, 8.6 MB. Download it from VULMS -> MTH301 -> "
        "Downloads with your student ID; the same official PDF is mirrored at "
        "vubuddy.com/courses/mth301. The handout is short because it is almost all worked examples, "
        "and that is exactly what the paper tests. Every lecture in it closes with home assignments - "
        "do those, because past papers are built on the same drill patterns.",

    "books": [
        {"title": "Calculus with Analytic Geometry",
         "author": "Howard Anton, 5th ed.",
         "ed": "ISBN 0-471-59495-4",
         "use": "The prescribed calculus reference. Chapter 12 covers the three-dimensional geometry that lectures 1-6 assume, and later chapters cover partial derivatives and multiple integrals. Use it when a handout step skips algebra."},
        {"title": "Further Engineering Mathematics",
         "author": "K. A. Stroud, 2nd ed.",
         "ed": "ISBN 0-387-91280-0",
         "use": "Second prescribed reference. Programmed, step-by-step style - ideal if a technique (integration by parts, partial fractions, Laplace transforms) is the thing blocking you."},
        {"title": "Calculus",
         "author": "James Stewart, 7th/8th ed.",
         "ed": "Cengage",
         "use": "Not prescribed, but the clearest multivariable chapters available: partial derivatives, multiple integrals, vector calculus. Excellent figures."},
        {"title": "Thomas' Calculus",
         "author": "Weir, Hass and Giordano, 12th ed.",
         "ed": "Pearson",
         "use": "Denser than Stewart; useful for extra exercises when the handout's examples run out."},
    ],

    "free": [
        {"name": "OpenStax Calculus Volume 3",
         "url": "openstax.org/subjects/math",
         "note": "Free, openly licensed, and covers exactly this course: multivariable and vector calculus, multiple integrals, series."},
        {"name": "Paul's Online Math Notes - Calculus III",
         "url": "tutorial.math.lamar.edu",
         "note": "The best free source for worked examples and practice problems with full solutions. Search the topic, not the course."},
        {"name": "Khan Academy - Multivariable calculus",
         "url": "khanacademy.org",
         "note": "Short videos on partial derivatives, double integrals, divergence and curl. Good for rebuilding intuition in an hour."},
        {"name": "Wolfram Alpha",
         "url": "wolframalpha.com",
         "note": "Check your answer, not your method: ask it to differentiate, integrate or find a limit and compare with your hand result."},
    ],

    "modules": [
        {"title": "Functions of several variables and their geometry", "lec": "1-4",
         "summary":
             "A function of two variables maps a point (x, y) in the plane to a height z, and its graph "
             "is a surface in three dimensions. Lecture 2 is about domain, range and sketching: "
             "recognising planes, cylinders, spheres and paraboloids from their equations. Lecture 3 "
             "adds the vocabulary of three-dimensional geometry - coordinate planes, distance between "
             "points, equations of lines and planes, and direction ratios. Lecture 4 introduces polar "
             "coordinates, x = r cos theta, y = r sin theta, r^2 = x^2 + y^2, together with the "
             "spherical and cylindrical systems. Every later chapter depends on being able to move "
             "between these descriptions without hesitating.",
         "weight": "Medium as a question in its own right, but it is the language of every other question."},

        {"title": "Limits and continuity of multivariable functions", "lec": "5-6",
         "summary":
             "In one variable a limit needs the left and right approaches to agree. In two variables "
             "there are infinitely many paths to a point, so the limit exists only if every path gives "
             "the same value - which means you can prove non-existence with two paths but can never "
             "prove existence by trying paths. The standard counterexample is xy / (x^2 + y^2) at the "
             "origin: along y = 0 the limit is 0, along y = x it is 1/2, so the limit does not exist. "
             "Continuity means the limit equals the function value, and the geometry lecture shows why "
             "a continuous surface has no breaks or holes.",
         "weight": "High. The two-path argument is a short-question favourite because it is quick to mark."},

        {"title": "Partial derivatives and the chain rule", "lec": "7-9",
         "summary":
             "A partial derivative treats one variable as the only one moving and the rest as "
             "constants: dz/dx measures the slope of the surface along the x direction, and "
             "geometrically it is the slope of the curve cut by a plane parallel to the xz-plane. "
             "Higher and mixed partials follow, and for well-behaved functions f_xy = f_yx. Euler's "
             "theorem for a homogeneous function of degree n states x z_x + y z_y = n z - a "
             "two-line verification question. The chain rule extends the single-variable version: "
             "when x and y themselves depend on t, dz/dt = z_x dx/dt + z_y dy/dt, and the total "
             "differential dz = z_x dx + z_y dy is what later gives exact differentials.",
         "weight": "Very high. Euler's theorem and total differentials are both recurring short questions."},

        {"title": "Vectors, dot and cross products, tangent planes", "lec": "10-13",
         "summary":
             "A vector carries magnitude and direction; addition, scalar multiplication, the dot "
             "product a.b = |a||b| cos(theta) and the cross product a x b (a vector normal to both, "
             "with magnitude |a||b| sin(theta)) are the tools. The triple scalar product a.(b x c) is "
             "the volume of the parallelepiped they span. The gradient of a surface f(x, y, z) = 0 is "
             "normal to it, which is why the tangent plane at a point is written using the gradient, "
             "and the normal line follows the same vector. For the graph z = f(x, y) the normal is "
             "(f_x, f_y, -1).",
         "weight": "Very high. Tangent plane and normal line are a standard 5-mark question."},

        {"title": "Extrema of functions of two variables", "lec": "14-17",
         "summary":
             "Find critical points by solving f_x = 0 and f_y = 0 simultaneously. Classify them with "
             "the second derivative test: let D = f_xx f_yy - (f_xy)^2 at the point; D > 0 with "
             "f_xx > 0 gives a local minimum, D > 0 with f_xx < 0 a local maximum, D < 0 a saddle "
             "point, and D = 0 is inconclusive. The extreme value theorem guarantees that a "
             "continuous function on a closed bounded region attains both a maximum and a minimum, "
             "and you find them by checking critical points inside the region and then the boundary "
             "separately - usually by substituting the boundary equation into the function to reduce "
             "it to one variable.",
         "weight": "Very high. A find-and-classify question is almost guaranteed; the boundary step in the extreme value theorem is frequently missed."},

        {"title": "Double integrals", "lec": "18-22",
         "summary":
             "The double integral accumulates a function over a plane region: slice the region into "
             "small rectangles of area dA and sum f dA. Evaluation is by iterated integration, inner "
             "integral first, with limits that describe the region - constants for a rectangle, "
             "functions of x for a non-rectangular region of the type y from g1(x) to g2(x). The "
             "lectures begin with a revision of single-variable integration because that skill is "
             "assumed, then use integrals for area and volume: the area of a region is the double "
             "integral of 1 over it, and the volume under a surface is the double integral of the "
             "surface over its shadow. Always sketch the region and mark the order of integration "
             "before writing any limits.",
         "weight": "Very high. Everything from here to lecture 26 is double integrals, and a full evaluation is a frequent 5-mark question."},

        {"title": "Polar coordinates and double integrals in polar form", "lec": "23-26",
         "summary":
             "Polar form is the right description whenever the region is circular or the integrand "
             "contains x^2 + y^2. Sketching comes first: r = constant is a circle, theta = constant a "
             "ray, and combining them gives sectors and cardioids. When converting a double integral, "
             "the area element changes from dA = dx dy to dA = r dr dtheta - the extra factor r is "
             "the part students forget and the part examiners look for. Limits become constant for a "
             "full disc, or functions of theta for a sector. A disc of radius a, for example, becomes "
             "theta from 0 to 2 pi and r from 0 to a.",
         "weight": "Very high. Convert-and-evaluate in polar is a reliable long question, and the r factor is a reliable mark."},

        {"title": "Vector-valued functions and line integrals", "lec": "27-32",
         "summary":
             "A vector-valued function r(t) = x(t) i + y(t) j + z(t) k traces a curve as t varies, "
             "and its derivative r'(t) is the tangent vector, giving the tangent line at a point. "
             "Limits and continuity work component by component, and changing the parameter "
             "reparametrises the same curve. The exact differential M dx + N dy is one where "
             "M_y = N_x, meaning the expression is the total differential of some potential function "
             "and the corresponding integral is path-independent. The line integral of a vector field "
             "along a curve measures work done: parametrise the curve, substitute, and integrate with "
             "respect to the parameter.",
         "weight": "High. Exactness condition and a work integral are both standard questions."},

        {"title": "Scalar and vector fields: gradient, divergence, curl", "lec": "36-38",
         "summary":
             "A scalar field assigns a number to each point (temperature), a vector field assigns a "
             "vector (velocity). The gradient of a scalar field is a vector pointing in the direction "
             "of steepest increase; the divergence of a vector field is a scalar measuring how much "
             "it spreads out (div of xi + yj + zk is 3); the curl is a vector measuring rotation. Two "
             "identities organise the whole topic: the curl of a gradient is always zero, and a field "
             "with zero curl (on a simply connected region) is conservative, which is the same fact "
             "as the exactness condition in the previous module.",
         "weight": "Medium to high. Divergence and curl computations and the 'curl of a gradient is zero' identity are frequent MCQs."},

        {"title": "Periodic functions and Fourier series", "lec": "39-43",
         "summary":
             "Any reasonably well-behaved function with period 2 pi can be written as a constant plus "
             "a sum of sines and cosines - that is a Fourier series, and it is how a signal is broken "
             "into frequencies. The coefficients come from orthogonality: a0/2 is the average value, "
             "an and bn are found by integrating f(x) cos nx and f(x) sin nx over one period and "
             "dividing by pi. If f is even, all the sine coefficients vanish and only cosines remain; "
             "if f is odd, only sines remain - which halves the work on the standard exam function "
             "f(x) = x. Functions with other periods rescale by 2L, and the lectures close with the "
             "theorems that justify convergence at points of discontinuity.",
         "weight": "High. A full Fourier expansion is a 5-mark question, and even/odd reasoning earns marks on its own."},

        {"title": "Laplace transforms", "lec": "44-45",
         "summary":
             "The Laplace transform converts a function of t into a function of s, turning "
             "differentiation into multiplication - which is why it solves differential equations. "
             "You need the short table by heart: L{1} = 1/s, L{t^n} = n!/s^(n+1), L{e^(at)} = 1/(s - a), "
             "L{sin at} = a/(s^2 + a^2), L{cos at} = s/(s^2 + a^2), plus linearity so that "
             "L{3e^(2t) - 5t} is 3/(s - 2) - 5/s^2. The theorems in lecture 45 are the shift theorems "
             "and the transform of a derivative, which are what make the table enough for exam "
             "questions.",
         "weight": "Medium. Usually a direct transform from the table, occasionally with linearity applied."},
    ],

    "lectures": [
        (1, "Introduction; functions of several variables; prerequisite review", "Mid"),
        (2, "Values of a function; domain, range and sketching graphs", "Mid"),
        (3, "Elements of three-dimensional geometry; planes, lines, distance", "Mid"),
        (4, "Polar coordinates; spherical and cylindrical systems", "Mid"),
        (5, "Limits of multivariable functions; the two-path argument", "Mid"),
        (6, "Geometry of continuous functions; surfaces and their sketches", "Mid"),
        (7, "Geometric meaning of the partial derivative; tangent slopes", "Mid"),
        (8, "Euler's theorem for homogeneous functions", "Mid"),
        (9, "Worked examples on partial derivatives and the chain rule", "Mid"),
        (10, "Introduction to vectors; addition, dot product and applications", "Mid"),
        (11, "The triple scalar product, or box product", "Mid"),
        (12, "Tangent planes to surfaces", "Mid"),
        (13, "Normal lines to surfaces", "Mid"),
        (14, "Extrema of functions of two variables; critical points", "Mid"),
        (15, "Worked examples on extrema", "Mid"),
        (16, "The extreme value theorem; closed and bounded regions", "Mid"),
        (17, "Worked example on the extreme value theorem", "Mid"),
        (18, "Revision of integration; the antiderivative toolkit", "Mid"),
        (19, "Use of integrals; area and volume by integration", "Mid"),
        (20, "Double integrals over non-rectangular regions", "Mid"),
        (21, "Worked examples on double integrals", "Mid"),
        (22, "Further worked examples; changing the order of integration", "Mid"),
        (23, "Polar coordinate systems; circles, rays and sectors", "Final"),
        (24, "Sketching curves given in polar form", "Final"),
        (25, "Double integrals in polar coordinates; the r dr dtheta element", "Final"),
        (26, "Worked examples on polar double integrals", "Final"),
        (27, "Vector-valued functions and their graphs", "Final"),
        (28, "Limits and derivatives of vector-valued functions; tangent lines", "Final"),
        (29, "Change of parameter; reparametrising the same curve", "Final"),
        (30, "Exact differentials and the condition M_y = N_x", "Final"),
        (31, "Line integrals along a curve", "Final"),
        (32, "Worked examples on line integrals", "Final"),
        (33, "Continuation: line integrals and path independence (see handout)", "Final"),
        (34, "Continuation: potential functions and conservative fields (see handout)", "Final"),
        (35, "Definite integrals and their evaluation (see handout)", "Final"),
        (36, "Scalar fields; level curves and level surfaces", "Final"),
        (37, "Worked examples on scalar fields and the gradient", "Final"),
        (38, "Vector fields; divergence and curl", "Final"),
        (39, "Periodic functions; period and orthogonal sets", "Final"),
        (40, "Fourier series; the coefficients a0, an and bn", "Final"),
        (41, "Worked examples on Fourier series", "Final"),
        (42, "Further worked examples; even and odd functions", "Final"),
        (43, "Functions with periods other than 2 pi", "Final"),
        (44, "Laplace transforms; the standard table", "Final"),
        (45, "Theorems on Laplace transforms; shift and derivative rules", "Final"),
    ],

    "mcq": [
        ("The limit of xy / (x^2 + y^2) as (x, y) tends to (0, 0)",
         ["is 0", "is 1", "is 1/2", "does not exist"], 3, "Along y = x it is 1/2, along y = 0 it is 0 - L5."),
        ("If z = x^2 y + y^3, then the partial derivative of z with respect to x is",
         ["2xy", "x^2 + 3y^2", "2xy + y^3", "2x + 3y^2"], 0, "Treat y as a constant - L7."),
        ("If z is a homogeneous function of degree 3, then x z_x + y z_y equals",
         ["z", "3z", "3z^2", "0"], 1, "Euler's theorem - L8."),
        ("The gradient of f(x, y, z) = x^2 + y^2 + z^2 is",
         ["2x i + 2y j + 2z k", "x + y + z", "2(x + y + z)", "i + j + k"], 0, "Differentiate with respect to each variable - L36/L37."),
        ("The divergence of the vector field F = x i + y j + z k is",
         ["0", "1", "3", "x + y + z"], 2, "Sum the three partial derivatives - L38."),
        ("The curl of the gradient of any scalar field is",
         ["the divergence", "zero", "undefined", "a constant vector"], 1, "curl(grad f) = 0 - L38."),
        ("When a double integral is converted to polar coordinates, the area element dA becomes",
         ["dr dtheta", "r dr dtheta", "r^2 dr dtheta", "dtheta / r"], 1, "The Jacobian of the polar map is r - L25."),
        ("The Fourier series of an even function contains",
         ["only sine terms", "only cosine terms", "both sine and cosine terms", "neither"], 1, "Even functions have zero sine coefficients - L42."),
        ("The period of the function sin 3x is",
         ["2 pi", "3 pi", "2 pi / 3", "pi / 3"], 2, "Period is 2 pi divided by the coefficient of x - L39."),
        ("The Laplace transform of e^(at) is",
         ["1 / (s + a)", "1 / (s - a)", "a / (s^2 + a^2)", "1 / s^2"], 1, "Standard table entry - L44."),
        ("If D = f_xx f_yy - (f_xy)^2 is positive at a critical point and f_xx is positive, the point is",
         ["a local maximum", "a local minimum", "a saddle point", "inconclusive"], 1, "Second derivative test - L14."),
        ("The triple scalar product a.(b x c) gives",
         ["the area of a triangle", "the volume of the parallelepiped", "a vector normal to a", "the angle between a and b"], 1, "Volume of the box spanned by the three vectors - L11."),
        ("The vector normal to the surface z = f(x, y) at a point is proportional to",
         ["(f_x, f_y, 1)", "(f_x, f_y, -1)", "(1, 1, f)", "(-f_x, -f_y, -1)"], 1, "Move z to the left: f(x,y) - z = 0, gradient is (f_x, f_y, -1) - L12."),
        ("The differential M dx + N dy is exact when",
         ["M = N", "M_y = N_x", "M_x = N_y", "M + N = 0"], 1, "The exactness condition - L30."),
    ],

    "shorts": [
        ("Show that the limit of xy / (x^2 + y^2) does not exist as (x, y) tends to (0, 0).",
         "Approach along y = 0: the expression is 0, so the limit along that path is 0. Approach along y = x: the expression becomes x^2 / 2x^2 = 1/2. Two paths give different values, so the limit does not exist. State the reasoning: existence requires the same value along every path."),
        ("Verify Euler's theorem for z = x^3 + 3xy^2.",
         "z is homogeneous of degree 3. z_x = 3x^2 + 3y^2 and z_y = 6xy. Then x z_x + y z_y = 3x^3 + 3xy^2 + 6xy^2 = 3(x^3 + 3xy^2) = 3z, which verifies the theorem."),
        ("Find the tangent plane and the normal line to z = x^2 + y^2 at the point (1, 2, 5).",
         "f_x = 2x = 2 and f_y = 2y = 4 at that point. Tangent plane: z - 5 = 2(x - 1) + 4(y - 2), i.e. 2x + 4y - z = 5. Normal line: (x, y, z) = (1 + 2t, 2 + 4t, 5 - t). Show both forms and name the normal vector (2, 4, -1)."),
        ("Convert the double integral of (x^2 + y^2) over the disc of radius 2 into polar form and evaluate it.",
         "x^2 + y^2 = r^2 and dA = r dr dtheta, with theta from 0 to 2 pi and r from 0 to 2. The integral becomes the integral of r^3 dr dtheta = 2 pi (16/4) = 8 pi. Mention that the disc is the region where polar coordinates are the only sensible choice."),
        ("Evaluate the line integral of F = (2xy, x^2) along y = x^2 from (0, 0) to (1, 1).",
         "Check exactness: M = 2xy so M_y = 2x; N = x^2 so N_x = 2x. The field is conservative, with potential phi = x^2 y. Then the integral equals phi(1, 1) - phi(0, 0) = 1. Alternatively parametrise and integrate - both should give 1."),
        ("For f(x) = x on the interval from -pi to pi, state whether the Fourier series has sine terms, cosine terms or both, and why.",
         "f(x) = x is an odd function, and sines are odd while cosines are even. Therefore a0 = 0 and every an = 0, and only sine terms survive: the series is 2 times the sum over n of (-1)^(n+1) sin(nx)/n. Deriving the coefficients from the oddness argument is worth most of the marks."),
        ("Using linearity and the standard table, find the Laplace transform of 3e^(2t) - 5t.",
         "L{e^(at)} = 1/(s - a) so L{e^(2t)} = 1/(s - 2); L{t} = 1/s^2. By linearity the answer is 3/(s - 2) - 5/s^2, valid for s > 2. State the linearity property explicitly."),
        ("Classify the critical point at the origin for f(x, y) = x^2 - y^2.",
         "f_x = 2x and f_y = -2y, so the only critical point is (0, 0). Then f_xx = 2, f_yy = -2, f_xy = 0, so D = (2)(-2) - 0 = -4 < 0, which means a saddle point. Point out that the surface rises along the x-axis and falls along the y-axis."),
    ],

    "longs": [
        ("Find and classify all critical points of f(x, y) = x^3 + y^3 - 3xy.",
         "f_x = 3x^2 - 3y = 0 and f_y = 3y^2 - 3x = 0, giving y = x^2 and x = y^2, so x = x^4, hence x = 0 or x = 1. Critical points (0, 0) and (1, 1). Second derivatives: f_xx = 6x, f_yy = 6y, f_xy = -3, so D = 36xy - 9. At (0, 0): D = -9 < 0, a saddle point. At (1, 1): D = 27 > 0 and f_xx = 6 > 0, a local minimum with f = -1. Show every substitution."),
        ("Evaluate the double integral of (x + y) over the region bounded by y = x and y = x^2.",
         "The curves meet at x = 0 and x = 1, with x^2 <= y <= x on that interval. Integrate with respect to y first: the inner integral of (x + y) dy from x^2 to x gives x(x - x^2) + (x^2 - x^4)/2 = x^2 - x^3 + x^2/2 - x^4/2. Integrating that in x from 0 to 1 gives 1/3 - 1/4 + 1/6 - 1/10 = 9/60 = 3/20. Sketch the region and state the limits before integrating - the sketch is worth a mark and prevents the common limit error."),
        ("Using polar coordinates, evaluate the double integral of e^(-(x^2 + y^2)) over the quarter disc of radius a in the first quadrant.",
         "In polar form the integrand is e^(-r^2) and dA = r dr dtheta, with theta from 0 to pi/2 and r from 0 to a. The inner integral of r e^(-r^2) dr is (1/2)(1 - e^(-a^2)). Multiplying by pi/2 gives (pi/4)(1 - e^(-a^2)). As a tends to infinity this tends to pi/4, which is the standard result connecting the Gaussian integral to pi."),
        ("Use Green's theorem to evaluate the line integral of (x dy - y dx) around the circle x^2 + y^2 = a^2.",
         "With M = -y and N = x, N_x - M_y = 1 + 1 = 2, so the integral equals the double integral of 2 over the disc, which is 2 times pi a^2. Checking directly by parametrising x = a cos t, y = a sin t gives the same 2 pi a^2, which is the point of the question. State Green's theorem's hypotheses - simple closed curve, positive orientation."),
        ("Find the Fourier series of f(x) = x on the interval from -pi to pi.",
         "f is odd, so a0 = 0 and all an = 0. bn = (1/pi) times the integral of x sin(nx) from -pi to pi, which by parts gives 2(-1)^(n+1)/n. So f(x) = 2 times the sum over n >= 1 of (-1)^(n+1) sin(nx)/n. Derive bn in full, state the period, and note that at points of discontinuity the series converges to the average of the one-sided limits."),
        ("Using the shift theorem, find the Laplace transform of t^2 e^(3t).",
         "From the table L{t^2} = 2/s^3. The first shift theorem says multiplying by e^(at) replaces s by s - a, so L{t^2 e^(3t)} = 2/(s - 3)^3 for s > 3. Write the theorem, then substitute - this question is marked on the theorem statement as much as the algebra."),
    ],

    "traps": [
        ("Writing the answer without the method",
         "A 5-mark calculus question is marked step by step: derivatives, then the simultaneous equations, then the classification, then the conclusion. A bare final answer can score 1."),
        ("Forgetting the r factor in polar integrals",
         "dA is r dr dtheta, not dr dtheta. This single omission costs most of the marks on an otherwise correct integral."),
        ("Skipping the boundary in extreme-value problems",
         "The extreme value theorem needs critical points inside the region and the boundary checked separately. Most lost marks live on the boundary."),
        ("Treating every limit as existing",
         "Two paths with different values proves non-existence. Never claim a multivariable limit exists because one path worked."),
        ("Mixing D's sign conditions",
         "D > 0 with f_xx > 0 is a minimum; D > 0 with f_xx < 0 is a maximum; D < 0 is a saddle. Write the criterion before you substitute."),
        ("Forgetting even/odd symmetry in Fourier series",
         "Spotting that f is odd sets a0 and every an to zero and halves the work. Say it in the answer even if you then compute fully."),
    ],

    "plan": [
        ("1", "Lectures 1-4: functions of two variables, 3D geometry, polar coordinates", "Sketches of the standard surfaces, no notes"),
        ("2", "Lectures 5-6: limits, continuity, the two-path argument", "Three limit problems, two proven not to exist"),
        ("3", "Lectures 7-9: partial derivatives, higher partials, chain rule, Euler's theorem", "Five partial derivative drills plus one Euler verification"),
        ("4", "Lectures 10-13: vectors, dot and cross products, tangent planes and normals", "Long question 3 style: tangent plane at two different points"),
        ("5", "Lectures 14-17: critical points, second derivative test, extreme value theorem", "Long question 1 done closed-book, then again next day"),
        ("6", "Lectures 18-22: double integrals over rectangles and general regions", "Four region sketches with limits written out"),
        ("7", "All MCQs and shorts closed-book; revise the standard table of derivatives and transforms", "Every wrong answer traced back to its lecture"),
    ],

    "facts": [
        ("A multivariable limit exists only if every path to the point gives the same value.", "L5"),
        ("Euler's theorem: for a homogeneous function of degree n, x z_x + y z_y = n z.", "L8"),
        ("The normal to the surface z = f(x, y) is proportional to (f_x, f_y, -1).", "L12"),
        ("D = f_xx f_yy - (f_xy)^2: D > 0 with f_xx > 0 is a minimum, with f_xx < 0 a maximum; D < 0 is a saddle.", "L14"),
        ("In polar coordinates dA = r dr dtheta. The extra r is the mark most students drop.", "L25"),
        ("M dx + N dy is exact when M_y = N_x; the field is then conservative and the integral is path-independent.", "L30"),
        ("curl(grad f) = 0 always; div(xi + yj + zk) = 3.", "L38"),
        ("For Fourier series, an even function gives only cosines and an odd function only sines.", "L42"),
        ("The period of sin(kx) is 2 pi / k.", "L39"),
        ("Table: L{1} = 1/s, L{t^n} = n!/s^(n+1), L{e^(at)} = 1/(s - a).", "L44"),
    ],

    "sources": [
        ("VU Open Courseware - MTH301 reference books (Anton, Stroud)", "ocw.vu.edu.pk/ReferenceBooks.aspx?cat=Mathematics &course=MTH301"),
        ("Official MTH301 handout (45 lectures) with its table of contents", "vulms.vu.edu.pk -> MTH301 -> Downloads; mirror at vubuddy.com/courses/mth301"),
        ("VU paper pattern notices", "vu.edu.pk -> NewsDetails; recent summary at vubuddy.com/guide/vu-paper-pattern"),
        ("Free textbook for cross-checking", "openstax.org - Calculus Volume 3 (multivariable and vector calculus)"),
    ],
}
