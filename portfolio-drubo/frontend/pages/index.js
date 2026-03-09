// Modern portfolio homepage
import dynamic from 'next/dynamic';

const Navigation = dynamic(() => import('../components/Navigation'), { ssr: false });
const Hero = dynamic(() => import('../components/Hero'), { ssr: false });
const About = dynamic(() => import('../components/About'), { ssr: false });
const Skills = dynamic(() => import('../components/Skills'), { ssr: false });
const Projects = dynamic(() => import('../components/Projects'), { ssr: false });
const Experience = dynamic(() => import('../components/Experience'), { ssr: false });
const Research = dynamic(() => import('../components/Research'), { ssr: false });
const FooterContact = dynamic(() => import('../components/FooterContact'), { ssr: false });

export async function getServerSideProps() {
  return { props: {} }
}

export default function Home() {
  return (
    <div className="relative min-h-screen bg-white" style={{ overflowX: 'clip' }}>
      {/* Navigation */}
      <Navigation />

      {/* All sections */}
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Research />
        <FooterContact />
      </main>
    </div>
  );
}
