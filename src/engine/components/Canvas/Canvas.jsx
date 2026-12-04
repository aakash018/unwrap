// Middle area: a Figma-like canvas holding the gift page.
//
//   <main>                         ← fills the space right of the toolbar
//     <div viewport>               ← scrolls (up/down, and sideways when zoomed in)
//       <div page style=zoom>      ← the gift page, exactly as the receiver sees it
//         <ThemeLayer/>            ← the theme's moving decorations, behind everything
//         <BlockFrame/> …          ← each element, placed freely (x, y, width, rotation)
//     <ZoomControls />             ← floats on top, doesn't scroll
//     <DeviceSwitch />             ← Mobile · Tablet · Desktop
//
// Clicking empty canvas space deselects the current element.
//
// Tools (on the zoom bar): Move (V, the default) — the elements and the
// theme's balloons and lanterns don't react to the pointer, so anything can be
// picked up and dragged; Try it (I) — they work as on the gift.
//
// Mobile · Tablet · Desktop: the page fills the width of bigger screens — its
// scenery (an invitation's chapters, a gift's theme) is as wide as the device,
// and everything else stands in a column in the middle, exactly as the
// Preview shows it. An invitation's column is always the phone's; a gift has a
// layout for each device (page/layouts.js), with its own column. On a wide gift,
// two dashed lines show it while an element is selected: what's inside them is
// on screen in narrower windows too.

import { useEffect, useRef, useState } from 'react';
import BlockFrame from './BlockFrame';
import ZoomControls from './ZoomControls';
import DeviceSwitch from './DeviceSwitch';
import { useZoom } from './useZoom';
import { usePageHeight } from './usePageHeight';
import { useEditorKeys } from './useEditorKeys';
import { deviceScreen } from '../../config';
import ThemeLayer from '../../themes/ThemeLayer';
import { THEMES } from '../../themes';
import { LAYOUTS, movedSinceStart } from '../../page/layouts';
import { StageContext, PageWidthContext } from '../../sections/StoryScene';

// `actions`: saved · ▶ preview · Publish, floating at the top right when
// there's no right panel to hold them (Editor.jsx)
// What a tile dragged from the left panel carries: its element's type (Toolbar.jsx).
export const DROP_TYPE = 'application/x-unwrap-element';

export default function Canvas({ page, dispatch, apiRef, device, onDevice, actions }) {
  const screen = deviceScreen(device);
  const column = LAYOUTS[page.layout].width;
  const pageWidth = screen.width;
  const side = (pageWidth - column) / 2; // where the column starts

  const zoomApi = useZoom({ width: pageWidth, height: screen.screenHeight });
  const { zoom, viewportRef } = zoomApi;

  // How tall a pinned chapter's stage is here: one device screen — or, when
  // the canvas shows more of the page than that (zoomed out), all of what
  // it shows. Otherwise the chapter's plain colour shows as a block under
  // the stage while it's pinned (the Preview never has this: there the
  // stage is exactly the window). Rounded up in 100 px steps, so zooming
  // doesn't repaint the scenery on every step.
  const [viewHeight, setViewHeight] = useState(0);
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(() => setViewHeight(el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewportRef]);
  const stageHeight = Math.max(screen.screenHeight, Math.ceil(viewHeight / zoom / 100) * 100);
  const pageRef = useRef(null);
  const theme = THEMES[page.theme] ?? THEMES.plain;
  // (a theme with a top and a bottom scene needs room for both: minHeight)
  const pageHeight = usePageHeight(pageRef, page.blocks, zoom, { min: Math.max(screen.screenHeight, theme.minHeight ?? 0) });
  // A gift ends where the person opening it will see it end (GiftPage: 80 px
  // under the last element), and its theme is drawn to there, so its last
  // scene is where it will really be (founder, 4 Dec 2026: the last line was
  // on the snow in the gift, but over the dark trees here). The room below is
  // only for dragging things further down: it's shown as off the gift.
  const giftHeight = usePageHeight(pageRef, page.blocks, zoom, { room: 80, min: Math.max(screen.screenHeight, theme.minHeight ?? 0), step: 1, sectionRoom: 0 });
  const themeHeight = page.kind === 'gift' ? Math.min(pageHeight, giftHeight) : pageHeight;
  useEditorKeys(page, dispatch);

  // a gift: everything off the page, after a clear warning (⌘/Ctrl+Z brings it back)
  const clearAll = () => {
    const count = page.blocks.length;
    const asked = `Clear everything on the page?\n\nAll ${count} ${count === 1 ? 'element' : 'elements'} will be removed: words, photos, surprises. The theme and who it's for stay.\n\nYou can undo this with Ctrl+Z (⌘Z on a Mac).`;
    if (window.confirm(asked)) dispatch({ type: 'CLEAR_ALL' });
  };

  // the tool, and its keys (not while typing, nor with ⌘/Ctrl). Try it to
  // start with (founder, 1 Dec 2026), so the page works as the gift will.
  const [tool, setTool] = useState('interact');
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'v' || e.key === 'V') setTool('move');
      if (e.key === 'i' || e.key === 'I') setTool('interact');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Let the toolbar ask "where is the middle of what I'm looking at?",
  // so new elements appear in view (like Figma).
  useEffect(() => {
    apiRef.current = {
      visibleCenter() {
        const view = viewportRef.current.getBoundingClientRect();
        const pg = pageRef.current.getBoundingClientRect();
        const x = (view.left + view.width / 2 - pg.left) / zoom - side; // in the column's px
        const y = (view.top + view.height / 2 - pg.top) / zoom;
        return { x: Math.min(column, Math.max(0, x)), y: Math.max(0, y) };
      },
    };
  }, [apiRef, viewportRef, zoom, side, column]);

  return (
    <main
      className="relative overflow-hidden bg-backdrop"
      // a tile from the left panel, dropped: that element, where it was let go
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(DROP_TYPE)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={(e) => {
        const blockType = e.dataTransfer.getData(DROP_TYPE);
        if (!blockType || !pageRef.current) return;
        e.preventDefault();
        const pg = pageRef.current.getBoundingClientRect();
        const x = (e.clientX - pg.left) / zoom - side; // in the column's px
        const y = (e.clientY - pg.top) / zoom + 100; // (ADD_BLOCK puts the top ~100 px above: this puts it at the pointer)
        dispatch({ type: 'ADD_BLOCK', blockType, at: { x: Math.min(column, Math.max(0, x)), y: Math.max(0, y) } });
      }}
    >
      <div
        ref={viewportRef}
        data-scroller // story sections measure their scroll progress against this
        className="h-full overflow-auto"
        onClick={() => dispatch({ type: 'SELECT_BLOCK', id: null })}
      >
        {/* min-w-max lets the area grow sideways when the page is zoomed wider than the screen */}
        <div className="flex min-h-full min-w-max items-start justify-center px-16 pt-16 pb-28">
          {/* the page: sharp corners, hairline edge. ('isolate': what's raised
              inside it, like an opening gift box, stays inside it, under the
              zoom bar and device switch) */}
          <div
            ref={pageRef}
            data-page
            className="relative isolate shadow-[0_0_0_1px_rgba(30,27,24,0.08),0_2px_10px_rgba(30,27,24,0.06)]"
            style={{
              width: pageWidth,
              height: pageHeight,
              background: themeHeight < pageHeight ? `linear-gradient(${theme.background ?? page.background} ${themeHeight}px, transparent ${themeHeight}px)` : (theme.background ?? page.background),
              '--gift-hint': theme.inkSoft, // hint colour for the surprises
              zoom,
            }}
          >
            <div className="absolute inset-x-0 top-0" style={{ height: themeHeight }}>
              <ThemeLayer themeId={page.theme} width={pageWidth} height={themeHeight} zoom={zoom} screenHeight={screen.screenHeight} name={page.opening?.name} still={tool === 'move'} />
            </div>
            {/* under the gift's end: room to drag things further down */}
            {themeHeight < pageHeight && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-dashed border-ink-soft/40 bg-[repeating-linear-gradient(135deg,rgba(30,27,24,0.035)_0_6px,transparent_6px_12px)]" style={{ top: themeHeight }}>
                <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[11px] whitespace-nowrap text-ink-soft" style={{ zoom: 1 / zoom }}>
                  The gift ends here · drag something below to make it longer
                </span>
              </div>
            )}

            {page.blocks.length === 0 && (
              <div
                className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm leading-relaxed"
                style={{ color: theme.inkSoft }}
              >
                Your gift page is empty.
                <br />
                Add something from the left to begin.
              </div>
            )}

            {/* the layout's column, on a wider page */}
            {page.kind === 'gift' && side > 0 && page.selectedId && (
              <div
                className="pointer-events-none absolute inset-y-0 border-x border-dashed opacity-40"
                style={{ left: side, width: column, borderColor: theme.inkSoft }}
              />
            )}

            {/* array order = layer order: later blocks sit on top. Story
                sections fill this device's width and pin to its screen. */}
            <StageContext.Provider value={stageHeight}>
              <PageWidthContext.Provider value={pageWidth}>
                {page.blocks.map((block) => (
                  <BlockFrame
                    key={block.id}
                    block={block}
                    isSelected={block.id === page.selectedId}
                    zoom={zoom}
                    dispatch={dispatch}
                    pageWidth={pageWidth}
                    column={column}
                    tool={tool}
                  />
                ))}
              </PageWidthContext.Provider>
            </StageContext.Provider>
          </div>
        </div>
      </div>

      <DeviceSwitch device={device} onChange={onDevice} onArrange={movedSinceStart(page.blocks, page.layout) ? () => dispatch({ type: 'ARRANGE', layout: page.layout }) : null} />
      <ZoomControls {...zoomApi} tool={tool} onTool={setTool} onClearAll={page.kind === 'gift' && page.blocks.length ? clearAll : null} />
      {actions && <div className="absolute top-4 right-4 z-30 flex max-w-[calc(50%-150px)] items-center rounded-xl border border-line bg-white p-1 pl-3 shadow-lg">{actions}</div>}
    </main>
  );
}
