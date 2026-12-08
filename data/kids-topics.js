import { KIDS_TOPIC_COLLECTION } from "./kids-topic-collection.js?v=book-studio-15";

const topics = {
  "kids-pets": ["Pets", "cat dog fish bird cage bowl feed pet tail paw fur bone collar rabbit kitten puppy hamster turtle blanket", "leash"],
  "kids-farm": ["Farm Animals", "cow pig hen duck goat barn hay wool milk pony calf lamb chick sheep horse tractor rabbit rooster", "goose"],
  "kids-park": ["At the Park", "park pond path duck tree leaf bench ball play kite grass stick picnic scooter skipping football", "swing"],
  "kids-playground": ["Playground", "play jump hop skip slide swing sand tag run ball climb rope tunnel ladder seesaw sandbox", "chase"],
  "kids-ocean": ["Under the Sea", "sea wave sand crab fish shell rock kelp seal whale shark coral turtle dolphin octopus seahorse", "starfish"],
  "kids-space": ["Space Adventure", "sun moon star mars suit ship earth space light sky orbit comet planet rocket saturn galaxy astronaut", "crater"],
  "kids-dinosaurs": ["Dinosaur Dig", "egg bone dig rock sand mud tail claw tooth fern neck herd fossil raptor scales dinosaur skeleton", "track"],
  "kids-rainbow": ["Rainbow Colours", "red pink blue gold grey green white black brown teal lime aqua orange purple yellow silver violet", "peach"],
  "kids-fruit": ["Fruit Bowl", "pear plum kiwi date lime apple grape mango peach lemon berry melon orange banana cherry coconut apricot", "guava"],
  "kids-snacks": ["Snack Time", "jam toast cake bun milk crisp nuts pear juice dip bread apple yogurt carrot popcorn pretzel sandwich", "cheese"],
  "kids-school": ["At School", "pen desk book bag ruler paper page bell class read draw glue chalk pencil crayon eraser teacher", "folder"],
  "kids-toys": ["Toy Box", "toy doll car train block ball kite drum rope game bear robot puzzle marble puppet scooter balloon", "teddy"],
  "kids-birthday": ["Birthday Party", "cake gift card wish hat game song dance treat party guest plate balloon candle ribbon present", "crown"],
  "kids-beach": ["Beach Day", "sea sand wave crab shell rock swim float water sun coast bucket spade towel snorkel seaside", "shade"],
  "kids-garden": ["In the Garden", "seed leaf soil rain worm ant rose stem root bee pond plant water flower petal snail butterfly", "tulip"],
  "kids-weather": ["Weather Watch", "sun rain wind snow cloud fog storm sky mist heat ice frost sunny windy rainbow thunder lightning", "hail"],
  "kids-trucks": ["Things That Go", "bus van car bike train boat truck wheel road horn track taxi plane tractor scooter airplane bicycle", "motor"],
  "kids-stories": ["Storybook Magic", "elf wand spell king queen crown magic cape wish star giant fairy dragon castle wizard mermaid unicorn", "knight"],
  "kids-music": ["Making Music", "song drum bell band harp clap hum beat sing tune piano flute guitar trumpet violin cymbal", "banjo"],
  "kids-camping": ["Camping Trip", "tent camp lake map path hike stick boot pine fire bag trail torch cabin forest backpack lantern", "woods"],
  "kids-art": ["Art Class", "pen ink glue clay draw paint brush chalk paper tape cut fold stamp crayon sketch colour glitter picture", "paste"],
  "kids-bugs": ["Bugs & Beetles", "ant bee fly bug wing web nest moth wasp frog grub leaf worm beetle spider cricket ladybird dragonfly", "snail"],
  "kids-snow": ["Snow Day", "snow ice sled cold coat hat boot scarf glove skate hill sock frost mittens snowball snowman blizzard", "flake"],
  "kids-robots": ["Robot Workshop", "bot gear bolt nut tool arm wheel wire chip code beep light plug spring motor sensor battery circuit", "robot"],
  "kids-baking": ["Baking Day", "bun pie jam oven pan tin spoon flour egg mix bowl cake bake whisk cookie muffin cupcake sprinkle", "dough"],
  "kids-bedtime": ["Bedtime", "bed nap rest lamp moon star book sock hugs calm yawn sleep night dream pillow blanket bedtime pyjamas", "teddy"],
  "kids-zoo": ["At the Zoo", "ape bear lion cub zoo cage tail paw seal zebra tiger hippo panda monkey penguin giraffe kangaroo elephant", "otter"],
  "kids-sports": ["Sports Day", "run jog lap race team ball goal kick toss hit bat hop jump catch score medal relay finish winner", "coach"],
  "kids-shop": ["At the Shops", "bag cart shop list sale coin pay till box gift card tag shelf price basket change trolley cashier", "stall"],
  "kids-water": ["Pool Time", "dip swim pool dive kick float ring lane wet splash flip wave race towel goggles swimming lifeguard", "shower"],
  "kids-clothes": ["Getting Dressed", "hat cap top coat vest sock boot belt tie zip shoe skirt shirt dress shorts jumper buttons trainers", "scarf"],
  "kids-pond": ["Pond Life", "frog duck pond reed fish mud bug log leaf rock egg snail perch toad tadpole lily water beetle", "newt"],
};

export const KIDS_TOPICS = {
  ...Object.fromEntries(Object.entries(topics).map(([key, [label, words, bonus]]) => [
    key,
    { label, words: words.split(" "), bonus: [bonus] },
  ])),
  ...KIDS_TOPIC_COLLECTION,
};
