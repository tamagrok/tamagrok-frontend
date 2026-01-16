/**
 * Download upscaled canvas as PNG image
 * @param {HTMLCanvasElement} canvas - Source canvas
 * @param {string} imageName - Filename (without extension)
 * @param {number} scale - Scale factor (default 1)
 */
export function downloadUpscaledCanvasAsImage(canvas, imageName, scale = 1) {
    const scaledCanvas = document.createElement("canvas");
    scaledCanvas.width = canvas.width * scale;
    scaledCanvas.height = canvas.height * scale;
    const scaledCtx = scaledCanvas.getContext("2d");
    scaledCtx.msImageSmoothingEnabled = false;
    scaledCtx.mozImageSmoothingEnabled = false;
    scaledCtx.webkitImageSmoothingEnabled = false;
    scaledCtx.imageSmoothingEnabled = false;
    scaledCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

    const imageData = scaledCanvas.toDataURL();

    let xhr = new XMLHttpRequest();
    xhr.responseType = 'blob';
    xhr.onload = function () {
        let a = document.createElement('a');
        a.href = window.URL.createObjectURL(xhr.response);
        a.download = `${imageName}.png`;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
    };
    xhr.open('GET', imageData);
    xhr.send();

    scaledCanvas.remove();
}

/**
 * Downscale image to target dimensions
 * @param {string} imageUrl - Image URL or data URL
 * @param {number} sizeX - Target width (default 256)
 * @param {number} sizeY - Target height (default 256)
 * @param {number} quality - JPEG quality 0-1 (default 1)
 * @returns {Promise<string>} Data URL of downscaled image
 */
export function downscaleImage(imageUrl, sizeX = 256, sizeY = 256, quality = 1) {
    return new Promise(resolve => {
        const scaledCanvas = document.createElement("canvas");
        scaledCanvas.width = sizeX;
        scaledCanvas.height = sizeY;
        const scaledCtx = scaledCanvas.getContext("2d");

        const image = new Image();
        image.src = imageUrl;
        image.onload = () => {
            const imageAspect = image.width / image.height;
            const canvasAspect = sizeX / sizeY;

            let drawWidth, drawHeight, offsetX, offsetY;

            if (imageAspect > canvasAspect) {
                drawHeight = sizeY;
                drawWidth = sizeY * imageAspect;
            } else {
                drawWidth = sizeX;
                drawHeight = sizeX / imageAspect;
            }
            offsetX = (sizeX - drawWidth) / 2;
            offsetY = (sizeY - drawHeight) / 2;

            scaledCtx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

            resolve(scaledCanvas.toDataURL("image/jpeg", quality));
        };
    });
}

/**
 * Convert hex color to RGB object
 * @param {string} hex - Hex color (with or without #)
 * @returns {{r: number, g: number, b: number}}
 */
export function hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const num = parseInt(hex, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

/**
 * Recolor an image by replacing specific colors
 * @param {HTMLImageElement} originalImage - Source image
 * @param {Array<[string, string]>} replaceColors - Array of [fromHex, toHex] pairs
 * @returns {HTMLImageElement} New recolored image
 */
export function recolorImage(originalImage, replaceColors) {
    if (!originalImage.width || !originalImage.height)
        return originalImage;

    const cacheKey = `${originalImage.src}${originalImage.width}x${originalImage.height}${replaceColors.toString()}`;

    const asNewImage = (sourceImg) => {
        const image = new Image();
        image.src = sourceImg?.src || '';
        return image;
    };

    if (recolorImage.cache[cacheKey]) {
        return asNewImage(recolorImage.cache[cacheKey]);
    }

    const offCanvas = document.createElement('canvas');
    offCanvas.width = originalImage.width;
    offCanvas.height = originalImage.height;
    const ctx = offCanvas.getContext('2d');

    ctx.drawImage(originalImage, 0, 0);

    const imageData = ctx.getImageData(0, 0, offCanvas.width, offCanvas.height);
    const { data } = imageData;

    const colorMap = {};
    replaceColors.forEach(([fromHex, toHex]) => {
        const from = hexToRgb(fromHex);
        const to = hexToRgb(toHex);
        colorMap[`${from.r},${from.g},${from.b}`] = to;
    });

    for (let i = 0; i < data.length; i += 4) {
        const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
        if (colorMap[key]) {
            const to = colorMap[key];
            data[i] = to.r;
            data[i + 1] = to.g;
            data[i + 2] = to.b;
        }
    }

    ctx.putImageData(imageData, 0, 0);

    const newImg = new Image();
    newImg.src = offCanvas.toDataURL();
    recolorImage.cache[cacheKey] = newImg;

    return asNewImage(newImg);
}
recolorImage.cache = [];
