/**
 * API Service
 * 
 * External API communication management (Google Apps Script).
 * 
 * @module services/api
 */

/**
 * Production endpoint
 */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxCa6Yo_VdK5t9T7ZCHabxT1EY-xACEC3VUDHgkkwGdduF2U5VMGlp0KXBu9CtE8cWv9Q/exec';

/**
 * Test endpoint
 */
const ENDPOINT_TEST = 'https://script.google.com/macros/s/AKfycbzvoH9j7Ia0Zc_dCBXXYI6dB9UlUR_tGGr1J5Gsu2DG/dev';

/**
 * _getUid - Get user UID
 * @returns {string} UID
 */
function _getUid() {
    const App = globalThis.App;
    return App.userName + '-' + App.userId;
}

/**
 * sendRequest - Send request to API
 * @param {URLSearchParams} params - Parameters
 * @param {Function} handler - Response handler
 * @returns {Promise<*>} Processed response
 */
export async function sendRequest(params, handler) {
    return new Promise((resolve, reject) => {
        fetch(`${ENDPOINT}?${params.toString()}`)
            .then(response => response.json())
            .then(json => {
                const handledResult = handler?.(json, false);
                resolve(handledResult ?? json);
            })
            .catch(e => {
                const handledResult = handler?.(e, true);
                resolve(handledResult ?? { error: e });
            });
    });
}

/**
 * addPetDef - Add pet definition to server
 * @param {Object} petDef - Pet definition
 * @returns {Promise<Object>} Response
 */
export function addPetDef(petDef) {
    const App = globalThis.App;

    const params = new URLSearchParams({
        action: 'addPetDef',
        userId: _getUid(),
        data: JSON.stringify({
            name: App.petDefinition.name,
            sprite: App.petDefinition.sprite,
            accessories: App.petDefinition.accessories,
            is_ghost: App.petDefinition.stats.is_ghost !== 0
                ? App.petDefinition.stats.is_ghost
                : undefined,
        })
    });
    return sendRequest(params);
}

/**
 * getPetDef - Get pet definition from server
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Pet definition
 */
export function getPetDef(userId) {
    if (!userId) userId = _getUid();
    const params = new URLSearchParams({
        action: 'getPetDef',
        userId: userId,
    });
    return sendRequest(params);
}

/**
 * getRandomPetDefs - Get random pet definitions
 * @param {number} amount - Quantity
 * @returns {Promise<Array>} Array of PetDefinitions
 */
export function getRandomPetDefs(amount) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;
    const profanityCleaner = globalThis.profanityCleaner;
    const sanitize = globalThis.sanitize;

    const params = new URLSearchParams({
        action: 'getRandomPetDefs',
        amount: amount ?? 10,
    });

    const handler = (json, error) => {
        if (error) return false;
        if (json) {
            return json.data
                .filter(petDef => petDef.owner != App.userName)
                .map(petDef =>
                    new PetDefinition({
                        ...petDef,
                        name: profanityCleaner.clean(sanitize(petDef.name)),
                        owner: profanityCleaner.clean(sanitize(petDef.owner)),
                        sprite: sanitize(petDef.sprite),
                        ownerId: petDef.ownerId,
                        interactions: petDef.interactions,
                    }).setStats({
                        is_ghost: petDef.is_ghost || 0,
                    })
                );
        }
    };

    return sendRequest(params, handler);
}

/**
 * addInteraction - Add interaction with another pet
 * @param {string} ownerId - Pet owner ID
 * @returns {Promise<Object>} Response
 */
export function addInteraction(ownerId) {
    const params = new URLSearchParams({
        action: 'addUserInteraction',
        ownerId,
        interactingUserId: _getUid(),
    });
    return sendRequest(params);
}

/**
 * searchByUsername - Search pet by username
 * @param {string} username - Username
 * @returns {Promise<Object>} Found pet
 */
export function searchByUsername(username) {
    const params = new URLSearchParams({
        action: 'searchByUsername',
        username: username,
    });
    return sendRequest(params);
}

/**
 * toLocalPetDef - Convert API response to local PetDefinition
 * @param {Object} res - API response
 * @returns {PetDefinition} Local PetDefinition
 */
export function toLocalPetDef(res) {
    const PetDefinition = globalThis.PetDefinition;
    const profanityCleaner = globalThis.profanityCleaner;
    const sanitize = globalThis.sanitize;

    return new PetDefinition({
        ...res,
        name: profanityCleaner.clean(sanitize(res.name)),
        sprite: sanitize(res.sprite),
    });
}

// API Service object
export const apiService = {
    ENDPOINT,
    ENDPOINT_TEST,
    _getUid,
    sendRequest,
    addPetDef,
    getPetDef,
    getRandomPetDefs,
    addInteraction,
    searchByUsername,
    toLocalPetDef,
};

// Default export
export default apiService;
