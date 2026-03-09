// Content Hook - Fetch and use content from admin panel
import useSWR from 'swr'

const fetcher = (url) => fetch(url).then(r => r.json()).catch(() => ({}))

// Default content (fallback if API fails)
const defaultContent = {
    hero: {
        title: "Hi, I'm Drubo Paul",
        subtitle: "Geospatial Data Scientist",
        description: "Building Intelligent Spatial Systems & Scalable GIS Applications",
        button1_text: "View CV",
        button2_text: "View My Work",
        background_color: "#071027",
        background_image: "",
        text_color: "#ffffff"
    },
    about: {
        title: "About me",
        bio: "I am a Geospatial Data Scientist specializing in spatial analytics, remote sensing, and intelligent geospatial system development. I currently work as a GIS Analyst at the Institute of Water Modelling (IWM) in Dhaka, Bangladesh, contributing to flood monitoring, environmental assessment, and decision-support workflows.\n\nI combine advanced geospatial analysis with application development skills to build scalable GIS platforms and data-driven spatial solutions. My expertise spans ArcGIS, satellite image processing, Python-based geoprocessing, and interactive geospatial application deployment.\n\nI am passionate about transforming complex spatial datasets into practical, real-world solutions that support infrastructure planning, environmental sustainability, and operational decision-making.",
        background_color: "#071027",
        background_image: "",
        text_color: "#ffffff"
    },
    skills: {
        title: "Skills & Technologies",
        rotation_speed: 3000,
        skills_list: [
            { name: "Python", icon: "🐍", level: 90, category: "Languages" },
            { name: "JavaScript", icon: "⚡", level: 85, category: "Languages" },
            { name: "GIS/Remote Sensing", icon: "🌍", level: 95, category: "Specialization" },
            { name: "Machine Learning", icon: "🤖", level: 80, category: "Data Science" },
            { name: "React/Next.js", icon: "⚛️", level: 85, category: "Frontend" },
            { name: "FastAPI/Django", icon: "🚀", level: 88, category: "Backend" }
        ],
        background_color: "#071027",
        text_color: "#ffffff"
    },
    experience: {
        title: "Education & Experience",
        jobs: [
            {
                id: "1",
                type: "work",
                company: "Institute of Water Modelling",
                role: "GIS Analyst",
                period: "2023 – Present",
                description: "Geospatial analysis, remote sensing, and web application development for water resources management projects.",
                location: "Dhaka, Bangladesh"
            },
            {
                id: "2",
                type: "education",
                company: "University of Chittagong",
                role: "Master's of Science in Forestry",
                period: "2021 – 2022",
                description: ["CGPA: 3.73", "Specialized in Forest Resource Management", "Research focus on Remote Sensing applications"],
                location: ""
            },
            {
                id: "3",
                type: "education",
                company: "University of Chittagong",
                role: "Bachelor's of Science in Forestry",
                period: "2018 – 2021",
                description: ["CGPA: 3.68", "Foundation in Forestry Sciences", "Introduction to GIS and Remote Sensing"],
                location: ""
            }
        ],
        background_color: "#071027",
        text_color: "#ffffff"
    },
    contact: {
        title: "Get In Touch",
        subtitle: "Have a project in mind? Let's talk!",
        email: "pdrubo064@gmail.com",
        phone: "",
        github: "https://github.com/drubo",
        linkedin: "https://linkedin.com/in/drubo",
        location: "Dhaka, Bangladesh",
        background_color: "#071027",
        text_color: "#ffffff",
        copyright_text: "© 2026 Drubo Paul. Designed & Developed by Me."
    },
    navigation: {
        logo_text: "Drubo",
        nav_items: ["About", "Skills", "Experience", "Projects", "Contact"]
    }
}

export function useContent() {
    const { data, error, mutate } = useSWR('/api/proxy/content', fetcher, {
        refreshInterval: 0, // Don't auto-refresh
        revalidateOnFocus: false,
        fallbackData: defaultContent
    })

    return {
        content: data || defaultContent,
        isLoading: !error && !data,
        isError: error,
        refresh: mutate
    }
}

export function useSectionContent(section) {
    const { content, isLoading, isError } = useContent()
    return {
        data: content[section] || defaultContent[section] || {},
        isLoading,
        isError
    }
}

export default useContent
