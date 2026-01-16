/**
 * TamaGROK - Content Definitions
 * Mail messages, tweets, and social content
 */

/**
 * Affirmation mail messages (positive messages for players)
 */
export const mailAffirmations = [
    ["Breaking News: Local Hero Spreads Happiness with Every Step!",
        "Our sources confirm that someone very special (hint: it's you!) is making the world a better place just by being themselves."],
    ["Forecast: Bright Days Ahead!",
        "The future looks sunny and full of joy for our favorite reader! Keep smiling, good things are coming."],
    ["Exclusive Interview: Experts Agree - You're Doing Great!",
        "According to experts, small steps lead to big success, and you're right on track!"],
    ["Front Page Scoop: You're Stronger Than You Think!",
        "Recent studies reveal that strength and courage shine brightly in our favorite reader. Keep going!"],
    ["Community Spotlight: Heart of Gold Found Right Here!",
        "In a heartwarming story, we've discovered a true gem (that's you!) spreading kindness everywhere!"],
    ["Public Notice: Bravery and Kindness Recognized!",
        "Officials have recognized an extraordinary individual for their courage and kindness, congratulations to you!"],
    ["Daily Boost: You're the Reason Today is Special!",
        "Thanks to your warmth and cheer, today is officially better! Spread those good vibes!"],
    ["Good News Today: Happiness Found in Every Small Moment!",
        "Joy is all around, and it's all thanks to our reader's incredible attitude. Keep shining!"],
    ["You Heard it Here First: Your Journey is Full of Promise!",
        "With every step, you're creating an amazing story. Stay tuned for more greatness!"],
    ["Breaking Headlines: Best Version of You Making Waves!",
        "Readers report sightings of you achieving amazing things! The community is cheering you on!"],
];

/**
 * News mail messages (in-game world news)
 */
export const mailNews = [
    ["Breaking News: The Sunflower Festival is in Full Bloom!",
        "Local critters are buzzing with excitement as fields of sunflowers paint the horizon golden. Perfect for a picnic today!"],
    ["Local Hero: Sparky the Squirrel Finds Missing Acorn Stash!",
        "After a week-long search, Sparky proudly declared the missing acorns found. 'I knew they were in the flower pot!' he said."],
    ["Weather Update: Slight Chance of Marshmallow Showers!",
        "Residents are advised to carry cocoa mugs just in case. Experts say it'll be the sweetest storm of the season."],
    ["Community Spotlight: Mr. Whiskers Wins Pie-Eating Contest!",
        "In a record-breaking feat, Mr. Whiskers devoured 12 strawberry pies. 'I just couldn't stop!' he shared, covered in crumbs."],
    ["Exclusive: The Glowbugs Host a Nightly Light Show!",
        "Every evening this week, the glowbugs will illuminate the skies with dazzling patterns. Don't forget to look up!"],
    ["Breaking: A New Bakery Opens in Muffin Meadow!",
        "Locals are raving about the honeyberry tarts and freshly baked cinnamon buns. Free samples available all week!"],
    ["Headline: Baby Ducks Take Their First Swim!",
        "A group of adorable ducklings paddled across Lilypad Lake today, cheered on by their proud parents. Quack-tastic!"],
    ["Public Alert: The Rainbow Bridge Appeared Overnight!",
        "Adventurers report that the rare rainbow bridge is back, connecting Blossom Woods to Starry Hills for a limited time."],
    ["Daily Scoop: Fluffy the Cloud Found in Fun Shapes!",
        "Residents spotted Fluffy resembling a bunny, a heart, and even a teacup. The cloud promises more surprises tomorrow."],
    ["Special Report: Berry Harvest Bigger Than Ever!",
        "Farmers report record-breaking yields of blueberries and raspberries this season. Get your baskets ready for a berry bonanza!"],
];

/**
 * Generic tweets for social feed
 * Format: [text, likes, backgroundImage, spritesheet?]
 */
export const tweetsGeneric = [
    ['Found a crumb, feels like a feast! #TinyTreats', 1, "resources/img/background/house/kitchen_02.png"],
    ['#vibing', 1, null],
    ['#sunny', 1, "resources/img/background/house/beach_01.png"],
    ['Leaf boat ride! Best day ever. #LeafBoat', 2, null],
    ['Nap in a matchbox bed. So cozy! #SmallDreams', 16, "resources/img/background/sky/night.png"],
    ['Danced in a raindrop, got soaked! #RaindropDance', 8, "resources/img/background/sky/rain_01.png"],
    ['Whispered a wish to a dandelion. #Wishes', 10, null],
    ['Tried lifting a pebble, felt strong! #TinyStrength', 1, "resources/img/background/outside/park_02.png"],
    ['Stargazing tonight. Wishes everywhere! #StarrySky', 1, "resources/img/background/sky/night.png"],
    ['A butterfly landed on me! #ButterflyFriends', 2, "resources/img/background/outside/garden_01.png"],
    ['Dewdrop crystal ball. Big adventures ahead! #DewdropVisions', 7, null],
    ['Lost in a grass maze. Tall blades everywhere! #GrassAdventures', 1, "resources/img/background/outside/garden_01.png"],
    ['Shared a berry with an ant. #BerryFeast', 8, "resources/img/background/outside/garden_01.png"],
    ['Woooow!', 7, "resources/img/background/house/online_hub_01.png"],
    ['#Hubchi', 2, "resources/img/background/house/online_hub_01.png"],
    ['Played hide and seek with parents! #TinyGames', 2, "resources/img/background/house/parents_house_01.png"],
    ['Leaf fell on me. Guess I\'m a tree now! #TreeLife', 8, "resources/img/background/outside/park_02.png"],
    ['#onthatgrind', 2, "resources/img/background/house/office_01.png", { cellSize: 96, cellNumber: 2, rows: 1, columns: 3 }],
    ['Market day! #shopping', 10, "resources/img/background/outside/market_01.png"],
    ['Prices too high! #whatisthis', 7, "resources/img/background/outside/market_01.png"],
    ['Looking for a cute #headband!', 8, "resources/img/background/outside/market_01.png"],
    ['Lost again! Done with gaming. #hategaming', 6, "resources/img/background/house/arcade_01.png"],
    ['I\'m just better! #gaming', 2, "resources/img/background/house/arcade_01.png"],
    ['Won again! #ilovegaming', 2, "resources/img/background/house/arcade_01.png"],
    ['Chasing rainbows today! #ColorChase', 1, "resources/img/background/outside/garden_01.png"],
    ['Found a ladybug! So lucky. #LuckyDay', 2, null],
    ['Tiny picnic in the grass. Life is good! #TinyPicnic', 8, "resources/img/background/outside/park_02.png"],
    ['Jumping puddles! Let\'s get wet. #PuddleJump', 10, "resources/img/background/sky/rain_01.png"],
    ['The sky\'s full of clouds. So dreamy. #CloudyDay', 1, "resources/img/background/sky/afternoon.png"],
    ['Met a squirrel today. Best friends now! #SquirrelSquad', 7, "resources/img/background/outside/park_02.png"],
    ['Feeling a bit sick!', 4, "resources/img/background/outside/hospital_01.png"],
    ['Checkout my stand!', 2, "resources/img/background/outside/stand_01.png"],
    ['I\'m a leaf warrior! #LeafBattle', 1, "resources/img/background/outside/park_02.png"],
    ['Discovered a secret path in the woods. #MysteryTrail', 7, "resources/img/background/outside/park_02.png"],
    ['Feeling like a cloud. Soft and fluffy. #CloudVibes', 8, "resources/img/background/sky/afternoon.png"]
];

export const mail = {
    affirmations: mailAffirmations,
    news: mailNews,
};

export const tweets = {
    generic: tweetsGeneric,
};

export default { mail, tweets };
