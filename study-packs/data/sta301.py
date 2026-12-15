COURSE = {
    "code": "STA301",
    "slug": "Statistics-and-Probability",
    "title": "Statistics and Probability",
    "semester_line": "Semester 3  ·  BS Computer Science  ·  3 credit hours",
    "tagline": "Descriptive statistics to hypothesis testing, with the formulas and the questions that use them.",
    "pages_estimate": "Pack 4 of 4  ·  CS301, CS302, MTH301, STA301",

    "cover_items": [
        "The paper you are sitting",
        "Marks, time and the midterm/final split, and how to use the four layers of this pack.",
        "Where to get the material",
        "The official handout, Sher Muhammad Chaudhry as VU prescribes him, and free legal alternatives.",
        "Syllabus map",
        "All 45 lectures in order, tagged Mid or Final, with tick boxes for your own revision.",
        "Topic summaries",
        "Twelve modules, from frequency tables to ANOVA, written so the method is what you remember.",
        "Important questions, with answers",
        "14 one-mark MCQs, 8 three-mark shorts and 6 five-mark numericals with worked outlines.",
        "Strategy and sprint plan",
        "Formula discipline, the marks that hide in the working, and a seven-day plan for lectures 1-22.",
    ],

    "handout_note":
        "STA301 handout: 45 lectures, 343 pages, 3.8 MB. Download it from VULMS -> STA301 -> "
        "Downloads with your student ID; the same official PDF is mirrored at "
        "vubuddy.com/courses/sta301. The handout's strength is that every formula is introduced and "
        "then used immediately on real data, which is exactly the pattern of the paper. Its table of "
        "contents is unusually detailed - use it as your revision checklist, because each line names "
        "a technique you may be asked to apply.",

    "books": [
        {"title": "Introduction to Statistical Theory, Parts I and II",
         "author": "Sher Muhammad Chaudhry and Shahid Kamal, 2nd ed.",
         "ed": "Ilmi Kitab Khana, Lahore",
         "use": "The standard Pakistani text and the one VU prescribes. Part I covers description and probability, Part II inference. Nearly every numerical in the paper has a worked twin here."},
        {"title": "Basic Statistics",
         "author": "Mohammad Rauf Chaudhry, 1st ed.",
         "ed": "Polymer Publication",
         "use": "Second prescribed reference. Simpler language, shorter solved examples - best if Chaudhry's derivations feel heavy."},
        {"title": "Introduction to the Theory of Statistics",
         "author": "Alexander M. Mood, 2nd ed.",
         "ed": "ISBN 0-07-042864-6",
         "use": "Third prescribed reference, and the mathematically serious one. Read only the sections on distributions and estimation if you want the reasoning behind a formula."},
        {"title": "Probability and Statistics for Engineers and Scientists",
         "author": "Walpole, Myers and Myers, 8th/9th ed.",
         "ed": "Pearson",
         "use": "Not prescribed: the best bridge between theory and application. Excellent on distributions and hypothesis testing."},
        {"title": "Schaum's Outline of Statistics",
         "author": "Spiegel and Stephens, 4th ed.",
         "ed": "McGraw-Hill",
         "use": "Not prescribed: hundreds of solved numericals. This is the book to drill from the week before the exam."},
    ],

    "free": [
        {"name": "OpenStax Introductory Statistics 2e",
         "url": "openstax.org/subjects/math",
         "note": "Free, openly licensed, and covers this whole course in plain language with exercises."},
        {"name": "Khan Academy - Statistics and probability",
         "url": "khanacademy.org/math/statistics-probability",
         "note": "Short videos and practice on distributions, confidence intervals and tests. Best for rebuilding one weak topic."},
        {"name": "Stat Trek",
         "url": "stattrek.com",
         "note": "Free tutorials plus distribution and test calculators. Use the calculators to check a numerical, never to replace the working."},
        {"name": "VU's own video lectures",
         "url": "VULMS -> STA301 -> Lectures",
         "note": "45 lectures that follow the handout line by line, including every solved example."},
    ],

    "modules": [
        {"title": "What statistics is, and where data comes from", "lec": "1-2",
         "summary":
             "Statistics draws conclusions about a whole population from a sample. Descriptive "
             "statistics summarises data; inferential statistics generalises from sample to "
             "population; probability is the bridge. An observation is a recorded value, a variable is "
             "the characteristic that varies, and variables are qualitative or quantitative, with "
             "measurement on nominal, ordinal, interval or (true zero) ratio scales - the scale "
             "determines which averages and tests are legitimate. Error of measurement separates "
             "systematic (bias) from random (compensating) error. Data collection distinguishes "
             "primary from secondary data, and census from sample; sampling methods include simple "
             "random, stratified, systematic and cluster sampling.",
         "weight": "High. Primary versus secondary data, sampling types and measurement scales are standard 3-mark questions."},

        {"title": "Presenting data: frequency distributions and curves", "lec": "3-5",
         "summary":
             "Raw data becomes usable after tabulation: for a discrete variable, list values with "
             "frequencies; for a continuous variable, form classes with class limits, class "
             "boundaries and a class mark (midpoint). Rules of thumb: five to fifteen classes, equal "
             "widths, boundaries that do not overlap. Cumulative frequency answers 'how many at or "
             "below'. Graphs then carry the shape: histogram for a continuous variable, frequency "
             "polygon, ogive for cumulative data, and the vocabulary of frequency curves - symmetric, "
             "positively skewed, negatively skewed, unimodal, bimodal, J-shaped. Being able to read "
             "skewness off a curve is a mark on several questions.",
         "weight": "High for discrete/continuous frequency tables and for naming the shape of a distribution."},

        {"title": "Measures of central tendency and quantiles", "lec": "6-9",
         "summary":
             "The mode is the most frequent value, the mean is the balance point, the median splits "
             "the data in half - and their relative merits are examinable: the mean uses every value "
             "and is distorted by outliers, the median is resistant, the mode suits qualitative data. "
             "Formulas differ for ungrouped and grouped data (the grouped median uses cumulative "
             "frequency and the class boundaries; the grouped mode uses the modal class and the two "
             "neighbouring frequencies). Weighted and combined means extend the arithmetic mean. "
             "The empirical relation mode = 3 median - 2 mean holds for moderately skewed "
             "distributions. Quantiles - quartiles, deciles, percentiles - are located graphically "
             "with an ogive and computed with the same class formula as the median.",
         "weight": "Very high. A compute-the-mean-median-and-mode numerical from grouped data is one of the most likely long questions."},

        {"title": "Dispersion, skewness, kurtosis and moments", "lec": "10-14",
         "summary":
             "Averages hide spread, so dispersion is measured by range, quartile deviation, mean "
             "deviation, variance and standard deviation, each in absolute and relative (coefficient) "
             "form. The coefficient of variation, s divided by the mean times 100, is the one that "
             "compares two data sets with different units or very different means - a frequent MCQ. "
             "Chebyshev's inequality says at least 1 - 1/k^2 of observations lie within k standard "
             "deviations of the mean for any distribution; the empirical rule gives 68, 95 and 99.7 "
             "percent for a bell-shaped one. Skewness is measured by Pearson's and Bowley's "
             "coefficients, kurtosis by moment ratios, and moments summarise the whole shape; "
             "Sheppard's corrections adjust grouped-data moments for class width.",
         "weight": "Very high. SD, variance and CV computation appears in almost every paper; Chebyshev and the empirical rule are recurring MCQs."},

        {"title": "Correlation and simple linear regression", "lec": "15",
         "summary":
             "Correlation measures the strength and direction of a linear relationship, from -1 through "
             "0 to +1, computed as the covariance of x and y divided by the product of their standard "
             "deviations. Regression goes further and fits a line, y on x, by least squares, so the "
             "line can be used for prediction. The slope b = Cov(x,y) / variance of x and the "
             "intercept a = mean of y - b times mean of x. The standard error of estimate measures how "
             "far the points scatter around the fitted line. Correlation is not causation, and r near "
             "zero means no linear relation, not necessarily no relation at all.",
         "weight": "Medium. Usually one numerical or one conceptual question, but it is reused in the chi-square test of independence."},

        {"title": "Probability: sets, counting and the laws", "lec": "16-21",
         "summary":
             "Start with set theory - union, intersection, complement, mutually exclusive - because "
             "every probability statement is a set statement. Counting rules (multiplication, "
             "permutations, combinations) give the size of the sample space, then the definitions of "
             "probability follow: classical (equally likely outcomes), relative frequency and the "
             "axiomatic definition. The laws are the examinable part: P(A or B) = P(A) + P(B) - "
             "P(A and B); P(not A) = 1 - P(A); conditional probability P(A|B) = P(A and B) / P(B); "
             "the multiplication theorem P(A and B) = P(A) P(B|A), which collapses to P(A)P(B) for "
             "independent events. Marginal probability comes from summing a joint table. Bayes' "
             "theorem reverses a conditional probability and is the single most rewarding formula in "
             "this module.",
         "weight": "Very high. Addition and multiplication theorems, independence and Bayes are all standard short or long questions."},

        {"title": "Random variables, expectation and bivariate distributions", "lec": "22-27",
         "summary":
             "A random variable assigns a number to each outcome and is discrete or continuous "
             "depending on the values it can take. A probability distribution lists values with their "
             "probabilities (discrete) or is given by a density (continuous), and must sum or "
             "integrate to 1. Mathematical expectation is the long-run average, the probability-"
             "weighted mean, and variance is the expected squared deviation - both linear in the "
             "sense that E(aX + b) = aE(X) + b. Bivariate distributions describe two variables "
             "together; summing over one gives the marginal distribution, and covariance with "
             "correlation measures how they move together.",
         "weight": "High. Expectation and variance of a given distribution are frequent numericals."},

        {"title": "Standard distributions: binomial, hypergeometric, Poisson, normal", "lec": "28-30",
         "summary":
             "The binomial counts successes in n independent trials with constant probability p: mean "
             "np, variance npq, and it is fitted to real data by equating the observed mean to np. The "
             "hypergeometric is the same count without replacement from a finite population, so trials "
             "are dependent. The Poisson counts rare events in time or space with mean equal to "
             "variance equal to lambda, and it is the limiting form of the binomial when n is large "
             "and p small. The normal distribution is symmetric and bell-shaped, defined by mu and "
             "sigma; standardising with z = (x - mu) / sigma turns any normal into the standard normal, "
             "and the normal approximates the binomial for large n with a continuity correction.",
         "weight": "Very high. Binomial and normal calculations, and the mean/variance facts, appear in every paper in some form."},

        {"title": "Sampling distributions and the central limit theorem", "lec": "31-32",
         "summary":
             "A statistic varies from sample to sample, and its distribution is the sampling "
             "distribution. For a sample mean from a normal population, the mean of x-bar is mu and "
             "its standard error is sigma / square root of n - the square root of n is why quadrupling "
             "the sample only halves the error. The central limit theorem is the payoff: for large n, "
             "x-bar is approximately normal whatever the population shape, which is what licenses "
             "every Z test that follows. The same logic gives the sampling distribution of a "
             "proportion, with standard error root of (pq/n), and of the difference between two means.",
         "weight": "Very high. The standard error formula and a statement of the CLT are asked repeatedly."},

        {"title": "Estimation: point and interval", "lec": "33-36",
         "summary":
             "An estimator is a rule for guessing a parameter, and a good one is unbiased, efficient, "
             "consistent and sufficient. Point estimation uses methods such as moments and maximum "
             "likelihood; interval estimation attaches a confidence level. The confidence interval "
             "for a mean with known sigma is x-bar plus or minus z times sigma over root n, and the "
             "same structure with t replaces z when sigma is unknown and n is small. For proportions "
             "the z interval uses p-hat and root of (p-hat q-hat / n). Sample size determination "
             "inverts the interval: to get a margin of error E, n = (z sigma / E)^2. A 95% interval "
             "does not mean 95% probability that the parameter is inside this particular interval.",
         "weight": "Very high. Building a confidence interval, and interpreting it correctly, are both examinable."},

        {"title": "Hypothesis testing", "lec": "36-42",
         "summary":
             "A test sets a null hypothesis H0 and an alternative H1, chooses a significance level "
             "alpha, computes a test statistic from the sample and compares it with a critical value "
             "or a p-value. Rejecting a true H0 is a Type I error (probability alpha); failing to "
             "reject a false H0 is a Type II error (probability beta), and power is 1 - beta. "
             "One-tailed and two-tailed tests differ only in where the rejection region sits. The "
             "choice of statistic follows the situation: Z for a mean with known sigma or large n, t "
             "for a small sample with unknown sigma (and for paired observations), chi-square for a "
             "single variance, F for comparing two variances. Written answers must state H0 and H1, "
             "the level, the statistic, the critical value, the decision and the conclusion in the "
             "language of the problem.",
         "weight": "Very high. A full five-step test is the most predictable long question in the course."},

        {"title": "ANOVA, experimental design and chi-square tests", "lec": "43-45",
         "summary":
             "Analysis of variance tests whether three or more population means are equal by splitting "
             "total variation into between-group and within-group parts and comparing their mean "
             "squares: F = MSB / MSW, with degrees of freedom k - 1 and n - k. Experimental design "
             "adds blocking to remove nuisance variation - the randomised complete block design - and "
             "the least significant difference test then says which pairs actually differ. The "
             "chi-square goodness-of-fit test compares observed with expected frequencies under a "
             "claimed distribution; the test of independence does the same for a contingency table "
             "with (r - 1)(c - 1) degrees of freedom. The course closes with p-values and the "
             "equivalence between a confidence interval and a two-sided test.",
         "weight": "High. ANOVA and the chi-square test of independence are both regular long questions in the final term."},
    ],

    "lectures": [
        (1, "Definition of statistics; observation and variable; types of variables; measurement scales; error of measurement", "Mid"),
        (2, "Data collection; census versus sample; random and non-random sampling methods", "Mid"),
        (3, "Types of data; tabulation and presentation; frequency distribution of a discrete variable", "Mid"),
        (4, "Frequency distribution of a continuous variable; class limits, boundaries and marks", "Mid"),
        (5, "Types of frequency curves; cumulative frequency distribution and the ogive", "Mid"),
        (6, "Stem and leaf display; introduction to measures of central tendency; the mode", "Mid"),
        (7, "Arithmetic mean; weighted mean; median for ungrouped data", "Mid"),
        (8, "Median for grouped data; open-ended distributions; empirical relation between mean, median and mode; quantiles", "Mid"),
        (9, "Geometric mean; harmonic mean; relations among the means; other measures of location", "Mid"),
        (10, "Concept of dispersion; absolute and relative measures; range; quartile deviation", "Mid"),
        (11, "Mean deviation; standard deviation and variance; coefficient of variation", "Mid"),
        (12, "Chebyshev's inequality; the empirical rule; the five-number summary", "Mid"),
        (13, "Box and whisker plot; Pearson's coefficient of skewness", "Mid"),
        (14, "Bowley's coefficient of skewness; kurtosis; moments and moment ratios; Sheppard's corrections", "Mid"),
        (15, "Simple linear regression; standard error of estimate; correlation", "Mid"),
        (16, "Basic probability theory; set theory; counting rules; the multiplication rule", "Mid"),
        (17, "Permutations; combinations; random experiment; sample space; events", "Mid"),
        (18, "Definitions of probability; the relative frequency definition", "Mid"),
        (19, "Axiomatic definition of probability; laws of probability; complementation; addition theorem", "Mid"),
        (20, "Application of the addition theorem; conditional probability; multiplication theorem", "Mid"),
        (21, "Independent and dependent events; marginal probability", "Mid"),
        (22, "Bayes' theorem; discrete random variable; discrete probability distribution", "Mid"),
        (23, "Mathematical expectation of a discrete random variable", "Final"),
        (24, "Variance and moments of a discrete distribution; continuous random variables", "Final"),
        (25, "Expectation, variance and moments of a continuous probability distribution", "Final"),
        (26, "Bivariate probability distributions, discrete and continuous", "Final"),
        (27, "Properties of expected values in bivariate distributions; covariance and correlation; discrete uniform distribution", "Final"),
        (28, "Binomial distribution; fitting a binomial to real data; introduction to the hypergeometric", "Final"),
        (29, "Hypergeometric distribution; Poisson distribution and the Poisson process; continuous uniform distribution", "Final"),
        (30, "Normal distribution; standard normal; normal approximation to the binomial", "Final"),
        (31, "Sampling distribution of the mean; mean and standard deviation; central limit theorem", "Final"),
        (32, "Sampling distribution of a proportion; sampling distribution of the difference of two means", "Final"),
        (33, "Point estimation; desirable qualities of a good estimator", "Final"),
        (34, "Methods of point estimation; interval estimation", "Final"),
        (35, "Confidence interval for a mean; confidence interval for the difference of two means", "Final"),
        (36, "Large-sample intervals for proportions; determination of sample size; introduction to hypothesis testing", "Final"),
        (37, "Hypothesis testing continued; testing a mean using the Z statistic", "Final"),
        (38, "Testing the difference of two means and a proportion using Z", "Final"),
        (39, "Testing the difference of two proportions; the Student's t distribution; interval for a mean using t", "Final"),
        (40, "Tests and confidence intervals based on t; paired observations", "Final"),
        (41, "Testing paired observations; the chi-square distribution; inference for a population variance", "Final"),
        (42, "The F distribution; comparing two variances", "Final"),
        (43, "Analysis of variance; experimental design", "Final"),
        (44, "Randomised complete block design; the least significant difference test; chi-square goodness of fit", "Final"),
        (45, "Chi-square test of independence; degrees of freedom; p-value; confidence interval versus test; overview", "Final"),
    ],

    "mcq": [
        ("The median is preferred to the mean as a measure of central tendency when",
         ["the data are symmetrical", "the data contain extreme values", "the sample is very large", "the variable is continuous"], 1, "The median is resistant to outliers - L8."),
        ("The coefficient of variation is used mainly to",
         ["detect skewness", "compare variability of data sets with different units or means", "estimate the mode", "test a hypothesis"], 1, "It expresses SD as a percentage of the mean - L11."),
        ("For any two events A and B, P(A or B) equals",
         ["P(A) + P(B)", "P(A) + P(B) - P(A and B)", "P(A) P(B)", "P(A) + P(B) + P(A and B)"], 1, "The addition theorem - L19."),
        ("The conditional probability P(A|B) equals",
         ["P(A and B) / P(B)", "P(B) / P(A and B)", "P(A) P(B)", "P(A and B) / P(A)"], 0, "Definition of conditional probability - L20."),
        ("If A and B are independent events, then P(A and B) equals",
         ["P(A) + P(B)", "P(A) P(B)", "P(A) - P(B)", "zero"], 1, "Independence makes the multiplication theorem collapse - L21."),
        ("For a binomial distribution with n trials and probability of success p, the mean and variance are",
         ["np and npq", "npq and np", "p and npq", "n/p and np"], 0, "Mean np, variance npq - L28."),
        ("In a Poisson distribution, the mean is",
         ["greater than the variance", "equal to the variance", "less than the variance", "unrelated to the variance"], 1, "Both equal lambda - L29."),
        ("The standard normal distribution has",
         ["mean 1 and standard deviation 0", "mean 0 and standard deviation 1", "mean 0 and standard deviation 2", "any mean and standard deviation"], 1, "Standardising gives mu = 0, sigma = 1 - L30."),
        ("The central limit theorem states that for large n, the sampling distribution of the sample mean is",
         ["exactly normal only if the population is normal", "approximately normal regardless of the population shape", "always skewed", "the same as the population distribution"], 1, "This is why Z tests work for large samples - L31."),
        ("A Type I error is committed when",
         ["H0 is accepted when false", "H0 is rejected when true", "the sample mean equals mu", "alpha is set to 0.01"], 1, "Probability of a Type I error is alpha - L37."),
        ("In a chi-square test of independence for a contingency table with r rows and c columns, the degrees of freedom are",
         ["r + c - 2", "(r - 1)(c - 1)", "rc - 1", "r c - 2"], 1, "Standard result for contingency tables - L45."),
        ("The t distribution is used instead of Z when",
         ["the sample is very large", "the population standard deviation is unknown and the sample is small", "the variable is qualitative", "the data are grouped"], 1, "Heavier tails than normal - L39."),
        ("In a one-way analysis of variance, the F statistic is",
         ["MSB / MSW", "MSW / MSB", "MST / MSB", "MSB / MST"], 0, "Between-group mean square over within-group - L43."),
        ("According to Chebyshev's inequality, the proportion of observations within k standard deviations of the mean is at least",
         ["1 - k", "1 - 1/k", "1 - 1/k^2", "k^2"], 2, "Holds for any distribution - L12."),
    ],

    "shorts": [
        ("Distinguish between primary and secondary data, with one example of each.",
         "Primary data are collected fresh for the specific study - a questionnaire you designed and administered. Secondary data have already been collected, possibly for another purpose - the Pakistan Statistical Yearbook, a previous survey. Say that primary is costlier but controlled, secondary is cheaper but may not fit the objective."),
        ("State the empirical relation between mean, median and mode, and its limitation.",
         "Mode = 3 median - 2 mean, which holds for moderately skewed unimodal distributions. It fails for heavily skewed or bimodal data; when the distribution is symmetrical all three are equal - L8."),
        ("For the data 4, 6, 8, 10, 12, compute the standard deviation and the coefficient of variation.",
         "Mean = 8. Deviations -4, -2, 0, 2, 4 give a sum of squares of 40, so the sample variance is 40/4 = 10 and s = 3.16. CV = (3.16/8) x 100 = 39.5 percent. Show deviations in a column - the working carries the marks."),
        ("Differentiate mutually exclusive and independent events and give an example of each.",
         "Mutually exclusive means they cannot occur together, so P(A and B) = 0 - one toss cannot be both head and tail. Independent means occurrence of one does not change the probability of the other, so P(A and B) = P(A)P(B) - the result of one toss does not affect the next. Emphasise that the two ideas are unrelated: independent events with non-zero probabilities are not mutually exclusive."),
        ("Urn A holds 2 red and 3 white balls; urn B holds 3 red and 2 white. An urn is selected at random and a red ball is drawn. Use Bayes' theorem to find the probability it came from urn A.",
         "P(A|red) = [P(A) P(red|A)] / [P(A)P(red|A) + P(B)P(red|B)] = (0.5 x 0.4) / (0.5 x 0.4 + 0.5 x 0.6) = 0.2 / 0.5 = 0.4. Write the formula first, substitute, then interpret: 40 percent."),
        ("For a binomial distribution with n = 5 and p = 0.4, find P(X = 2).",
         "P(X = 2) = C(5,2) (0.4)^2 (0.6)^3 = 10 x 0.16 x 0.216 = 0.3456. State the binomial formula, name q = 0.6, and keep the mean np = 2 as a cross-check."),
        ("Define Type I and Type II error and relate them to alpha and beta.",
         "Type I: rejecting H0 when it is true, with probability alpha - the significance level you choose. Type II: failing to reject H0 when it is false, with probability beta; power is 1 - beta. Reducing alpha generally increases beta for a fixed sample size; increasing n reduces both."),
        ("Write the 95% confidence interval for a population mean when the population standard deviation is known.",
         "x-bar plus or minus 1.96 (sigma / square root of n). Explain each term: x-bar estimates mu, sigma/root n is the standard error, 1.96 comes from the standard normal for 95 percent. Note the interval narrows as n grows."),
    ],

    "longs": [
        ("From a grouped frequency distribution with classes 0-10 (f = 5), 10-20 (8), 20-30 (15), 30-40 (12), 40-50 (10), compute the mean, median, mode and standard deviation.",
         "n = 50. Midpoints 5, 15, 25, 35, 45 give sum of fx = 1390, so the mean is 27.8. Cumulative frequencies 5, 13, 28, 40, 50 put the median class at 20-30 with n/2 = 25: median = 20 + (25 - 13)/15 x 10 = 28. The modal class is 20-30: mode = 20 + (15 - 8) / (2x15 - 8 - 12) x 10 = 27. Sum of f x^2 = 46250, so variance = 46250/50 - 27.8^2 = 152.16 and s = 12.34. Show the four columns - midpoint, f x, f x^2, cumulative f."),
        ("Factory A supplies 60 percent of items with 2 percent defective; factory B supplies 40 percent with 3 percent defective. Given a defective item, find the probability it came from A.",
         "P(A|D) = (0.6 x 0.02) / (0.6 x 0.02 + 0.4 x 0.03) = 0.012 / 0.024 = 0.5. Draw the tree diagram, define the events, apply Bayes' theorem and interpret: half of the defectives come from A even though A supplies more and is better - that is the interesting conclusion."),
        ("For a binomial with n = 100 and p = 0.4, use the normal approximation to estimate P(X is at most 45).",
         "Mean 40, variance 24, so sigma = 4.899. With the continuity correction, Z = (45.5 - 40) / 4.899 = 1.12, giving 0.8686. State the approximation conditions (np and nq both greater than 5), show the correction, and read the area from the standard normal table."),
        ("Test H0: mu = 50 against H1: mu not equal 50, given a sample of 25 with mean 52.5 and standard deviation 5, at the 5 percent level.",
         "t = (52.5 - 50) / (5/5) = 2.5 with 24 degrees of freedom. The two-tailed critical value at 5 percent is 2.064, and 2.5 exceeds it, so reject H0 and conclude the mean differs from 50. Present all five steps: hypotheses, level, statistic with formula, critical value and decision region, conclusion in words."),
        ("Complete a one-way ANOVA for three groups: (8, 10, 12), (10, 12, 14), (12, 14, 16), at the 5 percent level.",
         "Group means 10, 12, 14 and grand mean 12. SSTR = 3[(10-12)^2 + 0 + (14-12)^2] = 24 with 2 degrees of freedom; SSE = 8 + 8 + 8 = 24 with 6 degrees of freedom. MSB = 12, MSW = 4, F = 3. Critical F(2, 6) at 5 percent is 5.14, so fail to reject: the means do not differ significantly. Present the ANOVA table with every column filled."),
        ("Describe the chi-square test of independence for a contingency table, and state the decision rule.",
         "Hypotheses: the two attributes are independent versus associated. Expected frequency for each cell = (row total x column total) / grand total. The statistic is the sum over cells of (O - E)^2 / E, with (r - 1)(c - 1) degrees of freedom. Compare with the critical value at alpha; if the calculated value is larger, reject independence. Add the two conditions for validity: all expected frequencies at least 5, and a random sample."),
    ],

    "traps": [
        ("Quoting an answer with no working",
         "In a statistics numerical the marks are in the intermediate columns - midpoints, fx, fx^2, cumulative frequencies. An unexplained number scores almost nothing."),
        ("Using the wrong divisor for the standard deviation",
         "n is the population formula, n - 1 the sample formula. State which one you are using and why; a grader will follow your assumption if you declare it."),
        ("Confusing mutually exclusive with independent",
         "Mutually exclusive is about occurring together, independence is about probabilities changing. They are not the same condition."),
        ("Skipping the five steps of a test",
         "Hypotheses, level, statistic, critical value, decision. Leaving out the decision or the interpretation costs marks even when the arithmetic is perfect."),
        ("Forgetting continuity correction",
         "When approximating a discrete distribution with a normal one, adjust by 0.5. State that you did it."),
        ("Writing 'accept H0' instead of 'fail to reject H0'",
         "It reads as a small point and is worth a mark: a test never proves H0, it only fails to find evidence against it."),
    ],

    "plan": [
        ("1", "Lectures 1-5: variables, scales, data collection, frequency tables and curves", "Two frequency tables built by hand, one ogive sketched"),
        ("2", "Lectures 6-9: mean, median, mode, quantiles, geometric and harmonic means", "The grouped-data numerical (long question 1) attempted once"),
        ("3", "Lectures 10-14: dispersion, CV, Chebyshev, skewness, kurtosis, moments", "SD and CV computed from raw and grouped data"),
        ("4", "Lecture 15 and 16-17: regression, correlation, counting rules", "Ten combination and permutation calculations"),
        ("5", "Lectures 18-22: definitions, addition and multiplication theorems, conditional probability, Bayes", "Bayes numerical (long question 2) done closed-book"),
        ("6", "Lectures 22-27: random variables, expectation, variance, bivariate distributions", "Expectation and variance of a given discrete distribution"),
        ("7", "All MCQs and shorts closed-book; write the formula sheet from memory", "Every wrong answer traced to its lecture and re-read"),
    ],

    "facts": [
        ("The mean is distorted by extreme values; the median is resistant to them.", "L8"),
        ("Mode = 3 median - 2 mean, for moderately skewed unimodal data.", "L8"),
        ("CV = (s / mean) x 100, and it is the measure that compares data sets with different units.", "L11"),
        ("Chebyshev: at least 1 - 1/k^2 of observations lie within k standard deviations of the mean.", "L12"),
        ("P(A or B) = P(A) + P(B) - P(A and B); for independent events P(A and B) = P(A)P(B).", "L19-L21"),
        ("Binomial: mean np, variance npq. Poisson: mean = variance = lambda.", "L28-L29"),
        ("Standard error of the mean is sigma / root n; for large n the sampling distribution is normal by the CLT.", "L31"),
        ("Confidence interval for a mean with known sigma: x-bar plus or minus z (sigma / root n).", "L35"),
        ("Type I error probability is alpha; Type II is beta; power is 1 - beta.", "L37"),
        ("ANOVA: F = MSB / MSW with k - 1 and n - k degrees of freedom.", "L43"),
    ],

    "sources": [
        ("VU Open Courseware - STA301 reference books (Chaudhry, Rauf Chaudhry, Mood)", "ocw.vu.edu.pk/ReferenceBooks.aspx?cat=Mathematics &course=STA301"),
        ("Official STA301 handout (45 lectures, 343 pages) with its detailed table of contents", "VULMS -> STA301 -> Downloads; mirror at vubuddy.com/courses/sta301"),
        ("VU paper pattern notices", "vu.edu.pk -> NewsDetails; recent summary at vubuddy.com/guide/vu-paper-pattern"),
        ("Free textbook for cross-checking", "openstax.org - Introductory Statistics 2e"),
    ],
}
