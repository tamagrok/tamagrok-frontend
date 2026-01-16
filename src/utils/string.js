/**
 * Truncate string with ellipsis
 * @param {string} str - String to truncate
 * @param {number} length - Max length (default 15)
 */
export function ellipsis(str, length = 15) {
    if (str?.length > length) {
        return str?.slice(0, length).concat('…');
    }
    return str;
}

/**
 * Sanitize string by removing special characters
 * @param {string} string - String to sanitize
 */
export function sanitize(string) {
    return String(string).replace(/[&<>"'`=]/g, function (s) {
        return '';
    });
}

/**
 * Check if string contains HTML tags
 * @param {string} str - String to check
 */
export function containsHtmlTags(str) {
    const htmlTagRegex = /<[a-z][\s\S]*>/i;
    return htmlTagRegex.test(str);
}

/**
 * Format a value for display
 * @param {any} value - Value to format
 * @param {string} type - Type of formatting (number, currency, percent)
 */
export function formatValue(value, type = 'number') {
    if (value === null || value === undefined) return '';

    switch (type) {
        case 'currency':
            return `$${Number(value).toFixed(0)}`;
        case 'percent':
            return `${Number(value).toFixed(1)}%`;
        case 'number':
        default:
            return String(value);
    }
}
