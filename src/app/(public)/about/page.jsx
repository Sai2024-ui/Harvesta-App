import React from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export const metadata = {
  title: "About Us | Harvesta",
  description:
    "Learn about Harvesta, an agricultural marketplace connecting farmers, local stores, and consumers for a sustainable digital agricultural ecosystem.",
};

export default function AboutPage() {
  const technologies = [
    {
      name: "Next.js",
      category: "Frontend Framework",
      icon: "⚡",
      description: "App Router, SSR, and optimized web performance",
    },
    {
      name: "React",
      category: "UI Library",
      icon: "⚛️",
      description: "Component-driven interactive interface design",
    },
    {
      name: "Node.js",
      category: "Backend Environment",
      icon: "🟢",
      description: "Scalable API routes and serverless functions",
    },
    {
      name: "MongoDB",
      category: "Database",
      icon: "🍃",
      description: "Flexible document store for stores, products & orders",
    },
    {
      name: "Tailwind CSS",
      category: "Styling",
      icon: "🎨",
      description: "Responsive, modern utility-first CSS styling system",
    },
    {
      name: "Python / Flask",
      category: "AI Service",
      icon: "🐍",
      description: "Powering Clovy AI assistant for agricultural insights",
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-slate-50/50">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden gradient-hero text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-6 relative z-10">
          <span className="px-4 py-1.5 bg-emerald-500/20 text-emerald-300 font-semibold text-xs tracking-wider uppercase rounded-full border border-emerald-500/30 backdrop-blur-xs">
            Empowering Agriculture
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            About <span className="text-emerald-300">Harvesta</span>
          </h1>
          <p className="text-lg sm:text-xl text-emerald-100 max-w-2xl font-light leading-relaxed">
            Harvesta is an agricultural marketplace connecting farmers, local stores, and consumers in a unified, transparent digital ecosystem.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
            <Link href="/products">
              <Button variant="secondary" size="lg" className="shadow-lg">
                Explore Marketplace
              </Button>
            </Link>
            <Link href="/stores">
              <Button variant="outline" size="lg" className="border-emerald-500/40 bg-emerald-800/30 text-white hover:bg-emerald-800/60">
                Browse Stores
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 flex flex-col gap-16">
        
        {/* 2. Our Mission & 3. Our Vision (Side-by-Side Cards) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Our Mission */}
          <Card className="flex flex-col gap-4 border-emerald-100 bg-white p-8 relative overflow-hidden group hover:border-emerald-300 transition-all">
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 text-2xl shadow-xs group-hover:scale-110 transition-transform">
              🌾
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Our Mission
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Harvesta&apos;s core mission is to directly connect local farmers with consumers and stores, removing unnecessary intermediaries to create fair pricing, complete market transparency, and superior produce quality.
            </p>
            <ul className="flex flex-col gap-2.5 mt-2 text-sm text-slate-700 font-medium">
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">✓</span>
                Transparent direct-from-farm pricing
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">✓</span>
                Verified fresh crop quality and accessibility
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">✓</span>
                Empowering local agricultural communities
              </li>
            </ul>
          </Card>

          {/* Our Vision */}
          <Card className="flex flex-col gap-4 border-amber-100 bg-white p-8 relative overflow-hidden group hover:border-amber-300 transition-all">
            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 text-2xl shadow-xs group-hover:scale-110 transition-transform">
              🚀
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Our Vision
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              We envision a sustainable digital agricultural ecosystem where smart technology, direct commerce, and AI insights work in harmony to minimize waste, optimize yield distribution, and secure food supply chains for future generations.
            </p>
            <ul className="flex flex-col gap-2.5 mt-2 text-sm text-slate-700 font-medium">
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">✓</span>
                Sustainable and efficient crop distribution
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">✓</span>
                Smart AI assistances for market trend forecasting
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">✓</span>
                Digital empowerment for every local store & grower
              </li>
            </ul>
          </Card>
        </section>

        {/* 4. About the Developer Section */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
            {/* Developer Avatar Badge */}
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex flex-col items-center justify-center text-white shadow-lg shrink-0 border-4 border-white">
              <span className="text-3xl font-black tracking-wider">S</span>
              <span className="text-[10px] uppercase font-bold tracking-widest bg-white/20 px-2 py-0.5 rounded-full mt-1">Dev</span>
            </div>

            <div className="flex flex-col gap-4 text-center md:text-left flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                    Meet the Developer
                  </span>
                  <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
                    Devarla Venkata Siva Sai Krishna
                  </h2>
                  <p className="text-slate-500 font-semibold text-sm">
                    Full Stack Developer
                  </p>
                </div>
              </div>

              <p className="text-slate-600 leading-relaxed text-base">
                Harvesta was built as a flagship full-stack project designed to solve real-world challenges in the agricultural supply chain. By bridging farmers directly with local retail markets and consumers through intuitive digital platforms, Harvesta removes friction and inefficiency from food distribution.
              </p>
              <p className="text-slate-600 leading-relaxed text-base">
                Driven by a deep passion for constructing meaningful, user-centric web applications, Srikar continuously explores modern technologies, full-stack architectures, and AI integrations to craft impactful software solutions.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Technologies Section */}
        <section className="flex flex-col gap-8">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full mx-auto">
              Built With Modern Stack
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Technologies Powering Harvesta
            </h2>
            <p className="text-slate-500 text-sm">
              Engineered with modern, reliable, and high-performance tools across the entire stack.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {technologies.map((tech) => (
              <Card key={tech.name} hoverable className="flex flex-col gap-3 border-slate-100 hover:border-emerald-200">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{tech.icon}</span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {tech.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-800">{tech.name}</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{tech.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* 6. Connect / Social Links Section */}
        <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
          <div className="flex flex-col gap-3 text-center md:text-left max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Get in Touch & Connect
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Have questions, feedback, or suggestions about Harvesta? Connect with the team or follow project updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://github.com/Sai2024-ui"
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl transition-all border border-slate-700 flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>

            <a
              href="https://www.linkedin.com/in/sai-krishna-devarla-/"
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl transition-all border border-slate-700 flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              LinkedIn
            </a>

            <a
              href="mailto:krishna.devarla06@gmail.com"
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl transition-all border border-slate-700 flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              Email Us
            </a>
          </div>
        </section>

        {/* 7. Closing Section */}
        <section className="text-center py-6 flex flex-col items-center gap-2">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs text-slate-700 font-semibold text-sm">
            <span>Built with ❤️ for farmers, stores, and consumers.</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Harvesta © {new Date().getFullYear()} — Sustainable Digital Agricultural Ecosystem
          </p>
        </section>

      </div>
    </div>
  );
}
