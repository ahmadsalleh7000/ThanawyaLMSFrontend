export const demoAssessments = {
  'python-1': {
    duration: 8,
    passingScore: 70,
    questions: [
      {
        id: 'py-1',
        topic: 'Python basics',
        topicAr: 'أساسيات Python',
        prompt: 'Which function displays text in Python?',
        promptAr: 'ما الدالة التي تعرض نصاً في Python؟',
        options: ['print()', 'show()', 'echo()', 'display()'],
        correct: 0,
        explanation: 'print() sends a value to the standard output.',
        explanationAr: 'تُرسل print() القيمة إلى المخرجات القياسية.',
      },
      {
        id: 'py-2',
        topic: 'Variables',
        topicAr: 'المتغيرات',
        prompt: 'Which statement creates a variable named score?',
        promptAr: 'أي عبارة تنشئ متغيراً باسم score؟',
        options: ['score = 10', 'var score: 10', 'let score = 10', 'score :=: 10'],
        correct: 0,
        explanation: 'Python assigns variables with the equals sign.',
        explanationAr: 'تستخدم Python علامة المساواة لإسناد القيم.',
      },
      {
        id: 'py-3',
        topic: 'Conditions',
        topicAr: 'الشروط',
        prompt: 'Which keyword begins a condition?',
        promptAr: 'أي كلمة تبدأ شرطاً؟',
        options: ['if', 'when', 'check', 'case'],
        correct: 0,
        explanation: 'An if statement runs code when its condition is true.',
        explanationAr: 'تنفذ عبارة if الكود عندما يكون شرطها صحيحاً.',
      },
      {
        id: 'py-4',
        topic: 'Collections',
        topicAr: 'هياكل البيانات',
        prompt: 'Which value is a Python list?',
        promptAr: 'أي قيمة تمثل قائمة في Python؟',
        options: ['[1, 2, 3]', '{1, 2, 3}', '(1, 2, 3)', '"1, 2, 3"'],
        correct: 0,
        explanation: 'Square brackets create a list.',
        explanationAr: 'تنشئ الأقواس المربعة قائمة.',
      },
      {
        id: 'py-5',
        topic: 'Loops',
        topicAr: 'الحلقات',
        prompt: 'A for loop can repeat an action for each item.',
        promptAr: 'يمكن لحلقة for تكرار إجراء لكل عنصر.',
        options: ['True', 'False'],
        optionsAr: ['صحيح', 'خطأ'],
        correct: 0,
        explanation: 'for iterates over the items in an iterable.',
        explanationAr: 'تمر for على عناصر بنية قابلة للتكرار.',
      },
    ],
  },
};

export function getAssessment(courseId) {
  return demoAssessments[courseId] || null;
}

export function scoreAssessment(assessment, answers) {
  const correct = assessment.questions.filter(
    (question) => answers[question.id] === question.correct,
  ).length;
  const percent = Math.round((correct / assessment.questions.length) * 100);
  const weakTopics = [
    ...new Set(
      assessment.questions
        .filter((question) => answers[question.id] !== question.correct)
        .map((question) => question.topic),
    ),
  ];
  return {
    correct,
    total: assessment.questions.length,
    percent,
    passed: percent >= assessment.passingScore,
    weakTopics,
  };
}
