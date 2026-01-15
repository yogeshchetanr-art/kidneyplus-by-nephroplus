
import { EducationReel } from '../types';

const DEFAULT_REELS: EducationReel[] = [
    // Stage 1-2 Content
    { id: '1-1', category: 'Lifestyle Habits', type: 'Fact', content: 'Overusing supplements may put strain on kidneys. Take steps daily to protect your health.' },
    { id: '1-2', category: 'Diet & Nutrition', type: 'Fact', content: 'Avoiding excess fried foods supports overall kidney health and wellbeing.' },
    { id: '1-3', category: 'Medical Awareness', type: 'Fun Fact', content: 'Did you know? Routine urine tests can detect kidney issues early.' },
    { id: '1-4', category: 'Diet & Nutrition', type: 'Fun Fact', content: 'Eating less salt helps keep blood pressure in check and your kidneys healthy.' },
    { id: '1-5', category: 'Lifestyle Habits', type: 'Myth-Busting', content: 'Myth: You need less sleep. Truth: Balanced sleep cycles improve kidney health.' },
    { id: '1-6', category: 'Medical Awareness', type: 'Fact', content: 'Smoking accelerates silent kidney stress. Quitting is a major step for your health.' },
    { id: '1-7', category: 'Lifestyle Habits', type: 'Fun Fact', content: 'Did you know? Limiting alcohol helps manage blood pressure, which is great for kidneys.' },
    { id: '1-8', category: 'Medical Awareness', type: 'Motivation', content: 'Remember: Overuse of painkillers can harm kidneys gradually. Always consult your doctor.' },
    { id: '1-9', category: 'Stress & Mental Health', type: 'Motivation', content: 'Positive thoughts encourage adherence to health plans. You can do this!' },
    { id: '1-10', category: 'Stress & Mental Health', type: 'Fun Fact', content: 'Talking openly about your journey can reduce the emotional burden of CKD.' },
    { id: '2-1', category: 'Lifestyle Habits', type: 'Fact', content: 'Staying hydrated is key, but check with your doctor on the right amount of fluids for you.' },
    { id: '2-2', category: 'Diet & Nutrition', type: 'Fact', content: 'Reading food labels for sodium content is a powerful habit for kidney health.' },
    { id: '2-3', category: 'Medical Awareness', type: 'Fun Fact', content: 'Your two kidneys filter about 120 to 150 quarts of blood a day!' },
    { id: '2-4', category: 'Diet & Nutrition', type: 'Fun Fact', content: 'Herbs like garlic, oregano, and thyme are great salt-free flavor boosters.' },
    { id: '2-5', category: 'Lifestyle Habits', type: 'Myth-Busting', content: 'Myth: All herbal teas are safe. Truth: Some can be harmful to kidneys. Always check first.' },
    { id: '2-6', category: 'Medical Awareness', type: 'Fact', content: 'High blood pressure is a leading cause of kidney disease. Managing it is crucial.' },
    { id: '2-7', category: 'Lifestyle Habits', type: 'Fun Fact', content: 'A 30-minute walk each day can significantly improve your overall health.' },
    { id: '2-8', category: 'Medical Awareness', type: 'Motivation', content: 'Every healthy choice you make is a victory for your kidneys.' },
    { id: '2-9', category: 'Stress & Mental Health', type: 'Motivation', content: 'Mindfulness and meditation can help lower stress and blood pressure.' },
    { id: '2-10', category: 'Stress & Mental Health', type: 'Fun Fact', content: 'Laughter is great medicine! It can reduce stress hormones.' },
    // Stage 3-4 Content
    { id: '3-1', category: 'General CKD Facts', type: 'Fun Fact', content: 'Did you know? Kidneys help activate vitamin D for bone health.' },
    { id: '3-2', category: 'Stress & Mental Health', type: 'Myth-Busting', content: 'Myth: You should handle it alone. Truth: Patients in Stage 3-4 benefit from regular mental health check-ins.' },
    { id: '3-3', category: 'Medical Awareness', type: 'Fact', content: 'Overuse of painkillers can harm kidneys gradually. Daily healthy choices support your wellbeing.' },
    { id: '3-4', category: 'Physical Fitness', type: 'Motivation', content: 'Remember: Avoiding overexertion helps protect your heart and kidneys together.' },
    { id: '3-5', category: 'Diet & Nutrition', type: 'Fun Fact', content: 'Sugary drinks can strain kidneys by increasing diabetes risk. Water is your best friend!' },
    { id: '3-6', category: 'Physical Fitness', type: 'Motivation', content: 'Light strength training helps preserve muscle mass, which is important in later CKD stages.' },
    { id: '3-7', category: 'Physical Fitness', type: 'Myth-Busting', content: 'Myth: You can\'t exercise. Truth: Exercise should be tailored to your energy levels and anemia status.' },
    { id: '3-8', category: 'Diet & Nutrition', type: 'Myth-Busting', content: 'Myth: Food has to be bland. Truth: Cooking with spices instead of salt benefits heart and kidneys.' },
    { id: '3-9', category: 'Physical Fitness', type: 'Fun Fact', content: 'Customized fitness plans improve strength and confidence for CKD patients.' },
    { id: '3-10', category: 'General CKD Facts', type: 'Fact', content: 'Your doctor may recommend phosphorus binders to take with meals. They are crucial for bone health.' },
    { id: '4-1', category: 'General CKD Facts', type: 'Fun Fact', content: 'Kidneys produce hormones that regulate blood pressure and red blood cell production.' },
    { id: '4-2', category: 'Stress & Mental Health', type: 'Myth-Busting', content: 'Myth: Feeling tired is just part of it. Truth: Anemia is common in CKD and can be treated to improve energy.' },
    { id: '4-3', category: 'Medical Awareness', type: 'Fact', content: 'Understanding your lab results (like eGFR and ACR) empowers you to be an active part of your care team.' },
    { id: '4-4', category: 'Physical Fitness', type: 'Motivation', content: 'Listen to your body. Rest is just as important as activity.' },
    { id: '4-5', category: 'Diet & Nutrition', type: 'Fun Fact', content: 'Working with a renal dietitian can unlock a world of delicious, kidney-friendly recipes.' },
    { id: '4-6', category: 'Physical Fitness', type: 'Motivation', content: 'Chair yoga and stretching are excellent low-impact ways to stay flexible and active.' },
    { id: '4-7', category: 'Physical Fitness', type: 'Myth-Busting', content: 'Myth: You should completely avoid protein. Truth: The right amount of high-quality protein is needed.' },
    { id: '4-8', category: 'Diet & Nutrition', type: 'Myth-Busting', content: 'Myth: All fruits and vegetables are good. Truth: Some are high in potassium and should be limited.' },
    { id: '4-9', category: 'Physical Fitness', type: 'Fun Fact', content: 'Aquatic exercises are gentle on the joints and provide great cardiovascular benefits.' },
    { id: '4-10', category: 'General CKD Facts', type: 'Fact', content: 'Keeping a log of your symptoms, food, and feelings can help your doctor fine-tune your treatment plan.' },
];

export const getReels = (): EducationReel[] => {
    return DEFAULT_REELS;
};