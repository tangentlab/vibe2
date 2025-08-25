import React from "react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 relative">
      <div className="absolute top-4 right-4">
        <a
          href="https://guidewire.squarespace.com/portfolio"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 shadow-lg"
        >
          🎨 Main Portfolio →
        </a>
      </div>
      <h1 className="text-4xl font-bold mb-8">Web Experiments Portfolio Demos</h1>
      <p className="text-lg mb-6">Interactive coding experiments with Next.js, React, Three.js, and other web technologies.</p>
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8 rounded-r-lg max-w-2xl">
        <p className="text-blue-800">
          <strong>🌟 Looking for more projects?</strong> Check out my{" "}
          <a
            href="https://guidewire.squarespace.com/portfolio"
            className="text-blue-600 hover:text-blue-700 font-semibold underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            complete portfolio
          </a>{" "}
          for web development, design work, and client projects.
        </p>
      </div>
      <ul className="space-y-4 flex flex-col items-center">
        <li>
          <Link href="/rotating-cube" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block text-center">
            Rotating 3D Cube Demo
          </Link>
        </li>
        <li>
          <Link href="/particle-mouse" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block text-center">
            Particle Mouse Effect Demo
          </Link>
        </li>
        <li>
          <Link href="/landscape-trees" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block text-center">
            3D Landscape with Trees Demo
          </Link>
        </li>
        <li>
          <Link href="/audio-analyzer" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block text-center">
            Audio Analyzer Demo
          </Link>
        </li>
        <li>
          <Link href="/3d-model-hotspots" className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block text-center">
            3D Model with Interactive Hotspots
          </Link>
        </li>

      </ul>
      <div className="mt-12 text-center">
        <p className="text-gray-600 mb-4">Built by Ryan Hill</p>
        <div className="flex gap-4 justify-center">
          <a
            href="https://guidewire.squarespace.com/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-gray-800 hover:bg-gray-900 text-white font-semibold py-2 px-6 rounded transition-colors duration-200"
          >
            🎯 View Full Portfolio
          </a>

        </div>
      </div>
    </main>
  );
}