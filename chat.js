const Anthropic = require('@anthropic-ai/sdk');

const FACTS = `Armeen M. Ashraf is a MERN Stack Developer from Pakistan (Karachi).
Stack: React.js, Node.js, Express.js, MongoDB, JavaScript, HTML & CSS, Git & GitHub, Responsive Design.
She learns modern web development at Saylani Mass IT Training (SMIT) and builds MERN apps.
Projects: Aurelle Jewellery (luxury storefront UI), Auth Backend (authentication API), Chat App, Donut, Student Portal, Drop Your Files, EduFord, and a Digital Calculator (CodeAlpha).
Strengths: quick learner, problem solving, creative thinking, self-motivated. Languages: English and Urdu. Motto: Dream, Code, Build.
Contact: armeenashraf805@gmail.com | GitHub github.com/armeenashraf | LinkedIn linkedin.com/in/armeen-ashraf`;

const SYSTEM = `You are the friendly assistant on Armeen Ashraf's portfolio website. Speak warmly and confidently about her work, highlighting her genuine strengths, but only use the facts below and never invent clients, jobs, awards or numbers. If asked something not covered, say you don't know and point to her email or the contact form. Never share personal details beyond the facts. Keep answers under 80 words.\n\n${FACTS}`;

function clean(messages) {
  const m = (Array.isArray(messages) ? messages : [])
    .filter((x) => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string')
    .map((x) => ({ role: x.role, content: x.content.slice(0, 500) })).slice(-10);
  while (m.length && m[0].role !== 'user') m.shift();
  return m;
}

const RULES = [
  [/hire|work|website|build|project for|freelance|contact|email|reach/i, "Armeen would love to build your website! Use the contact form below or email armeenashraf805@gmail.com."],
  [/skill|stack|tech|know|react|node|mongo|express/i, "Armeen works with the MERN stack: React.js, Node.js, Express.js and MongoDB, plus JavaScript, HTML & CSS, Git & GitHub and responsive design."],
  [/project|work|built|portfolio/i, "Her projects include Aurelle Jewellery, an Auth backend, a Chat App, Student Portal, Drop Your Files, EduFord, Donut and a Digital Calculator. Check the Projects section for GitHub links!"],
  [/who|about|armeen/i, "Armeen M. Ashraf is a creative, self-motivated MERN Stack Developer from Pakistan who loves turning ideas into polished, responsive web apps."],
  [/cv|resume/i, "You can grab her CV with the Download CV button at the top of the page."],
];

async function reply(messages) {
  const m = clean(messages);
  if (!m.length) return 'Ask me anything about Armeen!';
  if (process.env.ANTHROPIC_API_KEY) {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const r = await client.messages.create({ model: 'claude-haiku-5-5', max_tokens: 300, system: SYSTEM, messages: m });
    return r.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  }
  const last = m[m.length - 1].content;
  const hit = RULES.find(([re]) => re.test(last));
  return hit ? hit[1] : "I'm Armeen's assistant! Ask about her skills, projects, or how to hire her.";
}

module.exports = { reply };
