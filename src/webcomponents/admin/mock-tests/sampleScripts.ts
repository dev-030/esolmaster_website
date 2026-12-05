// Random listening scripts for trying out voices. Each call picks a scene and fills it with random details,
// so the words change every time. Dialogues use "Name: line" so they become two voices.

const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

const WOMEN = ["Woman", "Sara", "Amina", "Priya", "Anna", "Maria"];
const MEN = ["Man", "Tom", "Ali", "John", "David", "Peter"];
const TIMES = ["nine o'clock", "half past ten", "quarter to twelve", "two fifteen", "ten past four", "six thirty"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PLACES = ["the library", "the post office", "the train station", "the health centre", "the supermarket", "the college"];
const STREETS = ["High Street", "Park Road", "Church Lane", "Station Road", "King Street"];
const PRICES = ["£2.50", "£4.80", "£7", "£12.99", "£15", "£3.20"];
const FOODS = ["a cheese sandwich", "a cup of tea", "some soup", "a chicken salad", "a coffee and a muffin"];
const CLASSES = ["English", "computer", "cooking", "maths", "art"];
const WEATHER = ["sunny but cold", "cloudy with some rain", "warm and dry", "windy with showers"];

const scenes: (() => string)[] = [
  () => {
    const [a, b] = [pick(MEN), pick(WOMEN)];
    return `${a}: Excuse me, how do I get to ${pick(PLACES)}?\n${b}: Go straight on and turn left at ${pick(STREETS)}. It's next to the bank.\n${a}: Is it far?\n${b}: No, about five minutes on foot.`;
  },
  () => {
    const [a, b] = [pick(WOMEN), pick(MEN)];
    return `${a}: Hello, I'd like to make an appointment, please.\n${b}: Of course. Is ${pick(DAYS)} at ${pick(TIMES)} OK?\n${a}: Yes, that's fine. Thank you.\n${b}: Please bring your letter with you.`;
  },
  () => {
    const [a, b] = [pick(MEN), pick(WOMEN)];
    return `${a}: Can I have ${pick(FOODS)}, please?\n${b}: Eat in or take away?\n${a}: Take away, please. How much is that?\n${b}: That's ${pick(PRICES)}, please.`;
  },
  () => {
    const [a, b] = [pick(WOMEN), pick(MEN)];
    return `${a}: What time does the ${pick(CLASSES)} class start?\n${b}: It starts at ${pick(TIMES)} on ${pick(DAYS)}.\n${a}: Which room is it in?\n${b}: Room ${1 + Math.floor(Math.random() * 20)}, on the first floor.`;
  },
  () => {
    const [a, b] = [pick(MEN), pick(WOMEN)];
    return `${a}: Hi, what did you do at the weekend?\n${b}: I went to ${pick(PLACES)} with my sister, and then we had ${pick(FOODS)}.\n${a}: That sounds nice. What was the weather like?\n${b}: It was ${pick(WEATHER)}.`;
  },
  () =>
    `Good morning. This is an announcement for passengers. The train to ${pick(["Manchester", "Leeds", "Bristol", "Birmingham", "London"])} will now leave at ${pick(TIMES)} from platform ${1 + Math.floor(Math.random() * 9)}. We are sorry for the delay.`,
  () =>
    `Hello, this is a message for ${pick([...WOMEN, ...MEN].filter((n) => !/^(Man|Woman)$/.test(n)))}. Your appointment at ${pick(PLACES)} has moved to ${pick(DAYS)} at ${pick(TIMES)}. Please call us back if this time is not OK. Thank you.`,
  () =>
    `Here is the weather for today. In the morning it will be ${pick(WEATHER)}. In the afternoon it will be ${pick(WEATHER)}. Take an umbrella if you go out this evening.`,
];

/** A new random script each time; never the same text twice in a row. */
let last = "";
export const randomScript = () => {
  let script = last;
  while (script === last) script = pick(scenes)();
  return (last = script);
};
