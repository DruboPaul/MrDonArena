// Interactive 3D Earth Globe with geospatial data visualization
import { useRef, useMemo, useContext, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line } from '@react-three/drei';
import * as THREE from 'three';

// Sample geospatial data points (latitude, longitude, name)
const dataPoints = [
    { lat: 23.8103, lon: 90.4125, name: 'Dhaka, Bangladesh', type: 'primary' },
    { lat: 40.7128, lon: -74.0060, name: 'New York, USA', type: 'project' },
    { lat: 51.5074, lon: -0.1278, name: 'London, UK', type: 'project' },
    { lat: 35.6762, lon: 139.6503, name: 'Tokyo, Japan', type: 'project' },
    { lat: -33.8688, lon: 151.2093, name: 'Sydney, Australia', type: 'collaboration' },
    { lat: 1.3521, lon: 103.8198, name: 'Singapore', type: 'collaboration' },
];

// Convert lat/lon to 3D coordinates
function latLonToVector3(lat, lon, radius = 2) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);

    return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
    );
}

// Rotating Earth sphere
function Earth({ isDark }) {
    const meshRef = useRef();

    useFrame(() => {
        if (meshRef.current) {
            meshRef.current.rotation.y += 0.001;
        }
    });

    const earthColor = isDark ? '#e5e5e5' : '#f5f5f5';
    const landColor = isDark ? '#ffffff' : '#fafafa';

    return (
        <Sphere ref={meshRef} args={[2, 64, 64]}>
            <meshPhongMaterial
                color={earthColor}
                emissive={landColor}
                emissiveIntensity={0.2}
                shininess={15}
                transparent
                opacity={0.95}
            />
        </Sphere>
    );
}

// Data point markers
function DataMarkers({ isDark }) {
    const markersRef = useRef();

    useFrame(({ clock }) => {
        if (markersRef.current) {
            markersRef.current.rotation.y += 0.001;
        }
    });

    const markerColor = isDark ? '#d1d5db' : '#e5e7eb';

    return (
        <group ref={markersRef}>
            {dataPoints.map((point, index) => {
                const pos = latLonToVector3(point.lat, point.lon, 2.05);
                return (
                    <mesh key={index} position={pos}>
                        <sphereGeometry args={[0.03, 16, 16]} />
                        <meshBasicMaterial color={markerColor} />
                        {/* Pulsing glow effect */}
                        <mesh>
                            <sphereGeometry args={[0.05, 16, 16]} />
                            <meshBasicMaterial
                                color={markerColor}
                                transparent
                                opacity={0.3}
                            />
                        </mesh>
                    </mesh>
                );
            })}
        </group>
    );
}

// Arc connections between points
function ArcConnections({ isDark }) {
    const arcsRef = useRef();

    useFrame(() => {
        if (arcsRef.current) {
            arcsRef.current.rotation.y += 0.001;
        }
    });

    const arcColor = isDark ? '#d1d5db' : '#e5e7eb';

    const arcs = useMemo(() => {
        const arcPairs = [];
        // Connect first point to others
        for (let i = 1; i < Math.min(4, dataPoints.length); i++) {
            arcPairs.push([dataPoints[0], dataPoints[i]]);
        }
        return arcPairs;
    }, []);

    return (
        <group ref={arcsRef}>
            {arcs.map(([start, end], index) => {
                const startPos = latLonToVector3(start.lat, start.lon, 2.05);
                const endPos = latLonToVector3(end.lat, end.lon, 2.05);

                // Create arc curve
                const midPoint = new THREE.Vector3()
                    .addVectors(startPos, endPos)
                    .multiplyScalar(0.5)
                    .normalize()
                    .multiplyScalar(2.5);

                const curve = new THREE.QuadraticBezierCurve3(startPos, midPoint, endPos);
                const points = curve.getPoints(50);

                return (
                    <Line
                        key={index}
                        points={points}
                        color={arcColor}
                        lineWidth={1.5}
                        transparent
                        opacity={0.6}
                    />
                );
            })}
        </group>
    );
}

// Atmosphere glow
function Atmosphere({ isDark }) {
    const glowColor = isDark ? '#e5e5e5' : '#f5f5f5';

    return (
        <Sphere args={[2.15, 64, 64]}>
            <meshBasicMaterial
                color={glowColor}
                transparent
                opacity={0.15}
                side={THREE.BackSide}
            />
        </Sphere>
    );
}

export default function GlobeVisualization() {
    const [isDark, setIsDark] = useState(true);

    useEffect(() => {
        // Check theme from document attribute
        const updateTheme = () => {
            const theme = document.documentElement.getAttribute('data-theme');
            setIsDark(theme === 'dark');
        };

        updateTheme();

        // Watch for theme changes
        const observer = new MutationObserver(updateTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        });

        return () => observer.disconnect();
    }, []);

    return (
        <div className="absolute inset-0 pointer-events-none">
            <Canvas
                camera={{ position: [0, 0, 6], fov: 45 }}
                style={{ background: 'transparent' }}
            >
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <pointLight position={[-10, -10, -10]} intensity={0.5} />

                <Earth isDark={isDark} />
                <DataMarkers isDark={isDark} />
                <ArcConnections isDark={isDark} />
                <Atmosphere isDark={isDark} />

                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    autoRotate
                    autoRotateSpeed={0.5}
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={Math.PI / 1.5}
                />
            </Canvas>
        </div>
    );
}
