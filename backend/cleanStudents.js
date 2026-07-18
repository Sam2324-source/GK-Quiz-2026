const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  // Delete all test student data (answers, attempts, certificates, then students)
  // Match students whose email starts with "stud" + digits (our generated test emails)
  const testStudents = await p.student.findMany({
    where: { email: { contains: "@test.com" } },
    select: { id: true, email: true }
  });

  if (testStudents.length === 0) {
    console.log("No test students found.");
    return;
  }

  const ids = testStudents.map(s => s.id);
  console.log(`Found ${ids.length} test students: ${testStudents.map(s => s.email).join(', ')}`);

  // Delete certificates for these students
  const delCerts = await p.certificate.deleteMany({ where: { studentId: { in: ids } } });
  console.log(`Deleted ${delCerts.count} certificates`);

  // Delete answers belonging to these students' attempts
  const attempts = await p.quizAttempt.findMany({
    where: { studentId: { in: ids } },
    select: { id: true }
  });
  const attemptIds = attempts.map(a => a.id);
  if (attemptIds.length > 0) {
    const delAns = await p.answer.deleteMany({ where: { attemptId: { in: attemptIds } } });
    console.log(`Deleted ${delAns.count} answers`);
    const delAtt = await p.quizAttempt.deleteMany({ where: { id: { in: attemptIds } } });
    console.log(`Deleted ${delAtt.count} quiz attempts`);
  }

  // Delete students
  const delStud = await p.student.deleteMany({ where: { id: { in: ids } } });
  console.log(`Deleted ${delStud.count} students`);
}

main().catch(e => { console.error(e); }).finally(() => p.$disconnect());
