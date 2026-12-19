import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Flag,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Menu,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_IMAGES } from '../data/assets';
import { BrandLogo, MediaFrame } from '../components/ui/Primitives';

export function LandingPage() {
  const { navigate, db } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const features = [
    {
      index: '01',
      title: 'Official Announcements',
      desc: 'Exam schedules, syllabus updates, and emergency notices organized by department and priority so nothing gets buried in group chats.',
      icon: Megaphone,
      route: '/announcements' as const,
    },
    {
      index: '02',
      title: 'Academic Resource Library',
      desc: 'Course-indexed lecture notes, past papers, lab manuals, and capstone guides shared by faculty and senior students.',
      icon: BookOpen,
      route: '/resources' as const,
    },
    {
      index: '03',
      title: 'Student–Teacher Communication',
      desc: 'Structured academic threads with course tags and office-hour coordination in one institutional inbox.',
      icon: MessageSquare,
      route: '/messages' as const,
    },
    {
      index: '04',
      title: 'Events & Campus Societies',
      desc: 'Discover symposia, technical workshops, cultural nights, and student societies with direct RSVP and roster tracking.',
      icon: Calendar,
      route: '/events' as const,
    },
    {
      index: '05',
      title: 'Project Teammates',
      desc: 'Post capstone proposals, hackathon ideas, and research roles to recruit collaborators across departments by skill.',
      icon: Users,
      route: '/teammates' as const,
    },
    {
      index: '06',
      title: 'Marketplace & Lost-and-Found',
      desc: 'Exchange textbooks, lab kits, and study equipment within campus, and recover misplaced items through structured reports.',
      icon: ShoppingBag,
      route: '/marketplace' as const,
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Enter with your campus role',
      text: 'Students and faculty register with institutional details. Administrator accounts remain strictly restricted to authorized personnel.',
    },
    {
      num: '02',
      title: 'Follow updates that matter to you',
      text: 'Filter announcements, course notes, events, and society meetings by your department, semester, or academic interest.',
    },
    {
      num: '03',
      title: 'Collaborate, exchange, and resolve',
      text: 'Message instructors directly, recruit project teammates, post campus listings, and submit facility feedback with status tracking.',
    },
  ];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0F172A] flex flex-col">
      {/* Top Bar Contract: [Brand title] — [4 nav links] — [1 primary action] */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-[1240px] mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0"
          >
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('benefits')}
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Community
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('roles')}
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dashboards
            </button>
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0B192C] rounded-lg hover:bg-[#173054] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {[
              { label: 'Features', id: 'features' },
              { label: 'How It Works', id: 'how-it-works' },
              { label: 'Community', id: 'benefits' },
              { label: 'Dashboards', id: 'roles' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/login');
              }}
              className="w-full mt-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-lg cursor-pointer"
            >
              Sign In
            </button>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-[#F6F8FB] border-b border-slate-200/80">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-xs font-semibold tracking-wide text-[#3730A3] mb-4">
                  One University. Three Roles. One Connected Ecosystem.
                </p>
                <h1 className="font-display font-extrabold text-[#0B192C] text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.08] tracking-[-0.03em]">
                  Your University. Your Community. One Platform.
                </h1>
                <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
                  UNI SPHERE brings announcements, academic resources, faculty communication, events,
                  societies, project recruiting, campus marketplace, and feedback into one organized
                  workspace built for students, teachers, and administrators.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#3730A3] rounded-lg hover:bg-[#312E81] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B192C] bg-white border border-slate-300 rounded-xl hover:border-[#0B192C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Sign In with Google</span>
                  </button>
                </div>

                <p className="mt-6 text-xs text-slate-500 leading-relaxed">
                  Powered by Google Sign-In and Cloud Firestore. New accounts enter the Student Portal automatically;
                  Teachers and Administrators are assigned by university administration.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex"
              >
                <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-[#0B192C]">
                  <MediaFrame
                    src={CAMPUS_IMAGES.heroCampus}
                    alt="Modern university academic courtyard with students walking in late afternoon light"
                    aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[380px]"
                    fallbackTitle="UNI SPHERE Campus"
                  />
                </div>
              </motion.div>
            </div>

            {/* Quiet 4-column campus snapshot row below the hero split */}
            <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <p className="font-display text-2xl font-bold text-[#0B192C] tabular-nums">
                  {db.announcements.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">Published announcements in sample feed</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0B192C] tabular-nums">
                  {db.resources.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">Indexed course notes &amp; past papers</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0B192C] tabular-nums">
                  {db.events.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">Upcoming campus symposia &amp; workshops</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0B192C] tabular-nums">
                  {db.societies.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">Active academic &amp; student societies</p>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Features */}
        <section id="features" className="py-20 lg:py-24 bg-white">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-semibold text-[#3730A3] mb-2">Platform Modules</p>
              <h2 className="font-display text-3xl sm:text-[34px] font-bold tracking-tight text-[#0B192C]">
                Every campus workflow, organized under one roof
              </h2>
              <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
                Replace fragmented messaging apps, buried emails, and outdated bulletin boards with
                dedicated modules designed for daily academic life.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.index}
                    className="pt-6 border-t border-slate-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {feat.index}
                        </span>
                        <Icon className="w-4 h-4 text-[#3730A3]" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0B192C]">
                        {feat.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 bg-[#F6F8FB] border-y border-slate-200/80">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-[#3730A3] mb-2">How It Works</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B192C]">
                  Built around clear academic roles and structured accountability
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  Students find what they need quickly. Faculty share verified course materials and
                  reply to questions directly. Administrators manage university-wide operations and
                  student feedback from one console.
                </p>

                <div className="mt-8 rounded-xl overflow-hidden border border-slate-200">
                  <MediaFrame
                    src={CAMPUS_IMAGES.libraryStudy}
                    alt="Students studying together inside a sunlit university research library"
                    aspectClass="aspect-[4/3]"
                    fallbackTitle="Academic Commons"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 lg:pl-8 divide-y divide-slate-200">
                {steps.map((step) => (
                  <div key={step.num} className="py-8 first:pt-2">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-sm font-semibold text-[#3730A3] tabular-nums">
                        {step.num}
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#0B192C]">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                          {step.text}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <Compass className="w-4 h-4 text-[#0B192C] mb-3" />
                    <h4 className="font-display text-sm font-bold text-[#0B192C]">
                      Lost and Found Registry
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      Structured location, date, and category entries help misplaced ID cards, books,
                      and electronics get returned quickly.
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <Flag className="w-4 h-4 text-[#0B192C] mb-3" />
                    <h4 className="font-display text-sm font-bold text-[#0B192C]">
                      Complaints &amp; Feedback Tracking
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      Submit facility, IT, or academic issues—optionally anonymous—and monitor review
                      status with administrative responses.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Student Community Benefits */}
        <section id="benefits" className="py-20 lg:py-24 bg-white">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-slate-200">
                  <MediaFrame
                    src={CAMPUS_IMAGES.studentInnovation}
                    alt="Engineering students collaborating on a hardware prototype around a modern lab table"
                    aspectClass="aspect-[4/3]"
                    fallbackTitle="Student Collaboration"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#3730A3] mb-2">Student Community</p>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B192C]">
                    Less time chasing updates, more time learning and building
                  </h2>
                </div>

                <ul className="space-y-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  <li className="pb-4 border-b border-slate-100">
                    <strong className="font-semibold text-[#0B192C]">Single academic record feed:</strong>{' '}
                    Course notices, exam timetables, and downloadable study materials live together
                    instead of across scattered chats.
                  </li>
                  <li className="pb-4 border-b border-slate-100">
                    <strong className="font-semibold text-[#0B192C]">Cross-department collaboration:</strong>{' '}
                    Find engineers, designers, and researchers for senior capstones, competitions,
                    and student societies.
                  </li>
                  <li className="pb-4 border-b border-slate-100">
                    <strong className="font-semibold text-[#0B192C]">Trusted peer exchange:</strong>{' '}
                    Buy or pass along textbooks, calculators, and lab kits strictly inside your
                    university community.
                  </li>
                  <li>
                    <strong className="font-semibold text-[#0B192C]">Direct institutional voice:</strong>{' '}
                    Reach instructors cleanly and track campus maintenance or policy feedback from
                    submission to resolution.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Role-Specific Dashboard Preview Entry */}
        <section id="roles" className="py-20 bg-[#0B192C] text-white">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-indigo-300 mb-2">Three Role Workspaces</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                Explore tailored dashboards for every member of campus
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                Sign in with Google once and UNI SPHERE automatically opens the right workspace for your role.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  role: 'student' as const,
                  title: 'Student Portal',
                  desc: 'Track courses, labs, attendance, grades, assignments, notices, events, and campus marketplace in one place.',
                  cta: 'Sign in as Student',
                },
                {
                  role: 'teacher' as const,
                  title: 'Teacher Portal',
                  desc: 'Mark attendance, enter grades, share notes, publish assignments, and reply directly to students.',
                  cta: 'Open Teacher Sign-In',
                },
                {
                  role: 'admin' as const,
                  title: 'Admin Portal',
                  desc: 'Manage user roles, configure the 6 CS courses & labs, approve events, and review feedback tickets.',
                  cta: 'Open Admin Sign-In',
                },
              ].map((card) => (
                <div
                  key={card.role}
                  className="bg-white/[0.06] border border-white/10 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <GraduationCap className="w-5 h-5 text-indigo-300 mb-4" />
                    <h3 className="font-display text-lg font-bold text-white">{card.title}</h3>
                    <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{card.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      window.location.hash = `/login?role=${card.role}`;
                    }}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-indigo-200 transition-colors cursor-pointer w-fit"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-slate-100">
            <div className="md:col-span-2 space-y-3">
              <BrandLogo size="sm" />
              <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                A unified digital platform connecting university students, teachers, and
                administrators across academics, campus life, and communication.
              </p>
            </div>
            <div>
              <h4 className="font-display text-xs font-bold text-[#0B192C] mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      window.location.hash = '/login?role=student';
                    }}
                    className="hover:text-[#0B192C] cursor-pointer"
                  >
                    Student Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      window.location.hash = '/login?role=teacher';
                    }}
                    className="hover:text-[#0B192C] cursor-pointer"
                  >
                    Teacher Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      window.location.hash = '/login?role=admin';
                    }}
                    className="hover:text-[#0B192C] cursor-pointer"
                  >
                    Admin Portal
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-display text-xs font-bold text-[#0B192C] mb-3">Account</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="hover:text-[#0B192C] cursor-pointer"
                  >
                    Sign In
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="hover:text-[#0B192C] cursor-pointer"
                  >
                    Create Account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('features')}
                    className="hover:text-[#0B192C] cursor-pointer"
                  >
                    Modules Overview
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} UNI SPHERE. University Ecosystem Platform.</p>
            <p>Secured with Google Sign-In &amp; Cloud Firestore.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
