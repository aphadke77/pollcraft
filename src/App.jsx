import { useState, useEffect, useRef } from "react";

const defaultPolls = [
  {
    id: 1,
    question: "What's your preferred way to start the morning?",
    options: ["Coffee & quiet", "Quick workout", "Checking phone", "Big breakfast"],
    votes: [0, 0, 0, 0],
    multiSelect: false,
    active: true,
  },
];

const ACCENT = "#2563EB";
const PALETTE = [
  "#2563EB", "#7C3AED", "#059669", "#D97706",
  "#DC2626", "#0891B2", "#BE185D", "#65A30D",
];

function generateId() {
  return Date.now() + Math.random();
}

function PollCard({ poll, onVote, onDelete, onEdit, isAdmin }) {
  const total = poll.votes.reduce((a, b) => a + b, 0);
  const [selected, setSelected] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [animating, setAnimating] = useState(false);

  function handleSelect(i) {
    if (submitted) return;
    if (poll.multiSelect) {
      setSelected((prev) =>
        prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
      );
    } else {
      setSelected([i]);
    }
  }

  function handleSubmit() {
    if (selected.length === 0) return;
    setAnimating(true);
    setTimeout(() => {
      onVote(poll.id, selected);
      setSubmitted(true);
      setAnimating(false);
    }, 300);
  }

  const color = PALETTE[poll.id % PALETTE.length];

  return (
    <article
      className="poll-card"
      aria-label={`Poll: ${poll.question}`}
      style={{ "--card-accent": color }}
    >
      <div className="poll-card-header">
        <div className="poll-tag" style={{ background: color + "18", color }}>
          {poll.multiSelect ? "Multi-choice" : "Single choice"}
        </div>
        {isAdmin && (
          <div className="poll-actions">
            <button
              onClick={() => onEdit(poll)}
              aria-label="Edit poll"
              className="icon-btn"
            >✏️</button>
            <button
              onClick={() => onDelete(poll.id)}
              aria-label="Delete poll"
              className="icon-btn danger"
            >🗑️</button>
          </div>
        )}
      </div>

      <h2 className="poll-question">{poll.question}</h2>

      <div className="poll-options" role="group" aria-label="Poll options">
        {poll.options.map((opt, i) => {
          const pct = total > 0 ? Math.round((poll.votes[i] / total) * 100) : 0;
          const isSelected = selected.includes(i);
          const isWinner = submitted && poll.votes[i] === Math.max(...poll.votes) && poll.votes[i] > 0;

          return (
            <button
              key={i}
              className={`poll-option ${isSelected ? "selected" : ""} ${submitted ? "voted" : ""} ${isWinner ? "winner" : ""}`}
              onClick={() => handleSelect(i)}
              aria-pressed={isSelected}
              aria-label={`${opt}${submitted ? `, ${pct}%` : ""}`}
              disabled={submitted}
              style={{ "--accent": color }}
            >
              <div className="option-content">
                <span className="option-check" aria-hidden="true">
                  {isSelected ? "✓" : ""}
                </span>
                <span className="option-label">{opt}</span>
                {submitted && (
                  <span className="option-pct" aria-hidden="true">{pct}%</span>
                )}
              </div>
              {submitted && (
                <div
                  className="option-bar"
                  style={{ width: `${pct}%`, background: color }}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="poll-footer">
        <span className="vote-count" aria-live="polite">
          {total} {total === 1 ? "vote" : "votes"}
        </span>
        {!submitted && (
          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={selected.length === 0}
            style={{ background: color }}
            aria-label="Submit vote"
          >
            {animating ? "Submitting…" : "Vote"}
          </button>
        )}
        {submitted && (
          <span className="voted-badge" style={{ color }}>✓ Voted</span>
        )}
      </div>
    </article>
  );
}

function PollForm({ initial, onSave, onCancel }) {
  const [question, setQuestion] = useState(initial?.question || "");
  const [options, setOptions] = useState(initial?.options?.join("\n") || "Option A\nOption B\nOption C");
  const [multiSelect, setMultiSelect] = useState(initial?.multiSelect || false);
  const [error, setError] = useState("");
  const questionRef = useRef(null);

  useEffect(() => { questionRef.current?.focus(); }, []);

  function handleSave() {
    const opts = options.split("\n").map(o => o.trim()).filter(Boolean);
    if (!question.trim()) return setError("Please enter a question.");
    if (opts.length < 2) return setError("Add at least 2 options.");
    if (opts.length > 10) return setError("Maximum 10 options allowed.");
    setError("");
    onSave({
      id: initial?.id || generateId(),
      question: question.trim(),
      options: opts,
      votes: initial ? initial.votes.slice(0, opts.length).concat(
        Array(Math.max(0, opts.length - initial.votes.length)).fill(0)
      ) : Array(opts.length).fill(0),
      multiSelect,
      active: true,
    });
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Poll editor">
      <div className="modal">
        <h2 className="modal-title">{initial ? "Edit Poll" : "Create New Poll"}</h2>

        {error && <div className="form-error" role="alert">{error}</div>}

        <label className="form-label">
          Question
          <input
            ref={questionRef}
            className="form-input"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="What do you want to ask?"
            maxLength={120}
          />
        </label>

        <label className="form-label">
          Options <span className="form-hint">(one per line, 2–10)</span>
          <textarea
            className="form-input"
            value={options}
            onChange={e => setOptions(e.target.value)}
            rows={5}
            placeholder="Option A&#10;Option B&#10;Option C"
          />
        </label>

        <label className="form-label toggle-row">
          <span>Allow multiple selections</span>
          <button
            role="switch"
            aria-checked={multiSelect}
            className={`toggle ${multiSelect ? "on" : ""}`}
            onClick={() => setMultiSelect(p => !p)}
          >
            <span className="toggle-thumb" />
          </button>
        </label>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>
            {initial ? "Save Changes" : "Create Poll"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [polls, setPolls] = useState(defaultPolls);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPoll, setEditingPoll] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  function handleVote(pollId, indices) {
    setPolls(prev => prev.map(p => {
      if (p.id !== pollId) return p;
      const votes = [...p.votes];
      indices.forEach(i => { votes[i] = (votes[i] || 0) + 1; });
      return { ...p, votes };
    }));
  }

  function handleDelete(pollId) {
    if (!window.confirm("Delete this poll?")) return;
    setPolls(prev => prev.filter(p => p.id !== pollId));
  }

  function handleSave(poll) {
    setPolls(prev => {
      const exists = prev.find(p => p.id === poll.id);
      return exists ? prev.map(p => p.id === poll.id ? poll : p) : [poll, ...prev];
    });
    setShowForm(false);
    setEditingPoll(null);
  }

  function handleEdit(poll) {
    setEditingPoll(poll);
    setShowForm(true);
  }

  const filtered = polls.filter(p => {
    const matchSearch = p.question.toLowerCase().includes(search.toLowerCase());
    if (filter === "multi") return p.multiSelect && matchSearch;
    if (filter === "single") return !p.multiSelect && matchSearch;
    return matchSearch;
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #F7F5F0;
          --surface: #FFFFFF;
          --border: #E8E4DC;
          --text: #1A1714;
          --text-2: #6B6560;
          --text-3: #A09A93;
          --radius: 16px;
          --shadow: 0 2px 12px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.05);
          --shadow-lg: 0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06);
        }

        body {
          font-family: 'DM Sans', sans-serif;
          background: var(--bg);
          color: var(--text);
          min-height: 100vh;
          line-height: 1.5;
        }

        /* HEADER */
        .header {
          background: var(--surface);
          border-bottom: 1px solid var(--border);
          padding: 0 24px;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-inner {
          max-width: 860px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 16px;
          height: 64px;
        }
        .logo {
          font-family: 'Fraunces', serif;
          font-size: 22px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: -0.5px;
          flex-shrink: 0;
        }
        .logo span { color: #2563EB; }
        .header-spacer { flex: 1; }
        .admin-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-2);
          cursor: pointer;
          padding: 6px 12px;
          border-radius: 8px;
          border: 1px solid var(--border);
          background: transparent;
          transition: all .2s;
        }
        .admin-toggle:hover { background: var(--bg); }
        .admin-toggle.active { color: #2563EB; border-color: #93C5FD; background: #EFF6FF; }

        /* MAIN */
        .main {
          max-width: 860px;
          margin: 0 auto;
          padding: 32px 24px 80px;
        }

        /* TOOLBAR */
        .toolbar {
          display: flex;
          gap: 12px;
          margin-bottom: 28px;
          flex-wrap: wrap;
          align-items: center;
        }
        .search-wrap {
          flex: 1;
          min-width: 180px;
          position: relative;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-3);
          pointer-events: none;
          font-size: 15px;
        }
        .search-input {
          width: 100%;
          padding: 9px 12px 9px 36px;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: var(--surface);
          font-size: 14px;
          font-family: inherit;
          color: var(--text);
          outline: none;
          transition: border-color .2s;
        }
        .search-input:focus { border-color: #2563EB; }
        .search-input::placeholder { color: var(--text-3); }

        .filter-group { display: flex; gap: 6px; }
        .filter-btn {
          padding: 8px 14px;
          border-radius: 8px;
          border: 1px solid var(--border);
          background: var(--surface);
          font-size: 13px;
          font-weight: 500;
          color: var(--text-2);
          cursor: pointer;
          transition: all .2s;
          font-family: inherit;
        }
        .filter-btn:hover { background: var(--bg); }
        .filter-btn.active { background: #2563EB; color: white; border-color: #2563EB; }

        .create-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 9px 18px;
          background: #1A1714;
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: opacity .2s, transform .1s;
          white-space: nowrap;
        }
        .create-btn:hover { opacity: .85; }
        .create-btn:active { transform: scale(.98); }

        /* POLLS GRID */
        .polls-grid {
          display: grid;
          gap: 20px;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
        }
        @media (max-width: 600px) {
          .polls-grid { grid-template-columns: 1fr; }
          .toolbar { flex-direction: column; align-items: stretch; }
          .filter-group { flex-wrap: wrap; }
        }

        /* POLL CARD */
        .poll-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 22px;
          box-shadow: var(--shadow);
          display: flex;
          flex-direction: column;
          gap: 16px;
          transition: box-shadow .2s;
        }
        .poll-card:hover { box-shadow: var(--shadow-lg); }

        .poll-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .poll-tag {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .5px;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .poll-actions { display: flex; gap: 6px; }
        .icon-btn {
          width: 30px;
          height: 30px;
          border-radius: 7px;
          border: 1px solid var(--border);
          background: transparent;
          cursor: pointer;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background .15s;
        }
        .icon-btn:hover { background: var(--bg); }
        .icon-btn.danger:hover { background: #FEF2F2; border-color: #FECACA; }

        .poll-question {
          font-family: 'Fraunces', serif;
          font-size: 18px;
          font-weight: 600;
          line-height: 1.35;
          color: var(--text);
        }

        /* OPTIONS */
        .poll-options {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .poll-option {
          position: relative;
          overflow: hidden;
          border: 1.5px solid var(--border);
          border-radius: 10px;
          background: var(--surface);
          padding: 11px 14px;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
          font-size: 14px;
          color: var(--text);
          transition: border-color .15s, background .15s;
          width: 100%;
        }
        .poll-option:hover:not(:disabled) { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 5%, white); }
        .poll-option.selected { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 8%, white); }
        .poll-option.voted { cursor: default; }
        .poll-option.winner { border-color: var(--accent); }

        .option-content {
          display: flex;
          align-items: center;
          gap: 10px;
          position: relative;
          z-index: 1;
        }
        .option-check {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 1.5px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          flex-shrink: 0;
          color: white;
          transition: all .15s;
          background: transparent;
        }
        .poll-option.selected .option-check {
          border-color: var(--accent);
          background: var(--accent);
        }
        .option-label { flex: 1; font-weight: 500; }
        .option-pct {
          font-size: 13px;
          font-weight: 600;
          color: var(--accent);
          margin-left: auto;
        }
        .option-bar {
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          opacity: .1;
          transition: width .6s cubic-bezier(.4,0,.2,1);
          border-radius: 9px;
        }

        /* FOOTER */
        .poll-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--border);
          padding-top: 14px;
          margin-top: 2px;
        }
        .vote-count {
          font-size: 13px;
          color: var(--text-3);
          font-weight: 500;
        }
        .submit-btn {
          padding: 8px 20px;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: opacity .2s, transform .1s;
        }
        .submit-btn:hover:not(:disabled) { opacity: .85; }
        .submit-btn:disabled { opacity: .4; cursor: not-allowed; }
        .submit-btn:active:not(:disabled) { transform: scale(.97); }
        .voted-badge {
          font-size: 13px;
          font-weight: 600;
        }

        /* EMPTY STATE */
        .empty {
          text-align: center;
          padding: 64px 24px;
          color: var(--text-3);
        }
        .empty-icon { font-size: 48px; margin-bottom: 16px; }
        .empty-title {
          font-family: 'Fraunces', serif;
          font-size: 20px;
          color: var(--text-2);
          margin-bottom: 8px;
        }

        /* MODAL */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.35);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
          padding: 20px;
          backdrop-filter: blur(2px);
        }
        .modal {
          background: var(--surface);
          border-radius: 20px;
          padding: 28px;
          width: 100%;
          max-width: 480px;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          gap: 18px;
          max-height: 90vh;
          overflow-y: auto;
        }
        .modal-title {
          font-family: 'Fraunces', serif;
          font-size: 22px;
          font-weight: 700;
        }
        .form-label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text);
        }
        .form-hint { font-weight: 400; color: var(--text-3); }
        .form-input {
          padding: 10px 13px;
          border: 1.5px solid var(--border);
          border-radius: 10px;
          font-size: 14px;
          font-family: inherit;
          color: var(--text);
          background: var(--bg);
          outline: none;
          resize: vertical;
          transition: border-color .15s;
        }
        .form-input:focus { border-color: #2563EB; background: white; }
        .form-error {
          background: #FEF2F2;
          border: 1px solid #FECACA;
          color: #DC2626;
          padding: 10px 13px;
          border-radius: 8px;
          font-size: 13px;
        }
        .toggle-row {
          flex-direction: row !important;
          align-items: center;
          justify-content: space-between;
        }
        .toggle {
          width: 44px;
          height: 24px;
          border-radius: 12px;
          background: var(--border);
          border: none;
          cursor: pointer;
          position: relative;
          transition: background .2s;
          flex-shrink: 0;
        }
        .toggle.on { background: #2563EB; }
        .toggle-thumb {
          position: absolute;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          top: 3px;
          left: 3px;
          transition: transform .2s;
          box-shadow: 0 1px 3px rgba(0,0,0,.2);
        }
        .toggle.on .toggle-thumb { transform: translateX(20px); }

        .modal-footer {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          border-top: 1px solid var(--border);
          padding-top: 14px;
        }
        .btn-secondary {
          padding: 9px 18px;
          border-radius: 9px;
          border: 1px solid var(--border);
          background: transparent;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          color: var(--text-2);
          cursor: pointer;
          transition: background .15s;
        }
        .btn-secondary:hover { background: var(--bg); }
        .btn-primary {
          padding: 9px 20px;
          border-radius: 9px;
          border: none;
          background: #1A1714;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          color: white;
          cursor: pointer;
          transition: opacity .15s;
        }
        .btn-primary:hover { opacity: .85; }

        /* FOCUS VISIBLE */
        *:focus-visible {
          outline: 2px solid #2563EB;
          outline-offset: 2px;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      <header className="header">
        <div className="header-inner">
          <div className="logo">Poll<span>.</span>craft</div>
          <div className="header-spacer" />
          <button
            className={`admin-toggle ${isAdmin ? "active" : ""}`}
            onClick={() => setIsAdmin(p => !p)}
            aria-pressed={isAdmin}
          >
            {isAdmin ? "⚙️ Admin on" : "⚙️ Admin mode"}
          </button>
        </div>
      </header>

      <main className="main">
        <div className="toolbar">
          <div className="search-wrap">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              className="search-input"
              placeholder="Search polls…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search polls"
            />
          </div>

          <div className="filter-group" role="group" aria-label="Filter polls">
            {["all", "single", "multi"].map(f => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
              >
                {f === "all" ? "All" : f === "single" ? "Single" : "Multi"}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button className="create-btn" onClick={() => { setEditingPoll(null); setShowForm(true); }}>
              ＋ New Poll
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="empty" role="status">
            <div className="empty-icon">📭</div>
            <div className="empty-title">No polls found</div>
            <p>{isAdmin ? "Create one using the button above." : "Check back later."}</p>
          </div>
        ) : (
          <div className="polls-grid">
            {filtered.map(poll => (
              <PollCard
                key={poll.id}
                poll={poll}
                onVote={handleVote}
                onDelete={handleDelete}
                onEdit={handleEdit}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <PollForm
          initial={editingPoll}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingPoll(null); }}
        />
      )}
    </>
  );
}
