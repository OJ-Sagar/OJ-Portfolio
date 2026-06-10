import { useState, useEffect, useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import './App.css';

// ==================== CONSTELLATION BACKGROUND ====================
const ConstellationBackground = () => {
    const canvasRef = useRef(null);
    const mouseRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationId;
        let particles = [];
        const connectionDistance = 150;
        const mouseDistance = 200;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const particleCount = Math.min(80, Math.floor(window.innerWidth / 20));
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.2,
            });
        }

        const handleMouseMove = (e) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener('mousemove', handleMouseMove);

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 212, 255, ${p.opacity})`;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[j].x - p.x;
                    const dy = particles[j].y - p.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < connectionDistance) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(0, 212, 255, ${0.15 * (1 - dist / connectionDistance)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }

                const mdx = mouseRef.current.x - p.x;
                const mdy = mouseRef.current.y - p.y;
                const mDist = Math.sqrt(mdx * mdx + mdy * mdy);

                if (mDist < mouseDistance) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouseRef.current.x, mouseRef.current.y);
                    ctx.strokeStyle = `rgba(0, 212, 255, ${0.2 * (1 - mDist / mouseDistance)})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            });

            animationId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    return <canvas ref={canvasRef} id="constellation-canvas" />;
};

// ==================== FLOATING PARTICLES ====================
const FloatingParticles = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationId;
        let particles = [];

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        for (let i = 0; i < 30; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1.5 + 0.5,
                speedY: Math.random() * 0.2 + 0.05,
                speedX: (Math.random() - 0.5) * 0.1,
                opacity: Math.random() * 0.3 + 0.1,
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                p.y -= p.speedY;
                p.x += p.speedX;

                if (p.y < -10) {
                    p.y = canvas.height + 10;
                    p.x = Math.random() * canvas.width;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 212, 255, ${p.opacity})`;
                ctx.fill();
            });

            animationId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return <canvas ref={canvasRef} id="particles-canvas" />;
};

// ==================== CUSTOM CURSOR ====================
const CustomCursor = () => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [hovering, setHovering] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e) => setPosition({ x: e.clientX, y: e.clientY });
        const handleMouseOver = (e) => {
            if (e.target.closest('a, button, [data-hover]')) setHovering(true);
        };
        const handleMouseOut = (e) => {
            if (e.target.closest('a, button, [data-hover]')) setHovering(false);
        };

        window.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseover', handleMouseOver);
        document.addEventListener('mouseout', handleMouseOut);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseover', handleMouseOver);
            document.removeEventListener('mouseout', handleMouseOut);
        };
    }, []);

    return (
        <>
            <div className="cursor-dot hidden md:block" style={{ left: position.x, top: position.y }} />
            <div className={`cursor-ring hidden md:block ${hovering ? 'hovering' : ''}`} style={{ left: position.x, top: position.y }} />
        </>
    );
};

// ==================== NOISE & SCANLINE OVERLAY ====================
const EffectsOverlay = () => (
    <>
        <div className="noise" />
        <div className="scanline" />
    </>
);

// ==================== NAVBAR ====================
const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const links = [
        { name: 'Home', href: '#home' },
        { name: 'Projects', href: '#projects' },
        { name: 'Experience', href: '#experience' },
        { name: 'Skills', href: '#skills' },
        { name: 'About', href: '#about' },
        { name: 'Contact', href: '#contact' },
    ];

    const scrollTo = (href) => {
        setMobileOpen(false);
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-primary/80 backdrop-blur-xl border-b border-border py-3' : 'py-6'}`}>
            <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                <motion.a
                    href="#home"
                    onClick={(e) => { e.preventDefault(); scrollTo('#home'); }}
                    className="text-2xl font-bold tracking-tighter font-mono"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <span className="text-accent">&lt;</span>OJ<span className="text-accent">/&gt;</span>
                </motion.a>

                <div className="hidden md:flex items-center gap-1">
                    {links.map((link, i) => (
                        <motion.a
                            key={link.name}
                            href={link.href}
                            onClick={(e) => { e.preventDefault(); scrollTo(link.href); }}
                            className="px-4 py-2 text-sm font-mono text-textMuted hover:text-accent transition-colors relative group"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <span className="text-accent/50 mr-1">0{i + 1}.</span>
                            {link.name}
                        </motion.a>
                    ))}
                </div>

                <button className="md:hidden p-2 text-textMuted hover:text-accent" onClick={() => setMobileOpen(!mobileOpen)}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {mobileOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {mobileOpen && (
                <div className="md:hidden bg-secondary/95 backdrop-blur-xl border-b border-border">
                    <div className="px-6 py-4 flex flex-col gap-2">
                        {links.map((link, i) => (
                            <a key={link.name} href={link.href} onClick={(e) => { e.preventDefault(); scrollTo(link.href); }}
                                className="py-2 text-sm font-mono text-textMuted hover:text-accent">
                                <span className="text-accent/50 mr-2">0{i + 1}.</span>{link.name}
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </nav>
    );
};

// ==================== COUNTER COMPONENT ====================
const Counter = ({ from, to, suffix }) => {
    const [count, setCount] = useState(from);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (!isInView) return;
        const duration = 2000;
        const steps = 60;
        const increment = (to - from) / steps;
        let current = from;
        let step = 0;

        const timer = setInterval(() => {
            step++;
            current += increment;
            if (step >= steps) {
                setCount(to);
                clearInterval(timer);
            } else {
                setCount(Number(current.toFixed(2)));
            }
        }, duration / steps);

        return () => clearInterval(timer);
    }, [isInView, from, to]);

    return <span ref={ref}>{count}{suffix}</span>;
};

// ==================== HERO SECTION ====================
const Hero = () => {
    const [displayText, setDisplayText] = useState('');
    const fullText = 'Software Engineer';
    const [showSubtitle, setShowSubtitle] = useState(false);

    useEffect(() => {
        let i = 0;
        const timer = setInterval(() => {
            if (i <= fullText.length) {
                setDisplayText(fullText.slice(0, i));
                i++;
            } else {
                clearInterval(timer);
                setShowSubtitle(true);
            }
        }, 80);
        return () => clearInterval(timer);
    }, []);

    const stats = [
        { num: 5, label: 'Projects', suffix: '+' },
        { num: 3, label: 'Internships', suffix: '+' },
        { num: 2, label: 'Years', suffix: '+' },
        { num: 3.45, label: 'GPA', suffix: '' },
    ];

    return (
        <section id="home" className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
            <div className="grid-bg absolute inset-0" />

            {/* Glow Orbs */}
            <div className="glow-orb w-[500px] h-[500px] bg-accent/20 top-20 left-10 animate-pulse" />
            <div className="glow-orb w-[400px] h-[400px] bg-accent/10 bottom-20 right-10" style={{ animation: 'orbFloat 15s ease-in-out infinite' }} />

            <div className="relative z-10 max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <motion.p
                            className="font-mono text-accent text-sm mb-4 tracking-wider"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            &lt;hello world /&gt;
                        </motion.p>

                        <motion.h1
                            className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-2"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            I'm <span className="text-accent">Okasha</span>
                        </motion.h1>

                        <div className="h-16 md:h-20">
                            <h2 className="text-3xl md:text-5xl font-bold text-textMuted terminal-text">
                                {displayText}<span className="typewriter-cursor" />
                            </h2>
                        </div>

                        <motion.p
                            className="text-textMuted text-lg max-w-lg mt-6 leading-relaxed"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: showSubtitle ? 1 : 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            BS Software Engineering graduate (GPA 3.45) from UCP, Lahore.
                            MERN Stack specialist with AI/ML exposure. Building scalable systems
                            and intelligent applications.
                        </motion.p>

                        <motion.div
                            className="flex flex-wrap gap-4 mt-8"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: showSubtitle ? 1 : 0, y: showSubtitle ? 0 : 20 }}
                            transition={{ delay: 0.3, duration: 0.6 }}
                        >
                            <a href="#projects" onClick={(e) => { e.preventDefault(); document.querySelector('#projects').scrollIntoView({ behavior: 'smooth' }); }}
                                className="btn-solid px-8 py-4 rounded-lg font-mono text-sm">
                                View Projects
                            </a>
                            <a href="/Okasha-Resume.pdf" download>
                            <button className="btn-cyber px-8 py-4 rounded-lg font-mono text-sm">
                              Download CV
                            </button>
                            </a>
                        </motion.div>
                    </div>

                    <motion.div
                        className="hidden lg:block"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                    >
                        <div className="glass-card rounded-2xl p-8 relative">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
                                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                <span className="ml-4 font-mono text-xs text-textMuted">okasha@dev:~</span>
                            </div>

                            <div className="font-mono text-sm space-y-3 text-textMuted">
                                <p><span className="text-accent">const</span> <span className="text-warning">developer</span> = {'{'}</p>
                                <p className="pl-4"><span className="text-textMain">name</span>: <span className="text-success">"Okasha Javed"</span>,</p>
                                <p className="pl-4"><span className="text-textMain">location</span>: <span className="text-success">"Lahore, Pakistan"</span>,</p>
                                <p className="pl-4"><span className="text-textMain">education</span>: <span className="text-success">"BS Software Engineering"</span>,</p>
                                <p className="pl-4"><span className="text-textMain">gpa</span>: <span className="text-accent">3.45</span>,</p>
                                <p className="pl-4"><span className="text-textMain">stack</span>: [<span className="text-success">"MERN"</span>, <span className="text-success">"AI/ML"</span>, <span className="text-success">"REST APIs"</span>],</p>
                                <p className="pl-4"><span className="text-textMain">seeking</span>: <span className="text-success">"Software Engineer roles"</span></p>
                                <p>{'}'}</p>
                                <p className="text-accent mt-4">developer.buildAwesomeStuff();</p>
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute -top-2 -right-2 w-20 h-20 border border-accent/20 rounded-lg" />
                            <div className="absolute -bottom-2 -left-2 w-20 h-20 border border-accent/20 rounded-lg" />
                        </div>
                    </motion.div>
                </div>

                {/* Stats Bar */}
                <motion.div
                    className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 pt-8 border-t border-border"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1, duration: 0.8 }}
                >
                    {stats.map((stat, i) => (
                        <div key={i} className="text-center">
                            <div className="counter-num text-3xl md:text-4xl font-bold text-accent mb-1">
                                <Counter from={0} to={stat.num} suffix={stat.suffix} />
                            </div>
                            <div className="text-xs font-mono text-textMuted uppercase tracking-wider">{stat.label}</div>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

// ==================== MARQUEE ====================
const Marquee = () => {
    const items = ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'TypeScript', 'Python', 'REST APIs', 'JWT Auth', 'Tailwind CSS', 'Git/GitHub'];

    return (
        <div className="py-8 border-y border-border bg-secondary/30 overflow-hidden">
            <div className="marquee">
                <div className="marquee-content">
                    {[...items, ...items].map((item, i) => (
                        <span key={i} className="inline-flex items-center mx-8">
                            <span className="w-2 h-2 bg-accent rounded-full mr-3" />
                            <span className="font-mono text-sm text-textMuted">{item}</span>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ==================== PROJECTS SECTION ====================
const Projects = () => {
    const projects = [
        {
            name: 'AgriTech — Smart Agriculture',
            desc: 'AI-powered crop disease detection using CNN. Full-stack MERN platform with Python microservice for wheat, rice, and corn disease classification across 3+ crop types.',
            tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Python', 'REST APIs', 'JWT'],
            github: 'https://github.com/OJ-Sagar/FYP_AgriTech.git',
            demo: 'https://agritech909.netlify.app/',
            featured: true,
            year: '2024-2026'
        },
        {
            name: 'Lease-Pro Dashboard',
            desc: 'Full-stack leasing management admin dashboard using Supabase backend. Inventory tracking for 100+ rental items with customer management and leasing analytics.',
            tech: ['React.js', 'Tailwind CSS', 'Express.js', 'Supabase', 'Node.js'],
            github: 'https://github.com/OJ-Sagar/Lease-Pro.git',
            demo: 'https://lease-pro-admin.vercel.app/',
            featured: false,
            year: '2026'
        },
        {
            name: 'CodeAlpha Portfolio',
            desc: 'Built and deployed 5+ responsive web interfaces with HTML, CSS, Bootstrap and JavaScript. Integrated client-side components with backend APIs and validated features before deployment.',
            tech: ['HTML', 'CSS', 'Bootstrap', 'JavaScript', 'API Integration'],
            github: 'https://github.com/OJ-Sagar/codealpha_tasks_Full-Stack',
            demo: '#',
            featured: false,
            year: '2024'
        }
    ];

    return (
        <section id="projects" className="py-24 relative">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8 }}
                    className="mb-16"
                >
                    <p className="font-mono text-accent text-sm tracking-wider mb-4">&lt;portfolio /&gt;</p>
                    <h2 className="text-4xl md:text-6xl font-bold">Featured Projects</h2>
                    <p className="text-textMuted mt-4 max-w-xl">Real-world applications built with modern tech stacks and production-ready architecture.</p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {projects.map((project, i) => (
                        <motion.div
                            key={project.name}
                            className={`glass-card rounded-2xl p-6 md:p-8 ${project.featured ? 'lg:col-span-2' : ''}`}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.6, delay: i * 0.15 }}
                        >
                            <div className="flex flex-wrap items-start justify-between mb-4">
                                <div>
                                    <span className="font-mono text-xs text-accent/60 mb-2 block">{project.year}</span>
                                    <h3 className="text-xl md:text-2xl font-bold mb-2">{project.name}</h3>
                                </div>
                                <div className="flex gap-3">
                                    <a href={project.github} target="_blank" rel="noopener noreferrer"
                                        className="p-2 rounded-lg bg-surface hover:bg-accent/10 border border-border hover:border-accent/30 transition-all" data-hover>
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                                    </a>
                                    <a href={project.demo}
                                        className="p-2 rounded-lg bg-surface hover:bg-accent/10 border border-border hover:border-accent/30 transition-all" data-hover>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                    </a>
                                </div>
                            </div>

                            <p className="text-textMuted text-sm leading-relaxed mb-6">{project.desc}</p>

                            <div className="flex flex-wrap gap-2">
                                {project.tech.map((t) => (
                                    <span key={t} className="tech-tag">{t}</span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ==================== EXPERIENCE SECTION ====================
const Experience = () => {
    const experiences = [
        {
            company: 'CodeAlpha',
            role: 'Front-End Web Developer',
            date: 'Jun 2024 – Sep 2024',
            type: 'Internship',
            points: [
                'Built and deployed 5+ responsive web interfaces using HTML, CSS, Bootstrap and JavaScript',
                'Integrated client-side components with backend APIs, reducing integration issues and improving reliability',
                'Validated features before deployment, reducing post-release defects and improving delivery quality'
            ]
        },
        {
            company: 'University of Central Punjab',
            role: 'BS Software Engineering',
            date: 'Feb 2022 – Feb 2026',
            type: 'Education',
            points: [
                'GPA: 3.45/4.0 — Coursework: DSA, OOP, Design Patterns, Computer Networking, SQA, DevOps',
                'Final Year Project: AgriTech — AI-powered crop disease detection platform with MERN stack',
                'Strong foundation in Data Structures & Algorithms, Problem Solving, and Software Quality Assurance'
            ]
        }
    ];

    return (
        <section id="experience" className="py-24 relative">
            <div className="max-w-4xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8 }}
                    className="mb-16"
                >
                    <p className="font-mono text-accent text-sm tracking-wider mb-4">&lt;career /&gt;</p>
                    <h2 className="text-4xl md:text-6xl font-bold">Experience</h2>
                </motion.div>

                <div className="relative pl-8">
                    <div className="timeline-line" />

                    {experiences.map((exp, i) => (
                        <motion.div
                            key={i}
                            className="relative pb-12 last:pb-0"
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.6, delay: i * 0.2 }}
                        >
                            <div className="timeline-dot absolute -left-[26px] top-1" />

                            <div className="glass-card rounded-2xl p-6 md:p-8">
                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                    <span className="font-mono text-xs px-3 py-1 rounded bg-accent/10 text-accent border border-accent/20">
                                        {exp.type}
                                    </span>
                                    <span className="font-mono text-xs text-textMuted">{exp.date}</span>
                                </div>

                                <h3 className="text-xl font-bold mb-1">{exp.company}</h3>
                                <p className="text-accent font-mono text-sm mb-4">{exp.role}</p>

                                <ul className="space-y-3">
                                    {exp.points.map((point, j) => (
                                        <li key={j} className="text-textMuted text-sm flex items-start gap-3">
                                            <span className="text-accent mt-1.5">›</span>
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ==================== SKILLS SECTION ====================
const Skills = () => {
    const skills = [
        {
            category: 'Languages', items: [
                { name: 'JavaScript', level: 90 },
                { name: 'Python', level: 75 },
                { name: 'Java', level: 70 },
                { name: 'PHP', level: 65 },
                { name: 'C/C++', level: 60 },
            ]
        },
        {
            category: 'Frontend', items: [
                { name: 'React.js', level: 92 },
                { name: 'HTML/CSS', level: 95 },
                { name: 'Tailwind CSS', level: 88 },
                { name: 'Bootstrap', level: 85 },
            ]
        },
        {
            category: 'Backend', items: [
                { name: 'Node.js', level: 88 },
                { name: 'Express.js', level: 90 },
                { name: 'RESTful APIs', level: 85 },
                { name: 'JWT Auth', level: 80 },
            ]
        },
        {
            category: 'Database & Tools', items: [
                { name: 'MongoDB', level: 85 },
                { name: 'MySQL', level: 75 },
                { name: 'Git/GitHub', level: 90 },
                { name: 'Postman', level: 85 },
                { name: 'Vercel/Netlify', level: 80 },
            ]
        },
    ];

    return (
        <section id="skills" className="py-24 relative">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8 }}
                    className="mb-16"
                >
                    <p className="font-mono text-accent text-sm tracking-wider mb-4">&lt;expertise /&gt;</p>
                    <h2 className="text-4xl md:text-6xl font-bold">Technical Skills</h2>
                    <p className="text-textMuted mt-4">Proficiency levels based on project experience and coursework.</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {skills.map((group, gi) => (
                        <motion.div
                            key={group.category}
                            className="glass-card rounded-2xl p-6 md:p-8"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.6, delay: gi * 0.1 }}
                        >
                            <h3 className="font-mono text-sm text-accent mb-6 tracking-wider uppercase">{group.category}</h3>
                            <div className="space-y-5">
                                {group.items.map((skill, si) => (
                                    <motion.div
                                        key={skill.name}
                                        initial={{ opacity: 0, x: -20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: si * 0.1 }}
                                    >
                                        <div className="flex justify-between mb-2">
                                            <span className="text-sm font-medium">{skill.name}</span>
                                            <span className="font-mono text-xs text-textMuted">{skill.level}%</span>
                                        </div>
                                        <div className="skill-track">
                                            <motion.div
                                                className="skill-fill"
                                                initial={{ width: 0 }}
                                                whileInView={{ width: `${skill.level}%` }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                                            />
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Tools Grid */}
                <motion.div
                    className="mt-12 glass-card rounded-2xl p-6 md:p-8"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <h3 className="font-mono text-sm text-accent mb-6 tracking-wider uppercase">Tools & Platforms</h3>
                    <div className="flex flex-wrap gap-3">
                        {['VS Code', 'Figma', 'Postman', 'Vercel', 'Netlify', 'GitHub', 'MongoDB Atlas', 'Supabase', 'Docker', 'n8n', 'ServiceNow'].map((tool) => (
                            <span key={tool} className="tech-tag">{tool}</span>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

// ==================== ABOUT SECTION ====================
const About = () => {
    return (
        <section id="about" className="py-24 relative">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8 }}
                    className="mb-16"
                >
                    <p className="font-mono text-accent text-sm tracking-wider mb-4">&lt;about /&gt;</p>
                    <h2 className="text-4xl md:text-6xl font-bold">About Me</h2>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
                    <motion.div
                        className="lg:col-span-2"
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="relative">
                            <div className="aspect-square rounded-2xl overflow-hidden border border-border bg-surface">
                                <img
                                    src="https://placehold.co/500x500/16161f/00d4ff?text=OJ&font=roboto"
                                    alt="Okasha Javed"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute -inset-4 border border-accent/10 rounded-2xl -z-10" />
                            <div className="absolute -bottom-4 -right-4 glass-card rounded-xl p-4">
                                <p className="font-mono text-xs text-accent">Available for hire</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    <span className="text-xs text-textMuted">Open to opportunities</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        className="lg:col-span-3 space-y-6"
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <div className="glass-card rounded-2xl p-6 md:p-8">
                            <p className="text-lg leading-relaxed text-textMain mb-6">
                                I'm <span className="text-accent font-semibold">Okasha Javed</span>, a Software Engineering graduate from
                                <span className="text-accent"> University of Central Punjab</span> (UCP), Lahore, with a GPA of 3.45/4.0.
                                I specialize in full-stack development with the MERN stack and have hands-on experience in
                                AI/ML through my Final Year Project.
                            </p>
                            <p className="text-textMuted leading-relaxed mb-6">
                                My technical foundation spans Data Structures & Algorithms, Object-Oriented Programming,
                                Design Patterns, and Software Quality Assurance. I've built production-ready applications
                                including an AI-powered agriculture platform and a leasing management dashboard,
                                demonstrating my ability to architect scalable systems from database to deployment.
                            </p>
                            <p className="text-textMuted leading-relaxed">
                                Currently seeking <span className="text-accent">Software Engineer</span> and
                                <span className="text-accent"> Full-Stack Developer</span> roles where I can apply my skills
                                in real-world environments and contribute to impactful products.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <a href="https://github.com/OJ-Sagar" target="_blank" rel="noopener noreferrer"
                                className="btn-cyber px-6 py-3 rounded-lg font-mono text-sm flex items-center gap-2" data-hover>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                                GitHub
                            </a>
                            <a href="https://linkedin.com/in/okasha-javed-sagar" target="_blank" rel="noopener noreferrer"
                                className="btn-cyber px-6 py-3 rounded-lg font-mono text-sm flex items-center gap-2" data-hover>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                                LinkedIn
                            </a>
                            <a href="mailto:okashajaved125@gmail.com"
                                className="btn-cyber px-6 py-3 rounded-lg font-mono text-sm flex items-center gap-2" data-hover>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                Email
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

// ==================== CONTACT SECTION ====================
const Contact = () => {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [status, setStatus] = useState('idle');

    const handleSubmit = (e) => {
        e.preventDefault();
        setStatus('sending');
        setTimeout(() => {
            setStatus('sent');
            setForm({ name: '', email: '', message: '' });
            setTimeout(() => setStatus('idle'), 3000);
        }, 1500);
    };

    return (
        <section id="contact" className="py-24 relative">
            <div className="max-w-3xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <p className="font-mono text-accent text-sm tracking-wider mb-4">&lt;contact /&gt;</p>
                    <h2 className="text-4xl md:text-6xl font-bold mb-4">Let's Connect</h2>
                    <p className="text-textMuted">Have a project or opportunity? Let's build something amazing together.</p>
                </motion.div>

                <motion.form
                    onSubmit={handleSubmit}
                    className="glass-card rounded-2xl p-6 md:p-10 space-y-6"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block font-mono text-xs text-textMuted mb-2">name</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-surface border border-border text-textMain placeholder-textDim focus:outline-none focus:border-accent/50 transition-all font-mono text-sm"
                                placeholder="John Doe"
                                required
                            />
                        </div>
                        <div>
                            <label className="block font-mono text-xs text-textMuted mb-2">email</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-surface border border-border text-textMain placeholder-textDim focus:outline-none focus:border-accent/50 transition-all font-mono text-sm"
                                placeholder="john@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block font-mono text-xs text-textMuted mb-2">message</label>
                        <textarea
                            rows={5}
                            value={form.message}
                            onChange={(e) => setForm({ ...form, message: e.target.value })}
                            className="w-full px-4 py-3 rounded-lg bg-surface border border-border text-textMain placeholder-textDim focus:outline-none focus:border-accent/50 transition-all font-mono text-sm resize-none"
                            placeholder="Tell me about your project..."
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={status !== 'idle'}
                        className={`w-full py-4 rounded-lg font-mono text-sm font-medium transition-all ${status === 'sent'
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                            : 'btn-solid'
                            }`}
                    >
                        {status === 'sending' ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                                Sending...
                            </span>
                        ) : status === 'sent' ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                Message Sent!
                            </span>
                        ) : (
                            'Send Message'
                        )}
                    </button>
                </motion.form>

                <div className="flex justify-center gap-6 mt-12">
                    <a href="https://github.com/OJ-Sagar" target="_blank" rel="noopener noreferrer" className="text-textMuted hover:text-accent transition-colors" data-hover>
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                    </a>
                    <a href="https://linkedin.com/in/okasha-javed-sagar" target="_blank" rel="noopener noreferrer" className="text-textMuted hover:text-accent transition-colors" data-hover>
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                    </a>
                    <a href="mailto:okashajaved125@gmail.com" className="text-textMuted hover:text-accent transition-colors" data-hover>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </a>
                    <a href="tel:+923254586487" className="text-textMuted hover:text-accent transition-colors" data-hover>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </a>
                </div>
            </div>
        </section>
    );
};

// ==================== FOOTER ====================
const Footer = () => (
    <footer className="py-8 border-t border-border">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-mono text-xs text-textDim">
                <span className="text-accent">&lt;/&gt;</span> Built with React + Tailwind CSS
            </p>
            <p className="font-mono text-xs text-textDim">
                © 2026 Okasha Javed. All rights reserved.
            </p>
        </div>
    </footer>
);

// ==================== APP ====================
const App = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

    return (
        <div className="relative min-h-screen">
            <ConstellationBackground />
            <FloatingParticles />
            <EffectsOverlay />
            <CustomCursor />

            {/* Scroll Progress */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-[2px] bg-accent z-[60] origin-left"
                style={{ scaleX }}
            />

            <Navbar />

            <main className="relative z-10">
                <Hero />
                <Marquee />
                <div className="section-divider" />
                <Projects />
                <div className="section-divider" />
                <Experience />
                <div className="section-divider" />
                <Skills />
                <div className="section-divider" />
                <About />
                <div className="section-divider" />
                <Contact />
            </main>

            <Footer />
        </div>
    );
};

export default App;
