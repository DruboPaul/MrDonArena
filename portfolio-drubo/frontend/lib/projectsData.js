// ============================================================
// MASTER PROJECT DATA — Single Source of Truth
// ============================================================
// All projects with screenshots, live links, and GitHub URLs.
// Used by both the homepage Projects section and the /projects page.
//
// SCREENSHOT FILES GO IN: /public/projects/
// Naming: lowercase-kebab-case.png (e.g., sar-water-explorer.png)
//
// TO ADD A NEW PROJECT:
//   1. Take a screenshot and save it to /public/projects/
//   2. Add a new entry to the appropriate category below
// ============================================================

// Gradient colors for project cards (fallback when no screenshot)
export const gradients = [
    'from-purple-600 via-purple-500 to-pink-500',
    'from-orange-500 via-red-500 to-pink-500',
    'from-slate-600 via-slate-700 to-slate-800',
    'from-green-500 via-emerald-500 to-teal-500',
    'from-blue-500 via-indigo-500 to-purple-500',
    'from-yellow-500 via-amber-500 to-orange-500',
    'from-cyan-500 via-blue-500 to-indigo-500',
    'from-rose-500 via-pink-500 to-fuchsia-500',
    'from-emerald-600 via-green-500 to-lime-500',
    'from-violet-600 via-purple-500 to-indigo-500',
];

// Category definitions for filtering
export const categories = [
    { id: 'all', label: 'All Projects', icon: '🎯' },
    { id: 'geospatial', label: 'Geospatial & GIS', icon: '🌍' },
    { id: 'ai-ml', label: 'AI & Machine Learning', icon: '🤖' },
    { id: 'data-engineering', label: 'Data Engineering', icon: '⚙️' },
    { id: 'web-app', label: 'Web & Software', icon: '💻' },
    { id: 'research', label: 'Research', icon: '🔬' },
];

// ============================================================
// ALL PROJECTS
// ============================================================
export const allProjects = [
    // ── Engineering Projects (Featured) ──────────────────────
    {
        id: 11,
        title: 'DroughtLens',
        description: 'Spatiotemporal analytical framework to quantify ecosystem drought resilience using multi-source satellite observations. Features automated resilience metrics like NDVI Recovery Rate and Rainfall-NDVI decoupling analysis across global biomes.',
        technologies: ['Google Earth Engine', 'Python', 'Sentinel', 'CHIRPS', 'ERA5-Land'],
        gradient: gradients[0],
        thumbnail: '👁️',
        coverImage: '/projects/droughtlens.png',
        projectUrl: 'https://my-project-001-470308.projects.earthengine.app/view/droughtlens',
        githubUrl: 'https://github.com/DruboPaul/DroughtLens',
        category: 'geospatial',
        featured: true,
    },
    // ── Geospatial & GIS ──────────────────────────────────────
    {
        id: 1,
        title: 'SAR Surface Water Explorer',
        description: 'Interactive GEE web application for monitoring surface water dynamics across Bangladesh using Sentinel-1 SAR data. Features automated flood mapping, change detection, monthly/seasonal/interannual analysis, and GeoTIFF export.',
        technologies: ['Google Earth Engine', 'JavaScript', 'SAR Processing', 'Remote Sensing'],
        gradient: gradients[3],
        thumbnail: '🌊',
        coverImage: '/projects/sar-water-explorer.png',
        projectUrl: 'https://my-project-001-470308.projects.earthengine.app/view/sar-surface-water-explorer',
        githubUrl: '#',
        category: 'geospatial',
        featured: true,
    },
    {
        id: 2,
        title: 'GeoTerrain 3D',
        description: 'Commercial-grade R Shiny suite for interactive 3D rendering of topographic surveys and buildings. Features automated CSV-to-DEM conversion via IDW and Kriging interpolation, real-time contour generation, and cloud deployment.',
        technologies: ['R Shiny', 'terra', 'gstat', 'Leaflet', 'Kriging'],
        gradient: gradients[1],
        thumbnail: '🏔️',
        coverImage: '/projects/geoterrain-3d.png',
        projectUrl: 'https://drubopaul.shinyapps.io/geoterrain_app/',
        githubUrl: 'https://github.com/DruboPaul/GeoTerrain',
        category: 'geospatial',
        featured: true,
    },
    {
        id: 3,
        title: 'VectorMatrix',
        description: 'Desktop GIS utility suite for automated vector data cleaning and topological validation. Streamlines complex GIS workflows with basemap support, layer management, and batch processing.',
        technologies: ['Python', 'GeoPandas', 'PyQt', 'ArcPy'],
        gradient: gradients[4],
        thumbnail: '🛠️',
        coverImage: '/projects/vectormatrix.png',
        projectUrl: '#',
        githubUrl: 'https://github.com/DruboPaul/vector-matrix',
        category: 'geospatial',
        featured: true,
    },

    // ── AI & Machine Learning ─────────────────────────────────
    {
        id: 4,
        title: 'ML Weather Predictor',
        description: 'Machine learning framework for multi-city weather forecasting using Random Forest, trained on 1M+ meteorological records. Features interactive geospatial impact dashboard with Folium and Gradio, spatial clustering, and confidence interval visualization.',
        technologies: ['Python', 'Scikit-learn', 'Gradio', 'Folium'],
        gradient: gradients[6],
        thumbnail: '🌤️',
        coverImage: '/projects/ml-weather-predictor.png',
        projectUrl: 'https://huggingface.co/spaces/DruboPaul/ML-Weather-Predictor',
        githubUrl: 'https://github.com/DruboPaul/ML-Weather-Predictor',
        category: 'ai-ml',
        featured: true,
    },
    {
        id: 5,
        title: 'SurveyScriber',
        description: 'Cross-platform web application for automated handwritten survey form digitization. Integrates multiple OCR engines (PaddleOCR, Google Vision AI, Azure Cognitive Services) with NLP-based text analysis pipeline.',
        technologies: ['Tauri', 'React', 'Python', 'PaddleOCR', 'Google Vision AI'],
        gradient: gradients[0],
        thumbnail: '📝',
        coverImage: '/projects/surveyscriber.png',
        projectUrl: 'https://surveyscriber.netlify.app/',
        githubUrl: 'https://github.com/DruboPaul/surveyscriber-code',
        category: 'ai-ml',
        featured: true,
    },

    // ── Data Engineering ──────────────────────────────────────
    {
        id: 6,
        title: 'SmartSales AI',
        description: 'AI-powered retail analytics platform with LLM-driven insights. Scalable ETL pipeline processing 10k+ daily transactions into BigQuery with Apache Airflow orchestration, Star-Schema warehouse modeling, and anomaly detection.',
        technologies: ['BigQuery', 'Airflow', 'LangChain', 'Streamlit', 'Python'],
        gradient: gradients[2],
        thumbnail: '📊',
        coverImage: '/projects/smartsales-ai.png',
        projectUrl: 'https://smartsales-ai-eb4xaaapp2jeybqdplq3pz5.streamlit.app/',
        githubUrl: 'https://github.com/DruboPaul/SmartSales-AI',
        category: 'data-engineering',
        featured: true,
    },
    {
        id: 7,
        title: 'SmartInventory AI',
        description: 'Real-time serverless inventory monitoring system using GCP Pub/Sub and Cloud Functions. Features sub-second alerting, RAG-based natural language querying, and instant Telegram notifications for critical stock levels.',
        technologies: ['GCP Pub/Sub', 'Cloud Functions', 'RAG', 'Telegram API'],
        gradient: gradients[5],
        thumbnail: '⚡',
        coverImage: '/projects/smartinventory-ai.png',
        projectUrl: 'https://huggingface.co/spaces/DruboPaul/SmartInventory-AI',
        githubUrl: 'https://github.com/DruboPaul/SmartInventory-AI',
        category: 'data-engineering',
        featured: true,
    },

    // ── Research Projects ─────────────────────────────────────
    {
        id: 8,
        title: 'MangroveHealth-DL',
        description: 'Hybrid CNN-LSTM framework for spatiotemporal prediction of mangrove health dynamics in coastal Bangladesh. Integrates multi-source satellite data (Sentinel-1, Sentinel-2, ERA5) with Explainable AI (SHAP) and Monte Carlo Dropout uncertainty.',
        technologies: ['PyTorch', 'CNN-LSTM', 'Google Earth Engine', 'SHAP'],
        gradient: gradients[9],
        thumbnail: '🌿',
        coverImage: '',
        projectUrl: '#',
        githubUrl: '#',
        category: 'research',
        featured: false,
    },
    {
        id: 9,
        title: 'LandslideRisk-CHT',
        description: 'Hybrid ML-DL framework for multi-temporal 3D landslide susceptibility mapping in Chittagong Hill Tracts. Combines Random Forest/XGBoost with CNN-LSTM for dynamic hazard zonation, validated against 2017 Rangamati disaster.',
        technologies: ['XGBoost', 'CNN-LSTM', 'PyVista', 'Plotly'],
        gradient: gradients[1],
        thumbnail: '⛰️',
        coverImage: '',
        projectUrl: '#',
        githubUrl: '#',
        category: 'research',
        featured: false,
    },
    {
        id: 10,
        title: 'GeoUrbanHealth',
        description: 'Scalable framework for satellite-based urban environmental health assessment. Features Multi-Dimensional Urban Health Index (MUHI), NSGA-II optimization for sustainable urban redesign, and SDG alignment scoring (SDG 11, 13, 15).',
        technologies: ['Python', 'Satellite Fusion', 'NSGA-II', 'SDG Analytics'],
        gradient: gradients[7],
        thumbnail: '🏙️',
        coverImage: '',
        projectUrl: '#',
        githubUrl: '#',
        category: 'research',
        featured: false,
    },
];

// Helper: Get featured projects (for homepage)
export const getFeaturedProjects = () => allProjects.filter(p => p.featured);

// Helper: Get projects by category
export const getProjectsByCategory = (categoryId) => {
    if (categoryId === 'all') return allProjects;
    return allProjects.filter(p => p.category === categoryId);
};
