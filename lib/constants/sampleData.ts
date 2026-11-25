import type { Resume, Section } from "@/lib/store/types";

export const SAMPLE_RESUME_DATA: Partial<Resume> = {
  name: "Rahul Sharma",
  templateId: "classic",
  sections: [
    {
      id: "personal-1",
      type: "personal",
      title: "Personal Information",
      visible: true,
      order: 0,
      fullName: "Rahul Sharma",
      headline: "Software Developer | B.Tech Computer Science",
      email: "rahul.sharma@email.com",
      phone: "+91 98765 43210",
      location: "Bangalore, Karnataka",
      linkedin: "linkedin.com/in/rahulsharma",
      github: "github.com/rahulsharma",
      portfolio: "rahulsharma.dev",
      otherLinks: [],
    },
    {
      id: "summary-1",
      type: "summary",
      title: "Professional Summary",
      visible: true,
      order: 1,
      content:
        "Motivated Computer Science graduate with strong foundation in data structures, algorithms, and full-stack development. Built scalable web applications using React, Node.js, and PostgreSQL during internships and academic projects. Passionate about clean code, system design, and continuous learning. Seeking a challenging SDE role to contribute to impactful products.",
    },
    {
      id: "education-1",
      type: "education",
      title: "Education",
      visible: true,
      order: 2,
      entries: [
        {
          id: "edu-1",
          institution: "Indian Institute of Technology, Delhi",
          degree: "B.Tech",
          field: "Computer Science and Engineering",
          startDate: "2020-07",
          endDate: "2024-05",
          cgpa: "8.7",
          percentage: "",
          useCgpa: true,
          location: "New Delhi, India",
          coursework:
            "Data Structures & Algorithms, Operating Systems, Database Systems, Computer Networks, Machine Learning, Web Development",
          honors: "Dean's List (2021-2023), Merit Scholarship Recipient",
        },
        {
          id: "edu-2",
          institution: "Delhi Public School, R.K. Puram",
          degree: "Class XII",
          field: "Science (PCM)",
          startDate: "2018-04",
          endDate: "2020-03",
          cgpa: "",
          percentage: "94.2%",
          useCgpa: false,
          location: "New Delhi, India",
          coursework: "Physics, Chemistry, Mathematics, Computer Science",
          honors: "School Topper in Computer Science, NTSE Scholar",
        },
      ],
    },
    {
      id: "experience-1",
      type: "experience",
      title: "Experience",
      visible: true,
      order: 3,
      entries: [
        {
          id: "exp-1",
          role: "Software Development Intern",
          company: "Microsoft India",
          location: "Hyderabad, Telangana (Remote)",
          startDate: "2023-05",
          endDate: "2023-07",
          isPresent: false,
          bullets: [
            "Developed internal dashboard using React and TypeScript, reducing manual reporting time by 40%",
            "Implemented RESTful APIs with Node.js and Express, integrating with Azure Cosmos DB for 10K+ daily requests",
            "Collaborated with 5-member team using Agile methodology, participated in code reviews and sprint planning",
            "Wrote unit tests achieving 85% coverage, improved CI/CD pipeline reducing deployment time by 30%",
          ],
        },
        {
          id: "exp-2",
          role: "Full Stack Developer Intern",
          company: "Zomato",
          location: "Gurugram, Haryana",
          startDate: "2022-12",
          endDate: "2023-02",
          isPresent: false,
          bullets: [
            "Built restaurant recommendation feature using collaborative filtering, improving click-through rate by 15%",
            "Optimized database queries reducing API response time from 800ms to 200ms",
            "Migrated legacy jQuery components to React, improving maintainability and reducing bundle size by 25%",
          ],
        },
      ],
    },
    {
      id: "projects-1",
      type: "projects",
      title: "Projects",
      visible: true,
      order: 4,
      entries: [
        {
          id: "proj-1",
          name: "TaskFlow - Project Management Tool",
          techStack: ["React", "Node.js", "PostgreSQL", "TypeScript", "Tailwind CSS", "Socket.io"],
          link: "github.com/rahulsharma/taskflow",
          startDate: "2023-08",
          endDate: "2023-10",
          bullets: [
            "Built real-time collaborative task management app with Kanban boards, supporting 50+ concurrent users",
            "Implemented WebSocket-based live updates for task assignments, comments, and status changes",
            "Designed REST API with JWT authentication, role-based access control, and rate limiting",
            "Deployed on Vercel (frontend) and Railway (backend) with PostgreSQL database",
          ],
        },
        {
          id: "proj-2",
          name: "CampusConnect - Student Community Platform",
          techStack: ["Next.js", "Prisma", "PostgreSQL", "NextAuth.js", "Tailwind CSS"],
          link: "github.com/rahulsharma/campusconnect",
          startDate: "2022-11",
          endDate: "2023-01",
          bullets: [
            "Developed full-stack platform for 5000+ students to share resources, events, and opportunities",
            "Implemented real-time chat and notifications using Server-Sent Events (SSE)",
            "Built admin dashboard with analytics, content moderation, and user management features",
            "Achieved 95+ Lighthouse performance score with optimized images and code splitting",
          ],
        },
      ],
    },
    {
      id: "skills-1",
      type: "skills",
      title: "Skills",
      visible: true,
      order: 5,
      groups: [
        {
          id: "skills-lang",
          name: "Languages",
          skills: ["JavaScript", "TypeScript", "Python", "Java", "C++", "SQL"],
        },
        {
          id: "skills-frameworks",
          name: "Frameworks & Libraries",
          skills: ["React", "Next.js", "Node.js", "Express", "Tailwind CSS", "Prisma"],
        },
        {
          id: "skills-tools",
          name: "Tools & Platforms",
          skills: ["Git", "Docker", "AWS", "Vercel", "PostgreSQL", "MongoDB", "Redis", "CI/CD"],
        },
        {
          id: "skills-soft",
          name: "Soft Skills",
          skills: ["Problem Solving", "Team Collaboration", "Communication", "Agile/Scrum", "Time Management"],
        },
      ],
    },
    {
      id: "certifications-1",
      type: "certifications",
      title: "Certifications",
      visible: true,
      order: 6,
      entries: [
        {
          id: "cert-1",
          name: "AWS Certified Cloud Practitioner",
          issuer: "Amazon Web Services",
          date: "2023-06",
          link: "credly.com/badges/aws-cloud-practitioner",
        },
        {
          id: "cert-2",
          name: "Meta Front-End Developer Professional Certificate",
          issuer: "Coursera / Meta",
          date: "2023-03",
          link: "coursera.org/verify/meta-frontend",
        },
        {
          id: "cert-3",
          name: "Data Structures and Algorithms Specialization",
          issuer: "UC San Diego / Coursera",
          date: "2022-09",
          link: "coursera.org/verify/dsa-specialization",
        },
      ],
    },
    {
      id: "achievements-1",
      type: "achievements",
      title: "Achievements & Hackathons",
      visible: true,
      order: 7,
      entries: [
        {
          id: "ach-1",
          title: "Winner - Smart India Hackathon 2023",
          description:
            "Built an AI-powered crop disease detection system for farmers using TensorFlow and React Native. Team of 4, competed among 10,000+ participants.",
          date: "2023-08",
        },
        {
          id: "ach-2",
          title: "Finalist - Google Solution Challenge 2023",
          description:
            "Developed a mental health support platform connecting students with peer counselors. Used Firebase, Flutter, and Cloud Functions.",
          date: "2023-04",
        },
        {
          id: "ach-3",
          title: "CodeChef 3-Star Rating",
          description: "Consistent competitive programming performer with 1800+ rating. Solved 300+ algorithmic problems.",
          date: "2023-12",
        },
      ],
    },
    {
      id: "languages-1",
      type: "languages",
      title: "Languages",
      visible: true,
      order: 8,
      entries: [
        { id: "lang-1", language: "English", proficiency: "Professional Working Proficiency" },
        { id: "lang-2", language: "Hindi", proficiency: "Native" },
        { id: "lang-3", language: "Kannada", proficiency: "Conversational" },
      ],
    },
    {
      id: "extracurriculars-1",
      type: "extracurriculars",
      title: "Extracurriculars",
      visible: true,
      order: 9,
      entries: [
        {
          id: "extra-1",
          role: "Technical Lead",
          organization: "IIT Delhi Coding Club",
          startDate: "2022-01",
          endDate: "2023-12",
          description:
            "Led 50+ member team organizing coding competitions, workshops, and hackathons. Mentored 20+ juniors in competitive programming and web development.",
        },
        {
          id: "extra-2",
          role: "Volunteer",
          organization: "Teach For India",
          startDate: "2021-07",
          endDate: "2022-06",
          description:
            "Taught basic programming and digital literacy to underprivileged students (ages 12-15) in weekend workshops.",
        },
      ],
    },
  ],
};

export function createSampleData(resume: Resume): Partial<Resume> {
  // Generate new IDs for all sections and entries to avoid conflicts
  const generateId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);

  const mapSection = (section: Section): Section => {
    const newSection = { ...section, id: generateId() } as Section;

    // Check for entries property (exists on most sections except skills)
    if ("entries" in newSection && Array.isArray(newSection.entries)) {
      const entriesWithIds = newSection.entries.map((entry) => ({
        ...entry,
        id: generateId(),
      }));
      // Use Object.assign to avoid explicit any
      Object.assign(newSection, { entries: entriesWithIds });
    }

    // Check for groups property (exists on skills section)
    if ("groups" in newSection && Array.isArray(newSection.groups)) {
      const groupsWithIds = newSection.groups.map((group) => ({
        ...group,
        id: generateId(),
      }));
      Object.assign(newSection, { groups: groupsWithIds });
    }

    return newSection;
  };

  return {
    ...SAMPLE_RESUME_DATA,
    id: resume.id,
    createdAt: resume.createdAt,
    updatedAt: new Date().toISOString(),
    sections: SAMPLE_RESUME_DATA.sections?.map(mapSection) || [],
  };
}