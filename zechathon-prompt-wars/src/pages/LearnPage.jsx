import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { FiCheckCircle, FiLock } from 'react-icons/fi';
import { PATHS, QUIZZES } from '../lib/lessons';
import { read, write, KEYS, newId } from '../lib/storage';
import { notifySuccess } from '../lib/notify';
import { Page, Card, Button, Modal, inputCls } from '../components/ui';

const Quiz = ({ quiz, onFinish }) => {
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const submit = () => {
    const correct = quiz.questions.filter((q, i) => answers[i] === q.answer).length;
    setScore(correct);
    onFinish(quiz.id, correct);
  };
  return (
    <>
      {quiz.questions.map((question, i) => (
        <fieldset key={question.q} className="mb-5">
          <legend className="font-semibold mb-2">{i + 1}. {question.q}</legend>
          {question.options.map((option, j) => (
            <label key={option} className={`flex gap-2 p-2 rounded-md ${score !== null && j === question.answer ? 'bg-green-500/20' : ''}`}>
              <input type="radio" name={`${quiz.id}-${i}`} checked={answers[i] === j} disabled={score !== null} onChange={() => setAnswers({ ...answers, [i]: j })} /> {option}
            </label>
          ))}
        </fieldset>
      ))}
      {score === null
        ? <Button disabled={Object.keys(answers).length < quiz.questions.length} onClick={submit}>Submit answers</Button>
        : <p className="text-xl font-bold">You got {score} of {quiz.questions.length}.</p>}
    </>
  );
};

const LearnPage = () => {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [done, setDone] = useState(() => read(KEYS.lessons, []));
  const [scores, setScores] = useState(() => read(KEYS.quizzes, {}));
  const [tutorials, setTutorials] = useState(() => read(KEYS.tutorials, []));
  const [path, setPath] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [draft, setDraft] = useState(null);
  const [reading, setReading] = useState(null);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  const complete = (p) => p.lessons.every((l) => done.includes(l.id));
  const unlocked = (p) => !p.locked || PATHS.filter((x) => !x.locked).every(complete);
  const allLessons = PATHS.flatMap((p) => p.lessons);

  const toggleLesson = (id) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    write(KEYS.lessons, next);
  };

  const finishQuiz = (id, score) => {
    const next = { ...scores, [id]: Math.max(score, scores[id] || 0) };
    setScores(next);
    write(KEYS.quizzes, next);
  };

  const storeTutorials = (next) => {
    setTutorials(next);
    write(KEYS.tutorials, next);
  };

  const submitTutorial = (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.text.trim()) return;
    storeTutorials([{ id: newId(), date: new Date().toISOString(), title: draft.title.trim(), text: draft.text.trim() }, ...tutorials]);
    setDraft(null);
    notifySuccess('Tutorial saved on this device.');
  };

  return (
    <Page wide title="Learn Prompt Engineering" subtitle="Short lessons, quizzes and your own notes." back="/home"
      actions={<Button variant="ghost" onClick={() => navigate('/battle-mode')}>Battles</Button>}>
      <div className="grid grid-cols-3 gap-3 mb-8 text-center">
        {[['Lessons completed', `${done.length} / ${allLessons.length}`], ['Paths finished', `${PATHS.filter(complete).length} / ${PATHS.length}`], ['Quizzes taken', `${Object.keys(scores).length} / ${QUIZZES.length}`]].map(([k, v]) => (
          <Card key={k} className="!p-4"><p className="text-2xl font-bold font-orbitron">{v}</p><p className="text-sm text-gray-400">{k}</p></Card>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-8">
        {PATHS.map((p) => (
          <Card key={p.id} title={p.title} className="flex flex-col">
            <p className="text-sm text-gray-400 flex-grow">{p.description}</p>
            <p className="text-xs text-gray-500 my-3">{p.lessons.filter((l) => done.includes(l.id)).length} of {p.lessons.length} lessons done</p>
            <Button disabled={!unlocked(p)} onClick={() => setPath(p)}>
              {!unlocked(p) ? <><FiLock /> Finish the other paths first</> : complete(p) ? 'Review' : 'Start path'}
            </Button>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Quizzes">
          {QUIZZES.map((q) => (
            <div key={q.id} className="flex justify-between items-center gap-3 mb-3">
              <div><p className="font-semibold">{q.title}</p><p className="text-xs text-gray-400">{scores[q.id] === undefined ? 'Not started' : `Best: ${scores[q.id]} / ${q.questions.length}`}</p></div>
              <Button variant="violet" onClick={() => setQuiz(q)}>Take quiz</Button>
            </div>
          ))}
          <p className="text-sm mt-4"><Link className="text-brand-cyan underline" to="/info/faq">Read the FAQ</Link></p>
        </Card>
        <div id="community">
          <Card title="Tutorials">
            {!tutorials.length && <p className="text-sm text-gray-400 mb-3">No tutorials written yet. Yours are kept on this device.</p>}
            {tutorials.map((t) => (
              <button type="button" key={t.id} onClick={() => setReading(t)} className="block w-full text-left p-2 rounded-lg hover:bg-gray-700/40">
                <span className="font-semibold">{t.title}</span><span className="block text-xs text-gray-500">{new Date(t.date).toLocaleDateString()}</span>
              </button>
            ))}
            <Button variant="ghost" className="mt-3" onClick={() => setDraft({ title: '', text: '' })}>Submit tutorial</Button>
          </Card>
        </div>
      </div>

      {path && (
        <Modal wide title={path.title} onClose={() => setPath(null)}>
          {path.lessons.map((lesson) => (
            <div key={lesson.id} className="mb-5">
              <h4 className="font-bold mb-1">{lesson.title}</h4>
              <p className="text-sm text-gray-300 mb-2">{lesson.text}</p>
              <Button variant={done.includes(lesson.id) ? 'success' : 'ghost'} className="text-sm py-1" onClick={() => toggleLesson(lesson.id)}>
                {done.includes(lesson.id) ? <><FiCheckCircle /> Completed</> : 'Mark complete'}
              </Button>
            </div>
          ))}
        </Modal>
      )}
      {quiz && <Modal title={quiz.title} onClose={() => setQuiz(null)}><Quiz quiz={quiz} onFinish={finishQuiz} /></Modal>}
      {draft && (
        <Modal title="Submit tutorial" onClose={() => setDraft(null)}>
          <form onSubmit={submitTutorial} className="space-y-3">
            <input className={inputCls} placeholder="Title" maxLength={80} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <textarea className={inputCls} rows={7} placeholder="What did you learn?" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
            <Button type="submit" disabled={!draft.title.trim() || !draft.text.trim()}>Save</Button>
          </form>
        </Modal>
      )}
      {reading && (
        <Modal title={reading.title} onClose={() => setReading(null)}>
          <p className="whitespace-pre-wrap text-sm mb-4">{reading.text}</p>
          <Button variant="danger" onClick={() => { storeTutorials(tutorials.filter((t) => t.id !== reading.id)); setReading(null); }}>Delete</Button>
        </Modal>
      )}
    </Page>
  );
};

export default LearnPage;
