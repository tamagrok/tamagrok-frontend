/**
 * TamaGROK - Achievements Definitions
 * Progress-based achievements and rewards
 * Note: Functions (checkProgress, advance, getReward) are marked for runtime injection
 */

/**
 * Achievement definitions
 * Each has checkFn, advanceFn, and rewardFn identifiers for runtime injection
 */
export const achievements = {
    pat_x_times: {
        name: 'Pat! Pat! Pat!',
        description: 'Pet your buddy 100 times!',
        recordKey: 'times_patted',
        targetValue: 100,
        rewardGold: 150,
    },
    use_toilet_x_times: {
        name: 'Toilet Master',
        description: 'Have your pets go to the toilet 5 times',
        recordKey: 'times_used_toilet',
        targetValue: 5,
        rewardGold: 150,
    },
    marry_x_times: {
        name: 'Serial Marrier',
        description: 'Marry off your pets 5 times',
        recordKey: 'times_married',
        targetValue: 5,
        rewardGold: 1000,
    },
    birthday_x_times: {
        name: 'Happy Birthday!',
        description: 'Age up your pet',
        recordKey: 'times_had_birthday',
        targetValue: 1,
        rewardGold: 150,
    },
    redecor_x_times: {
        name: 'Interior Designer',
        description: 'Redecor your room',
        recordKey: 'times_redecorated_background',
        targetValue: 1,
        rewardGold: 100,
    },
    give_gifts_x_times: {
        name: 'Giftspreader',
        description: 'Give 5 gifts to your friends',
        recordKey: 'times_gave_gift',
        targetValue: 5,
        rewardGold: 500,
    },
    work_x_times: {
        name: 'Workaholic',
        description: 'Work for 10 shifts',
        recordKey: 'times_worked',
        targetValue: 10,
        rewardGold: 350,
    },
    go_to_vacation_x_times: {
        name: 'Sightsee-er',
        description: 'Take a vacation!',
        recordKey: 'times_went_on_vacation',
        targetValue: 1,
        rewardGold: 150,
    },
    not_propose_on_date_x_times: {
        name: 'Heartbreaker',
        description: `Go on successful dates but don't propose!`,
        recordKey: 'times_not_proposed',
        targetValue: 10,
        rewardGold: 300,
    },
    harvest_cook_x_times: {
        name: 'Farm-to-table Chef',
        description: `Successfully cook 10 food items using harvests!`,
        recordKey: 'harvestable_cooked_x_times',
        targetValue: 10,
        rewardGold: 200,
        rewardFood: true, // Special reward: random cookable food x10
    },
    camera_cook_x_times: {
        name: 'Camera Chef',
        description: `Successfully cook 10 food items using the camera!`,
        recordKey: 'camera_cooked_x_times',
        targetValue: 10,
        rewardGold: 200,
        rewardFood: true, // Special reward: random cookable food x5
    },
    reach_max_skill_expression: {
        name: 'Expressive',
        description: `Reach max expression skill!`,
        recordKey: 'reach_max_expression',
        targetValue: 1,
        checkStat: 'current_expression',
        statThreshold: 100,
        rewardGold: 500,
    },
    reach_max_skill_logic: {
        name: 'Thinker',
        description: `Reach max logic skill!`,
        recordKey: 'reach_max_logic',
        targetValue: 1,
        checkStat: 'current_logic',
        statThreshold: 100,
        rewardGold: 500,
    },
    reach_max_skill_endurance: {
        name: 'Resilient',
        description: `Reach max endurance skill!`,
        recordKey: 'reach_max_endurance',
        targetValue: 1,
        checkStat: 'current_endurance',
        statThreshold: 100,
        rewardGold: 500,
    },
    // Minigame achievements
    perfect_minigame_rodrush_win_x_times: {
        name: 'Rod Rush Pro',
        description: 'Win with perfect score in Rod Rush game 10 times',
        recordKey: 'times_perfected_rodrush_minigame',
        targetValue: 10,
        rewardGold: 500,
    },
    perfect_minigame_catch_win_x_gold: {
        name: 'Money Catcher',
        description: 'Win $125 in single game of Catch!',
        recordKey: 'won_x_gold_in_catch_minigame',
        targetValue: 1,
        required: 125,
        rewardGold: 400,
    },
    perfect_minigame_mimic_win_x_times: {
        name: 'Perfect Imitator',
        description: 'Win with perfect score in Mimic game 10 times!',
        recordKey: 'times_perfected_mimic_minigame',
        targetValue: 10,
        rewardGold: 500,
    },
    perfect_minigame_cropmatch_win_x_times: {
        name: 'Memory Maestro',
        description: 'Win with perfect score in Crop Match game 10 times!',
        recordKey: 'times_perfected_cropmatch_minigame',
        targetValue: 10,
        rewardGold: 500,
    },
    perfect_minigame_petgroom_win_x_times: {
        name: 'Master of the Fluff',
        description: 'Win with perfect score in Pet Grooming game 10 times!',
        recordKey: 'times_perfected_petgroom_minigame',
        targetValue: 10,
        rewardGold: 200,
    },
};

export default achievements;
