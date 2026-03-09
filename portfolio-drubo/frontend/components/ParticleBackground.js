// Geospatial network visualization background with animated nodes and connections
import { useEffect, useRef, useState } from 'react';

export default function ParticleBackground() {
    const canvasRef = useRef(null);
    const [isDark, setIsDark] = useState(true);

    useEffect(() => {
        // Watch for theme changes
        const updateTheme = () => {
            const theme = document.documentElement.getAttribute('data-theme');
            setIsDark(theme === 'dark');
        };

        updateTheme();
        const observer = new MutationObserver(updateTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let nodes = [];
        let connections = [];
        let dataFlowParticles = [];

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initializeNetwork();
        };

        // Network node class
        class Node {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.baseX = x;
                this.baseY = y;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = (Math.random() - 0.5) * 0.3;
                this.radius = Math.random() * 3 + 2;
                this.pulsePhase = Math.random() * Math.PI * 2;
                this.intensity = Math.random() * 0.5 + 0.5;
            }

            update(time) {
                // Gentle drift
                this.x += this.vx;
                this.y += this.vy;

                // Return to base position
                this.vx += (this.baseX - this.x) * 0.001;
                this.vy += (this.baseY - this.y) * 0.001;

                // Damping
                this.vx *= 0.95;
                this.vy *= 0.95;

                // Pulsing effect
                this.pulsePhase += 0.02;
            }

            draw(time) {
                const pulse = Math.sin(this.pulsePhase) * 0.5 + 0.5;
                const size = this.radius + pulse * 2;

                // Calculate gradient color based on position
                const centerX = canvas.width / 2;
                const centerY = canvas.height / 2;
                const distFromCenter = Math.sqrt(
                    Math.pow(this.x - centerX, 2) + Math.pow(this.y - centerY, 2)
                );
                const maxDist = Math.sqrt(Math.pow(canvas.width / 2, 2) + Math.pow(canvas.height / 2, 2));
                const colorRatio = distFromCenter / maxDist;

                // Color gradient: center (pink/red) → outer (blue/cyan)
                let color;
                if (isDark) {
                    if (colorRatio < 0.3) {
                        color = `rgba(236, 72, 153, ${0.8 * this.intensity})`; // Pink
                    } else if (colorRatio < 0.6) {
                        color = `rgba(167, 139, 250, ${0.7 * this.intensity})`; // Purple
                    } else {
                        color = `rgba(14, 165, 233, ${0.6 * this.intensity})`; // Cyan
                    }
                } else {
                    if (colorRatio < 0.3) {
                        color = `rgba(219, 39, 119, ${0.6 * this.intensity})`; // Darker pink
                    } else if (colorRatio < 0.6) {
                        color = `rgba(124, 58, 237, ${0.5 * this.intensity})`; // Darker purple
                    } else {
                        color = `rgba(8, 145, 178, ${0.5 * this.intensity})`; // Darker cyan
                    }
                }

                // Draw glow
                ctx.beginPath();
                ctx.arc(this.x, this.y, size + 3, 0, Math.PI * 2);
                const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, size + 3);
                gradient.addColorStop(0, color);
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.fill();

                // Draw core
                ctx.beginPath();
                ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.fill();
            }
        }

        // Connection class
        class Connection {
            constructor(node1, node2) {
                this.node1 = node1;
                this.node2 = node2;
                this.flowParticles = [];
            }

            draw() {
                const dx = this.node2.x - this.node1.x;
                const dy = this.node2.y - this.node1.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance > 300) return; // Don't draw very long connections

                // Calculate color based on midpoint distance from center
                const midX = (this.node1.x + this.node2.x) / 2;
                const midY = (this.node1.y + this.node2.y) / 2;
                const centerX = canvas.width / 2;
                const centerY = canvas.height / 2;
                const distFromCenter = Math.sqrt(
                    Math.pow(midX - centerX, 2) + Math.pow(midY - centerY, 2)
                );
                const maxDist = Math.sqrt(Math.pow(canvas.width / 2, 2) + Math.pow(canvas.height / 2, 2));
                const colorRatio = distFromCenter / maxDist;

                let color;
                if (isDark) {
                    if (colorRatio < 0.3) {
                        color = 'rgba(236, 72, 153, 0.3)'; // Pink
                    } else if (colorRatio < 0.6) {
                        color = 'rgba(167, 139, 250, 0.25)'; // Purple
                    } else {
                        color = 'rgba(14, 165, 233, 0.2)'; // Cyan
                    }
                } else {
                    if (colorRatio < 0.3) {
                        color = 'rgba(219, 39, 119, 0.2)';
                    } else if (colorRatio < 0.6) {
                        color = 'rgba(124, 58, 237, 0.15)';
                    } else {
                        color = 'rgba(8, 145, 178, 0.15)';
                    }
                }

                // Draw connection line
                ctx.beginPath();
                ctx.strokeStyle = color;
                ctx.lineWidth = Math.max(0.5, 2 - distance / 150);
                ctx.moveTo(this.node1.x, this.node1.y);
                ctx.lineTo(this.node2.x, this.node2.y);
                ctx.stroke();
            }
        }

        // Data flow particle class
        class FlowParticle {
            constructor(connection) {
                this.connection = connection;
                this.progress = 0;
                this.speed = 0.01 + Math.random() * 0.02;
                this.size = Math.random() * 2 + 1;
            }

            update() {
                this.progress += this.speed;
                return this.progress < 1;
            }

            draw() {
                const x = this.connection.node1.x +
                    (this.connection.node2.x - this.connection.node1.x) * this.progress;
                const y = this.connection.node1.y +
                    (this.connection.node2.y - this.connection.node1.y) * this.progress;

                ctx.beginPath();
                ctx.arc(x, y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.8)' : 'rgba(100, 100, 255, 0.6)';
                ctx.fill();
            }
        }

        // Initialize network
        const initializeNetwork = () => {
            nodes = [];
            connections = [];
            dataFlowParticles = [];

            // Create grid-based nodes with some randomness
            const gridSize = 100;
            const cols = Math.ceil(canvas.width / gridSize);
            const rows = Math.ceil(canvas.height / gridSize);

            for (let i = 0; i < cols; i++) {
                for (let j = 0; j < rows; j++) {
                    if (Math.random() > 0.7) { // 30% chance to place a node
                        const x = i * gridSize + (Math.random() - 0.5) * gridSize * 0.5;
                        const y = j * gridSize + (Math.random() - 0.5) * gridSize * 0.5;
                        nodes.push(new Node(x, y));
                    }
                }
            }

            // Create connections between nearby nodes
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[j].x - nodes[i].x;
                    const dy = nodes[j].y - nodes[i].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 200 && Math.random() > 0.5) {
                        connections.push(new Connection(nodes[i], nodes[j]));
                    }
                }
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Animation loop
        let time = 0;
        const animate = () => {
            time += 1;

            // Clear with theme-appropriate background
            if (isDark) {
                ctx.fillStyle = 'rgba(43, 45, 49, 0.95)'; // Ash gray dark
            } else {
                ctx.fillStyle = 'rgba(197, 199, 202, 0.95)'; // Ash gray light
            }
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Update and draw nodes
            nodes.forEach(node => {
                node.update(time);
                node.draw(time);
            });

            // Draw connections
            connections.forEach(connection => {
                connection.draw();
            });

            // Randomly spawn data flow particles
            if (Math.random() > 0.97 && connections.length > 0) {
                const randomConnection = connections[Math.floor(Math.random() * connections.length)];
                dataFlowParticles.push(new FlowParticle(randomConnection));
            }

            // Update and draw flow particles
            dataFlowParticles = dataFlowParticles.filter(particle => {
                const alive = particle.update();
                if (alive) particle.draw();
                return alive;
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        // Cleanup
        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, [isDark]);

    const bgStyle = isDark
        ? 'linear-gradient(to bottom, #2b2d31, #383a40)' // Ash gray dark gradient
        : 'linear-gradient(to bottom, #c5c7ca, #d4d6d9)'; // Ash gray light gradient

    return (
        <canvas
            ref={canvasRef}
            className="fixed top-0 left-0 w-full h-full -z-10"
            style={{ background: bgStyle }}
        />
    );
}
