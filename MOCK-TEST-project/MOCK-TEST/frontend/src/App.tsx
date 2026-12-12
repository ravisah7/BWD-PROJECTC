import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight, Brain, BookOpen, Trophy, Target, Clock,
  GraduationCap, Menu, X, Play, Sparkles, ShieldCheck,
  ChartNoAxesCombined, Globe, CheckCircle2, Bot, ChevronLeft, ChevronRight
} from 'lucide-react'

const exams = [
  { name: 'UPSC', desc: 'Civil Services Examination', icon: '🏛️', type: 'Central' },
  { name: 'SSC CGL', desc: 'Combined Graduate Level', icon: '📚', type: 'Central' },
  { name: 'Railway', desc: 'RRB NTPC & Group D', icon: '🚆', type: 'Central' },
  { name: 'Banking', desc: 'IBPS & SBI Exams', icon: '🏦', type: 'Central' },
  { name: 'BPSC', desc: 'Bihar Public Service Commission', icon: '📜', type: 'State' },
  { name: 'GPSC', desc: 'Gujarat Public Service Commission', icon: '🏢', type: 'State' },
]

type Exam = (typeof exams)[number]

type Question = {
  prompt: string
  options: string[]
  answer: number
  explanation: string
  topic?: string
}

type InterviewQuestion = {
  prompt: string
  keywords: string[]
}

type InterviewReview = {
  answer: string
  score: number
  feedback: string[]
}

const examSubjects: Record<string, string[]> = {
  UPSC: ['General Studies', 'History', 'Geography', 'Polity', 'Economy', 'Environment'],
  'SSC CGL': ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'],
  Railway: ['Quantitative Aptitude', 'Reasoning', 'General Awareness', 'General Science'],
  Banking: ['Quantitative Aptitude', 'Reasoning', 'English', 'Banking Awareness'],
  BPSC: ['General Studies', 'History', 'Geography', 'Polity', 'Bihar GK'],
  GPSC: ['General Studies', 'History', 'Geography', 'Polity', 'Gujarat GK'],
}

const questionBank: Record<string, Question[]> = {
  'General Studies': [
    { prompt: 'Which is the largest planet in our solar system?', options: ['Earth', 'Jupiter', 'Saturn', 'Mars'], answer: 1, explanation: 'Jupiter is the largest planet in our solar system.', topic: 'Solar system' },
    { prompt: 'Which organisation publishes the Human Development Report?', options: ['UNDP', 'UNESCO', 'WHO', 'World Trade Organization'], answer: 0, explanation: 'The United Nations Development Programme (UNDP) publishes the Human Development Report.', topic: 'International organisations' },
    { prompt: 'Fundamental Rights are contained in which part of the Indian Constitution?', options: ['Part II', 'Part III', 'Part IV', 'Part IVA'], answer: 1, explanation: 'Fundamental Rights are set out in Part III of the Constitution.', topic: 'Constitution' },
    { prompt: 'World Environment Day is observed each year on which date?', options: ['5 June', '22 April', '16 September', '2 October'], answer: 0, explanation: 'World Environment Day is observed on 5 June.', topic: 'Important days' },
  ],
  History: [
    { prompt: 'Who founded the Maurya Empire?', options: ['Ashoka', 'Bindusara', 'Chandragupta Maurya', 'Harsha'], answer: 2, explanation: 'Chandragupta Maurya founded the Maurya Empire around 322 BCE.', topic: 'Ancient India' },
    { prompt: 'The Quit India Movement began in which year?', options: ['1919', '1930', '1942', '1947'], answer: 2, explanation: 'The Quit India Movement was launched in August 1942.', topic: 'National movement' },
    { prompt: 'The Dandi March was organised to protest against which colonial policy?', options: ['Land revenue', 'Salt tax', 'Forest laws', 'Partition of Bengal'], answer: 1, explanation: 'The 1930 Dandi March protested the British salt tax and monopoly.', topic: 'National movement' },
    { prompt: 'Which ancient site is associated with the Great Bath?', options: ['Harappa', 'Mohenjo-daro', 'Lothal', 'Kalibangan'], answer: 1, explanation: 'The Great Bath is a well-known structure at Mohenjo-daro.', topic: 'Indus Valley civilisation' },
  ],
  Geography: [
    { prompt: 'Which is the largest ocean on Earth?', options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], answer: 3, explanation: 'The Pacific Ocean is the largest and deepest ocean on Earth.', topic: 'Oceans' },
    { prompt: 'What is the imaginary line at 0° latitude called?', options: ['Prime Meridian', 'Equator', 'Tropic of Cancer', 'Arctic Circle'], answer: 1, explanation: 'The Equator divides Earth into the Northern and Southern Hemispheres.', topic: 'Latitudes' },
    { prompt: 'Which soil type is especially suitable for growing cotton in India?', options: ['Laterite soil', 'Black soil', 'Mountain soil', 'Desert soil'], answer: 1, explanation: 'Black soil retains moisture and is well suited to cotton cultivation.', topic: 'Indian soils' },
    { prompt: 'Most of the annual rainfall in India is brought by which winds?', options: ['Northeast trade winds', 'Southwest monsoon winds', 'Westerlies', 'Polar winds'], answer: 1, explanation: 'The southwest monsoon brings most of India’s annual rainfall.', topic: 'Indian monsoon' },
  ],
  Polity: [
    { prompt: 'How many fundamental duties are listed in the Indian Constitution?', options: ['10', '11', '12', '14'], answer: 1, explanation: 'There are 11 fundamental duties in Article 51A.', topic: 'Fundamental duties' },
    { prompt: 'Who is the constitutional head of the Union of India?', options: ['Prime Minister', 'President', 'Chief Justice', 'Lok Sabha Speaker'], answer: 1, explanation: 'The President is the constitutional head of the Union.', topic: 'Union executive' },
    { prompt: 'Article 21 of the Constitution protects which right?', options: ['Right to equality', 'Right to life and personal liberty', 'Right against exploitation', 'Right to education only'], answer: 1, explanation: 'Article 21 protects the right to life and personal liberty.', topic: 'Fundamental rights' },
    { prompt: 'A Money Bill can be introduced first in which House of Parliament?', options: ['Rajya Sabha', 'Lok Sabha', 'Either House', 'Joint sitting only'], answer: 1, explanation: 'A Money Bill can be introduced only in the Lok Sabha.', topic: 'Parliament' },
  ],
  Economy: [
    { prompt: 'Which institution issues currency notes in India, except the one-rupee note?', options: ['State Bank of India', 'Reserve Bank of India', 'NITI Aayog', 'Ministry of Finance'], answer: 1, explanation: 'The Reserve Bank of India issues banknotes, except the one-rupee note.', topic: 'Indian banking' },
    { prompt: 'What does GDP measure?', options: ['Total population', 'Value of final goods and services produced', 'Government tax rate', 'Total exports only'], answer: 1, explanation: 'GDP measures the value of final goods and services produced within a country.', topic: 'National income' },
    { prompt: 'Inflation is best described as:', options: ['A sustained rise in the general price level', 'A fall in the population', 'An increase in exports only', 'A reduction in money supply only'], answer: 0, explanation: 'Inflation is a sustained increase in the general price level of goods and services.', topic: 'Inflation' },
    { prompt: 'GST was introduced in India in which year?', options: ['2014', '2015', '2017', '2019'], answer: 2, explanation: 'Goods and Services Tax was implemented in India on 1 July 2017.', topic: 'Taxation' },
  ],
  Environment: [
    { prompt: 'Which gas do plants absorb during photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answer: 2, explanation: 'Plants absorb carbon dioxide and use it in photosynthesis.', topic: 'Ecosystems' },
    { prompt: 'The Ramsar Convention focuses on the conservation of what?', options: ['Deserts', 'Wetlands', 'Mountains', 'Grasslands'], answer: 1, explanation: 'The Ramsar Convention is an international treaty for wetland conservation.', topic: 'International conventions' },
    { prompt: 'Which of these is a renewable source of energy?', options: ['Coal', 'Natural gas', 'Solar energy', 'Petroleum'], answer: 2, explanation: 'Solar energy is replenished naturally and is a renewable energy source.', topic: 'Renewable energy' },
    { prompt: 'The term “biodiversity” refers to the variety of:', options: ['Living organisms', 'Cloud types', 'Mineral resources', 'Weather patterns'], answer: 0, explanation: 'Biodiversity is the variety of life at genetic, species, and ecosystem levels.', topic: 'Biodiversity' },
  ],
  'Quantitative Aptitude': [
    { prompt: 'What is 15% of 200?', options: ['20', '25', '30', '35'], answer: 2, explanation: '15% of 200 is 0.15 × 200 = 30.', topic: 'Percentages' },
    { prompt: 'A train travels 120 km in 2 hours. What is its average speed?', options: ['40 km/h', '50 km/h', '60 km/h', '80 km/h'], answer: 2, explanation: 'Average speed is distance divided by time: 120 ÷ 2 = 60 km/h.', topic: 'Speed and distance' },
    { prompt: 'If the ratio of two numbers is 2:3 and their sum is 25, what is the smaller number?', options: ['5', '10', '12', '15'], answer: 1, explanation: 'The total is 5 parts, so each part is 5; the smaller number is 2 × 5 = 10.', topic: 'Ratio and proportion' },
    { prompt: 'The marked price of an item is ₹800. What is its price after a 10% discount?', options: ['₹700', '₹720', '₹740', '₹780'], answer: 1, explanation: 'A 10% discount is ₹80, so the selling price is ₹800 − ₹80 = ₹720.', topic: 'Discount' },
  ],
  Reasoning: [
    { prompt: 'What number comes next: 2, 4, 8, 16, ...?', options: ['20', '24', '30', '32'], answer: 3, explanation: 'Each number doubles, so the next number is 32.', topic: 'Number series' },
    { prompt: 'Which one does not belong: Circle, Triangle, Square, Cube?', options: ['Circle', 'Triangle', 'Square', 'Cube'], answer: 3, explanation: 'Cube is three-dimensional; the others are two-dimensional shapes.', topic: 'Classification' },
    { prompt: 'If CAT is coded as DBU by shifting each letter one place forward, how is DOG coded?', options: ['EPH', 'CNG', 'FQI', 'EOG'], answer: 0, explanation: 'D→E, O→P, and G→H, so DOG becomes EPH.', topic: 'Coding and decoding' },
    { prompt: 'Ravi faces north, turns right, then turns right again. Which direction is he facing?', options: ['North', 'South', 'East', 'West'], answer: 1, explanation: 'Two right turns from north point south.', topic: 'Directions' },
  ],
  English: [
    { prompt: 'Choose the synonym of “rapid”.', options: ['Slow', 'Quick', 'Quiet', 'Careful'], answer: 1, explanation: '“Quick” is a synonym of “rapid”.', topic: 'Vocabulary' },
    { prompt: 'Choose the grammatically correct sentence.', options: ['She have a book.', 'She has a book.', 'She having a book.', 'She are having a book.'], answer: 1, explanation: '“She has a book” correctly uses “has” with the third-person singular subject.', topic: 'Subject-verb agreement' },
    { prompt: 'Choose the antonym of “scarce”.', options: ['Rare', 'Limited', 'Abundant', 'Insufficient'], answer: 2, explanation: '“Abundant” means available in large quantities, the opposite of “scarce”.', topic: 'Vocabulary' },
    { prompt: 'Choose the correct passive form: “The clerk filed the report.”', options: ['The report filed the clerk.', 'The report was filed by the clerk.', 'The clerk was filed by the report.', 'The report is filing the clerk.'], answer: 1, explanation: 'In the simple past passive, use “was” plus the past participle: “was filed”.', topic: 'Active and passive voice' },
  ],
  'General Awareness': [
    { prompt: 'What is the capital of India?', options: ['Mumbai', 'New Delhi', 'Kolkata', 'Chennai'], answer: 1, explanation: 'New Delhi is the capital of India.', topic: 'Indian polity' },
    { prompt: 'How many colours are there in the Indian national flag?', options: ['Two', 'Three', 'Four', 'Five'], answer: 1, explanation: 'The flag has three colours: saffron, white, and green.', topic: 'National symbols' },
    { prompt: 'Who was the first President of India?', options: ['S. Radhakrishnan', 'Rajendra Prasad', 'Zakir Husain', 'V. V. Giri'], answer: 1, explanation: 'Dr. Rajendra Prasad was the first President of India.', topic: 'Indian history' },
    { prompt: 'Which is the national animal of India?', options: ['Asiatic lion', 'Bengal tiger', 'Indian elephant', 'Snow leopard'], answer: 1, explanation: 'The Bengal tiger is the national animal of India.', topic: 'National symbols' },
  ],
  'General Science': [
    { prompt: 'What is the chemical formula for water?', options: ['CO₂', 'O₂', 'H₂O', 'NaCl'], answer: 2, explanation: 'A water molecule contains two hydrogen atoms and one oxygen atom: H₂O.', topic: 'Chemistry' },
    { prompt: 'Which part of a plant mainly absorbs water from the soil?', options: ['Leaves', 'Flowers', 'Roots', 'Stem'], answer: 2, explanation: 'Roots absorb water and minerals from the soil.', topic: 'Biology' },
    { prompt: 'At standard atmospheric pressure, pure water boils at:', options: ['0°C', '50°C', '100°C', '150°C'], answer: 2, explanation: 'Pure water boils at 100°C at standard atmospheric pressure.', topic: 'Physics' },
    { prompt: 'Which vitamin is produced in the skin in response to sunlight?', options: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'], answer: 3, explanation: 'Sunlight enables the body to produce vitamin D in the skin.', topic: 'Human biology' },
  ],
  'Banking Awareness': [
    { prompt: 'What does ATM stand for?', options: ['Automated Teller Machine', 'Automatic Transfer Method', 'Account Tracking Machine', 'Anytime Transaction Mode'], answer: 0, explanation: 'ATM stands for Automated Teller Machine.', topic: 'Banking terminology' },
    { prompt: 'Which institution regulates banks in India?', options: ['SEBI', 'RBI', 'IRDAI', 'NABARD only'], answer: 1, explanation: 'The Reserve Bank of India is the primary regulator of banks in India.', topic: 'Financial institutions' },
    { prompt: 'The repo rate is the rate at which:', options: ['Banks lend to customers', 'RBI lends short-term funds to banks', 'Customers deposit money in banks', 'Government borrows from the public'], answer: 1, explanation: 'The repo rate is the rate at which the RBI lends short-term funds to banks against eligible securities.', topic: 'Monetary policy' },
    { prompt: 'What is the main purpose of KYC in banking?', options: ['To verify customer identity', 'To set interest rates', 'To issue currency', 'To guarantee loan approval'], answer: 0, explanation: 'Know Your Customer checks help banks verify customer identity and reduce financial crime.', topic: 'Banking regulation' },
  ],
  'Bihar GK': [
    { prompt: 'Which city is the capital of Bihar?', options: ['Gaya', 'Patna', 'Muzaffarpur', 'Bhagalpur'], answer: 1, explanation: 'Patna is the capital of Bihar.', topic: 'Bihar geography' },
    { prompt: 'The ancient university of Nalanda was located in which present-day state?', options: ['Uttar Pradesh', 'Bihar', 'Jharkhand', 'West Bengal'], answer: 1, explanation: 'The historic Nalanda University was located in present-day Bihar.', topic: 'Bihar heritage' },
    { prompt: 'Which river flows through Patna?', options: ['Narmada', 'Godavari', 'Ganga', 'Kaveri'], answer: 2, explanation: 'Patna lies on the southern bank of the Ganga River.', topic: 'Bihar geography' },
    { prompt: 'The Chhath festival is especially associated with which state?', options: ['Bihar', 'Kerala', 'Punjab', 'Goa'], answer: 0, explanation: 'Chhath is a major festival strongly associated with Bihar and neighbouring regions.', topic: 'Bihar culture' },
  ],
  'Gujarat GK': [
    { prompt: 'Which city is the capital of Gujarat?', options: ['Ahmedabad', 'Surat', 'Gandhinagar', 'Vadodara'], answer: 2, explanation: 'Gandhinagar is the capital of Gujarat.', topic: 'Gujarat geography' },
    { prompt: 'The Gir National Park is best known for protecting which animal?', options: ['Bengal tiger', 'Asiatic lion', 'One-horned rhinoceros', 'Snow leopard'], answer: 1, explanation: 'Gir National Park is the principal natural habitat of the Asiatic lion.', topic: 'Gujarat wildlife' },
    { prompt: 'Which major salt marsh lies in the northwestern part of Gujarat?', options: ['Sundarbans', 'Rann of Kutch', 'Chilika Lake', 'Sambhar Lake'], answer: 1, explanation: 'The Rann of Kutch is a large salt marsh in Gujarat.', topic: 'Gujarat geography' },
    { prompt: 'The Statue of Unity is located near which river?', options: ['Sabarmati', 'Narmada', 'Tapi', 'Mahi'], answer: 1, explanation: 'The Statue of Unity stands near the Narmada River.', topic: 'Gujarat heritage' },
  ],
}

const interviewQuestions: InterviewQuestion[] = [
  {
    prompt: 'Please introduce yourself and explain why you want to serve the public.',
    keywords: ['service', 'citizen', 'community', 'administration', 'responsibility', 'public'],
  },
  {
    prompt: 'Describe a local problem you would prioritise and how you would work with the community to address it.',
    keywords: ['community', 'data', 'evidence', 'stakeholder', 'health', 'education', 'water', 'plan', 'resources'],
  },
  {
    prompt: 'A senior asks you to make an exception that would be unfair to other citizens. How would you respond?',
    keywords: ['integrity', 'rule', 'law', 'fair', 'transparency', 'document', 'accountability', 'ethical'],
  },
]

const evaluateInterviewAnswer = (answer: string, question: InterviewQuestion): InterviewReview => {
  const normalisedAnswer = answer.toLowerCase()
  const matchedKeywords = question.keywords.filter(keyword => normalisedAnswer.includes(keyword))
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length
  const sentenceCount = answer.split(/[.!?]+/).filter(sentence => sentence.trim()).length
  const score = Math.min(
    10,
    Math.min(4, matchedKeywords.length) +
      (wordCount >= 35 ? 3 : wordCount >= 20 ? 2 : wordCount >= 8 ? 1 : 0) +
      (sentenceCount >= 3 ? 3 : sentenceCount >= 2 ? 2 : 1),
  )

  return {
    answer,
    score,
    feedback: [
      matchedKeywords.length >= 2
        ? `Relevant ideas included: ${matchedKeywords.slice(0, 3).join(', ')}.`
        : 'Make the answer more specific to the question and include relevant examples.',
      wordCount >= 20
        ? 'Your answer has enough detail for a practice response.'
        : 'Add more detail: explain your reasoning and give a practical example.',
      sentenceCount >= 2
        ? 'Your response has a clear multi-sentence structure.'
        : 'Use a short structure: situation, action, and outcome.',
    ],
  }
}

const features = [
  { icon: Target, title: 'Smart Mock Tests', desc: 'Practice with realistic exam patterns, timers and instant results.' },
  { icon: BookOpen, title: 'Previous Year Papers', desc: 'Explore previous examination questions with detailed solutions.' },
  { icon: Brain, title: 'AI-Powered Learning', desc: 'Understand your mistakes with personalized AI explanations.' },
  { icon: ChartNoAxesCombined, title: 'Performance Analytics', desc: 'Discover weak topics and monitor your preparation progress.' },
  { icon: Clock, title: 'Daily Practice', desc: 'Build consistency with daily quizzes and important facts.' },
  { icon: Trophy, title: 'Achievement System', desc: 'Track milestones and celebrate your learning progress.' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [category, setCategory] = useState('All')
  const [activeExam, setActiveExam] = useState<Exam | null>(null)
  const [selectedSubject, setSelectedSubject] = useState('')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [isTestStarted, setIsTestStarted] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const filteredExams = category === 'All' ? exams : exams.filter(exam => exam.type === category)
  const subjects = activeExam ? examSubjects[activeExam.name] : []
  const questions = questionBank[selectedSubject] ?? []
  const score = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0)

  const openMockTest = (exam: Exam = exams[0]) => {
    setActiveExam(exam)
    setSelectedSubject(examSubjects[exam.name][0])
    setCurrentQuestion(0)
    setAnswers({})
    setIsTestStarted(false)
    setShowResults(false)
  }

  const closeMockTest = () => {
    setActiveExam(null)
    setShowResults(false)
  }

  useEffect(() => {
    if (!activeExam) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMockTest()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeExam])

  return (
    <main className="min-h-screen bg-[#080B16] text-white overflow-hidden">
      <nav className="fixed top-0 z-50 w-full border-b border-white/[0.07] bg-[#080B16]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap size={25} />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-wider">MOCK<span className="text-blue-400"> TEST</span></h1>
              <p className="text-[9px] tracking-[3px] text-slate-400">PREPARE. PRACTICE. ACHIEVE.</p>
            </div>
          </a>
          <div className="hidden lg:flex items-center gap-8 text-sm text-slate-300">
            <a href="#home" className="hover:text-blue-400 transition">Home</a>
            <a href="#exams" className="hover:text-blue-400 transition">Examinations</a>
            <a href="#features" className="hover:text-blue-400 transition">Features</a>
            <a href="#trisha" className="hover:text-blue-400 transition">Trisha AI</a>
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <button onClick={() => openMockTest()} className="px-5 py-2.5 text-sm hover:text-blue-400 transition">Practice</button>
            <button onClick={() => openMockTest()} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold transition shadow-lg shadow-blue-600/20">
              Get Started <ArrowRight size={15} className="inline ml-1" />
            </button>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2" aria-label="Toggle menu">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {menuOpen && (
          <div className="lg:hidden px-6 pb-6 flex flex-col gap-5 bg-[#0D1222] border-t border-white/10">
            <a onClick={() => setMenuOpen(false)} href="#home">Home</a>
            <a onClick={() => setMenuOpen(false)} href="#exams">Examinations</a>
            <a onClick={() => setMenuOpen(false)} href="#features">Features</a>
            <a onClick={() => setMenuOpen(false)} href="#trisha">Trisha AI</a>
            <button onClick={() => { setMenuOpen(false); openMockTest() }} className="text-left">Practice</button>
            <button onClick={() => { setMenuOpen(false); openMockTest() }} className="bg-blue-600 p-3 rounded-xl text-center">Get Started</button>
          </div>
        )}
      </nav>

      <section id="home" className="relative pt-40 pb-28 px-6">
        <div className="absolute w-[500px] h-[500px] bg-blue-600/10 blur-[130px] rounded-full -top-20 -left-40 pointer-events-none" />
        <div className="absolute w-[450px] h-[450px] bg-violet-600/10 blur-[130px] rounded-full top-20 right-0 pointer-events-none" />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative">
          <motion.div initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-400/20 bg-blue-400/[0.08] text-blue-300 text-xs mb-8">
              <Sparkles size={14} /> YOUR FUTURE STARTS WITH PREPARATION
            </div>
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.08] tracking-tight">
              Prepare Today.<br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">Succeed</span><br />
              Tomorrow.
            </h2>
            <p className="mt-7 text-slate-400 text-lg leading-8 max-w-xl">
              Your complete destination for Central and State Government exam preparation. Practice smarter with mock tests, previous year papers and your personal AI teacher, Trisha.
            </p>
            <div className="flex flex-wrap gap-4 mt-9">
              <a href="#exams" className="px-7 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold shadow-xl shadow-blue-600/20 transition">
                Explore Examinations <ArrowRight className="inline ml-2" size={17} />
              </a>
              <a href="#trisha" className="px-7 py-4 border border-white/15 hover:bg-white/5 rounded-xl font-semibold transition">
                <Play className="inline mr-2" size={16} /> Meet Trisha
              </a>
            </div>
            <div className="flex flex-wrap gap-6 mt-12 text-sm text-slate-400">
              <span><CheckCircle2 className="inline text-emerald-400 mr-2" size={16}/>Smart Learning</span>
              <span><CheckCircle2 className="inline text-emerald-400 mr-2" size={16}/>Practice Anytime</span>
              <span><CheckCircle2 className="inline text-emerald-400 mr-2" size={16}/>AI Assistance</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9 }} className="relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-[90px] rounded-full" />
            <div className="relative rounded-3xl border border-white/10 bg-[#11182B]/90 p-6 sm:p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <div><p className="text-xs text-slate-400">YOUR LEARNING OVERVIEW</p><h3 className="text-xl font-bold mt-2">Preparation Dashboard</h3></div>
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center"><ChartNoAxesCombined /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/[0.04] rounded-2xl p-5 border border-white/[0.06]"><BookOpen className="text-blue-400 mb-4" /><p className="text-3xl font-bold">120+</p><p className="text-xs text-slate-400 mt-2">Practice questions</p></div>
                <div className="bg-white/[0.04] rounded-2xl p-5 border border-white/[0.06]"><Trophy className="text-violet-400 mb-4" /><p className="text-3xl font-bold">25+</p><p className="text-xs text-slate-400 mt-2">Mock tests</p></div>
              </div>
              <div className="mt-5 p-5 rounded-2xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-blue-400/20">
                <div className="flex items-center justify-between">
                  <div><p className="text-xs text-blue-300">YOUR AI LEARNING PARTNER</p><h4 className="text-2xl font-bold mt-2">Meet Trisha</h4><p className="text-sm text-slate-300 mt-2">Learn from every mistake.</p></div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center"><Bot size={34} /></div>
                </div>
                <a href="#trisha" className="inline-block mt-5 text-sm text-blue-300 hover:text-white">Discover AI learning <ArrowRight className="inline" size={15}/></a>
              </div>
              <div className="flex items-center gap-3 mt-6 text-xs text-slate-400"><ShieldCheck size={17} className="text-emerald-400"/>Designed for smarter exam preparation</div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="exams" className="py-24 px-6 bg-[#0C1120] border-y border-white/[0.05]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-blue-400 text-xs tracking-[3px] font-bold">YOUR TARGET, YOUR JOURNEY</p>
            <h2 className="text-4xl sm:text-5xl font-bold mt-4">Choose Your Examination</h2>
            <p className="text-slate-400 mt-5">Prepare for your dream government job with a focused learning experience.</p>
          </div>
          <div className="flex justify-center gap-3 mt-10 flex-wrap">
            {['All', 'Central', 'State'].map(item => (
              <button key={item} onClick={() => setCategory(item)} className={`px-7 py-3 rounded-xl text-sm font-semibold transition ${category === item ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400 border border-white/10 hover:border-blue-400'}`}>
                {item === 'All' ? 'All Exams' : `${item} Government`}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {filteredExams.map((exam, index) => (
              <motion.div key={exam.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className="group p-6 rounded-2xl bg-[#11182B] border border-white/[0.07] hover:border-blue-400/50 hover:-translate-y-1 transition duration-300">
                <div className="flex justify-between items-center"><span className="text-4xl">{exam.icon}</span><span className="text-[10px] uppercase tracking-wider text-blue-300 bg-blue-400/10 px-3 py-1.5 rounded-full">{exam.type}</span></div>
                <h3 className="text-xl font-bold mt-6">{exam.name}</h3>
                <p className="text-sm text-slate-400 mt-2">{exam.desc}</p>
                <button onClick={() => openMockTest(exam)} className="inline-flex items-center gap-2 text-blue-400 text-sm mt-7 group-hover:gap-4 transition-all">Start Preparation <ArrowRight size={16}/></button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center"><p className="text-blue-400 text-xs font-bold tracking-[3px]">POWERFUL LEARNING TOOLS</p><h2 className="text-4xl sm:text-5xl font-bold mt-4">Everything You Need</h2><p className="text-slate-400 mt-5">A complete preparation ecosystem in one platform.</p></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
            {features.map(feature => {
              const Icon = feature.icon
              return <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-7 rounded-2xl bg-[#101729] border border-white/[0.06] hover:border-violet-400/40 transition">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-blue-400 flex items-center justify-center"><Icon size={24}/></div>
                <h3 className="text-xl font-bold mt-6">{feature.title}</h3><p className="text-slate-400 text-sm leading-7 mt-3">{feature.desc}</p>
              </motion.div>
            })}
          </div>
        </div>
      </section>

      <section id="trisha" className="py-24 px-6 bg-[#0C1120] border-y border-white/[0.05]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          <div className="relative min-h-[350px] rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#20234A] via-[#111A36] to-[#101426] flex items-center justify-center p-10">
            <div className="text-center">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-blue-400 to-violet-600 flex items-center justify-center shadow-2xl shadow-violet-500/30"><GraduationCap size={65}/></div>
              <h3 className="text-3xl font-bold mt-6">TRISHA AI</h3><p className="text-blue-300 text-sm mt-2">Your Personal Learning Teacher</p>
              <div className="mt-5 inline-flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full text-xs text-slate-300"><span className="w-2 h-2 bg-emerald-400 rounded-full"/>AI Learning Assistant</div>
            </div>
          </div>
          <div>
            <div className="inline-flex gap-2 items-center text-violet-300 bg-violet-500/10 border border-violet-400/20 px-4 py-2 rounded-full text-xs"><Sparkles size={14}/> PERSONAL AI TEACHER</div>
            <h2 className="text-4xl sm:text-5xl font-bold mt-7 leading-tight">Never Repeat<span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">Your Mistakes.</span></h2>
            <p className="text-slate-400 leading-8 mt-6">Meet Trisha, your personal AI teacher. Whenever you answer a mock test question incorrectly, Trisha helps you understand the concept through personalized video lessons and simple explanations.</p>
            <div className="space-y-4 mt-8">{['Personalized video explanations','Hindi and multiple Indian languages','Voice-based doubt solving','Topic-wise revision and practice'].map(item => <div key={item} className="flex items-center gap-3 text-sm text-slate-300"><CheckCircle2 className="text-emerald-400" size={19}/>{item}</div>)}</div>
            <button onClick={() => openMockTest()} className="inline-flex mt-9 px-7 py-4 bg-violet-600 hover:bg-violet-500 rounded-xl font-semibold transition">Try a Mock Test <ArrowRight className="ml-2" size={17}/></button>
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto rounded-3xl p-10 sm:p-16 text-center bg-gradient-to-br from-blue-600/20 via-violet-600/20 to-[#101729] border border-blue-400/20">
          <Globe className="mx-auto text-blue-400" size={40}/><h2 className="text-4xl sm:text-5xl font-black mt-7">Your Government Job Journey Starts Here.</h2><p className="text-slate-400 mt-5">Prepare with confidence. Practice with purpose. Learn with Trisha.</p>
          <button onClick={() => openMockTest()} className="inline-block mt-9 px-9 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold transition">Start a Mock Test <ArrowRight className="inline ml-2" size={17}/></button>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#070A12] px-6 py-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-8">
          <div><h2 className="font-black text-2xl">MOCK <span className="text-blue-400">TEST</span></h2><p className="text-slate-500 text-sm mt-3">A smarter way to prepare for government examinations.</p></div>
          <div className="flex flex-wrap gap-6 text-sm text-slate-400"><a href="#home" className="hover:text-white">Home</a><a href="#exams" className="hover:text-white">Examinations</a><a href="#features" className="hover:text-white">Features</a><a href="#trisha" className="hover:text-white">Trisha AI</a></div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/10 mt-10 pt-6 text-xs text-slate-500 text-center">© 2026 MOCK TEST. All rights reserved.</div>
      </footer>

      {activeExam && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={event => {
          if (event.target === event.currentTarget) closeMockTest()
        }}>
          <div role="dialog" aria-modal="true" aria-labelledby="mock-test-title" className="relative my-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-[#101729] p-6 shadow-2xl sm:p-8">
            <button onClick={closeMockTest} aria-label="Close mock test" className="absolute right-5 top-5 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"><X size={20}/></button>
            {showResults ? (
              <div>
                <p className="text-xs font-bold tracking-[3px] text-blue-400">MOCK TEST COMPLETE</p>
                <h2 id="mock-test-title" className="mt-3 pr-10 text-3xl font-bold">Your {selectedSubject} results</h2>
                <p className="mt-3 text-slate-300">You scored <span className="font-bold text-emerald-400">{score} / {questions.length}</span> for {activeExam.name}.</p>
                <div className="mt-6 max-h-[45vh] space-y-3 overflow-y-auto pr-1">
                  {questions.map((question, index) => (
                    <div key={question.prompt} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                      <p className="font-semibold">{index + 1}. {question.prompt}</p>
                      <p className={`mt-2 text-sm ${answers[index] === question.answer ? 'text-emerald-400' : 'text-rose-300'}`}>
                        Your answer: {answers[index] === undefined ? 'Not answered' : question.options[answers[index]]}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">Correct answer: {question.options[question.answer]} — {question.explanation}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap justify-end gap-3">
                  <button onClick={() => openMockTest(activeExam)} className="rounded-xl border border-white/15 px-5 py-3 font-semibold transition hover:bg-white/5">Try another subject</button>
                  <button onClick={closeMockTest} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500">Done</button>
                </div>
              </div>
            ) : !isTestStarted ? (
              <div>
                <p className="text-xs font-bold tracking-[3px] text-blue-400">MOCK TEST</p>
                <h2 id="mock-test-title" className="mt-3 pr-10 text-3xl font-bold">Choose a subject</h2>
                <p className="mt-2 text-slate-400">Select an exam subject to begin a short practice test.</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {subjects.map(subject => (
                    <button key={subject} onClick={() => { setSelectedSubject(subject); setCurrentQuestion(0); setAnswers({}) }} className={`rounded-xl border p-4 text-left font-semibold transition ${selectedSubject === subject ? 'border-blue-400 bg-blue-500/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-blue-400/50'}`}>
                      {subject}
                    </button>
                  ))}
                </div>
                <button onClick={() => { setCurrentQuestion(0); setAnswers({}); setIsTestStarted(true) }} className="mt-7 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500">
                  Start {selectedSubject} test <ArrowRight className="ml-2 inline" size={17}/>
                </button>
              </div>
            ) : (
              <div>
                <p className="text-xs font-bold tracking-[3px] text-blue-400">{activeExam.name} · {selectedSubject}</p>
                <h2 id="mock-test-title" className="mt-3 pr-10 text-3xl font-bold">Mock test</h2>
                <div className="mt-5 flex items-center justify-between text-sm text-slate-400">
                  <span>Question {currentQuestion + 1} of {questions.length}</span>
                  <button onClick={() => { setIsTestStarted(false); setCurrentQuestion(0); setAnswers({}) }} className="text-blue-300 hover:text-white">Change subject</button>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}/></div>
                <p className="mt-7 text-lg font-semibold leading-7">{questions[currentQuestion].prompt}</p>
                <div className="mt-5 space-y-3">
                  {questions[currentQuestion].options.map((option, index) => (
                    <button key={option} onClick={() => setAnswers(previous => ({ ...previous, [currentQuestion]: index }))} className={`w-full rounded-xl border p-4 text-left transition ${answers[currentQuestion] === index ? 'border-blue-400 bg-blue-500/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-blue-400/50'}`}>
                      <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs">{String.fromCharCode(65 + index)}</span>{option}
                    </button>
                  ))}
                </div>
                <div className="mt-7 flex items-center justify-between gap-3">
                  <button disabled={currentQuestion === 0} onClick={() => setCurrentQuestion(index => index - 1)} className="rounded-xl border border-white/15 px-4 py-3 font-semibold transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft className="mr-1 inline" size={17}/>Previous</button>
                  <button onClick={() => {
                    if (currentQuestion === questions.length - 1) setShowResults(true)
                    else setCurrentQuestion(index => index + 1)
                  }} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500">
                    {currentQuestion === questions.length - 1 ? 'Submit test' : 'Next'} {currentQuestion !== questions.length - 1 && <ChevronRight className="ml-1 inline" size={17}/>}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default App
