/**
 * Download text as a file
 * @param {string} filename - Filename with extension
 * @param {string} text - File content
 */
export function downloadTextFile(filename, text = '') {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

/**
 * Simple hash code for strings
 * @param {string} str - String to hash
 * @returns {number} Positive hash code
 */
export function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const chr = str.charCodeAt(i);
        hash = (hash << 5) - hash + chr;
        hash |= 0;
    }
    return Math.abs(hash);
}

/**
 * Generate timestamp string for filenames
 * @returns {string} Timestamp in format YYYY-M-D_H-M
 */
export function generateTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const hour = now.getHours();
    const minute = now.getMinutes();
    return `${year}-${month}-${day}_${hour}-${minute}`;
}
