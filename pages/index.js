import React from "react";
import Head from "next/head";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Courses from "../components/Courses";
import Features from "../components/Features";
import BlogPreview from "../components/BlogPreview";
import About from "../components/About";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";

export default function HomePage() {
  return (
    <>
      <Head>
        <title>InfoUnix – Linux, Solaris & DevOps Tutorials</title>
        <meta
          name="description"
          content="infounix.com – Practical Linux, Solaris, shell scripting and Ansible tutorials from a real Unix admin."
        />
      </Head>

      <div className="min-h-screen">
        <Navbar />
        <main>
          <Hero />
          <Courses />
          <Features />
          <BlogPreview />
          <About />
          <Newsletter />
        </main>
        <Footer />
      </div>
    </>
  );
}
