const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const questions = [
  // ==================== EASY (1-10) ====================
  { questionText: "What is the capital of India?", optionA: "Mumbai", optionB: "Chennai", optionC: "New Delhi", optionD: "Kolkata", correctAnswer: "C", difficulty: "EASY", topic: "INDIAN_GEOGRAPHY" },
  { questionText: "Which planet is known as the Red Planet?", optionA: "Venus", optionB: "Jupiter", optionC: "Mars", optionD: "Saturn", correctAnswer: "C", difficulty: "EASY", topic: "SCIENCE" },
  { questionText: "Which is the largest ocean on Earth?", optionA: "Indian Ocean", optionB: "Atlantic Ocean", optionC: "Arctic Ocean", optionD: "Pacific Ocean", correctAnswer: "D", difficulty: "EASY", topic: "WORLD_GEOGRAPHY" },
  { questionText: "Who is known as the Father of the Nation in India?", optionA: "Jawaharlal Nehru", optionB: "Subhas Chandra Bose", optionC: "Bhagat Singh", optionD: "Mahatma Gandhi", correctAnswer: "D", difficulty: "EASY", topic: "INDIAN_HISTORY" },
  { questionText: "Which gas do plants absorb from the atmosphere?", optionA: "Oxygen", optionB: "Nitrogen", optionC: "Hydrogen", optionD: "Carbon Dioxide", correctAnswer: "D", difficulty: "EASY", topic: "SCIENCE" },
  { questionText: 'What does "CPU" stand for in a computer?', optionA: "Central Process Unit", optionB: "Computer Processing Unit", optionC: "Central Processing Unit", optionD: "Central Power Unit", correctAnswer: "C", difficulty: "EASY", topic: "COMPUTERS" },
  { questionText: "Which organization is India's national space agency?", optionA: "NASA", optionB: "ESA", optionC: "JAXA", optionD: "ISRO", correctAnswer: "D", difficulty: "EASY", topic: "SPACE" },
  { questionText: "How many primary colours are there in the RGB colour model?", optionA: "Two", optionB: "Three", optionC: "Four", optionD: "Five", correctAnswer: "B", difficulty: "EASY", topic: "SCIENCE" },
  { questionText: "Which is the national animal of India?", optionA: "Lion", optionB: "Elephant", optionC: "Leopard", optionD: "Royal Bengal Tiger", correctAnswer: "D", difficulty: "EASY", topic: "INDIAN_HISTORY" },
  { questionText: "Which international organization primarily works to maintain global peace and cooperation?", optionA: "IMF", optionB: "UNESCO", optionC: "WHO", optionD: "United Nations (UN)", correctAnswer: "D", difficulty: "EASY", topic: "INTERNATIONAL_ORGANIZATIONS" },

  // ==================== MEDIUM (11-40) ====================
  { questionText: "Which Article of the Indian Constitution guarantees the Right to Equality?", optionA: "Article 14", optionB: "Article 19", optionC: "Article 21", optionD: "Article 32", correctAnswer: "A", difficulty: "MEDIUM", topic: "CONSTITUTION" },
  { questionText: 'Which river is known as the "Sorrow of Bihar" due to frequent floods?', optionA: "Ganga", optionB: "Yamuna", optionC: "Kosi", optionD: "Godavari", correctAnswer: "C", difficulty: "MEDIUM", topic: "INDIAN_GEOGRAPHY" },
  { questionText: "Who proposed the Three Laws of Motion?", optionA: "Albert Einstein", optionB: "Galileo Galilei", optionC: "Sir Isaac Newton", optionD: "Nikola Tesla", correctAnswer: "C", difficulty: "MEDIUM", topic: "SCIENCE" },
  { questionText: 'Which country is known as the "Land of the Rising Sun"?', optionA: "China", optionB: "South Korea", optionC: "Japan", optionD: "Thailand", correctAnswer: "C", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },
  { questionText: "What does HTTP stand for?", optionA: "Hyper Transfer Text Program", optionB: "Hyper Text Transfer Protocol", optionC: "High Transfer Text Process", optionD: "Hyper Tool Transfer Protocol", correctAnswer: "B", difficulty: "MEDIUM", topic: "COMPUTERS" },
  { questionText: "Which Indian mission successfully landed near the Moon's south pole?", optionA: "Chandrayaan-1", optionB: "Chandrayaan-2", optionC: "Chandrayaan-3", optionD: "Mangalyaan", correctAnswer: "C", difficulty: "MEDIUM", topic: "SPACE" },
  { questionText: "Which layer of Earth's atmosphere protects us from harmful ultraviolet (UV) rays?", optionA: "Troposphere", optionB: "Mesosphere", optionC: "Ozone Layer", optionD: "Exosphere", correctAnswer: "C", difficulty: "MEDIUM", topic: "ENVIRONMENT" },
  { questionText: "Which country has the largest population in the world?", optionA: "India", optionB: "China", optionC: "United States", optionD: "Indonesia", correctAnswer: "A", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },
  { questionText: 'Who wrote the Indian National Anthem "Jana Gana Mana"?', optionA: "Bankim Chandra Chatterjee", optionB: "Rabindranath Tagore", optionC: "Sarojini Naidu", optionD: "Subramania Bharati", correctAnswer: "B", difficulty: "MEDIUM", topic: "INDIAN_HISTORY" },
  { questionText: "Which is the smallest continent in the world?", optionA: "Europe", optionB: "Antarctica", optionC: "Australia", optionD: "South America", correctAnswer: "C", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },
  { questionText: "Which vitamin is mainly produced in the human body when the skin is exposed to sunlight?", optionA: "Vitamin A", optionB: "Vitamin C", optionC: "Vitamin D", optionD: "Vitamin K", correctAnswer: "C", difficulty: "MEDIUM", topic: "SCIENCE" },
  { questionText: "Which organization is responsible for organizing the Olympic Games?", optionA: "FIFA", optionB: "ICC", optionC: "International Olympic Committee (IOC)", optionD: "UNESCO", correctAnswer: "C", difficulty: "MEDIUM", topic: "INTERNATIONAL_ORGANIZATIONS" },
  { questionText: "Which is traditionally considered the longest river in the world?", optionA: "Amazon River", optionB: "Nile River", optionC: "Yangtze River", optionD: "Mississippi River", correctAnswer: "B", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },
  { questionText: "Artificial Intelligence (AI) mainly enables computers to:", optionA: "Store only text files", optionB: "Learn from data and make decisions", optionC: "Increase internet speed", optionD: "Replace all software", correctAnswer: "B", difficulty: "MEDIUM", topic: "ARTIFICIAL_INTELLIGENCE" },
  { questionText: "Which Indian state has the longest coastline?", optionA: "Tamil Nadu", optionB: "Kerala", optionC: "Gujarat", optionD: "Andhra Pradesh", correctAnswer: "C", difficulty: "MEDIUM", topic: "INDIAN_GEOGRAPHY" },
  { questionText: "Which is the largest desert in the world?", optionA: "Sahara Desert", optionB: "Arabian Desert", optionC: "Gobi Desert", optionD: "Antarctic Polar Desert", correctAnswer: "D", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },
  { questionText: "Which planet rotates in the opposite direction to most other planets in the Solar System?", optionA: "Mars", optionB: "Venus", optionC: "Jupiter", optionD: "Mercury", correctAnswer: "B", difficulty: "MEDIUM", topic: "SPACE" },
  { questionText: "Who invented the World Wide Web (WWW)?", optionA: "Bill Gates", optionB: "Steve Jobs", optionC: "Tim Berners-Lee", optionD: "Alan Turing", correctAnswer: "C", difficulty: "MEDIUM", topic: "COMPUTERS" },
  { questionText: 'Which Indian city is popularly known as the "Silicon Valley of India"?', optionA: "Hyderabad", optionB: "Pune", optionC: "Bengaluru", optionD: "Chennai", correctAnswer: "C", difficulty: "MEDIUM", topic: "INDIAN_GEOGRAPHY" },
  { questionText: "Which blood group is known as the universal donor?", optionA: "AB+", optionB: "A+", optionC: "O−", optionD: "B−", correctAnswer: "C", difficulty: "MEDIUM", topic: "SCIENCE" },
  { questionText: "Which is the highest civilian award in India?", optionA: "Padma Bhushan", optionB: "Padma Vibhushan", optionC: "Bharat Ratna", optionD: "Ashoka Chakra", correctAnswer: "C", difficulty: "MEDIUM", topic: "INDIAN_HISTORY" },
  { questionText: "Which country gifted the Statue of Liberty to the United States?", optionA: "Germany", optionB: "France", optionC: "Italy", optionD: "United Kingdom", correctAnswer: "B", difficulty: "MEDIUM", topic: "WORLD_HISTORY" },
  { questionText: "Which is the largest gland in the human body?", optionA: "Pancreas", optionB: "Liver", optionC: "Kidney", optionD: "Thyroid", correctAnswer: "B", difficulty: "MEDIUM", topic: "SCIENCE" },
  { questionText: 'Which Article of the Indian Constitution is known as the "Heart and Soul of the Constitution"?', optionA: "Article 19", optionB: "Article 21", optionC: "Article 32", optionD: "Article 51A", correctAnswer: "C", difficulty: "MEDIUM", topic: "CONSTITUTION" },
  { questionText: "Which greenhouse gas is present in the highest concentration after water vapour?", optionA: "Methane", optionB: "Carbon Dioxide", optionC: "Nitrous Oxide", optionD: "Ozone", correctAnswer: "B", difficulty: "MEDIUM", topic: "ENVIRONMENT" },
  { questionText: "Which is the world's largest coral reef system?", optionA: "Red Sea Coral Reef", optionB: "Belize Barrier Reef", optionC: "Great Barrier Reef", optionD: "Maldives Coral Reef", correctAnswer: "C", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },
  { questionText: 'What does "AI" stand for?', optionA: "Automated Intelligence", optionB: "Artificial Intelligence", optionC: "Advanced Internet", optionD: "Automatic Interface", correctAnswer: "B", difficulty: "MEDIUM", topic: "ARTIFICIAL_INTELLIGENCE" },
  { questionText: "Which mission was India's first successful mission to Mars?", optionA: "Chandrayaan-2", optionB: "Chandrayaan-3", optionC: "Aditya-L1", optionD: "Mangalyaan (Mars Orbiter Mission)", correctAnswer: "D", difficulty: "MEDIUM", topic: "SPACE" },
  { questionText: "Which scientist developed the Theory of Relativity?", optionA: "Sir Isaac Newton", optionB: "Albert Einstein", optionC: "Galileo Galilei", optionD: "Stephen Hawking", correctAnswer: "B", difficulty: "MEDIUM", topic: "SCIENCE" },
  { questionText: "Which country has the highest number of official languages at the national level?", optionA: "India", optionB: "South Africa", optionC: "Zimbabwe", optionD: "Bolivia", correctAnswer: "D", difficulty: "MEDIUM", topic: "WORLD_GEOGRAPHY" },

  // ==================== HARD (41-50) ====================
  { questionText: "Which Indian monument, built entirely of white marble, is recognized as a UNESCO World Heritage Site?", optionA: "Qutub Minar", optionB: "Red Fort", optionC: "Taj Mahal", optionD: "Humayun's Tomb", correctAnswer: "C", difficulty: "HARD", topic: "INDIAN_HISTORY" },
  { questionText: "Which planet has the shortest day in the Solar System?", optionA: "Earth", optionB: "Mars", optionC: "Jupiter", optionD: "Mercury", correctAnswer: "C", difficulty: "HARD", topic: "SPACE" },
  { questionText: "The headquarters of the International Court of Justice (ICJ) is located in which city?", optionA: "Geneva", optionB: "Vienna", optionC: "New York", optionD: "The Hague", correctAnswer: "D", difficulty: "HARD", topic: "INTERNATIONAL_ORGANIZATIONS" },
  { questionText: "Which metal has the highest electrical conductivity?", optionA: "Copper", optionB: "Gold", optionC: "Silver", optionD: "Aluminium", correctAnswer: "C", difficulty: "HARD", topic: "SCIENCE" },
  { questionText: "Which Constitutional Amendment reduced the voting age in India from 21 years to 18 years?", optionA: "42nd Amendment", optionB: "44th Amendment", optionC: "61st Amendment", optionD: "73rd Amendment", correctAnswer: "C", difficulty: "HARD", topic: "CONSTITUTION" },
  { questionText: "Which is the deepest ocean trench in the world?", optionA: "Java Trench", optionB: "Tonga Trench", optionC: "Puerto Rico Trench", optionD: "Mariana Trench", correctAnswer: "D", difficulty: "HARD", topic: "WORLD_GEOGRAPHY" },
  { questionText: "Which Nobel Prize category was not included in Alfred Nobel's original will?", optionA: "Chemistry", optionB: "Physics", optionC: "Economics", optionD: "Literature", correctAnswer: "C", difficulty: "HARD", topic: "FAMOUS_PERSONALITIES" },
  { questionText: "Which programming language was originally developed by James Gosling?", optionA: "Python", optionB: "Java", optionC: "C++", optionD: "JavaScript", correctAnswer: "B", difficulty: "HARD", topic: "COMPUTERS" },
  { questionText: "Which satellite navigation system was developed by ISRO for India?", optionA: "Galileo", optionB: "GPS", optionC: "GLONASS", optionD: "NavIC", correctAnswer: "D", difficulty: "HARD", topic: "SPACE" },
  { questionText: "Which is the only continent through which all lines of longitude pass?", optionA: "Asia", optionB: "Europe", optionC: "Antarctica", optionD: "Africa", correctAnswer: "C", difficulty: "HARD", topic: "WORLD_GEOGRAPHY" },
];

async function main() {
  console.log("Clearing existing questions...");
  await prisma.certificate.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.question.deleteMany();

  console.log("Seeding 50 questions...");
  for (const q of questions) {
    await prisma.question.create({ data: q });
  }

  console.log(`Seeded ${questions.length} questions successfully.`);
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
