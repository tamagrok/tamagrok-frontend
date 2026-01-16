import { pRandom } from './random.js';
import { randomFromArray, pRandomFromArray } from './array.js';

/**
 * List of first names for random name generation
 */
const firstNames = ["Aaren", "Aarika", "Abagael", "Abagail", "Abbe", "Abbey", "Abbi", "Abbie", "Abby", "Abbye", "Abigael", "Abigail", "Abigale", "Abra", "Ada", "Adah", "Adaline", "Adan", "Adara", "Adda", "Addi", "Addia", "Addie", "Addy", "Adel", "Adela", "Adelaida", "Adelaide", "Adele", "Adelheid", "Adelice", "Adelina", "Adelind", "Adeline", "Adella", "Adelle", "Adena", "Adey", "Adi", "Adiana", "Adina", "Adora", "Adore", "Adoree", "Adorne", "Adrea", "Adria", "Adriaens", "Adrian", "Adriana", "Adriane", "Adrianna", "Adrianne", "Adriena", "Adrienne", "Aeriel", "Aeriela", "Aeriell", "Afton", "Ag", "Agace", "Agata", "Agatha", "Agathe", "Aggi", "Aggie", "Aggy", "Agna", "Agnella", "Agnes", "Agnese", "Agnesse", "Agneta", "Agnola", "Agretha", "Aida", "Aidan", "Aigneis", "Aila", "Aile", "Ailee", "Aileen", "Ailene", "Ailey", "Aili", "Ailina", "Ailis", "Ailsun", "Ailyn", "Aime", "Aimee", "Aimil", "Aindrea", "Ainslee", "Ainsley", "Ainslie", "Ajay", "Alaine", "Alameda", "Alana", "Alanah", "Alane", "Alanna", "Alayne", "Alberta", "Albertina", "Albertine", "Albina", "Alecia", "Aleda", "Aleece", "Aleen", "Alejandra", "Alejandrina", "Alena", "Alene", "Alessandra", "Aleta", "Alethea", "Alex", "Alexa", "Alexandra", "Alexandrina", "Alexi", "Alexia", "Alexina", "Alexine", "Alexis", "Alfi", "Alfie", "Alfreda", "Alfy", "Ali", "Alia", "Alica", "Alice", "Alicea", "Alicia", "Alida", "Alidia", "Alie", "Alika", "Alikee", "Alina", "Aline", "Alis", "Alisa", "Alisha", "Alison", "Alissa", "Alisun", "Alix", "Aliza", "Alla", "Alleen", "Allegra", "Allene", "Alli", "Allianora", "Allie", "Allina", "Allis", "Allison", "Allissa", "Allix", "Allsun", "Allx", "Ally", "Allyce", "Allyn", "Allys", "Allyson", "Alma", "Almeda", "Almeria", "Almeta", "Almira", "Almire", "Aloise", "Aloisia", "Aloysia", "Alta", "Althea", "Alvera", "Alverta", "Alvina", "Alvinia", "Alvira", "Alyce", "Alyda", "Alys", "Alysa", "Alyse", "Alysia", "Alyson", "Alyss", "Alyssa", "Amabel", "Amabelle", "Amalea", "Amalee", "Amaleta", "Amalia", "Amalie", "Amalita", "Amalle", "Amanda", "Amandi", "Amandie", "Amandy", "Amara", "Amargo", "Amata", "Amber", "Amberly", "Ambur", "Ame", "Amelia", "Amelie", "Amelina", "Ameline", "Amelita", "Ami", "Amie", "Amii", "Amil", "Amitie", "Amity", "Ammamaria", "Amy", "Amye", "Ana", "Anabal", "Anabel", "Anabella", "Anabelle", "Analiese", "Analise", "Anallese", "Anallise", "Anastasia", "Anastasie", "Anastassia", "Anatola", "Andee", "Andeee", "Anderea", "Andi", "Andie", "Andra", "Andrea", "Andreana", "Andree", "Andrei", "Andria", "Andriana", "Andriette", "Andromache", "Andy", "Anestassia", "Anet", "Anett", "Anetta", "Anette", "Ange", "Angel", "Angela", "Angele", "Angelia", "Angelica", "Angelika", "Angelina", "Angeline", "Angelique", "Angelita", "Angelle", "Angie", "Angil", "Angy", "Ania", "Anica", "Anissa", "Anita", "Anitra", "Anjanette", "Anjela", "Ann", "Ann-Marie", "Anna", "Anna-Diana", "Anna-Diane", "Anna-Maria", "Annabal", "Annabel", "Annabela", "Annabell", "Annabella", "Annabelle", "Annadiana", "Annadiane", "Annalee", "Annaliese", "Annalise", "Annamaria", "Annamarie", "Anne", "Anne-Corinne", "Anne-Marie", "Annecorinne", "Anneliese", "Annelise", "Annemarie", "Annetta", "Annette", "Anni", "Annice", "Annie", "Annis", "Annissa", "Annmaria", "Annmarie", "Annnora", "Annora", "Anny", "Anselma", "Ansley", "Anstice", "Anthe", "Anthea", "Anthia", "Anthiathia", "Antoinette", "Antonella", "Antonetta", "Antonia", "Antonie", "Antonietta", "Antonina", "Anya", "Appolonia", "April", "Aprilette", "Ara", "Arabel", "Arabela", "Arabele", "Arabella", "Arabelle", "Arda", "Ardath", "Ardeen", "Ardelia", "Ardelis", "Ardella", "Ardelle", "Arden", "Ardene", "Ardenia", "Ardine", "Ardis", "Ardisj", "Ardith", "Ardra", "Ardyce", "Ardys", "Ardyth", "Aretha", "Ariadne", "Ariana", "Aridatha", "Ariel", "Ariela", "Ariella", "Arielle", "Arlana", "Arlee", "Arleen", "Arlen", "Arlena", "Arlene", "Arleta", "Arlette", "Arleyne", "Arlie", "Arliene", "Arlina", "Arlinda", "Arline", "Arluene", "Arly", "Arlyn", "Arlyne", "Aryn", "Ashely", "Ashia", "Ashien", "Ashil", "Ashla", "Ashlan", "Ashlee", "Ashleigh", "Ashlen", "Ashley", "Ashli", "Ashlie", "Ashly", "Asia", "Astra", "Astrid", "Astrix", "Saman", "Farahnaz", "Sepehr", "Naaz"];

/**
 * Suffixes for pet names
 */
const suffixes = ['tchi', 'chu', 'chi', 'ko'];

/**
 * Generate a random pet name
 * @param {number} [seed] - Optional seed for reproducibility
 * @param {boolean} [noSuffix] - If true, don't add suffix
 * @returns {string} Generated name
 */
export function getRandomName(seed, noSuffix) {
    if (seed) {
        pRandom.save();
        pRandom.seed = seed;
        const n = pRandomFromArray(firstNames);
        const s = pRandomFromArray(suffixes);
        pRandom.load();
        return n + s;
    }
    return randomFromArray(firstNames) + (noSuffix ? '' : randomFromArray(suffixes));
}

/**
 * Word bank for random sentence generation
 */
export const wordBank = {
    slot1: [
        "I", "You", "We", "They", "He", "She", "It", "Who", "Someone", "Nobody", "Everybody",
        "Dog", "Cat", "Bird", "Mouse", "Fish", "Bunny", "Fox", "Bear", "Cow", "Pig", "Lizard", "Turtle",
        "Monster", "Ghost", "Alien", "Robot", "Wizard", "Hero", "Villain", "Fairy", "Dragon", "Zombie",
        "Friend", "Stranger", "Helper", "Leader", "Follower", "Parent", "Kid", "Baby", "Teacher", "Team", "Group",
        "Shadow", "Light", "Dream", "Magic", "Star", "Name", "Echo", "Voice", "Time", "Idea"
    ],

    slot2: [
        "love", "want", "see", "open", "check", "feel", "need", "eat", "play", "hear", "find", "touch", "like",
        "carry", "drop", "hide", "give", "take", "say", "close", "think", "try", "make", "build", "break", "fix",
        "run", "jump", "climb", "crawl", "fly", "swim", "walk", "slide", "spin", "bounce", "roll", "chase", "escape",
        "laugh", "cry", "smile", "frown", "yell", "whisper", "sing", "shout", "giggle", "mumble", "scream", "argue",
        "dream", "imagine", "explore", "solve", "remember", "forget", "guess", "suspect", "wonder", "believe", "know",
        "help", "share", "trade", "steal", "hug", "kiss", "tickle", "scare", "follow", "lead", "watch", "listen",
        "draw", "paint", "write", "read", "count", "measure", "cook", "clean", "decorate", "design", "code", "program"
    ],

    slot3: [
        "toy", "game", "puzzle", "cube", "doll", "robot", "slime", "sticker", "plush", "ball", "card", "dice", "spinner",
        "food", "snack", "candy", "fruit", "cookie", "cake", "juice", "milk", "rice", "fish", "soup", "bread", "ice cream",
        "music", "beep", "song", "hum", "bell", "chime", "drum", "voice", "echo", "noise", "whistle", "melody", "tune",
        "happy", "sad", "sleepy", "bored", "scared", "excited", "calm", "silly", "angry", "curious", "lonely", "proud", "shy",
        "fun", "love", "time", "light", "dark", "dream", "idea", "magic", "star", "name", "secret", "surprise", "wish"
    ],

    questionStarters: [
        "What is", "Where is", "Who is", "Can I have", "Do you like", "Is this",
        "Why is", "How do", "When will", "Can you see", "Did you hear", "Will it be",
        "Is there", "Are you", "Should I", "Could we", "Would you", "May I", "Do they",
        "What happens if", "Can it", "Does it", "Is it okay to", "Can I touch", "Do you want"
    ]
};

/**
 * Generate a random sentence
 * @param {boolean} [isQuestion] - Force question format (random by default)
 * @returns {string} Generated sentence
 */
export function generateRandomSentence(isQuestion = Math.random() > 0.5) {
    const { slot1, slot2, slot3, questionStarters } = wordBank;
    if (isQuestion) return `${randomFromArray(questionStarters)} ${randomFromArray(slot3)}`;
    return `${randomFromArray(slot1)} ${randomFromArray(slot2)} ${randomFromArray(slot3)}`;
}
