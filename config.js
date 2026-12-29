/* =====================================================
   ONLY THIS FILE CHANGES FOR A NEW CLIENT
   صرف اس فائل میں کلائنٹ کی معلومات بدلیں
   ===================================================== */
window.GYM = {
  name: 'Grithall',                 // gym name / جم کا نام
  motto: 'Strength, fitness, boxing and mobility, coached properly.',
  address: '27 Foundry Lane, Old Town',
  phone: '+92 312 0156783',         // shown on the page / پیج پر نظر آئے گا
  whatsapp: '923120156783',         // country code, no + or 0 / کوڈ کے ساتھ، بغیر + کے
  email: '',                       // empty = hidden / خالی ہو تو نظر نہیں آئے گا
  currency: '$',

  // Big words behind the athletes: [gold line, white line] / تصویر کے پیچھے بڑے الفاظ
  hero: [['Train', 'Hard'], ['Rest', 'Well']],   // 4-5 letters each / ہر لفظ 4 سے 5 حروف کا
  bigBoxer: ['Hands up', 'Head clear'],
  bigCoach: ['Form first', 'Then load'],
  intro: 'Small coached classes for strength, fitness, boxing and mobility. Your first class is free, and you don\'t need any experience.',

  // Opening hours, Sunday first. null = closed / اتوار سے شروع، null = بند
  hours: [null, ['06:00', '22:00'], ['06:00', '22:00'], ['06:00', '22:00'], ['06:00', '22:00'], ['06:00', '21:00'], ['08:00', '14:00']],

  classes: [
    { id: 'strength', name: 'Strength', photo: 'img/lift.webp', minutes: 60, max: 12, coach: 'Coach Daniel', text: 'Squat, press and deadlift with a coach beside you. You learn the lift first and add weight later.', goal: 'Get stronger' },
    { id: 'engine', name: 'Engine', photo: 'img/row.webp', minutes: 45, max: 16, coach: 'Coach Sara', text: 'Rowers, bikes, ropes and sleds in short rounds. Everyone works at their own pace.', goal: 'Get fitter' },
    { id: 'boxing', name: 'Boxing', photo: 'img/bag.webp', minutes: 50, max: 14, coach: 'Coach Imran', text: 'Footwork, pads and heavy bags. No sparring unless you ask for it. Gloves are here to borrow.', goal: 'Learn to box' },
    { id: 'mobility', name: 'Mobility', photo: 'img/stretch.webp', minutes: 40, max: 18, coach: 'Coach Sara', text: 'Slow, guided stretching and control for hips, back and shoulders. Good after a long day at a desk.', goal: 'Move better' }
  ],

  // Weekly timetable: [time, class id], Sunday first / ہفتے کا ٹائم ٹیبل
  timetable: [
    [],
    [['06:30', 'strength'], ['08:00', 'engine'], ['10:00', 'mobility'], ['17:30', 'boxing'], ['18:30', 'strength'], ['19:30', 'engine']],
    [['06:30', 'boxing'], ['08:00', 'strength'], ['10:00', 'engine'], ['17:30', 'mobility'], ['18:30', 'engine'], ['19:30', 'boxing']],
    [['06:30', 'engine'], ['08:00', 'boxing'], ['10:00', 'strength'], ['17:30', 'strength'], ['18:30', 'boxing'], ['19:30', 'mobility']],
    [['06:30', 'mobility'], ['08:00', 'strength'], ['10:00', 'boxing'], ['17:30', 'engine'], ['18:30', 'strength'], ['19:30', 'boxing']],
    [['06:30', 'strength'], ['08:00', 'engine'], ['10:00', 'mobility'], ['17:30', 'boxing'], ['18:30', 'mobility'], ['19:30', 'strength']],
    [['08:30', 'boxing'], ['09:30', 'engine'], ['10:30', 'strength'], ['11:30', 'mobility']]
  ],

  plans: [
    { id: 'two', name: 'Two a week', price: 39, days: 2, points: ['2 classes every week', 'Any class type', 'Free pause for holidays'] },
    { id: 'four', name: 'Four a week', price: 59, days: 4, points: ['4 classes every week', 'Any class type', 'Open gym at any time', 'Progress check each month'] },
    { id: 'all', name: 'Unlimited', price: 79, days: 7, points: ['As many classes as you like', 'Open gym at any time', 'Progress check each month', 'One private session a month'] }
  ],
  // Photos / تصویریں: [file, description]
  gallery: [['img/lift.webp', 'Deadlift in the strength class'], ['img/bag.webp', 'Heavy bag work'], ['img/row.webp', 'Rowing in the engine class'], ['img/stretch.webp', 'Hip stretch in mobility class'], ['img/floor.webp', 'The gym floor at night']],
  quarterDiscount: 10,              // % off when paying for 3 months / تین مہینے پر رعایت

  faq: [
    ['I have never been to a gym. Is that OK?', 'Yes. Tell the coach when you arrive and you will get a lighter version of every exercise.'],
    ['What should I bring?', 'Comfortable clothes, clean trainers and a bottle of water. We lend gloves and towels.'],
    ['Do I have to sign a long contract?', 'No. Plans run month to month. Give us notice before your next payment and that is it.'],
    ['I have an injury. Can I train?', 'Check with your doctor first, then tell your coach before class so the exercises can be changed for you.']
  ],
  credit: { text: 'MR Ahmed Builds', url: 'https://mrahmedbuilds.netlify.app' }
};
