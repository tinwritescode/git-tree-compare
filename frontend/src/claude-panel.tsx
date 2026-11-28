// The Claude panel on the right of the diff, shared by Explain (one answer about a hunk) and Ask
// (a conversation). Claude's words are drawn as text: paragraphs, inline code and code blocks.
import {useEffect, useRef, useState} from 'react';
import {type ClaudePart, type TeachLang, teachSections, type TeachVoice, textBlocks, toolActivity, type Turn} from './claude-chat';
import {Button} from './ui/button';

export function ClaudePanel({title, turns, ask, onBack, onClose}: {
    title: string;
    turns: Turn[];
    // The question box, for Ask. prefill puts a question in it to edit and send, such as Why? on a finding.
    ask: {onSend: (question: string) => void; busy: boolean; prefill: {text: string; id: number} | null} | null;
    onBack?: () => void; // back to Teach me, when a follow-up from it opened Ask
    onClose: () => void; // stops a running answer too
}) {
    const end = useRef<HTMLDivElement>(null);
    const last = turns.at(-1);
    // Follow the answer as it streams.
    useEffect(() => end.current?.scrollIntoView({block: 'end'}), [last]);

    return (
        <aside className="claude-panel" aria-label={`Claude · ${title}`}>
            <div className="claude-panel-head">
                {onBack && <Button size="icon" onClick={onBack} aria-label="Back to Teach me" title="Back to Teach me">‹</Button>}
                <span className="claude-panel-title">Claude · {title}</span>
                <Button size="icon" onClick={onClose} aria-label="Close" title="Close (Esc)">×</Button>
            </div>
            <div className="claude-panel-body" aria-live="polite">
                {turns.length === 0 && ask && (
                    <p className="claude-panel-hint">Ask Claude about this change. It reads the diff and the code at the head, and changes nothing.</p>
                )}
                {turns.map(turn => <TurnView key={turn.taskId} turn={turn} showAsk={ask !== null}/>)}
                <div ref={end}/>
            </div>
            {ask && <AskBox key={ask.prefill?.id ?? 0} initial={ask.prefill?.text ?? ''} busy={ask.busy} onSend={ask.onSend} onClose={onClose}/>}
        </aside>
    );
}

function TurnView({turn, showAsk}: {turn: Turn; showAsk: boolean}) {
    const {status} = turn;
    return (
        <div className="claude-turn">
            {showAsk ? <div className="claude-ask">{turn.ask}</div> : <div className="claude-subject">{turn.ask}</div>}
            <div className="claude-answer">
                <div className="claude-label">
                    Claude
                    {status.kind === 'done' && status.costUsd !== null && <span className="brief-cost">${status.costUsd.toFixed(2)}</span>}
                </div>
                {turn.parts.map((part, i) => <PartView key={i} part={part}/>)}
                {status.kind === 'running' && turn.parts.length === 0 && <p className="claude-tool">Reading the diff…</p>}
                {status.kind === 'error' && <p className="claude-error">{status.message === 'Stopped.' ? 'Stopped.' : `Claude could not answer: ${status.message}`}</p>}
            </div>
        </div>
    );
}

function PartView({part}: {part: ClaudePart}) {
    switch (part.kind) {
        case 'tool':
            return <p className="claude-tool">{toolActivity(part)}</p>;
        case 'text':
            return (
                <>
                    {textBlocks(part.text).map((block, i) => (block.kind === 'code'
                        ? <pre key={i} className="claude-code">{block.text}</pre>
                        : <p key={i} className="claude-text">
                            {block.spans.map((span, j) => (span.kind === 'code' ? <code key={j}>{span.text}</code> : span.text))}
                        </p>))}
                </>
            );
        default: {
            const _exhaustive: never = part;
            return _exhaustive;
        }
    }
}

// AskBox: Enter sends, ⇧Enter starts a new line, Esc closes the panel.
function AskBox({initial, busy, onSend, onClose}: {initial: string; busy: boolean; onSend: (question: string) => void; onClose: () => void}) {
    const [question, setQuestion] = useState(initial);
    return (
        <div className="claude-ask-box">
            <textarea
                autoFocus
                rows={2}
                value={question}
                placeholder={busy ? 'Claude is answering… (Esc stops it)' : 'Ask about this change (Enter to send)'}
                aria-label="Question for Claude"
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        e.stopPropagation();
                        onClose();
                    } else if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        if (busy || !question.trim()) return;
                        onSend(question);
                        setQuestion('');
                    }
                }}
            />
        </div>
    );
}

// ClaudeSwitch turns Claude on or off. Off, no task runs, so nothing is spent.
export function ClaudeSwitch({on, onFlip}: {on: boolean; onFlip: () => void}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            className="claude-switch"
            onClick={onFlip}
            title={on
                ? 'Claude writes a brief and looks for findings when a review opens. Turn it off to spend nothing.'
                : 'Claude is off: no brief, findings, Teach me or Ask. Turning it on starts a brief for the open review.'}
        >
            <span className="claude-switch-knob" aria-hidden="true"/>Claude {on ? 'on' : 'off'}
        </button>
    );
}

// TeachPanel is Teach me: one hunk explained in five parts as Claude streams them. What changed and
// why, then the questions a reviewer is likely to ask with an answer, where the hunk is thin, and
// follow-ups that go to Ask. The reviewer's questions sit in night ink; the answers carry Claude's dashed edge.
export function TeachPanel({place, turn, voice, lang, onLang, onBack, onAsk, onClose}: {
    place: string; // the file and hunk explained, as "zoom.ts, hunk 1 of 3"
    turn: Turn;
    voice: TeachVoice;
    lang: TeachLang;
    onLang: (lang: TeachLang) => void;
    onBack: (() => void) | null; // back to the hunk explained before, when there is one
    onAsk: (question: string) => void; // a follow-up about this hunk, sent to Ask
    onClose: () => void; // stops a running answer too
}) {
    const text = turn.parts.flatMap(p => (p.kind === 'text' ? [p.text] : [])).join('');
    const answer = teachSections(text);
    const lastTool = turn.parts.findLast(p => p.kind === 'tool');
    const done = turn.status.kind === 'done';
    const author = voice === 'author';
    const [question, setQuestion] = useState('');
    const send = (q: string) => {
        if (!q.trim()) return;
        onAsk(q.trim());
        setQuestion('');
    };
    return (
        <aside className="claude-panel teach-panel" aria-label="Teach me">
            <div className="claude-panel-head">
                <Button size="icon" onClick={onBack ?? undefined} disabled={!onBack} aria-label="Back to the hunk before" title="Back to the hunk before">‹</Button>
                <span className="claude-panel-title">Teach me</span>
                <span className="teach-place" title={place}>{place}</span>
                <span className="teach-lang" role="group" aria-label="Language">
                    {(['en', 'vi'] as const).map(l => (
                        <button key={l} type="button" aria-pressed={lang === l} onClick={() => lang !== l && onLang(l)}>{l.toUpperCase()}</button>
                    ))}
                </span>
                <Button size="icon" onClick={onClose} aria-label="Close" title="Close (Esc)">×</Button>
            </div>
            <div className="claude-panel-body teach-body" aria-live="polite">
                {turn.status.kind === 'running' && !answer.what && (
                    <p className="claude-tool">{lastTool?.kind === 'tool' ? toolActivity(lastTool) : 'Reading the hunk and the code around it…'}</p>
                )}
                {answer.what && (
                    <>
                        <h3>What changed</h3>
                        <p className="teach-what"><Inline text={answer.what}/></p>
                    </>
                )}
                {answer.why && (
                    <>
                        <h3>Why</h3>
                        {answer.why.split('\n').map((line, i) => <p key={i} className="claude-text"><Inline text={line}/></p>)}
                    </>
                )}
                {answer.asked.length > 0 && (
                    <>
                        <h3>{author ? 'If a reviewer asks' : "The author's case"}</h3>
                        <p className="teach-intro">
                            {author ? 'Questions this hunk invites, with an answer you can give.' : 'Questions to put to the author, with the answer they would likely give.'}
                        </p>
                        <ol className="teach-qa">
                            {answer.asked.map((qa, i) => (
                                <li key={i}>
                                    <p className="teach-q"><Inline text={qa.q}/></p>
                                    {qa.a && (
                                        <p className="teach-a">
                                            <span className="teach-who">{author ? 'You can say' : 'Likely answer'}</span>
                                            <Inline text={qa.a}/>
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </>
                )}
                {answer.thin.length > 0 && (
                    <>
                        <h3>{author ? 'Where it is thin' : 'Where to push'}</h3>
                        <ul className="teach-thin">{answer.thin.map((item, i) => <li key={i}><Inline text={item}/></li>)}</ul>
                    </>
                )}
                {answer.loose && <PartView part={{kind: 'text', text: answer.loose}}/>}
                {turn.status.kind === 'error' && (
                    <p className="claude-error">{turn.status.message === 'Stopped.' ? 'Stopped.' : `Claude could not answer: ${turn.status.message}`}</p>
                )}
            </div>
            <form className="teach-ask" onSubmit={e => {
                e.preventDefault();
                send(question);
            }}>
                {done && answer.next.length > 0 && (
                    <div className="teach-chips">
                        {answer.next.map(q => <button key={q} type="button" className="teach-chip" onClick={() => send(q)}>{q}</button>)}
                    </div>
                )}
                <input
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    onKeyDown={e => {
                        if (e.key !== 'Escape') return;
                        e.preventDefault();
                        e.stopPropagation();
                        onClose();
                    }}
                    placeholder="Ask about this hunk (Enter)"
                    aria-label="Ask about this hunk"
                />
            </form>
        </aside>
    );
}

// Inline draws one line of Claude's words, with `code` as code.
function Inline({text}: {text: string}) {
    const spans = textBlocks(text).flatMap(block => (block.kind === 'para' ? block.spans : [{kind: 'code' as const, text: block.text}]));
    return <>{spans.map((span, i) => (span.kind === 'code' ? <code key={i}>{span.text}</code> : span.text))}</>;
}
