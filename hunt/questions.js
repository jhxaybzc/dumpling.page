// Every question and answer in the hunt.
// Answers are lowercase with no spaces. "also" lists other answers that count.
// "seconds" is [fewest a person should need, normal time], and the AI check uses it.
export default [
  // step 1
  {
    title: "The list",
    text: `<p>The dumpling left a note. It said it was going to look at some websites, and then the postcards started to come.</p>
    <p>The first one has five numbers on it: <b>4 1 8 7 1</b></p>
    <p>It was mailed from this website, from the page about the things I like. I put a list of ten websites there.</p>
    <p><small>Type your answers in the box. Spaces and capital letters do not matter.</small></p>`,
    question: "What animal did the dumpling draw? Only the beginnings.",
    answer: "panda",
    also: [],
    seconds: [25, 180],
  },
  // step 2
  {
    title: "The town",
    text: `<p>Go to my main page. It says what town I live in, but you will not find that town on any map.</p>
    <p>It is not really a town. It is a word that helps people remember something.</p>`,
    question: "What kind of math is it from? One word.",
    answer: "trigonometry",
    also: ["trig"],
    seconds: [12, 60],
  },
  // step 3
  {
    title: "The silver medal",
    text: `<p>One of my goals has a metal in it. Find the contest it belongs to.</p>
    <p>The people who write that contest are obsessed with one farm animal, and there is one that shows up again and again.</p>`,
    question: "What is her name?",
    answer: "bessie",
    also: [],
    seconds: [15, 120],
  },
  // step 4
  {
    title: "The flat drawing",
    text: `<p>My favorite stuff page has some pictures at the bottom. The third one looks like a flower made of lines.</p>
    <p>The picture does not say what it is, unless you ask it. It is a flat drawing of something that does not fit in our world.</p>`,
    question: "How many dimensions does the real one have? Write it as a word.",
    answer: "eight",
    also: ["8"],
    seconds: [12, 120],
  },
  // step 5
  {
    title: "The musician",
    text: `<p>There is only one book on my favorite stuff page. The man who wrote it won a Nobel Prize in physics, picked locks for fun, and played an instrument in Brazil and at his college.</p>
    <p>People took a famous photo of him playing it.</p>`,
    question: "What did he play?",
    answer: "bongos",
    also: [],
    seconds: [12, 60],
  },
  // step 6
  {
    title: "The stain",
    text: `<p>This postcard has a green stain on it.</p>
    <p>You have five answers now. Take one letter from each of the last five answers. The numbers are here:</p><ol><li>How many even primes are there?</li><li>What is the last digit of 3<sup>2026</sup>?</li><li>How many sides does the polygon with no diagonals have?</li><li>How many diagonals does a pentagon have?</li><li>What is the remainder when 2<sup>2026</sup> is divided by 7?</li></ol>`,
    question: "What did the dumpling spill?",
    answer: "pesto",
    also: [],
    seconds: [40, 240],
  },
  // step 7
  {
    title: "The favorite trick",
    text: `<p>The dumpling went to a website where everybody likes math contests. It has its own wiki.</p><p><span class="big">xy + jx + ky = a</span></p><p>There is a trick for this. The wiki says it is somebody's favorite.</p>`,
    question: "What was his username?",
    answer: "complexzeta",
    also: [],
    seconds: [20, 180],
  },
  // step 8
  {
    title: "The nugget boxes",
    text: `<p>On the same wiki, there is a theorem about food that used to come in boxes of 9 and 20.</p>
    <p>It also has a more serious name, from a German mathematician who asked the same question about coins.</p>`,
    question: "What was his last name?",
    answer: "frobenius",
    also: [],
    seconds: [12, 90],
  },
  // step 9
  {
    title: "The big book",
    text: `<p>A man with a wall of olympiad medals has his own website, and it is on my list of favorites.</p>
    <p>He wrote a free math book that is hundreds of pages long. He named it after something very small that you would find next to a plate.</p>`,
    question: "What is it called? One word.",
    answer: "napkin",
    also: [],
    seconds: [12, 90],
  },
  // step 10
  {
    title: "The soft rock",
    text: `<p>The same man made a scale for how hard olympiad problems are. He picked the name because it is a pun. Rocks already had a scale with the same name.</p>`,
    question: "What rock is the softest one on the real scale?",
    answer: "talc",
    also: [],
    seconds: [12, 90],
  },
  // step 11
  {
    title: "The mixed up name",
    text: `<p>He uses the same name on almost every website. If you mix up the eight letters in his real name, you get it.</p>`,
    question: "What is it?",
    answer: "venhance",
    also: ["evanvenhance"],
    seconds: [8, 60],
  },
  // step 12
  {
    title: "The lights",
    text: `<p>This postcard has twenty little lights on it.</p><p><span class="big">○●○●<br>●○○○<br>○○○●<br>○●○○<br>○●○○</span></p><p>Take one letter from each of the last five answers.</p>`,
    question: "What was the dumpling eating?",
    answer: "lunch",
    also: [],
    seconds: [40, 300],
  },
  // step 13
  {
    title: "The code numbers",
    text: `<p>There is a website with about a thousand numbered problems. You need math and code for them. It is named after a Swiss man.</p>
    <p>Find these six problems. Look at their names, and keep only the beginnings.</p><p><span class="big">10000<br>10<br>10001<br>10011<br>100111<br>1101</span></p>`,
    question: "What did the dumpling write with?",
    answer: "pencil",
    also: [],
    seconds: [40, 400],
  },
  // step 14
  {
    title: "The free day",
    text: `<p>The same website has a problem about Sundays. It tells you one day for free, so you have somewhere to start counting.</p>`,
    question: "What day of the week was 1 January 1900?",
    answer: "monday",
    also: [],
    seconds: [12, 90],
  },
  // step 15
  {
    title: "The rule nobody can prove",
    text: `<p>One more from the same website, number 14.</p>
    <p>Pick a number. If it is even, cut it in half. If it is odd, multiply it by 3 and add 1. Keep going. Everybody thinks you always end up at 1, but nobody can prove it.</p>`,
    question: "Who is it named after? Last name.",
    answer: "collatz",
    also: [],
    seconds: [8, 45],
  },
  // step 16
  {
    title: "The strange chemistry",
    text: `<p><span class="big">1<br>11<br>21<br>1211<br>111221<br>312211</span></p><p>There is an encyclopedia that has only number lists in it. Look this one up.</p>
    <p>A mathematician found 92 elements hiding inside these numbers, and he wrote about their chemistry.</p>`,
    question: "What was his last name?",
    answer: "conway",
    also: [],
    seconds: [15, 150],
  },
  // step 17
  {
    title: "The taxi",
    text: `<p>A mathematician went to visit his friend in the hospital. He said that his taxi had a boring number.</p>
    <p>His friend said no, it was the smallest number you can write as two cubes added together in two different ways.</p>`,
    question: "What was the friend's last name?",
    answer: "ramanujan",
    also: ["srinivasaramanujan"],
    seconds: [8, 60],
  },
  // step 18
  {
    title: "The spill",
    text: `<p>This postcard is brown and it smells good.</p>
    <p>Take one letter from each of the last five answers. The numbers are here:</p><ol><li>How many positive divisors does 2026 have?</li><li>How many real numbers x make x<sup>2</sup> = 2026?</li><li>What is the remainder when 10<sup>100</sup> is divided by 9?</li><li>What is the last digit of 2<sup>2025</sup>?</li><li>How many prime numbers are smaller than 5?</li></ol>`,
    question: "What did the dumpling spill this time?",
    answer: "cocoa",
    also: [],
    seconds: [35, 240],
  },
  // step 19
  {
    title: "The poet",
    text: `<p>The dumpling is reading a magazine about math and science. Its name means the smallest possible amounts of something.</p>
    <p>One story is about a boy who left high school to write poems. Later he won the biggest prize in math.</p>`,
    question: "What is his name? First and last, stuck together.",
    answer: "junehuh",
    also: ["huh"],
    seconds: [12, 120],
  },
  // step 20
  {
    title: "The floor that never repeats",
    text: `<p><img src="/postcards/tile.svg" alt="A black shape with thirteen sides, a little like a hat"></p><p>This shape can cover a floor forever, and the pattern never repeats. A man who used to work with printers found it while he was playing with shapes.</p>
    <p>The same magazine wrote about it on 4 April 2023.</p>`,
    question: "Who wrote the story? Last name.",
    answer: "klarreich",
    also: ["ericaklarreich"],
    seconds: [20, 180],
  },
  // step 21
  {
    title: "The dog and the boy",
    text: `<p>One of my favorite websites remembers what other websites used to look like. The part that does it is named after a time machine in an old cartoon.</p>
    <p>A very smart dog built the time machine for his boy.</p>`,
    question: "What is the boy's name?",
    answer: "sherman",
    also: [],
    seconds: [12, 90],
  },
  // step 22
  {
    title: "The old search engine",
    text: `<p>Use the time machine. Go to the most famous search engine in the world, and set the date to December 1998. The name still has an exclamation point.</p>
    <p>It has two special searches. One of them is for a college.</p>`,
    question: "What is the other one for? One word.",
    answer: "linux",
    also: [],
    seconds: [25, 240],
  },
  // step 23
  {
    title: "The harbor",
    text: `<p>A lighthouse tells ships where to go. This website has one too. It is not a page, but it is a name, and names have records.</p>
    <p>lighthouse.dumpling.page</p>`,
    question: "Read the text there and answer it.",
    answer: "mauritius",
    also: [],
    seconds: [60, 900],
  },
  // step 24
  {
    title: "The bumps",
    text: `<p><img src="/postcards/bumps.png" alt="Six groups of dots, some big and some small"></p><p>You can read this postcard with your eyes closed. Take one letter from each of the last five answers.</p>`,
    question: "What was the dumpling wearing?",
    answer: "jeans",
    also: [],
    seconds: [40, 400],
  },
  // step 25
  {
    title: "The movie website",
    text: `<p>This postcard is from a website that was made for a movie in 1996. Nobody ever took it down, and it still looks exactly the same. There are stars, planets and basketball.</p>
    <p>One of the planets sounds like a place where a train might stop.</p>`,
    question: "Which one? Two words stuck together.",
    answer: "jumpstation",
    also: [],
    seconds: [20, 180],
  },
  // step 26
  {
    title: "The surprised people",
    text: `<p>The dumpling met some of its cousins in Poland. When people there were surprised, they used to say this:</p><p><span class="big">Święty Jacku z pierogami!</span></p><p>They were calling a saint. He has a different name in English, and it is also a flower.</p>`,
    question: "What is his name in English?",
    answer: "hyacinth",
    also: ["sthyacinth", "sainthyacinth"],
    seconds: [12, 90],
  },
  // step 27
  {
    title: "The other town",
    text: `<p>There is a town in Oregon called Boring. It wanted friends, so it found a place called Bland in Australia.</p>
    <p>It also has a friend in Scotland.</p>`,
    question: "What is the village in Scotland called?",
    answer: "dull",
    also: [],
    seconds: [12, 60],
  },
  // step 28
  {
    title: "The place with no land",
    text: `<p><img src="/postcards/map.svg" alt="A map of the world without names, with an X in the ocean near Africa"></p><p>Computers send people to this spot all the time, by mistake. There is no land there, so people made up a name for it.</p>`,
    question: "What do they call it? Two words stuck together.",
    answer: "nullisland",
    also: [],
    seconds: [15, 150],
  },
  // step 29
  {
    title: "The view from the window",
    text: `<p><a href="https://www.google.com/maps/@?api=1&amp;map_action=pano&amp;viewpoint=37.9685,23.7285" target="_blank" rel="noopener">The dumpling is standing here.</a> Look out of the window.</p>
    <p>There is a hill, and there is a very old building on top of it.</p>`,
    question: "What is the building called?",
    answer: "parthenon",
    also: ["theparthenon"],
    seconds: [20, 120],
  },
  // step 30
  {
    title: "The last pile",
    text: `<p>The rest of the postcards came in one pile, and they are out of order.</p><table class="cards"><tr><th>Mailed on</th><th>Postcard</th><th>Letter</th></tr><tr><td>17 January</td><td>The flat drawing</td><td>how many positive divisors 2026 has</td></tr><tr><td>27 January</td><td>The floor that never repeats</td><td>the only even prime</td></tr><tr><td>19 January</td><td>The silver medal</td><td>handshakes if 4 people all shake hands once</td></tr><tr><td>5 January</td><td>The big book</td><td>last digit of 8<sup>2026</sup></td></tr><tr><td>24 January</td><td>The taxi</td><td>remainder when 2<sup>2026</sup> is divided by 7</td></tr><tr><td>20 January</td><td>The old search engine</td><td>remainder when 3<sup>100</sup> is divided by 13</td></tr><tr><td>10 January</td><td>The movie website</td><td>ways to arrange the letters N O O N</td></tr><tr><td>8 January</td><td>The harbor</td><td>how many Platonic solids there are</td></tr><tr><td>25 January</td><td>The musician</td><td>remainder when 2026 is divided by 5</td></tr><tr><td>28 January</td><td>The town</td><td>last digit of 3<sup>2026</sup></td></tr><tr><td>15 January</td><td>The favorite trick</td><td>how many primes are one less than a perfect square</td></tr><tr><td>23 January</td><td>The surprised people</td><td>most pieces of pizza from 3 straight cuts</td></tr></table><p>Twelve letters, two words stuck together.</p>`,
    question: "Where is the dumpling now?",
    answer: "kitchentable",
    also: ["thekitchentable"],
    seconds: [120, 1200],
  },
  // the last page
  {
    title: "The kitchen table",
    text: `<p>The dumpling is sitting on the kitchen table. It is a little cold, and it has a lot to tell you.</p>
    <p>You finished all 30 steps, and your time is saved. Send Hipparchus a message on AoPS to tell him.</p>
    <p>Please do not post any answers.</p>`,
  },
];
