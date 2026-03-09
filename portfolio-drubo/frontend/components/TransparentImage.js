import { useState, useEffect, useRef } from 'react';

export default function TransparentImage({ src, alt, className, style, onError }) {
    const canvasRef = useRef(null);
    const [loaded, setLoaded] = useState(false);

    // Fallback to regular img if canvas fails or during loading
    const [useCanvas, setUseCanvas] = useState(true);

    useEffect(() => {
        if (!src) return;

        const img = new Image();
        img.crossOrigin = "Anonymous"; // Essential for pixel manipulation
        img.src = src;

        img.onload = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;

            // Draw image to canvas
            ctx.drawImage(img, 0, 0);

            try {
                // Get image data
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                // Improved Algorithm: FLOOD FILL (Magic Wand) from corners
                // This removes the background connected to the edges but preserves internal details (like suit/shirt) even if they are similar in color.

                const width = canvas.width;
                const height = canvas.height;
                const queue = [];
                const visited = new Uint8Array(width * height); // 0 = unvisited, 1 = visited

                const getPixelIndex = (x, y) => (y * width + x) * 4;

                const isBackground = (r, g, b) => {
                    // Check if pixel is "white-ish" or "gray-ish" (checkerboard)
                    const brightnessThreshold = 200;
                    const colorDifferenceThreshold = 30; // Neutrality check

                    if (r > brightnessThreshold && g > brightnessThreshold && b > brightnessThreshold) {
                        const max = Math.max(r, g, b);
                        const min = Math.min(r, g, b);
                        return (max - min) < colorDifferenceThreshold;
                    }
                    return false;
                };

                // Add start points (corners)
                const startPoints = [
                    { x: 0, y: 0 },
                    { x: width - 1, y: 0 },
                    { x: 0, y: height - 1 },
                    { x: width - 1, y: height - 1 }
                ];

                startPoints.forEach(p => {
                    const idx = getPixelIndex(p.x, p.y);
                    const r = data[idx];
                    const g = data[idx + 1];
                    const b = data[idx + 2];
                    if (isBackground(r, g, b)) {
                        queue.push(p);
                        visited[p.y * width + p.x] = 1;
                    }
                });

                // BFS Flood Fill
                while (queue.length > 0) {
                    const { x, y } = queue.shift();
                    const idx = getPixelIndex(x, y);

                    // Make transparent
                    data[idx + 3] = 0;

                    // Neighbors (Up, Down, Left, Right)
                    const neighbors = [
                        { x: x, y: y - 1 },
                        { x: x, y: y + 1 },
                        { x: x - 1, y: y },
                        { x: x + 1, y: y }
                    ];

                    for (const n of neighbors) {
                        if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                            const nVisIdx = n.y * width + n.x;
                            if (visited[nVisIdx] === 0) {
                                const nIdx = getPixelIndex(n.x, n.y);
                                const nr = data[nIdx];
                                const ng = data[nIdx + 1];
                                const nb = data[nIdx + 2];

                                if (isBackground(nr, ng, nb)) {
                                    visited[nVisIdx] = 1;
                                    queue.push(n);
                                }
                            }
                        }
                    }
                }

                // Put modified data back
                ctx.putImageData(imageData, 0, 0);
                setLoaded(true);
            } catch (e) {
                // If CORS fails (tainted canvas), fallback to standard display
                console.warn("Canvas manipulation failed (likely CORS), using CSS fallback", e);
                setUseCanvas(false);
            }
        };

        img.onerror = (e) => {
            if (onError) onError(e);
            setUseCanvas(false);
        };

    }, [src]);

    if (!useCanvas) {
        // Fallback: Use standard img with mix-blend-mode as best effort
        return (
            <img
                src={src}
                alt={alt}
                className={className}
                style={{ ...style, mixBlendMode: 'multiply' }}
                onError={onError}
            />
        );
    }

    return (
        <canvas
            ref={canvasRef}
            className={className}
            style={{ ...style, opacity: loaded ? 1 : 0, transition: 'opacity 0.3s' }}
        />
    );
}
