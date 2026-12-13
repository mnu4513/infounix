/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  // Lesson pages contain Ansible INI inventory headers such as "[all:vars]".
  // Tailwind would read them as arbitrary CSS properties and emit invalid CSS
  // (e.g. "all: vars"), which breaks the stylesheet. Never generate these.
  blocklist: [
    "[all:vars]",
    "[all:children]",
    "[webservers:vars]",
    "[webservers:children]",
    "[dbservers:vars]",
    "[dbservers:children]",
    "[web:vars]",
    "[db:vars]",
    "[prod:vars]",
    "[prod:children]",
    "[production:vars]",
    "[production:children]",
    "[staging:vars]",
    "[staging:children]",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["system-ui", "ui-sans-serif", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
