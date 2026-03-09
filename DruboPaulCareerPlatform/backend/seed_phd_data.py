"""
Seed PhD Application Data from File Transfer folder.
Imports all PhD opportunities extracted from screenshots and phd.rtf.
Assigns to user: pdrubo064@gmail.com
"""
import sys
sys.path.insert(0, '.')

from sqlmodel import Session, select
from app.db.session import engine
from app.models.models import User
from app.models.academic import University
from app.models.academic import Professor

def seed():
    with Session(engine) as session:
        # Find the super admin user
        user = session.exec(select(User).where(User.email == "drubo.paul.research@gmail.com")).first()
        if not user:
            print("❌ User drubo.paul.research@gmail.com not found!")
            return
        
        print(f"✅ Found user: {user.email} (ID: {user.id})")
        
        # Check existing count
        existing = session.exec(select(University).where(University.user_id == user.id)).all()
        print(f"📊 Existing universities: {len(existing)}")
        
        universities_data = [
            # 1. UNSW - Ecosystem Drought Research (your priority application)
            {
                "name": "UNSW Sydney",
                "country": "Australia",
                "website": "https://lnkd.in/gjSECWvW",
                "application_deadline": "2026-03-31",
                "status": "In Progress",
                "ranking": "QS Top 50",
                "requirements": "Master's degree, Research proposal, IELTS/TOEFL, Strong background in ecology/climate science",
                "notes": "🎯 PRIMARY TARGET - PhD: Analysing ecosystem drought responses using multiple lines of evidence. Uses carbon/water flux measurements, remote sensing, dynamic vegetation models. Scientia PhD Scholarship available.",
                "professors": [
                    {"name": "Dr. Clare Stephens", "email": "", "research_area": "Ecosystem drought responses", "project_topic": "Drought-vegetation analysis", "status": "To Contact"},
                    {"name": "Dr. Anna Ukkola", "email": "", "research_area": "Carbon/water flux", "project_topic": "Climate-ecosystem modelling", "status": "To Contact"},
                    {"name": "A/Prof Yi Liu", "email": "", "research_area": "Remote sensing & vegetation", "project_topic": "Dynamic vegetation models", "status": "To Contact"},
                ]
            },
            # 2. University of Vienna - GeoAI & Disaster Risk
            {
                "name": "University of Vienna",
                "country": "Austria",
                "website": "https://lnkd.in/dE3UXz4w",
                "application_deadline": "2026-02-16",
                "status": "Deadline Passed",
                "ranking": "Top 200",
                "requirements": "Spatial Data Science, GeoAI background, Python/R skills",
                "notes": "Project #STRENGTH: Strengthening Resilience and Preparedness to Prevent and React to Emerging Socio-Natural Hazards. PhD (PraeDoc) at GeoAI/disaster risk interface.",
                "professors": [
                    {"name": "Prof. Krzysztof Janowicz", "email": "krzysztof.janowicz@univie.ac.at", "research_area": "GeoAI, Spatial Data Science", "project_topic": "Disaster risk & resilience", "status": "Open"},
                ]
            },
            # 3. Lancaster University - Soil in Construction
            {
                "name": "Lancaster University",
                "country": "UK",
                "website": "https://lnkd.in/ecXF577r",
                "application_deadline": "2026-02-06",
                "status": "Deadline Passed",
                "ranking": "Top 150",
                "requirements": "Engineering/Environmental Science background, EPSRC-supported (UK/Home students)",
                "notes": "3.5-year EPSRC PhD: Building Circular Futures for Soil in Construction. Reduce soil disturbance, enhance reuse, prevent landfill losses. Industry partner: Nexus ReGen.",
                "professors": [
                    {"name": "Prof. Jessica Davies", "email": "jess.davies@lancaster.ac.uk", "research_area": "Sustainability, Soil Science", "project_topic": "Circular economy for construction soil", "status": "Open"},
                ]
            },
            # 4. University of Melbourne - HCI for Social Impact
            {
                "name": "University of Melbourne",
                "country": "Australia",
                "website": "https://annamfang.com",
                "application_deadline": "2026-06-30",
                "status": "Not Started",
                "ranking": "QS #14",
                "requirements": "Research background in HCI, mental health, social well-being, or related",
                "notes": "2+ fully funded PhDs in HCI for social impact. Topics: mental health, social well-being, tech-facilitated abuse, marginalized people, identity & culture. School of Computing & Information Systems.",
                "professors": [
                    {"name": "Dr. Anna M. Fang", "email": "", "research_area": "HCI, Social Impact", "project_topic": "HCI for marginalized communities", "status": "To Contact"},
                ]
            },
            # 5. Adelaide University - Multi-Omics
            {
                "name": "Adelaide University",
                "country": "Australia",
                "website": "https://www.adelaide.edu.au",
                "application_deadline": "2026-06-30",
                "status": "Not Started",
                "ranking": "Top 100",
                "requirements": "Bioinformatics, computational biology, R/Python, cloud computing skills",
                "notes": "Adelaide University Research Scholarship (AURS). Multi-omics analysis (genomics, proteomics, metabolomes, epigenomes) from UK Biobank & All of Us. Stipend up to 3.5 years + tuition waiver + OSHC + relocation.",
                "professors": [
                    {"name": "Dr. Azmeraw Amare", "email": "azmeraw.amare@adelaide.com", "research_area": "Multi-omics, Complex Health", "project_topic": "Integrated multi-omics analysis", "status": "Open"},
                ]
            },
            # 6. University of Wyoming - Forest Ecology
            {
                "name": "University of Wyoming",
                "country": "USA",
                "website": "https://forestgeo.si.edu",
                "application_deadline": "2026-03-01",
                "status": "Not Started",
                "ranking": "R1 University",
                "requirements": "MS in Forestry/Ecology/Botany, tree-ring experience, R statistical skills, field work ability",
                "notes": "PhD Assistantship in Forest Ecology. Forest Forensics & Dendroecology Lab. Tree-ring & wood anatomy, ForestGEO plots in Grand Teton National Park. $29,000/yr stipend + tuition + health insurance. Start May/Jun 2026.",
                "professors": [
                    {"name": "Dr. S. Germain", "email": "sgermain@uwyo.edu", "research_area": "Forest Ecology, Dendroecology", "project_topic": "Forest productivity via tree-ring analysis", "status": "Open"},
                ]
            },
            # 7. University of Kentucky - Entomology (MS)
            {
                "name": "University of Kentucky",
                "country": "USA",
                "website": "https://entomology.ca.uky.edu",
                "application_deadline": "2026-03-02",
                "status": "Not Started",
                "ranking": "Top 150",
                "requirements": "Interest in IPM, crop production, field research experience",
                "notes": "MS Graduate Research Assistantship: Integrated Pest Management in Fruit & Vegetable Crops. Competitive stipend, tuition, health insurance. Start Aug 2026. Extension-oriented research.",
                "professors": [
                    {"name": "Dr. Julie Peterson", "email": "julie.peterson@uky.edu", "research_area": "Agroecosystems Entomology", "project_topic": "IPM in specialty crops", "status": "Open"},
                ]
            },
            # 8. University of Florida - Climate Resilience
            {
                "name": "University of Florida",
                "country": "USA",
                "website": "https://nassernajibi.github.io/lab",
                "application_deadline": "2026-12-31",
                "status": "Not Started",
                "ranking": "Top 30 Public",
                "requirements": "Python/Julia/R, statistical analysis, extreme weather events, computational engineering, BS/MS in engineering/env science",
                "notes": "ABE Pathfinder PhD Fellowship. Climate Resilience Lab. Bayesian network models, stochastic multi-hazard simulators. Focus on infrastructure disruption from extreme weather. Rolling deadline - reviewed immediately.",
                "professors": [
                    {"name": "Dr. Nasser Najibi", "email": "nnajibi@ufl.edu", "research_area": "Climate Resilience, Infrastructure", "project_topic": "Extreme weather & infrastructure networks", "status": "Open"},
                ]
            },
            # 9. UNLV - Civil/Structural Engineering
            {
                "name": "University of Nevada Las Vegas (UNLV)",
                "country": "USA",
                "website": "https://www.unlv.edu/degree/phd-civil-environmental-engineering",
                "application_deadline": "2026-03-01",
                "status": "Not Started",
                "ranking": "R1 University",
                "requirements": "BS/MS in Civil Engineering, GRE required, English proficiency required, MATLAB/Python preferred",
                "notes": "PhD in Water/Wastewater Treatment & Structural Systems. Graduate Teaching Assistantship for 2 years. Fall 2026 start. 4-5 year program.",
                "professors": [
                    {"name": "Dr. Shoma Kitayama", "email": "", "research_area": "Structural Engineering", "project_topic": "Water/structural systems", "status": "To Contact"},
                    {"name": "Dr. Jacimaria Batista", "email": "", "research_area": "Water/Wastewater Systems", "project_topic": "Water treatment engineering", "status": "To Contact"},
                ]
            },
            # 10. Medical University of Graz - TRPC Channels
            {
                "name": "Medical University of Graz",
                "country": "Austria",
                "website": "https://phd-recruiting.medunigraz.at",
                "application_deadline": "2026-03-22",
                "status": "Not Started",
                "ranking": "Top Medical",
                "requirements": "Background in computational biology, molecular dynamics simulation",
                "notes": "CAMDgraz Lab - 2 PhD positions. #1: Molecular modelling of TRPC channels. #2: Cholesterol binding on SK3 K+ channels. Start Oct 2026. Uses deep-learning structure algorithms, MD simulations.",
                "professors": [
                    {"name": "Dr. Pedro Murcia", "email": "pedro.murcia@medunigraz.at", "research_area": "Computer-Aided Molecular Design", "project_topic": "Ion channel molecular dynamics", "status": "Open"},
                ]
            },
            # 11. University College Dublin - Bovine TB
            {
                "name": "University College Dublin (UCD)",
                "country": "Ireland",
                "website": "https://www.ucd.ie",
                "application_deadline": "2026-06-30",
                "status": "Not Started",
                "ranking": "Top 1% globally",
                "requirements": "2:1 honours degree minimum, Master's desirable, R/Python, statistical modelling, biological sciences background",
                "notes": "4-year PhD: Individual bovine variation in transmission & diagnosis of Mycobacterium bovis. €25,000/yr stipend + tuition + training. Start Sep 2026. Interdisciplinary: veterinary medicine + statistics.",
                "professors": [
                    {"name": "Dr. Miriam Casey", "email": "miriam.casey@ucd.ie", "research_area": "Veterinary Medicine, TB", "project_topic": "Bovine TB transmission modelling", "status": "Open"},
                    {"name": "Dr. Michael Fop", "email": "", "research_area": "Mathematics & Statistics", "project_topic": "Statistical modelling of disease", "status": "To Contact"},
                ]
            },
            # 12. Nanyang Technological University - AI Drug Discovery
            {
                "name": "Nanyang Technological University (NTU)",
                "country": "Singapore",
                "website": "https://www.ntu.edu.sg",
                "application_deadline": "2026-06-30",
                "status": "Not Started",
                "ranking": "QS #15",
                "requirements": "ML/Deep Learning proficiency, Python, LLM knowledge, background in CS/Math/Physics/Biomedical/Biology",
                "notes": "Fully Funded PhD (Fall 2026): AI for Drug Discovery & Multi-Modal LLMs for Biomedical Science. Unique AI + wet lab integration. Translational research from computation to real drug development.",
                "professors": [
                    {"name": "Asst Prof. Alvin Chan", "email": "guoweialvin.chan@ntu.edu.sg", "research_area": "AI, Drug Discovery, LLMs", "project_topic": "AI-driven biomedical therapeutics", "status": "Open"},
                ]
            },
        ]
        
        added = 0
        for uni_data in universities_data:
            profs_data = uni_data.pop("professors", [])
            
            # Check if already exists
            existing_uni = session.exec(
                select(University).where(
                    University.user_id == user.id,
                    University.name == uni_data["name"]
                )
            ).first()
            
            if existing_uni:
                print(f"⏭️  Skipping (already exists): {uni_data['name']}")
                continue
            
            uni = University(**uni_data, user_id=user.id)
            session.add(uni)
            session.commit()
            session.refresh(uni)
            
            for prof_data in profs_data:
                prof_data.pop("university_id", None)
                prof = Professor(**prof_data, university_id=uni.id)
                session.add(prof)
            
            session.commit()
            added += 1
            print(f"✅ Added: {uni_data['name']} ({len(profs_data)} professors)")
        
        # Final count
        total = session.exec(select(University).where(University.user_id == user.id)).all()
        print(f"\n🎓 Total universities in database: {len(total)}")
        print(f"📥 Newly added: {added}")

if __name__ == "__main__":
    seed()
