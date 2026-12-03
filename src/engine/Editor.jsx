// Editor = the whole editor screen.
//
//   ┌──────────┬──────────────────────────┬────────────┐
//   │ Toolbar  │          Canvas          │ Inspector  │
//   │ (left:   │  (the gift page, scrolls)│ (right:    │
//   │  add)    │                          │  settings) │
//   └──────────┴──────────────────────────┴────────────┘
//
// Laid out like Figma: add things on the left, change the selected thing
// on the right.
//
// All page data lives in ONE place (`page`), managed by pageReducer.
// Toolbar and Canvas both read `page` and send changes with `dispatch`.
// Every change is also sent to the Preview tab, if one is open.
//
// Hide both side panels (the button by the left panel's title, or ⌘/Ctrl+\);
// a button at the canvas's top left brings them back. Remembered.
//
// Undo: ⌘/Ctrl+Z; redo: ⌘/Ctrl+Shift+Z or Ctrl+Y (state/history.js: a drag or
// a run of typing is one step). While typing in a box, those keys undo the
// typing instead, as usual.
//
// An INVITATION is made of its template's chapters: you fill them in, and may
// reorder or remove them. A GIFT is made freely: a theme, and elements.
//
// It doesn't load or save anything itself. Whoever shows it gives it:
//   saved      – what to start with (page/format.js)
//   onChange   – called with it after every change
//   previewUrl – the address of its preview
//   channel    – a name shared with that preview (its id)
//   onHome     – called to leave the editor
//   status     – a word for the header: 'Saved', 'Saving…'
//   publish    – { label, onClick } for the header's Publish button (optional)
//   uploads    – where big files go: { song(file) → url } (state/uploads.js)
'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import Toolbar from './components/Toolbar/Toolbar';
import Canvas from './components/Canvas/Canvas';
import Inspector, { showsInspector } from './components/Inspector/Inspector';
import { pageReducer, openPage } from './state/pageReducer';
import { startHistory, withHistory } from './state/history';
import { UploadsContext } from './state/uploads';
import { toSaved } from './page/saved';
import Actions from './components/Actions';
import { sendPage, answerPreviews } from './preview/channel';
import { BLOCKS } from './blocks';
import { shownIn } from './page/layouts';
import { DEVICES } from './config';
import Icon from './components/shared/Icon';

const DEVICE = 'unwrap-editor-device'; // remembers the last choice
const BARE = 'unwrap-editor-bare'; // remembers whether the side panels are hidden
function savedBare() {
  try {
    return localStorage.getItem(BARE) === '1';
  } catch {
    return false;
  }
}
function savedDevice() {
  try {
    const id = localStorage.getItem(DEVICE);
    return DEVICES[id] ? id : 'mobile';
  } catch {
    return 'mobile';
  }
}

const editing = withHistory(pageReducer); // the page, and the pages before it (for undo)
const begin = (saved) => startHistory(openPage(saved));

export default function Editor({ saved, onChange, previewUrl, channel, onHome, status, publish, uploads = null }) {
  const [history, change] = useReducer(editing, saved, begin);
  const page = history.present;

  // Mobile · Tablet · Desktop. A gift has a layout for each: what's moved is
  // moved in that one, and everything below sees the elements as placed there.
  const [device, setDevice] = useState(savedDevice);
  const chooseDevice = (id) => {
    setDevice(id);
    try {
      localStorage.setItem(DEVICE, id);
    } catch {
      // private mode: just don't remember it
    }
  };
  const layout = page.kind === 'gift' ? device : 'mobile';

  // the side panels hidden, so the canvas has the whole screen
  const [bare, setBare] = useState(savedBare);
  const showPanels = (show) => setBare(!show);
  useEffect(() => {
    try {
      localStorage.setItem(BARE, bare ? '1' : '0');
    } catch {
      // private mode: just don't remember it
    }
  }, [bare]);

  // Removing a chapter loses its words, so ask first.
  const { blocks } = page;
  const shown = useMemo(() => (page.kind === 'gift' ? { ...page, layout, blocks: shownIn(page.blocks, layout) } : { ...page, layout }), [page, layout]);
  const dispatch = useCallback(
    (action) => {
      if (action.type === 'REMOVE_BLOCK') {
        const def = BLOCKS[blocks.find(({ id }) => id === action.id)?.type];
        if (def?.section && !window.confirm(`Remove "${def.label}"? Its words will be lost.`)) return;
      }
      // (`time`: when, so a drag or a run of typing becomes one undo step)
      change({ ...(action.type === 'UPDATE_FRAME' || action.type === 'ADD_BLOCK' ? { layout, ...action } : action), time: Date.now() });
    },
    [blocks, layout],
  );

  // Undo and redo from the keyboard (not while typing: there they undo the typing)
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const typing = e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);
      if (typing) return;
      const key = e.key.toLowerCase();
      if (key === '\\' || e.code === 'Backslash') {
        e.preventDefault();
        setBare((was) => !was);
      } else if (key === 'z' || key === 'y') {
        e.preventDefault();
        change({ type: key === 'y' || e.shiftKey ? 'REDO' : 'UNDO' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The canvas fills this in, so we can ask it where the user is looking.
  const canvasApi = useRef(null);

  // Tell whoever shows us about every change (selecting isn't a change).
  const latest = useRef(saved);
  const { kind, template, theme, background, opening } = page;
  const told = useRef(false);
  const changedAt = useRef(0); // when
  useEffect(() => {
    latest.current = toSaved({ kind, template, theme, background, opening, blocks });
    if (told.current) {
      changedAt.current = Date.now();
      onChange(latest.current);
    }
    told.current = true; // (the first time, nothing has changed yet)
    // Keep the Preview tab up to date: a moment after each change, not on
    // every pixel of a drag.
    const timer = setTimeout(() => sendPage(channel, latest.current, changedAt.current), 150);
    return () => clearTimeout(timer);
  }, [kind, template, theme, background, opening, blocks, onChange, channel]);

  // …and answer a newly opened preview at once.
  useEffect(() => answerPreviews(channel, () => ({ saved: latest.current, at: changedAt.current })), [channel]);

  // New elements appear in the middle of the visible part of the page.
  const addBlock = (blockType) =>
    dispatch({ type: 'ADD_BLOCK', blockType, at: canvasApi.current?.visibleCenter() });

  // Open (or switch to) the Preview tab.
  const openPreview = () => window.open(previewUrl, `unwrap-preview-${channel}`);

  // saved · ▶ preview · Publish: in the right panel's header, or over the
  // canvas when there's no right panel
  const actions = <Actions status={status} onPreview={openPreview} publish={publish} />;
  const [leftTab, setLeftTab] = useState(null); // the left rail's open tab (null: its first)
  const panel = showsInspector(page);

  return (
    // (the right panel only shows when there's something in it; neither shows
    // while they're hidden)
    <UploadsContext.Provider value={uploads}>
    <div className={`relative grid h-screen overflow-hidden ${bare ? 'grid-cols-[1fr]' : panel ? 'grid-cols-[304px_1fr_248px]' : 'grid-cols-[304px_1fr]'}`}>
      {!bare && <Toolbar page={shown} dispatch={dispatch} onAdd={addBlock} onHome={onHome} open={leftTab} onOpen={setLeftTab} onHidePanels={() => showPanels(false)} />}
      <Canvas page={shown} dispatch={dispatch} apiRef={canvasApi} device={device} onDevice={chooseDevice} actions={panel && !bare ? null : actions} />
      {panel && !bare && <Inspector page={shown} dispatch={dispatch} actions={actions} onShowThemes={() => setLeftTab('theme')} />}
      {bare && (
        <button
          type="button"
          onClick={() => showPanels(true)}
          aria-label="Show the side panels"
          title="Show the side panels (⌘\)"
          className="absolute top-4 left-4 z-30 flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-[13px] shadow-lg hover:bg-stone-50"
        >
          <Icon name="panels" />
          Show panels
        </button>
      )}
    </div>
    </UploadsContext.Provider>
  );
}
