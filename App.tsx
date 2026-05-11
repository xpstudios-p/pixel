import { useState, useEffect, useRef, useCallback } from 'react';
import {
  User, Card, View, Theme,
  RARITY_COLORS, generateCard, getRankForXP,
  storage, playSound, IQ_QUESTIONS, SCIENCE_QUESTIONS,
  shuffleArray, TIPS, QuizQuestion
} from './types/index';

/* ─── AUTH ──────────────────────────────────────────── */
function Auth({ onLogin }: { onLogin: (u: User) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pfp, setPfp] = useState('https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop');

  const handlePfp = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { const r = new FileReader(); r.onloadend = () => setPfp(r.result as string); r.readAsDataURL(f); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    if (mode === 'login') {
      const saved = storage.getUser();
      if (saved && saved.username === username && saved.password === password) onLogin(saved);
      else { playSound('fail'); alert('Invalid credentials!'); }
    } else {
      const u: User = {
        username, password, pfp, coins: 200, xp: 0, rank: 'Rookie',
        gamesPlayed: 0, highScore: 0, ownedCards: [],
        dailyGamesPlayed: 0, lastDailyReset: Date.now(), lastDailyReward: 0,
        joinedAt: Date.now(), theme: 'dark',
      };
      storage.setUser(u);
      onLogin(u);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full blur-[120px]" style={{ background: 'var(--accent)', opacity: 0.07 }} />
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full blur-[120px]" style={{ background: 'var(--accent2)', opacity: 0.07 }} />
      </div>
      <form onSubmit={submit} className="relative z-10 w-full max-w-sm p-8 rounded-3xl anim-slide" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 mb-4 text-2xl shadow-lg">🎮</div>
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Pixel Hub</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>Gamified Learning Platform</p>
        </div>
        {mode === 'signup' && (
          <div className="flex flex-col items-center mb-6">
            <div className="relative group">
              <img src={pfp} alt="" className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-500/40" />
              <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-white text-xs">Upload
                <input type="file" accept="image/*" className="hidden" onChange={handlePfp} />
              </label>
            </div>
          </div>
        )}
        <div className="space-y-4">
          <input required value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text)' }} />
          <input required type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text)' }} />
          <button type="submit" className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white font-bold text-sm uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition-all">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </div>
        <p className="text-center text-xs mt-6" style={{ color: 'var(--muted)' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="font-bold text-blue-400 hover:underline">{mode === 'login' ? 'Sign Up' : 'Sign In'}</button>
        </p>
      </form>
    </div>
  );
}

/* ─── SIDEBAR ───────────────────────────────────────── */
function Sidebar({ view, setView, coins, onLogout }: { view: View; setView: (v: View) => void; coins: number; onLogout: () => void }) {
  const items: { id: View; icon: string; label: string }[] = [
    { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'profile', icon: '👤', label: 'Profile' },
    { id: 'games', icon: '🎮', label: 'Games' },
    { id: 'cards', icon: '🃏', label: 'Cards' },
    { id: 'tools', icon: '🔧', label: 'Tools' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];
  return (
    <div className="w-16 md:w-56 flex-shrink-0 flex flex-col h-screen border-r" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="p-4 md:px-5 md:py-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-base flex-shrink-0">🎮</div>
        <span className="hidden md:block font-extrabold text-lg" style={{ color: 'var(--text)' }}>Pixel Hub</span>
      </div>
      <div className="flex-1 px-2 md:px-3 space-y-1 mt-2">
        {items.map(it => (
          <button key={it.id} onClick={() => { playSound('click'); setView(it.id); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{ background: view === it.id ? 'rgba(59,130,246,0.12)' : 'transparent', color: view === it.id ? 'var(--accent)' : 'var(--muted)' }}>
            <span className="text-base flex-shrink-0">{it.icon}</span>
            <span className="hidden md:block">{it.label}</span>
          </button>
        ))}
      </div>
      <div className="p-3 space-y-3">
        <div className="hidden md:block p-3 rounded-xl" style={{ background: 'rgba(250,204,21,0.08)', border: '1px solid rgba(250,204,21,0.15)' }}>
          <p className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest">Coins</p>
          <p className="text-lg font-extrabold" style={{ color: 'var(--text)' }}>🪙 {coins.toLocaleString()}</p>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 text-sm font-semibold hover:bg-red-500/10 transition-colors">
          <span>🚪</span><span className="hidden md:block">Logout</span>
        </button>
      </div>
    </div>
  );
}

/* ─── DASHBOARD ─────────────────────────────────────── */
function Dashboard({ user, setView }: { user: User; setView: (v: View) => void }) {
  const rk = getRankForXP(user.xp);
  const pct = rk.nextXP > rk.prevXP ? Math.min(((user.xp - rk.prevXP) / (rk.nextXP - rk.prevXP)) * 100, 100) : 100;
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  const canClaim = Date.now() - user.lastDailyReward >= 86400000;

  return (
    <div className="space-y-6 anim-fade">
      <div>
        <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Welcome back, {user.username}!</h2>
        <p style={{ color: 'var(--muted)' }} className="text-sm mt-1">{tip}</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Rank', value: `${rk.icon} ${rk.rank}`, color: '#f59e0b' },
          { label: 'Coins', value: `🪙 ${user.coins.toLocaleString()}`, color: '#10b981' },
          { label: 'Games Played', value: user.gamesPlayed.toString(), color: '#3b82f6' },
          { label: 'High Score', value: user.highScore.toString(), color: '#8b5cf6' },
        ].map(s => (
          <div key={s.label} className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: s.color }}>{s.label}</p>
            <p className="text-xl font-extrabold mt-1" style={{ color: 'var(--text)' }}>{s.value}</p>
          </div>
        ))}
      </div>
      <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-2">
          <p className="text-xs font-bold" style={{ color: 'var(--muted)' }}>XP Progress — {rk.rank}</p>
          <p className="text-xs font-bold" style={{ color: 'var(--accent)' }}>{user.xp} / {rk.nextXP} XP</p>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: '🎮', title: 'Play Games', desc: 'Earn coins & XP', action: () => setView('games') },
          { icon: '🃏', title: 'Card Shop', desc: 'Collect rare cards', action: () => setView('cards') },
          { icon: canClaim ? '🎁' : '✅', title: canClaim ? 'Daily Reward' : 'Claimed Today', desc: canClaim ? '+100 coins' : 'Come back tomorrow', action: () => {} },
        ].map(c => (
          <button key={c.title} onClick={c.action} className="p-5 rounded-2xl text-left hover:scale-[1.02] active:scale-[0.98] transition-all" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <span className="text-2xl">{c.icon}</span>
            <p className="font-bold mt-2" style={{ color: 'var(--text)' }}>{c.title}</p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>{c.desc}</p>
          </button>
        ))}
      </div>
      <div className="text-center pt-4">
        <a href="https://xpstudios-p.github.io/" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-80"
          style={{ background: 'var(--accent)', color: '#fff' }}>
          🚀 Visit Developer Portfolio
        </a>
      </div>
    </div>
  );
}

/* ─── PROFILE ───────────────────────────────────────── */
function Profile({ user, onUpdate }: { user: User; onUpdate: (u: User) => void }) {
  const rk = getRankForXP(user.xp);
  const pct = rk.nextXP > rk.prevXP ? Math.min(((user.xp - rk.prevXP) / (rk.nextXP - rk.prevXP)) * 100, 100) : 100;
  const handlePfp = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { const r = new FileReader(); r.onloadend = () => { onUpdate({ ...user, pfp: r.result as string }); }; r.readAsDataURL(f); }
  };

  return (
    <div className="space-y-6 anim-fade">
      <div className="p-8 rounded-3xl text-center relative overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="relative inline-block group">
          <img src={user.pfp} alt="" className="w-28 h-28 rounded-3xl object-cover border-4 mx-auto" style={{ borderColor: 'var(--accent)' }} />
          <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-3xl opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-white text-xs mx-auto">
            Edit<input type="file" accept="image/*" className="hidden" onChange={handlePfp} />
          </label>
        </div>
        <h3 className="text-2xl font-extrabold mt-4" style={{ color: 'var(--text)' }}>{user.username}</h3>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mt-2" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
          {rk.icon} {rk.rank}
        </div>
        <div className="mt-4 max-w-xs mx-auto">
          <div className="flex justify-between text-xs font-bold mb-1" style={{ color: 'var(--muted)' }}>
            <span>{user.xp} XP</span><span>{rk.nextXP} XP</span>
          </div>
          <div className="w-full h-2.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Coins', value: user.coins, icon: '🪙' },
          { label: 'Games Played', value: user.gamesPlayed, icon: '🎮' },
          { label: 'High Score', value: user.highScore, icon: '🏆' },
          { label: 'Cards Owned', value: user.ownedCards.length, icon: '🃏' },
        ].map(s => (
          <div key={s.label} className="p-4 rounded-2xl text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-xl font-extrabold" style={{ color: 'var(--text)' }}>{s.value}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── QUIZ COMPONENT ────────────────────────────────── */
function QuizGame({ questions, title, icon, onComplete }: { questions: QuizQuestion[]; title: string; icon: string; onComplete: (score: number) => void }) {
  const qs = useRef(shuffleArray(questions).slice(0, 5)).current;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const q = qs[idx];
  const pick = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.answer;
    if (correct) { setScore(s => s + q.points); playSound('win'); } else playSound('fail');
    setTimeout(() => {
      if (idx < qs.length - 1) { setIdx(idx + 1); setSelected(null); }
      else { setDone(true); playSound('levelup'); onComplete(score + (correct ? q.points : 0)); }
    }, 1000);
  };

  if (done) return (
    <div className="text-center p-8 rounded-3xl anim-slide" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-5xl mb-4">🏆</p>
      <h3 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Quiz Complete!</h3>
      <p className="mt-2" style={{ color: 'var(--muted)' }}>Score: <span className="font-extrabold text-blue-400">{score}</span> points</p>
      <p className="mt-1" style={{ color: 'var(--muted)' }}>Coins earned: <span className="font-extrabold text-yellow-400">+{score * 2}</span></p>
    </div>
  );

  return (
    <div className="space-y-6 anim-fade">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{icon}</span>
        <div>
          <h3 className="text-xl font-extrabold" style={{ color: 'var(--text)' }}>{title}</h3>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>Question {idx + 1} of {qs.length}</p>
        </div>
      </div>
      <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--accent)' }}>{q.category}</p>
        <p className="text-lg font-bold mb-6" style={{ color: 'var(--text)' }}>{q.question}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((opt, i) => {
            let bg = 'var(--surface)'; let border = 'var(--border)'; let color = 'var(--text)';
            if (selected !== null) {
              if (i === q.answer) { bg = 'rgba(16,185,129,0.1)'; border = '#10b981'; color = '#10b981'; }
              else if (i === selected) { bg = 'rgba(239,68,68,0.1)'; border = '#ef4444'; color = '#ef4444'; }
            }
            return (
              <button key={i} disabled={selected !== null} onClick={() => pick(i)}
                className="p-4 rounded-xl text-left font-semibold text-sm transition-all hover:scale-[1.02]"
                style={{ background: bg, border: `1px solid ${border}`, color }}>
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── REACTION GAME ─────────────────────────────────── */
function ReactionGame({ onComplete }: { onComplete: (score: number) => void }) {
  const [state, setState] = useState<'waiting' | 'ready' | 'go' | 'done'>('waiting');
  const [time, setTime] = useState(0);
  const startRef = useRef(0);

  const begin = () => {
    setState('ready');
    const delay = 1500 + Math.random() * 3000;
    setTimeout(() => { setState('go'); startRef.current = Date.now(); }, delay);
  };
  const click = () => {
    if (state === 'ready') { setState('done'); setTime(-1); playSound('fail'); }
    else if (state === 'go') {
      const t = Date.now() - startRef.current;
      setTime(t); setState('done');
      const pts = Math.max(0, 200 - Math.floor(t / 5));
      playSound('win'); onComplete(pts);
    }
  };

  return (
    <div className="space-y-4 anim-fade">
      <h3 className="text-xl font-extrabold" style={{ color: 'var(--text)' }}>⚡ Reaction Speed Test</h3>
      <button onClick={state === 'waiting' || state === 'done' ? begin : click}
        className="w-full h-64 rounded-2xl text-2xl font-extrabold transition-all active:scale-[0.99]"
        style={{
          background: state === 'ready' ? '#ef4444' : state === 'go' ? '#10b981' : 'var(--surface)',
          border: `1px solid ${state === 'ready' ? '#ef4444' : state === 'go' ? '#10b981' : 'var(--border)'}`,
          color: state === 'ready' || state === 'go' ? '#fff' : 'var(--text)',
        }}>
        {state === 'waiting' ? 'Click to Start' : state === 'ready' ? 'Wait for green...' : state === 'go' ? 'CLICK NOW!' : time < 0 ? 'Too early! Click to retry' : `${time}ms — Click to retry`}
      </button>
    </div>
  );
}

/* ─── MEMORY GAME ───────────────────────────────────── */
function MemoryGame({ onComplete }: { onComplete: (score: number) => void }) {
  const emojis = ['🎮', '🔮', '⚡', '🌊', '🔥', '🌙', '⚔️', '🛡️'];
  const [cards] = useState(() => shuffleArray([...emojis, ...emojis].map((e, i) => ({ id: i, emoji: e }))));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  const flip = (i: number) => {
    if (busy || flipped.includes(i) || matched.includes(i)) return;
    playSound('click');
    const nf = [...flipped, i];
    setFlipped(nf);
    if (nf.length === 2) {
      setBusy(true);
      if (cards[nf[0]].emoji === cards[nf[1]].emoji) {
        setMatched(m => [...m, ...nf]);
        setFlipped([]); setBusy(false);
        playSound('win');
        if (matched.length + 2 === cards.length) { playSound('levelup'); onComplete(50); }
      } else {
        setTimeout(() => { setFlipped([]); setBusy(false); }, 800);
      }
    }
  };

  return (
    <div className="space-y-4 anim-fade">
      <h3 className="text-xl font-extrabold" style={{ color: 'var(--text)' }}>🧠 Memory Match</h3>
      <div className="grid grid-cols-4 gap-2">
        {cards.map((c, i) => {
          const isOpen = flipped.includes(i) || matched.includes(i);
          return (
            <button key={c.id + '-' + i} onClick={() => flip(i)}
              className="aspect-square rounded-xl text-2xl flex items-center justify-center transition-all duration-300"
              style={{
                background: isOpen ? 'var(--accent)' : 'var(--surface)',
                border: `1px solid ${isOpen ? 'var(--accent)' : 'var(--border)'}`,
                transform: isOpen ? 'rotateY(180deg)' : 'none',
                color: isOpen ? '#fff' : 'transparent',
              }}>
              {isOpen ? c.emoji : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── GAMES HUB ─────────────────────────────────────── */
function GamesHub({ user, onUpdate }: { user: User; onUpdate: (u: User) => void }) {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const maxDaily = 10;
  const canPlay = user.dailyGamesPlayed < maxDaily;

  const finishGame = useCallback((score: number) => {
    const coins = score * 2;
    const xp = score;
    const oldRank = getRankForXP(user.xp).rank;
    const newXp = user.xp + xp;
    const newRank = getRankForXP(newXp).rank;
    if (newRank !== oldRank) playSound('levelup');
    onUpdate({
      ...user,
      coins: user.coins + coins,
      xp: newXp,
      rank: newRank,
      gamesPlayed: user.gamesPlayed + 1,
      highScore: Math.max(user.highScore, score),
      dailyGamesPlayed: user.dailyGamesPlayed + 1,
    });
  }, [user, onUpdate]);

  const games = [
    { id: 'iq', icon: '🧠', title: 'IQ Quiz', desc: 'Logic & math challenges', color: '#8b5cf6' },
    { id: 'science', icon: '🔬', title: 'Science Quiz', desc: 'Biology, physics, chemistry', color: '#10b981' },
    { id: 'reaction', icon: '⚡', title: 'Reaction Speed', desc: 'Test your reflexes', color: '#f59e0b' },
    { id: 'memory', icon: '🎴', title: 'Memory Match', desc: 'Flip & match pairs', color: '#3b82f6' },
  ];

  if (activeGame && canPlay) return (
    <div>
      <button onClick={() => setActiveGame(null)} className="flex items-center gap-2 text-sm font-bold mb-4 hover:opacity-80" style={{ color: 'var(--accent)' }}>← Back to Games</button>
      {activeGame === 'iq' && <QuizGame questions={IQ_QUESTIONS} title="IQ Quiz" icon="🧠" onComplete={finishGame} />}
      {activeGame === 'science' && <QuizGame questions={SCIENCE_QUESTIONS} title="Science Quiz" icon="🔬" onComplete={finishGame} />}
      {activeGame === 'reaction' && <ReactionGame onComplete={finishGame} />}
      {activeGame === 'memory' && <MemoryGame onComplete={finishGame} />}
    </div>
  );

  return (
    <div className="space-y-6 anim-fade">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>🎮 Games Arena</h2>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>{canPlay ? `${maxDaily - user.dailyGamesPlayed} games remaining today` : 'Daily limit reached!'}</p>
        </div>
        <div className="px-4 py-2 rounded-xl text-sm font-bold" style={{ background: canPlay ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: canPlay ? '#10b981' : '#ef4444', border: `1px solid ${canPlay ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
          {user.dailyGamesPlayed} / {maxDaily}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {games.map(g => (
          <button key={g.id} onClick={() => canPlay ? setActiveGame(g.id) : null} disabled={!canPlay}
            className="p-6 rounded-2xl text-left hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            style={{ background: 'var(--surface)', border: `1px solid var(--border)` }}>
            <span className="text-3xl">{g.icon}</span>
            <h3 className="text-lg font-extrabold mt-3" style={{ color: 'var(--text)' }}>{g.title}</h3>
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{g.desc}</p>
            <div className="mt-3 w-full h-1 rounded-full" style={{ background: `${g.color}20` }}>
              <div className="h-full rounded-full" style={{ background: g.color, width: '60%' }} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── CARDS (Shop + Collection) ─────────────────────── */
function Cards({ user, onUpdate }: { user: User; onUpdate: (u: User) => void }) {
  const [tab, setTab] = useState<'shop' | 'collection'>('shop');
  const [newCard, setNewCard] = useState<Card | null>(null);

  const buyPack = (cost: number) => {
    if (user.coins < cost) { playSound('fail'); return; }
    playSound('levelup');
    const card = generateCard();
    setNewCard(card);
    onUpdate({ ...user, coins: user.coins - cost, ownedCards: [...user.ownedCards, card] });
  };

  return (
    <div className="space-y-6 anim-fade">
      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>🃏 Cards</h2>
        <div className="flex rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          {(['shop', 'collection'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all"
              style={{ background: tab === t ? 'var(--accent)' : 'transparent', color: tab === t ? '#fff' : 'var(--muted)' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {newCard && (
        <div className="p-6 rounded-2xl text-center anim-level" style={{ background: 'var(--surface)', border: `2px solid ${RARITY_COLORS[newCard.rarity]}` }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: RARITY_COLORS[newCard.rarity] }}>{newCard.rarity}</p>
          <p className="text-4xl mb-2">{newCard.icon}</p>
          <p className="text-lg font-extrabold" style={{ color: 'var(--text)' }}>{newCard.name}</p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Power: {newCard.power}</p>
          <button onClick={() => setNewCard(null)} className="mt-4 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: 'var(--accent)', color: '#fff' }}>Add to Collection</button>
        </div>
      )}

      {tab === 'shop' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: 'Basic Pack', cost: 50, icon: '📦', desc: 'Common to Rare cards' },
            { name: 'Premium Pack', cost: 150, icon: '💎', desc: 'Rare to Epic cards' },
            { name: 'Legendary Pack', cost: 500, icon: '👑', desc: 'Epic to Legendary cards' },
          ].map(p => (
            <button key={p.name} onClick={() => buyPack(p.cost)}
              className="p-6 rounded-2xl text-center hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-4xl mb-3">{p.icon}</p>
              <p className="font-extrabold" style={{ color: 'var(--text)' }}>{p.name}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{p.desc}</p>
              <p className="text-sm font-bold mt-3 text-yellow-400">🪙 {p.cost}</p>
            </button>
          ))}
        </div>
      )}

      {tab === 'collection' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {user.ownedCards.length === 0 && <p className="col-span-full text-center py-12" style={{ color: 'var(--muted)' }}>No cards yet. Visit the shop!</p>}
          {user.ownedCards.map(c => (
            <div key={c.id} className="p-4 rounded-2xl hover:scale-105 transition-transform"
              style={{ background: 'var(--surface)', border: `1px solid ${RARITY_COLORS[c.rarity]}40` }}>
              <p className="text-2xl text-center">{c.icon}</p>
              <p className="text-xs font-extrabold mt-2 truncate" style={{ color: 'var(--text)' }}>{c.name}</p>
              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] font-bold" style={{ color: RARITY_COLORS[c.rarity] }}>{c.rarity}</span>
                <span className="text-[10px] font-bold" style={{ color: 'var(--muted)' }}>⚡{c.power}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── TOOLS ─────────────────────────────────────────── */
function Tools() {
  const [pw, setPw] = useState('');
  const [len, setLen] = useState(16);
  const [sym, setSym] = useState(true);
  const [num, setNum] = useState(true);
  const [speedTest, setSpeedTest] = useState<'idle' | 'testing' | 'done'>('idle');
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);

  const genPw = () => {
    let chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (num) chars += '0123456789';
    if (sym) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    let result = '';
    for (let i = 0; i < len; i++) result += chars[Math.floor(Math.random() * chars.length)];
    setPw(result); playSound('click');
  };
  const copy = () => { navigator.clipboard.writeText(pw); playSound('click'); };

  const runSpeedTest = () => {
    setSpeedTest('testing'); setDownloadSpeed(0); setUploadSpeed(0);
    const dlTarget = 50 + Math.random() * 200;
    const ulTarget = 20 + Math.random() * 80;
    let dlProgress = 0;
    const dlInterval = setInterval(() => {
      dlProgress += Math.random() * 15;
      if (dlProgress >= dlTarget) { dlProgress = dlTarget; clearInterval(dlInterval); setDownloadSpeed(Math.round(dlTarget));
        let ulProgress = 0;
        const ulInterval = setInterval(() => {
          ulProgress += Math.random() * 10;
          if (ulProgress >= ulTarget) { ulProgress = ulTarget; clearInterval(ulInterval); setUploadSpeed(Math.round(ulTarget)); setSpeedTest('done'); playSound('win'); }
          else setUploadSpeed(Math.round(ulProgress));
        }, 100);
      }
      else setDownloadSpeed(Math.round(dlProgress));
    }, 100);
  };

  return (
    <div className="space-y-6 anim-fade">
      <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>🔧 Utility Tools</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Password Generator */}
        <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <h3 className="font-extrabold mb-4" style={{ color: 'var(--text)' }}>🔐 Password Generator</h3>
          <div className="flex gap-2 mb-4">
            <input readOnly value={pw} placeholder="Click generate..." className="flex-1 rounded-xl px-4 py-3 text-sm font-mono outline-none" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text)' }} />
            <button onClick={copy} className="px-4 rounded-xl text-sm font-bold" style={{ background: 'var(--accent)', color: '#fff' }}>📋</button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>Length: {len}</span>
              <input type="range" min={8} max={64} value={len} onChange={e => setLen(+e.target.value)} className="w-32" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setSym(!sym)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${sym ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'border border-white/10'}`} style={{ color: sym ? '' : 'var(--muted)' }}>Symbols</button>
              <button onClick={() => setNum(!num)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${num ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'border border-white/10'}`} style={{ color: num ? '' : 'var(--muted)' }}>Numbers</button>
            </div>
            <button onClick={genPw} className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all">Generate Password</button>
          </div>
        </div>

        {/* Speed Test */}
        <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <h3 className="font-extrabold mb-4" style={{ color: 'var(--text)' }}>📶 Network Speed Test</h3>
          {speedTest === 'idle' ? (
            <div className="flex flex-col items-center justify-center py-12">
              <button onClick={runSpeedTest} className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-white font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-500/20">START</button>
              <p className="text-xs mt-4" style={{ color: 'var(--muted)' }}>Simulated speed test</p>
            </div>
          ) : (
            <div className="space-y-6 py-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1"><span style={{ color: 'var(--muted)' }}>Download</span><span className="text-blue-400">{downloadSpeed} Mbps</span></div>
                <div className="w-full h-3 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}><div className="h-full rounded-full bg-blue-500 transition-all duration-200" style={{ width: `${Math.min(downloadSpeed / 2.5, 100)}%` }} /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1"><span style={{ color: 'var(--muted)' }}>Upload</span><span className="text-emerald-400">{uploadSpeed} Mbps</span></div>
                <div className="w-full h-3 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}><div className="h-full rounded-full bg-emerald-500 transition-all duration-200" style={{ width: `${Math.min(uploadSpeed / 1, 100)}%` }} /></div>
              </div>
              {speedTest === 'done' && (
                <button onClick={() => setSpeedTest('idle')} className="w-full py-2.5 rounded-xl text-sm font-bold" style={{ background: 'var(--accent)', color: '#fff' }}>Test Again</button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── SETTINGS ──────────────────────────────────────── */
function Settings({ user, onUpdate }: { user: User; onUpdate: (u: User) => void }) {
  const themes: { id: Theme; label: string; icon: string; preview: string }[] = [
    { id: 'dark', label: 'Dark', icon: '🌙', preview: '#0f172a' },
    { id: 'light', label: 'Light', icon: '☀️', preview: '#f8fafc' },
    { id: 'blue', label: 'Blue Tech', icon: '🔵', preview: '#0c1222' },
    { id: 'minimal', label: 'Minimal', icon: '⬜', preview: '#fafaf9' },
  ];
  return (
    <div className="space-y-6 anim-fade">
      <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>⚙️ Settings</h2>
      <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h3 className="font-extrabold mb-4" style={{ color: 'var(--text)' }}>🎨 Theme</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {themes.map(t => (
            <button key={t.id} onClick={() => { playSound('click'); onUpdate({ ...user, theme: t.id }); }}
              className="p-4 rounded-xl text-center transition-all hover:scale-105"
              style={{ background: t.preview, border: user.theme === t.id ? '2px solid var(--accent)' : '2px solid var(--border)' }}>
              <span className="text-xl">{t.icon}</span>
              <p className="text-xs font-bold mt-2" style={{ color: t.id === 'dark' || t.id === 'blue' ? '#fff' : '#000' }}>{t.label}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="text-center pt-8">
        <a href="https://xpstudios-p.github.io/" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
          style={{ background: 'var(--accent)', color: '#fff' }}>
          🚀 Visit Developer Portfolio
        </a>
      </div>
    </div>
  );
}

/* ─── MAIN APP ──────────────────────────────────────── */
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('dashboard');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = storage.getUser();
    if (saved) setUser(saved);
    setTimeout(() => setReady(true), 600);
  }, []);

  useEffect(() => {
    if (user) {
      storage.setUser(user);
      document.documentElement.setAttribute('data-theme', user.theme);
    }
  }, [user]);

  // Reset daily games every 24h
  useEffect(() => {
    if (!user) return;
    if (Date.now() - user.lastDailyReset >= 86400000) {
      setUser({ ...user, dailyGamesPlayed: 0, lastDailyReset: Date.now() });
    }
  }, [user]);

  const handleUpdate = useCallback((u: User) => setUser(u), []);

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 animate-pulse" />
    </div>
  );

  if (!user) return <Auth onLogin={u => { playSound('levelup'); setUser(u); }} />;

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <Sidebar view={view} setView={setView} coins={user.coins} onLogout={() => { storage.logout(); setUser(null); }} />
      <main className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide">
        <div className="max-w-5xl mx-auto pb-8">
          {view === 'dashboard' && <Dashboard user={user} setView={setView} />}
          {view === 'profile' && <Profile user={user} onUpdate={handleUpdate} />}
          {view === 'games' && <GamesHub user={user} onUpdate={handleUpdate} />}
          {view === 'cards' && <Cards user={user} onUpdate={handleUpdate} />}
          {view === 'tools' && <Tools />}
          {view === 'settings' && <Settings user={user} onUpdate={handleUpdate} />}
        </div>
        <footer className="text-center py-6 text-xs font-bold" style={{ color: 'var(--muted)' }}>© XPSTUDIOS-P</footer>
      </main>
    </div>
  );
}
