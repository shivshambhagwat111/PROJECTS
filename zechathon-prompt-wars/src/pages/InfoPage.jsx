import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page, Card } from '../components/ui';

const PAGES = {
  about: ['About', [
    ['What it is', 'Zecathon Prompt Wars lets students and finance professionals practise prompting AI models on finance tasks at no cost. You write a prompt for a challenge, a model answers it, and a second AI call judges the result out of 100. It is a practice tool, not financial advice.'],
    ['Scoring', 'Prompt clarity, response clarity, usefulness and prompt depth are worth 25 points each. AI judging is not perfectly consistent, so treat small score gaps as close calls.'],
  ]],
  faq: ['FAQ', [
    ['Why do I need an API key?', 'Answers and scores come from models on OpenRouter. A free key is enough; add it in Settings.'],
    ['Why is a battle slow or failing?', 'Free models are rate limited and sometimes busy. Wait a minute and try again, or choose "Auto (free router)".'],
    ['Which battles count on the leaderboard?', 'Scored vs-AI and solo battles against the AI, while you are logged in.'],
    ['Where is my history kept?', 'In this browser. Vs-AI results are also saved to your account.'],
  ]],
  privacy: ['Privacy Policy', [
    ['Account data', 'Your email, name, username, online status, invites and battle results are stored in the project\'s Supabase database. This development setup lets other users of the app read them, so do not enter anything sensitive.'],
    ['Prompts', 'Prompts and answers are sent to OpenRouter (or Cohere) to generate and score them. Their own policies apply.'],
    ['This browser', 'Preferences, presets, history, progress and any API key you add are stored in local storage. Clearing site data removes them.'],
  ]],
  terms: ['Terms of Service', [
    ['Project use', 'This is an educational project provided as is, with no guarantee of availability. No real prizes or payments are involved.'],
    ['Fair play', 'Do not submit unlawful, abusive or private content, and do not attack or overload the service.'],
  ]],
  cookies: ['Cookie Policy', [
    ['Storage used', 'The app sets no advertising or tracking cookies of its own. It uses browser storage to keep you signed in and to remember your settings.'],
  ]],
  support: ['Support', [
    ['Login problems', 'New email accounts must be confirmed from the link sent to your inbox. Use "Forgot password" on the login page to reset it.'],
    ['Battle problems', 'Check the key in Settings, then try the "Auto (free router)" model.'],
  ]],
};

const InfoPage = () => {
  const { slug } = useParams();
  const [title, sections] = PAGES[slug] || PAGES.about;
  return (
    <Page title={title} back="/home">
      <div className="space-y-4">
        {sections.map(([heading, text]) => <Card key={heading} title={heading}><p className="text-gray-300">{text}</p></Card>)}
      </div>
      <p className="flex flex-wrap justify-center gap-4 mt-8 text-sm">
        {Object.entries(PAGES).map(([key, [name]]) => <Link key={key} to={`/info/${key}`} className="text-brand-cyan hover:underline">{name}</Link>)}
      </p>
    </Page>
  );
};

export default InfoPage;
