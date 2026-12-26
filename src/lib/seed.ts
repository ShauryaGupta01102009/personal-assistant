import type { AnyRecord, Collections } from './types';
import { addDays, localISO, makeRecord, uid } from './utils';

type SyllabusRow = [string, string, string, string, string, string];

// Chapter names follow the NCERT/CBSE Class 11–12 structure. Topic strings are
// study prompts for tracking, not an official replacement for the syllabus.
const SYLLABUS_ROWS: SyllabusRow[] = [
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Physical World', 'Physical World', 'Scope of physical science;Fundamental forces;Science, technology and society'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Units and Measurements', 'Units and Measurements', 'Measurement and systems of units;Accuracy, precision and errors;Significant figures;Dimensional analysis'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Mechanics', 'Motion in a Straight Line', 'Position, distance and displacement;Average and instantaneous velocity;Uniformly accelerated motion;Relative motion'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Mechanics', 'Motion in a Plane', 'Vectors and scalar quantities;Projectile motion;Uniform circular motion;Relative motion in two dimensions'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Mechanics', 'Laws of Motion', 'Aristotle and Newton laws;Momentum and impulse;Friction;Connected bodies and circular motion'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Mechanics', 'Work, Energy and Power', 'Work and kinetic energy;Potential energy and conservation;Power;Collisions'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Mechanics', 'System of Particles and Rotational Motion', 'Centre of mass;Angular momentum and torque;Moment of inertia;Rolling motion'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Mechanics', 'Gravitation', 'Universal law of gravitation;Gravitational field and potential;Motion of satellites;Escape velocity'],
  ['Physics', 'Class 11', 'CBSE;JEE', 'Properties of Matter', 'Mechanical Properties of Solids', 'Stress and strain;Hooke law and modulus;Elastic potential energy;Applications'],
  ['Physics', 'Class 11', 'CBSE;JEE', 'Properties of Matter', 'Mechanical Properties of Fluids', 'Pressure and Pascal law;Streamline and turbulent flow;Bernoulli principle;Viscosity and surface tension'],
  ['Physics', 'Class 11', 'CBSE;JEE', 'Thermal Physics', 'Thermal Properties of Matter', 'Temperature and heat transfer;Thermal expansion;Specific heat and calorimetry;Newton law of cooling'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Thermal Physics', 'Thermodynamics', 'Zeroth and first law;Thermodynamic processes;Second law and Carnot cycle;Heat engines and refrigerators'],
  ['Physics', 'Class 11', 'CBSE;JEE', 'Thermal Physics', 'Kinetic Theory', 'Molecular nature of matter;Kinetic theory of gases;Distribution of speeds;Degrees of freedom and equipartition'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Oscillations and Waves', 'Oscillations', 'Simple harmonic motion;Oscillations and uniform circular motion;Energy in SHM;Simple and compound pendulum'],
  ['Physics', 'Class 11', 'CBSE;JEE;MEXT', 'Oscillations and Waves', 'Waves', 'Wave motion and types;Progressive and standing waves;Speed of sound;Echoes and Doppler effect'],

  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Electrostatics', 'Electric Charges and Fields', 'Electric charge and Coulomb law;Electric field and field lines;Electric flux;Gauss theorem and applications'],
  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Electrostatics', 'Electrostatic Potential and Capacitance', 'Potential and potential energy;Potential due to distributions;Equipotential surfaces;Capacitors and dielectrics'],
  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Current Electricity', 'Current Electricity', 'Current density and drift velocity;Ohm law and resistance;Combination of resistors;Kirchhoff rules and Wheatstone bridge'],
  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Magnetism', 'Moving Charges and Magnetism', 'Magnetic force and Lorentz force;Motion in magnetic field;Biot-Savart law;Ampere law and current loop'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Magnetism', 'Magnetism and Matter', 'Magnetic dipole and field;Magnetic properties of materials;Hysteresis;Earth magnetic field'],
  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Electromagnetic Induction', 'Electromagnetic Induction', 'Faraday laws and Lenz law;Motional emf;Self and mutual inductance;AC generator and eddy currents'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Electromagnetic Induction', 'Alternating Current', 'AC voltage and current;Phasor analysis;Series LCR circuit and resonance;Power in AC circuits and transformers'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Electromagnetic Waves', 'Electromagnetic Waves', 'Displacement current;Maxwell equations;EM spectrum;Applications of EM waves'],
  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Optics', 'Ray Optics and Optical Instruments', 'Reflection and refraction;Total internal reflection;Lens and mirror formulae;Dispersion, rainbow and optical instruments'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Optics', 'Wave Optics', 'Huygens principle;Interference and Young double slit;Diffraction;Polarisation'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Modern Physics', 'Dual Nature of Radiation and Matter', 'Photoelectric effect;Einstein equation;de Broglie wavelength;Davisson-Germer experiment'],
  ['Physics', 'Class 12', 'CBSE;JEE;MEXT', 'Modern Physics', 'Atoms', 'Atomic models;Bohr model and hydrogen spectrum;Energy levels;Franck-Hertz experiment'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Modern Physics', 'Nuclei', 'Nuclear composition and binding energy;Radioactivity;Nuclear fission and fusion;Nuclear reactor'],
  ['Physics', 'Class 12', 'CBSE;JEE', 'Modern Physics', 'Semiconductor Electronics', 'Intrinsic and extrinsic semiconductors;PN junction diode;Transistors;Digital gates and circuits'],

  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Algebra', 'Sets', 'Sets and representations;Subsets and operations;Venn diagrams;Cardinality'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Algebra', 'Relations and Functions', 'Cartesian products;Relations;Functions and their types;Composition and inverse'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Algebra', 'Trigonometric Functions', 'Angles and radian measure;Trigonometric identities;General solutions;Graphs and applications'],
  ['Mathematics', 'Class 11', 'CBSE;JEE', 'Algebra', 'Principle of Mathematical Induction', 'Principle and base step;Induction step;Applications to sums and divisibility'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Algebra', 'Complex Numbers and Quadratic Equations', 'Complex number system;Argand plane;Modulus and argument;Quadratic equations and roots'],
  ['Mathematics', 'Class 11', 'CBSE;JEE', 'Algebra', 'Linear Inequalities', 'Inequalities in one variable;Graphical solution in two variables;System of inequalities;Applications'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Algebra', 'Permutations and Combinations', 'Fundamental principle;Permutations;Combinations;Applications'],
  ['Mathematics', 'Class 11', 'CBSE;JEE', 'Algebra', 'Binomial Theorem', 'Binomial expansion;General and middle terms;Binomial coefficients;Applications'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Algebra', 'Sequences and Series', 'Arithmetic progression;Geometric progression;Special series;AM-GM inequality'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Geometry', 'Straight Lines', 'Slope and equations of lines;Angle between lines;Distance from a point;Family of lines'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Geometry', 'Conic Sections', 'Circle;Parabola;Ellipse;Hyperbola'],
  ['Mathematics', 'Class 11', 'CBSE;JEE', 'Geometry', 'Introduction to Three Dimensional Geometry', 'Coordinate axes and planes;Distance formula;Section formula;Collinearity'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Calculus', 'Limits and Derivatives', 'Limits and continuity;Derivatives;Rules of differentiation;Derivatives of trigonometric functions'],
  ['Mathematics', 'Class 11', 'CBSE;JEE', 'Mathematical Reasoning', 'Mathematical Reasoning', 'Statements and connectives;Validity;Tautologies and contradictions;Quantifiers'],
  ['Mathematics', 'Class 11', 'CBSE;JEE', 'Statistics and Probability', 'Statistics', 'Mean, median and mode;Measures of dispersion;Standard deviation and variance;Analysis of frequency distributions'],
  ['Mathematics', 'Class 11', 'CBSE;JEE;MEXT', 'Statistics and Probability', 'Probability', 'Random experiments and events;Classical probability;Axiomatic approach;Compound events'],

  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Algebra', 'Relations and Functions', 'Types of relations;Types of functions;Composition and inverse;Binary operations'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Algebra', 'Inverse Trigonometric Functions', 'Definitions and ranges;Principal values;Properties;Graphs'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Algebra', 'Matrices', 'Matrix types and operations;Transpose and symmetric matrices;Inverse of a matrix;Applications'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Algebra', 'Determinants', 'Determinant properties;Minors and cofactors;Adjoint and inverse;System of linear equations'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Calculus', 'Continuity and Differentiability', 'Continuity;Differentiability;Chain rule;Implicit and parametric differentiation'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Calculus', 'Applications of Derivatives', 'Rate of change;Increasing and decreasing functions;Tangents and normals;Maxima and minima'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Calculus', 'Integrals', 'Indefinite integrals;Methods of integration;Definite integrals;Fundamental theorem'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Calculus', 'Applications of Integrals', 'Area under curves;Area between curves;Definite integral applications'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Calculus', 'Differential Equations', 'Basic concepts;Separable variables;Homogeneous equations;Linear differential equations'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Geometry', 'Vector Algebra', 'Vectors and scalars;Products of vectors;Scalar and vector triple products;Applications'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Geometry', 'Three Dimensional Geometry', 'Direction cosines and ratios;Lines;Planes;Angles and distances'],
  ['Mathematics', 'Class 12', 'CBSE;JEE', 'Applied Mathematics', 'Linear Programming', 'Formulation of LPP;Graphical method;Feasible region;Optimisation'],
  ['Mathematics', 'Class 12', 'CBSE;JEE;MEXT', 'Statistics and Probability', 'Probability', 'Conditional probability;Bayes theorem;Random variables;Binomial distribution'],

  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Some Basic Concepts of Chemistry', 'Matter and its nature;Atomic mass and mole concept;Chemical formulas and stoichiometry;Concentration terms'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Structure of Atom', 'Atomic models;Electromagnetic radiation and spectra;Bohr model;Quantum numbers and orbitals'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Inorganic Chemistry', 'Classification of Elements and Periodicity', 'Modern periodic law;Periodic table;Electronic configuration;Periodic trends'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Inorganic Chemistry', 'Chemical Bonding and Molecular Structure', 'Ionic and covalent bonding;VSEPR and hybridisation;MO theory;Resonance and polarity'],
  ['Chemistry', 'Class 11', 'CBSE;JEE', 'Physical Chemistry', 'States of Matter: Gases and Liquids', 'Intermolecular forces;Gas laws;Ideal gas equation;Compressibility and kinetic theory'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Thermodynamics', 'Thermodynamic terms;First law;Enthalpy and Hess law;Spontaneity and Gibbs energy'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Equilibrium', 'Equilibrium in physical processes;Law of chemical equilibrium;Le Chatelier principle;Acid-base and ionic equilibrium'],
  ['Chemistry', 'Class 11', 'CBSE;JEE', 'Physical Chemistry', 'Redox Reactions', 'Oxidation numbers;Balancing redox equations;Electrochemical processes;Applications'],
  ['Chemistry', 'Class 11', 'CBSE;JEE', 'Inorganic Chemistry', 'Hydrogen', 'Occurrence and isotopes;Preparation and properties;Hydrides;Heavy water'],
  ['Chemistry', 'Class 11', 'CBSE;JEE', 'Inorganic Chemistry', 'The s-Block Elements', 'Group 1 elements;Group 2 elements;Compounds;Anomalous properties'],
  ['Chemistry', 'Class 11', 'CBSE;JEE', 'Inorganic Chemistry', 'The p-Block Elements', 'Group 13 elements;Group 14 elements;Borates and silicates;Important compounds'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Organic Chemistry', 'Organic Chemistry: Basic Principles and Techniques', 'Classification and nomenclature;Electronic effects;Reaction mechanisms; purification and characterisation'],
  ['Chemistry', 'Class 11', 'CBSE;JEE;MEXT', 'Organic Chemistry', 'Hydrocarbons', 'Alkanes and conformations;Alkenes;Alkynes;Aromatic hydrocarbons'],
  ['Chemistry', 'Class 11', 'CBSE;JEE', 'Chemistry in Everyday Context', 'Environmental Chemistry', 'Pollution;Atmospheric reactions;Water and soil pollution;Green chemistry'],

  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Physical Chemistry', 'The Solid State', 'Crystal lattices;Unit cells;Packing in solids;Defects and properties'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Solutions', 'Types of solutions;Concentration terms;Solubility and Henry law;Colligative properties'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Electrochemistry', 'Galvanic cells;Nernst equation;Electrolytic conduction;Batteries and corrosion'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Physical Chemistry', 'Chemical Kinetics', 'Rate of reaction;Rate laws;Integrated rate equations;Temperature dependence and catalysis'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Physical Chemistry', 'Surface Chemistry', 'Adsorption;Catalysis;Colloids;Emulsions and applications'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Inorganic Chemistry', 'General Principles and Processes of Isolation of Elements', 'Occurrence and concentration;Reduction;Refining;Metallurgy of iron and aluminium'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Inorganic Chemistry', 'The p-Block Elements', 'Group 15 elements;Group 16 elements;Group 17 elements;Group 18 elements'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Inorganic Chemistry', 'The d- and f-Block Elements', 'Transition element trends;Electronic configuration;Oxidation states;Lanthanoids and actinoids'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Inorganic Chemistry', 'Coordination Compounds', 'Coordination terminology;Isomerism;Bonding theories;Magnetic and colour properties'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Organic Chemistry', 'Haloalkanes and Haloarenes', 'Classification and nomenclature;Preparation and properties;Substitution mechanisms;Environmental effects'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Organic Chemistry', 'Alcohols, Phenols and Ethers', 'Preparation and properties;Acidic character;Ethers;Important reactions'],
  ['Chemistry', 'Class 12', 'CBSE;JEE;MEXT', 'Organic Chemistry', 'Aldehydes, Ketones and Carboxylic Acids', 'Preparation and reactivity;Nucleophilic addition;Oxidation and reduction;Carboxylic acid reactions'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Organic Chemistry', 'Organic Compounds containing Nitrogen', 'Amines;Preparation and basicity;Diazonium salts;Mechanism practice'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Biochemistry', 'Biomolecules', 'Carbohydrates;Proteins;Enzymes and vitamins;Nucleic acids'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Applied Chemistry', 'Polymers', 'Polymerisation;Classification;Important polymers;Biodegradability'],
  ['Chemistry', 'Class 12', 'CBSE;JEE', 'Applied Chemistry', 'Chemistry in Everyday Life', 'Drugs;Therapeutic classes;Food additives;Detergents'],

  ['Computer Science', 'Class 11', 'CBSE', 'Programming Fundamentals', 'Introduction to Python', 'Python syntax and data types;Operators and expressions;Input and output;Control flow'],
  ['Computer Science', 'Class 11', 'CBSE', 'Programming Fundamentals', 'Functions and Modular Programming', 'Function definition;Parameters and return;Scope;Recursion basics'],
  ['Computer Science', 'Class 11', 'CBSE', 'Data Handling', 'Lists, Tuples, Dictionaries and Sets', 'Sequence operations;Dictionary methods;Set operations;Iteration patterns'],
  ['Computer Science', 'Class 11', 'CBSE', 'Data Handling', 'Strings and File Handling', 'String methods;Text processing;Files and modes;CSV basics'],
  ['Computer Science', 'Class 11', 'CBSE', 'Computational Thinking', 'Problem Solving and Algorithms', 'Problem decomposition;Flowcharts;Pseudocode;Algorithm efficiency basics'],
  ['Computer Science', 'Class 11', 'CBSE', 'Database Concepts', 'Introduction to Databases and SQL', 'Relational model;Tables and keys;SELECT queries;Insert, update and delete'],
  ['Computer Science', 'Class 11', 'CBSE', 'Practical', 'Python Practical and Projects', 'Lab programs;Debugging;Documentation;Small project work'],
  ['Computer Science', 'Class 12', 'CBSE', 'Data Structures', 'Data Structures I', 'Stack;Queue;Linked list basics;Applications'],
  ['Computer Science', 'Class 12', 'CBSE', 'Data Structures', 'Data Structures II', 'Trees and traversal;Sorting;Searching;Complexity analysis'],
  ['Computer Science', 'Class 12', 'CBSE', 'Database', 'SQL and Database Management', 'Joins;Aggregates;Normalisation basics;SQL project'],
  ['Computer Science', 'Class 12', 'CBSE', 'Web and Product', 'Web Fundamentals', 'HTML and CSS basics;Client-server model;Forms;Simple web project'],
  ['Computer Science', 'Class 12', 'CBSE', 'Practical', 'Computer Science Project', 'Project proposal;Implementation;Testing;Report and viva'],

  ['English', 'Class 11', 'CBSE', 'Literature', 'Prose and Poetry Study', 'Close reading;Character and theme;Literary devices;Textual evidence'],
  ['English', 'Class 11', 'CBSE', 'Writing', 'Essay and Letter Writing', 'Paragraph structure;Argument essays;Formal letters;Revision'],
  ['English', 'Class 11', 'CBSE', 'Grammar', 'Grammar and Transformation', 'Tenses;Voice;Reported speech;Error correction'],
  ['English', 'Class 11', 'CBSE', 'Comprehension', 'Reading Comprehension', 'Skimming and scanning;Inference;Vocabulary in context;Summary writing'],
  ['English', 'Class 11', 'CBSE', 'Speaking', 'Presentation and Debate', 'Structure of a talk;Audience engagement;Debate fundamentals;Question handling'],
  ['English', 'Class 12', 'CBSE', 'Literature', 'Literature and Long Reading Text', 'Plot and character;Themes;Context;Critical appreciation'],
  ['English', 'Class 12', 'CBSE', 'Writing', 'Advanced Writing Formats', 'Analytical essays;Statement and notice writing;Abstracts;Editing'],
  ['English', 'Class 12', 'CBSE', 'Grammar', 'Grammar and Usage', 'Advanced tenses;Modals;Determiners;Common errors'],
  ['English', 'Class 12', 'CBSE', 'Comprehension', 'Comprehension and Interpretation', 'Factual and inferential questions;Tone and style;Vocabulary;Summary'],
  ['English', 'Class 12', 'CBSE', 'Speaking', 'Public Speaking and Interviews', 'Anchoring;Pitch structure;Interview answers;Formal register'],
];

function seedSyllabus(): AnyRecord[] {
  const out: AnyRecord[] = [];
  SYLLABUS_ROWS.forEach(([subject, className, exam, unit, chapter, topics], ci) => {
    topics.split(';').forEach((topic, ti) => {
      out.push(makeRecord({
        subject, class: className, exam, unit, chapter, topic,
        subtopic: '', prerequisites: ci > 0 ? SYLLABUS_ROWS[ci - 1][4] : '',
        difficulty: ['Mathematics', 'Physics'].includes(subject) && className === 'Class 12' ? 'Advanced' : ['Physics', 'Mathematics', 'Chemistry'].includes(subject) ? 'Moderate' : 'Foundation',
        priority: subject === 'English' ? 'Medium' : 'High', status: 'Not Started', confidence: 'None',
        theory: 0, practice: 0, revision: 0, questionBank: 0, progress: 0,
        lastStudied: '', nextRevision: '', deadline: '', verification: 'Needs Verification', lastVerified: '',
        source: 'https://cbseacademic.nic.in/', resources: '',
        notes: ti === 0 ? 'Verify chapter and topic coverage against the current official CBSE syllabus / NCERT textbook.' : '',
      }));
    });
  });
  return out;
}

const goalData = [
  ['MIT Admission', 'University', 'Undergraduate engineering at MIT; explore SB Engineering, EECS and interdisciplinary combinations with need-based aid.', '/universities?focus=MIT', '2028-01-05', 'MIT application, aid documents, essays and profile evidence ready before the cycle opens.'],
  ['MEXT / University of Tokyo', 'University', 'Japanese Government (MEXT) scholarship route to undergraduate engineering at the University of Tokyo.', '/universities?focus=MEXT', '2027-04-01', 'Japanese study, Natural Sciences A preparation, embassy recommendation process and documents.'],
  ['JEE Main & Advanced', 'Exams', 'Indian engineering admission route and backup: JEE Main, JEE Advanced, IIT and NIT pathways.', '/exams?focus=JEE', '2028-04-01', 'Complete PCM coverage, PYQs, mocks, error notebook and counselling readiness.'],
  ['Class 11 & 12 Academic Excellence', 'Academics', 'Strong CBSE PCM foundations, 90%+ aspiration and exam-oriented full-mark answers.', '/academics', '2028-03-01', 'Chapter mastery, revision cycles, question-bank practice and practical components.'],
  ['SAT Preparation', 'Exams', 'SAT preparation for international undergraduate applications, including score progression.', '/exams?focus=SAT', '2027-06-01', 'Reading/Writing and Math practice, full tests, weak-area analysis and registration.'],
  ['Research & Competitions', 'Research', 'Build credible research and competition evidence through robotics, IRIS/ISEF, INSPIRE-MANAK and hackathons.', '/competitions', '2028-01-01', 'Documented projects, competition submissions, awards and research journal entries.'],
  ['Engineering Skills', 'Skills', 'Python to C/C++, electronics, embedded, CAD, robotics, energy systems and web product building.', '/skills', '2027-12-01', 'Progressive skill milestones with real portfolio evidence for every claimed skill.'],
  ['Entrepreneurship', 'Entrepreneurship', 'Identify problems, validate ideas, build prototypes and gain practical business experience.', '/business', '2030-01-01', 'Business idea validation, finance literacy, small experiments and a venture before age 24.'],
  ['Japanese Language', 'Language', 'Japanese from beginner scripts to JLPT milestones for the MEXT pathway.', '/languages', '2027-06-01', 'Hiragana, katakana, kanji, grammar, listening, reading, speaking and writing practice.'],
  ['Fitness & Discipline', 'Fitness', 'MMA, calisthenics, strength, mobility and sports with health-first progression.', '/fitness', '2027-12-31', 'Consistent training, sleep, recovery and honest activity logs.'],
  ['Personal Branding', 'Branding', 'Showcase real engineering builds, research, learning and discipline through accurate content.', '/content', '2028-01-01', 'Portfolio documentation, published write-ups and content with real evidence.'],
];

const seedTasks = () => {
  const rows: Array<[string, string, number, string, string, Record<string, any>?]> = [
    ['Verify current MIT undergraduate application requirements', 'Applications', 7, 'High', 'Not Started', { linkedGoal: 'MIT Admission', deadlineType: 'Suggested', nextAction: 'Open official MIT admissions site and record dates, tests and aid requirements.' }],
    ['Verify MEXT scholarship and University of Tokyo eligibility', 'Applications', 10, 'High', 'Not Started', { linkedGoal: 'MEXT / University of Tokyo', deadlineType: 'Suggested' }],
    ['Research MIT need-based aid and CSS Profile requirements', 'Applications', 14, 'High', 'Not Started', { linkedGoal: 'MIT Admission', deadlineType: 'Suggested' }],
    ['Plan Class 11 PCM gap analysis', 'Academics', 3, 'Critical', 'In Progress', { linkedGoal: 'Class 11 & 12 Academic Excellence', nextAction: 'List weak chapters from Class 10 and map them to Class 11 prerequisites.' }],
    ['Complete daily PCM revision block', 'Academics', 0, 'High', 'Not Started', { linkedGoal: 'Class 11 & 12 Academic Excellence', recurrence: 'Daily' }],
    ['Practice Python programming fundamentals', 'Skills', 1, 'High', 'In Progress', { linkedGoal: 'Engineering Skills', nextAction: 'Finish list, dictionary and function exercise set.' }],
    ['Japanese hiragana and katakana practice', 'Languages', 0, 'Medium', 'Not Started', { linkedGoal: 'Japanese Language', recurrence: 'Daily' }],
    ['Log today’s training, sleep and recovery', 'Fitness', 0, 'Medium', 'Not Started', { linkedGoal: 'Fitness & Discipline', recurrence: 'Daily' }],
    ['Draft ThermoVolt model plan and diagrams', 'Research', 12, 'High', 'In Progress', { linkedGoal: 'Research & Competitions', linkedProject: 'ThermoVolt' }],
    ['Refine MittiFlow problem statement', 'Research', 18, 'Medium', 'Not Started', { linkedGoal: 'Research & Competitions', linkedProject: 'MittiFlow' }],
    ['Update AI in Public Policy project evidence', 'Research', 20, 'Medium', 'Not Started', { linkedGoal: 'Research & Competitions', linkedProject: 'AI in Public Policy' }],
    ['Prepare research journal entry', 'Research', 4, 'Medium', 'Not Started', { linkedGoal: 'Research & Competitions', recurrence: 'Weekly' }],
    ['SAT diagnostic practice set', 'Exams', 21, 'Medium', 'Not Started', { linkedGoal: 'SAT Preparation', deadlineType: 'Suggested' }],
    ['JEE Main chapter-wise PYQ block', 'Exams', 5, 'High', 'Not Started', { linkedGoal: 'JEE Main & Advanced', recurrence: 'Weekly' }],
    ['MEXT Natural Sciences A topic map', 'Exams', 15, 'Medium', 'Not Started', { linkedGoal: 'MEXT / University of Tokyo', deadlineType: 'Suggested' }],
    ['Write one Her Haven / Femcura content outline', 'Content', 9, 'Low', 'Not Started', { linkedGoal: 'Personal Branding', linkedProject: 'Her Haven / Femcura' }],
    ['Review NUS, NTU and SUTD Engineering Science options', 'Applications', 16, 'Medium', 'Not Started', { linkedGoal: 'MIT Admission', deadlineType: 'Suggested' }],
    ['Check NRL preparation requirements', 'Competitions', 8, 'High', 'Not Started', { linkedGoal: 'Research & Competitions' }],
  ];
  return rows.map(([title, category, days, priority, status, extra]) => makeRecord({
    title, description: '', category, startDate: localISO(), dueDate: addDays(days), priority, status,
    estimatedMin: 60, actualMin: 0, recurrence: '', deadlineType: 'Suggested', prerequisites: '',
    nextAction: '', evidence: '', notes: '', ...extra,
  }));
};

const seedUniversities = () => [
  ['MIT', 'USA', 'Undergraduate Engineering', 'SB Engineering / EECS-related exploration', 'Fall 2028', 'Needs Verification'],
  ['University of Tokyo (MEXT)', 'Japan', 'Undergraduate Engineering', 'Engineering pathway through MEXT scholarship', '2028', 'Needs Verification'],
  ['National University of Singapore (NUS)', 'Singapore', 'Engineering Science / Computer Science', 'Interdisciplinary Engineering Science with second major exploration', '2028', 'Needs Verification'],
  ['Nanyang Technological University (NTU)', 'Singapore', 'Engineering / Computer Science', 'Engineering and interdisciplinary programme exploration', '2028', 'Needs Verification'],
  ['Singapore University of Technology and Design (SUTD)', 'Singapore', 'Engineering Science / Design', 'Interdisciplinary engineering and design exploration', '2028', 'Needs Verification'],
  ['IIT (JEE Advanced route)', 'India', 'B.Tech Engineering', 'IIT preferences to be finalised later', '2028', 'Needs Verification'],
  ['NIT (JEE Main route)', 'India', 'B.Tech Engineering', 'NIT preferences to be finalised later', '2028', 'Needs Verification'],
].map(([university, country, program, degree, cycle, verification]) => makeRecord({
  university, country, program, degree, cycle, opens: '', deadline: '', eligibility: '', exams: '', documents: '',
  essays: '', recommendations: '', aid: 'Research required: need-based aid / scholarship policy and eligibility.', portal: '',
  officialLink: '', status: 'Research', interview: 'Not Applicable', decision: '', nextAction: 'Verify all requirements and dates from the official university or scholarship website.',
  verification, lastVerified: '', notes: 'Never rely on unverified dates for decisions. Add official links after verification.',
}));

const seedExams = () => [
  ['JEE Main', 'PCM', 'Suggested: 2028', '', 'Not Open', 'Chapter-wise practice, PYQs and mocks'],
  ['JEE Advanced', 'PCM Advanced', 'Suggested: 2028', '', 'Not Open', 'Multi-concept problems and error notebook'],
  ['MEXT Natural Sciences A', 'Mathematics, Physics, Chemistry, English, Japanese', 'Suggested: 2027', '', 'Not Open', 'Natural Sciences A preparation'],
  ['SAT', 'Reading & Writing, Mathematics', 'Suggested: 2027', 'Target to be set after diagnostic', 'Not Open', 'Full tests and weak-area analysis'],
  ['CBSE Class 11', 'PCM, Computer Science, English', '2027', '90%+ aspiration', 'Open', 'Board/internal assessment readiness'],
  ['CBSE Class 12', 'PCM, Computer Science, English', '2028', '90%+ aspiration', 'Not Open', 'Board exam readiness'],
].map(([exam, track, targetDate, targetScore, registration, weeklyTarget]) => makeRecord({
  exam, track, targetDate, targetScore, registration, weeklyTarget, coverage: 0, status: 'Active',
  lastVerified: '', officialLink: '', notes: 'Dates marked suggested are planning placeholders. Verify against official notifications.',
}));

const seedMocks = () => {
  const rows: Array<[string, string]> = [['JEE Main', 'Full Syllabus Mock 1'], ['JEE Advanced', 'Advanced Mock 1'], ['MEXT Natural Sciences A', 'Science A Mock 1'], ['SAT', 'SAT Practice Test 1']];
  return rows.map(([exam, name]) => makeRecord({ exam, name, date: '', score: '', maxScore: '', accuracy: '', durationMin: '', weakAreas: '', mistakes: '', analysis: '', nextAction: '', status: 'Planned' }));
};

const seedCompetitions = () => [
  ['WRO', 'WRO', 'Robotics', 'Completed', 'Regional first place; national rank reported as 20.'],
  ['National Robotics League (NRL)', 'NRL', 'Robotics', 'Active', 'Selected/enrolled through school. Grid Rescue context with autonomous phase and Grid Link tower lift.'],
  ['IRIS / ISEF roadmap', 'Iris / ISEF', 'Research', 'Active', 'Research and competition roadmap for science-fair pathways.'],
  ['INSPIRE-MANAK', 'INSPIRE-MANAK', 'Research', 'Planned', 'Explore eligibility and project submission requirements.'],
  ['Young Innovators Internship Challenge', 'YIIC', 'Innovation', 'Planned', 'Check eligibility, dates and project requirements.'],
  ['School entrepreneurship funding challenge', 'School', 'Entrepreneurship', 'Planned', 'Prepare a feasibility-focused pitch.'],
  ['Science exhibitions and hackathons', 'Various', 'STEM', 'Planned', 'Build a submission calendar from official announcements.'],
].map(([name, organizer, category, status, notes]) => makeRecord({
  name, organizer, category, eligibility: '', registration: '', submissionDeadline: '', eventDate: '', team: '', role: '',
  requirements: '', deliverables: '', progress: 0, result: '', award: '', evidence: '', certificate: '', status, notes,
}));

const seedProjects = () => [
  ['ThermoVolt', 'Energy', 'Concept exploring useful conversion or harvesting of solar-panel heat or hot air.', 'Build a low-cost model with diagrams or CAD and an energy-focused explanation.', 'Active', 15],
  ['MittiFlow', 'Agriculture / Water', 'Affordable innovation connected to agriculture, soil, water or treatment.', 'Refine problem statement, user and feasibility.', 'Active', 8],
  ['AI in Public Policy', 'STEM / AI', 'Apply data and AI to household targeting for Indian welfare subsidies.', 'Define signals, leakage and exclusion-error evaluation, and welfare outcomes.', 'Active', 10],
  ['Her Haven / Femcura', 'Healthcare Technology', 'Accessible women’s healthcare information and awareness website.', 'Improve resources, naming, branding and pitch.', 'Active', 20],
  ['Iris / ISEF research roadmap', 'Research', 'Develop a credible science-research project for science-fair pathways.', 'Document research question, method, evidence and competition fit.', 'Active', 10],
  ['Robotics and automation builds', 'Robotics', 'Apply CAD, mechanics, electronics, programming and control in team builds.', 'Document build logs, roles and competition evidence.', 'Active', 25],
  ['DischargeGuard', 'Engineering Concept', 'Previously explored project.', 'Paused because projected implementation cost was too high. Reactivate only manually after feasibility review.', 'Paused', 10],
].map(([title, field, problem, nextAction, status, progress]) => makeRecord({
  title, problem, researchQuestion: '', objective: '', field, team: '', status, literature: '', hypothesis: '', methodology: '',
  design: '', prototype: '', materials: '', budget: '', experiments: '', data: '', results: '', documentation: '', presentation: '',
  competition: '', deadline: '', nextAction, progress, evidence: '',
  notes: status === 'Paused' ? 'Paused — do not treat as active. Review cost and feasibility before reactivation.' : '',
}));

const seedSkills = () => {
  const groups: Array<[string, string[]]> = [
    ['Programming', ['Python', 'C', 'C++', 'Data Structures and Algorithms', 'Object-Oriented Programming', 'Computer Science Fundamentals', 'Git and GitHub', 'Web Development']],
    ['Electronics', ['Circuit Fundamentals', 'Electrical Components', 'Sensors', 'Microcontrollers', 'Arduino', 'ESP32', 'Embedded Systems', 'PCB Design', 'Electronics Troubleshooting']],
    ['Mechanical', ['Engineering Drawing', 'CAD', 'Fusion 360 / SolidWorks', '3D Modeling', '3D Printing', 'Mechanical Design', 'Manufacturing Fundamentals']],
    ['Robotics', ['Robot Kinematics', 'Control Systems', 'Motors and Actuators', 'Robot Sensors', 'Robot Programming', 'Automation', 'ROS Fundamentals', 'Autonomous Systems']],
    ['Energy Engineering', ['Electrical Energy', 'Renewable Energy', 'Solar Energy', 'Energy Storage', 'Power Systems Fundamentals', 'Energy Efficiency', 'Thermodynamics', 'Sustainability']],
  ];
  return groups.flatMap(([category, names]) => names.map((skill) => makeRecord({
    skill, category, level: 'Beginner', prerequisites: '', resources: '', course: '', projects: '', practiceTasks: '',
    milestones: '', progress: 0, portfolio: '', status: 'Not Started',
    nextAction: category === 'Programming' ? 'Complete a focused practice block and save evidence.' : 'Define one small safe project or exercise.',
    notes: '',
  })));
};

const seedFinance = () => [
  ['Personal finance and budgeting', 'Personal Finance'], ['Saving, risk and compounding', 'Personal Finance'], ['Financial terminology', 'Personal Finance'],
  ['Accounting fundamentals', 'Accounting'], ['Debits, credits and journals', 'Accounting'], ['Corporate finance basics', 'Corporate Finance'],
  ['Economics: demand, supply and markets', 'Economics'], ['Macroeconomic indicators', 'Economics'], ['Fintech systems and payments', 'Fintech'],
  ['Entrepreneurial finance and runway', 'Entrepreneurship'], ['Costing, pricing and unit economics', 'Entrepreneurship'], ['Funding and dilution basics', 'Entrepreneurship'],
].map(([topic, category]) => makeRecord({ topic, category, status: 'Not Started', progress: 0, resource: '', nextAction: '', notes: '' }));

const seedLanguages = () => [
  makeRecord({ language: 'Japanese', focus: 'MEXT / University of Tokyo pathway', level: 'Beginner', goal: 'Build practical academic Japanese and JLPT milestones', progress: 0, status: 'Active', resource: '', nextAction: 'Practise hiragana and katakana daily.', notes: 'Beginner-level interest and study.' }),
  makeRecord({ language: 'English', focus: 'Academic reading, writing, speaking and presentations', level: 'Intermediate', goal: 'Strong academic and application communication', progress: 0, status: 'Active', resource: '', nextAction: 'Write one revised essay paragraph daily.', notes: 'Includes anchoring and formal stage language.' }),
  makeRecord({ language: 'German', focus: 'School exposure', level: 'Beginner', goal: 'Maintain reported FIT 1 foundation', progress: 0, status: 'Planned', resource: '', nextAction: 'Verify certificate details before claiming level.', notes: 'FIT 1 German reported as cleared; evidence to be added.' }),
];

const seedLanguageTopics = () => {
  const rows: Array<[string, string]> = [
    ['Japanese', 'Hiragana'], ['Japanese', 'Katakana'], ['Japanese', 'Kanji'], ['Japanese', 'Vocabulary'], ['Japanese', 'Grammar'],
    ['Japanese', 'Listening'], ['Japanese', 'Reading'], ['Japanese', 'Speaking'], ['Japanese', 'Writing'], ['Japanese', 'JLPT milestones'], ['Japanese', 'MEXT preparation'],
    ['English', 'Academic writing'], ['English', 'Essay writing'], ['English', 'Reading comprehension'], ['English', 'Speaking'], ['English', 'Presentation'], ['English', 'Vocabulary'], ['English', 'Communication'],
    ['German', 'FIT 1 foundations'],
  ];
  return rows.map(([language, skill]) => makeRecord({ language, skill, level: 'Beginner', progress: 0, status: 'Not Started', milestone: '', resource: '', nextAction: '', notes: '' }));
};

const seedFitness = () => [
  ['MMA', 'MMA', 'Supervised, qualified training only'], ['Calisthenics', 'Calisthenics', 'Bodyweight strength, mobility and control'],
  ['Strength', 'Strength', 'Gradual progressive overload'], ['Mobility', 'Mobility', 'Daily mobility and flexibility'],
  ['Football', 'Football', 'Skill and match participation'], ['Badminton', 'Badminton', 'Skill and match participation'],
  ['Athletics', 'Athletics', 'Running, jumps and throws'], ['Conditioning', 'Conditioning', 'General conditioning'],
  ['Recovery and Sleep', 'Recovery', 'Sleep, hydration and rest are part of training'],
].map(([activity, category, notes]) => makeRecord({ activity, category, frequency: '', target: '', progress: 0, status: 'Active', notes, safety: 'Prioritise health, recovery and gradual improvement. Avoid extreme routines.' }));

const seedHabits = () => [
  ['Deep study block', 'Academics', 'Daily'], ['Revision and recall', 'Academics', 'Daily'], ['Japanese practice', 'Languages', 'Daily'],
  ['Training or movement', 'Fitness', 'Daily'], ['Sleep by planned time', 'Recovery', 'Daily'], ['Hydration', 'Recovery', 'Daily'],
  ['Project progress', 'Research', 'Daily'], ['Research journal / reflection', 'Planning', 'Weekly'], ['Content or portfolio update', 'Branding', 'Weekly'],
].map(([habit, category, frequency]) => makeRecord({ habit, category, frequency, status: 'Active', cue: '', notes: '' }));

const seedContent = () => [
  ['How I plan a robotics build', 'YouTube', 'Short video', 'Engineering'],
  ['Solar heat recovery: what ThermoVolt is exploring', 'Blog', 'Write-up', 'Energy'],
  ['CBSE Physics full-mark answer structure', 'YouTube', 'Short video', 'Education'],
  ['What I learned from WRO and NRL', 'LinkedIn', 'Post', 'Robotics'],
  ['AI in public policy: evaluation ideas', 'Blog', 'Article', 'Research'],
  ['My Class 11 study system', 'Instagram', 'Post', 'Learning'],
].map(([topic, platform, format, notes]) => makeRecord({
  topic, platform, format, status: 'Idea', script: '', research: '', publishDate: '', link: '', views: 0, likes: 0, nextAction: '', notes,
}));

const seedResources = () => [
  ['CBSE Academic — official syllabus and curriculum', 'Official Source', 'https://cbseacademic.nic.in/', 'Syllabus verification', 'To Review'],
  ['MIT Admissions', 'Official Source', 'https://www.mit.edu/admissions-aid/', 'MIT application requirements', 'To Review'],
  ['MIT Financial Aid', 'Official Source', 'https://mit.edu/admissions-aid/financial-aid/', 'Need-based aid verification', 'To Review'],
  ['MEXT scholarship — official information', 'Official Source', 'https://www.mext.go.jp/en/program/scholarship/index.htm', 'MEXT eligibility', 'To Review'],
  ['University of Tokyo', 'Official Source', 'https://www.u-tokyo.ac.jp/en/', 'UTokyo engineering pathway', 'To Review'],
  ['JEE Main — official', 'Official Source', 'https://jeemain.nta.nic.in/', 'JEE Main dates and syllabus', 'To Review'],
  ['JEE Advanced — official', 'Official Source', 'https://jeeadv.ac.in/', 'JEE Advanced dates and syllabus', 'To Review'],
  ['College Board SAT', 'Official Source', 'https://satsuite.collegeboard.org/sat', 'SAT registration and practice', 'To Review'],
  ['NUS', 'Official Source', 'https://www.nus.edu.sg/', 'Singapore engineering options', 'To Review'],
  ['NTU', 'Official Source', 'https://www.ntu.edu.sg/', 'Singapore engineering options', 'To Review'],
  ['SUTD', 'Official Source', 'https://www.sutd.edu.sg/', 'Engineering Science and design options', 'To Review'],
].map(([title, category, url, usedFor, status]) => makeRecord({ title, category, url, usedFor, status, lastVerified: '', notes: 'Open the official source and record verification date before using information for decisions.' }));

export function seedData(): Collections {
  const goals = goalData.map(([title, category, description, linkedPage, targetDate, milestones]) => makeRecord({
    title, category, description, linkedPage, targetDate, status: 'Active', priority: title === 'MIT Admission' ? 'Critical' : 'High', progress: 0, milestones, evidence: '', notes: '',
  }));

  return {
    goals,
    tasks: seedTasks(),
    syllabus: seedSyllabus(),
    exams: seedExams(),
    mocks: seedMocks(),
    examLogs: [],
    universities: seedUniversities(),
    competitions: seedCompetitions(),
    achievements: [
      makeRecord({ title: 'WRO regional first place', type: 'Award', issuer: 'WRO', date: '', level: 'Regional', rank: '1st', evidence: '', notes: 'Reported achievement; add certificate or evidence link.' }),
      makeRecord({ title: 'WRO national rank', type: 'Rank', issuer: 'WRO', date: '', level: 'National', rank: '20', evidence: '', notes: 'Reported as national rank 20; verify against official result.' }),
      makeRecord({ title: 'FIT 1 German', type: 'Certificate', issuer: 'School / FIT', date: '', level: 'Certification', rank: '', evidence: '', notes: 'Reported as cleared; add certificate evidence.' }),
      makeRecord({ title: 'Class 10 CBSE result', type: 'Academic', issuer: 'CBSE', date: '', level: 'Class 10', rank: '89.50% overall; Science 93%; Social Science 96%', evidence: '', notes: 'Session 2025–2026.' }),
    ],
    projects: seedProjects(),
    journal: [makeRecord({ date: localISO(), project: 'ThermoVolt', title: 'Mission command center initialised', entry: 'Project database, syllabus tracker and application workspaces created from the master profile.', learning: 'Progress must come from tracked evidence, not estimates.', nextStep: 'Add dated research entries as work happens.' })],
    skills: seedSkills(),
    businessIdeas: [
      makeRecord({ idea: 'Solar heat recovery controller', problem: 'Solar panels lose useful energy as heat.', customer: 'Small installations and solar experiment setups', solution: 'Low-cost controller and model based on ThermoVolt.', market: 'Energy / education', competitors: '', cost: '', revenueModel: '', validation: 'Idea', status: 'Planned', nextAction: 'Complete feasibility model first.', notes: '' }),
      makeRecord({ idea: 'Low-cost soil and water monitoring', problem: 'Small farmers lack affordable soil and water insight.', customer: 'Small and marginal farmers', solution: 'Affordable sensing and decision support linked to MittiFlow.', market: 'Agriculture', competitors: '', cost: '', revenueModel: '', validation: 'Idea', status: 'Planned', nextAction: 'Define the exact user problem.', notes: '' }),
      makeRecord({ idea: 'Student research portfolio platform', problem: 'Student research and project evidence is scattered.', customer: 'School and early-career STEM students', solution: 'Structured portfolio with documentation and verification.', market: 'Education technology', competitors: '', cost: '', revenueModel: '', validation: 'Idea', status: 'Planned', nextAction: 'Interview 5 potential users.', notes: '' }),
    ],
    financeTopics: seedFinance(),
    languages: seedLanguages(),
    languageTopics: seedLanguageTopics(),
    vocab: [],
    fitness: seedFitness(),
    habits: seedHabits(),
    habitLogs: [],
    trainingLogs: [],
    plans: [makeRecord({ type: 'Daily', date: localISO(), topThree: 'Verify one official university requirement\nComplete PCM revision block\nPractise Japanese for 15 minutes', wins: '', misses: '', syllabusCovered: '', weakTopics: '', deadlines: '', nextTargets: '', reflection: '', tomorrow: '', studyHours: 0 })],
    content: seedContent(),
    resources: seedResources(),
    intel: [],
    opportunities: [],
    chat: [],
  };
}
