import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CVData, CVSectionKey, CVSettings } from '../../types/cv';
import { getVisibleSections } from '../../utils/cvHelpers';
import {
  buildSectionBlocks,
  getAccentTintStrip,
  renderHeaderForTemplate,
  renderTwoColumnMainHeader,
  renderTwoColumnSidebarHeader,
  SIDEBAR_SECTION_SET,
  type CVBlock,
} from './templateRenderers';
import { A4_HEIGHT_PX, A4_WIDTH_PX, buildTemplateTheme } from './templateTheme';

interface A4DocumentRendererProps {
  data: CVData;
  settings: CVSettings;
  scale?: number;
  maxPagesToShow?: number;
  showPageLabels?: boolean;
  onPagesReady?: (pageElements: HTMLElement[], pageCount: number) => void;
}

interface PageAssignment {
  singlePages: string[][];
  twoColSidebarPages: string[][];
  twoColMainPages: string[][];
}

function packIndices(
  ids: string[],
  heights: Record<string, number>,
  firstPageMaxH: number,
  laterPageMaxH: number
): string[][] {
  if (ids.length === 0) return [[]];

  const pages: string[][] = [];
  let current: string[] = [];
  let used = 0;

  for (const id of ids) {
    const h = Math.max(12, heights[id] ?? 40);
    const maxH = pages.length === 0 ? firstPageMaxH : laterPageMaxH;

    if (current.length > 0 && used + h > maxH) {
      pages.push(current);
      current = [id];
      used = h + 28; // Reserve room if continuation heading appears
    } else {
      current.push(id);
      used += h;
    }
  }

  if (current.length > 0) {
    pages.push(current);
  }
  return pages;
}

export const A4DocumentRenderer: React.FC<A4DocumentRendererProps> = ({
  data,
  settings,
  scale = 1,
  maxPagesToShow,
  showPageLabels = false,
  onPagesReady,
}) => {
  const theme = useMemo(() => buildTemplateTheme(settings), [settings]);
  const isTwoColumn = settings.templateId === 'modern-two-column';
  const visibleSections = useMemo(
    () => getVisibleSections(data, settings),
    [data, settings]
  );

  // Build blocks for single-column OR two-column
  const singleBlocks = useMemo(() => {
    if (isTwoColumn) return [];
    return buildSectionBlocks(visibleSections, data, settings, theme);
  }, [isTwoColumn, visibleSections, data, settings, theme]);

  const sidebarSections: CVSectionKey[] = useMemo(
    () => visibleSections.filter((s) => SIDEBAR_SECTION_SET.has(s)),
    [visibleSections]
  );
  const mainSections: CVSectionKey[] = useMemo(
    () => visibleSections.filter((s) => !SIDEBAR_SECTION_SET.has(s)),
    [visibleSections]
  );

  const sidebarBlocks = useMemo(() => {
    if (!isTwoColumn) return [];
    return buildSectionBlocks(sidebarSections, data, settings, theme, {
      compactSidebar: true,
    });
  }, [isTwoColumn, sidebarSections, data, settings, theme]);

  const mainBlocks = useMemo(() => {
    if (!isTwoColumn) return [];
    return buildSectionBlocks(mainSections, data, settings, theme);
  }, [isTwoColumn, mainSections, data, settings, theme]);

  const singleHeaderNode = useMemo(
    () => (!isTwoColumn ? renderHeaderForTemplate(data, settings, theme) : null),
    [isTwoColumn, data, settings, theme]
  );
  const twoColSidebarHeaderNode = useMemo(
    () => (isTwoColumn ? renderTwoColumnSidebarHeader(data, settings, theme) : null),
    [isTwoColumn, data, settings, theme]
  );
  const twoColMainHeaderNode = useMemo(
    () => (isTwoColumn ? renderTwoColumnMainHeader(data, theme) : null),
    [isTwoColumn, data, theme]
  );

  // Measurement refs
  const measureHeaderRef = useRef<HTMLDivElement | null>(null);
  const measureSideHeaderRef = useRef<HTMLDivElement | null>(null);
  const measureMainHeaderRef = useRef<HTMLDivElement | null>(null);
  const blockMeasureRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [assignment, setAssignment] = useState<PageAssignment>(() => ({
    singlePages: [singleBlocks.map((b) => b.id)],
    twoColSidebarPages: [sidebarBlocks.map((b) => b.id)],
    twoColMainPages: [mainBlocks.map((b) => b.id)],
  }));

  const assignmentKeyRef = useRef('');

  useLayoutEffect(() => {
    const heights: Record<string, number> = {};
    for (const key of Object.keys(blockMeasureRefs.current)) {
      const el = blockMeasureRefs.current[key];
      if (el) {
        heights[key] = el.getBoundingClientRect().height;
      }
    }

    const safeBottomMargin = 32;
    const basePageContentH = A4_HEIGHT_PX - theme.pagePadY * 2 - safeBottomMargin;

    let next: PageAssignment;

    if (!isTwoColumn) {
      const headerH = measureHeaderRef.current?.getBoundingClientRect().height ?? 110;
      const firstMax = Math.max(200, basePageContentH - headerH);
      const laterMax = Math.max(300, basePageContentH);
      const singlePages = packIndices(
        singleBlocks.map((b) => b.id),
        heights,
        firstMax,
        laterMax
      );
      next = {
        singlePages,
        twoColSidebarPages: [[]],
        twoColMainPages: [[]],
      };
    } else {
      const sidePadY = 38;
      const sideBaseH = A4_HEIGHT_PX - sidePadY * 2 - safeBottomMargin;
      const sideHeaderH = measureSideHeaderRef.current?.getBoundingClientRect().height ?? 160;
      const mainHeaderH = measureMainHeaderRef.current?.getBoundingClientRect().height ?? 90;

      const twoColSidebarPages = packIndices(
        sidebarBlocks.map((b) => b.id),
        heights,
        Math.max(200, sideBaseH - sideHeaderH),
        Math.max(300, sideBaseH)
      );
      const twoColMainPages = packIndices(
        mainBlocks.map((b) => b.id),
        heights,
        Math.max(200, basePageContentH - mainHeaderH),
        Math.max(300, basePageContentH)
      );
      next = {
        singlePages: [[]],
        twoColSidebarPages,
        twoColMainPages,
      };
    }

    const serialized = JSON.stringify(next);
    if (serialized !== assignmentKeyRef.current) {
      assignmentKeyRef.current = serialized;
      setAssignment(next);
    }
  }, [isTwoColumn, singleBlocks, sidebarBlocks, mainBlocks, theme, settings]);

  // Page DOM element registration for export
  const pageNodesRef = useRef<(HTMLDivElement | null)[]>([]);

  const totalPageCount = isTwoColumn
    ? Math.max(assignment.twoColSidebarPages.length, assignment.twoColMainPages.length, 1)
    : Math.max(assignment.singlePages.length, 1);

  const visiblePageCount =
    typeof maxPagesToShow === 'number'
      ? Math.min(maxPagesToShow, totalPageCount)
      : totalPageCount;

  const setPageRef = useCallback(
    (index: number) => (el: HTMLDivElement | null) => {
      pageNodesRef.current[index] = el;
    },
    []
  );

  useLayoutEffect(() => {
    if (!onPagesReady) return;
    const valid = pageNodesRef.current
      .slice(0, totalPageCount)
      .filter((el): el is HTMLDivElement => el !== null);
    onPagesReady(valid, totalPageCount);
  }, [onPagesReady, totalPageCount, assignment, data, settings]);

  const singleBlockMap = useMemo(() => {
    const map = new Map<string, CVBlock>();
    singleBlocks.forEach((b) => map.set(b.id, b));
    return map;
  }, [singleBlocks]);

  const sidebarBlockMap = useMemo(() => {
    const map = new Map<string, CVBlock>();
    sidebarBlocks.forEach((b) => map.set(b.id, b));
    return map;
  }, [sidebarBlocks]);

  const mainBlockMap = useMemo(() => {
    const map = new Map<string, CVBlock>();
    mainBlocks.forEach((b) => map.set(b.id, b));
    return map;
  }, [mainBlocks]);

  const renderBlockListForPage = (
    ids: string[],
    blockMap: Map<string, CVBlock>,
    pageIndex: number
  ) => {
    const renderedSectionsOnPage = new Set<CVSectionKey>();
    return ids.map((id, idx) => {
      const block = blockMap.get(id);
      if (!block) return null;

      const isFirstOnLaterPage = pageIndex > 0 && idx === 0;
      const shouldUseContinuation =
        isFirstOnLaterPage &&
        !renderedSectionsOnPage.has(block.section) &&
        Boolean(block.continuationNode);
      const shouldUseFreshPage =
        isFirstOnLaterPage &&
        !shouldUseContinuation &&
        Boolean(block.freshPageNode);

      renderedSectionsOnPage.add(block.section);

      return (
        <React.Fragment key={id}>
          {shouldUseContinuation
            ? block.continuationNode
            : shouldUseFreshPage
            ? block.freshPageNode
            : block.node}
        </React.Fragment>
      );
    });
  };

  const sidebarWidth = 256;
  const mainWidth = A4_WIDTH_PX - sidebarWidth;

  return (
    <div className="flex flex-col items-center">
      {/* Hidden Measurement Layer */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-12000px',
          top: 0,
          visibility: 'hidden',
          pointerEvents: 'none',
          zIndex: -1,
          fontFamily: theme.bodyFont,
          lineHeight: theme.lineHeight,
        }}
      >
        {!isTwoColumn ? (
          <div
            style={{
              width: `${A4_WIDTH_PX}px`,
              padding: `${theme.pagePadY}px ${theme.pagePadX}px`,
              boxSizing: 'border-box',
              position: 'relative',
            }}
          >
            <div ref={measureHeaderRef}>{singleHeaderNode}</div>
            {singleBlocks.map((b) => (
              <div
                key={b.id}
                ref={(el) => {
                  blockMeasureRefs.current[b.id] = el;
                }}
              >
                {b.node}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', width: `${A4_WIDTH_PX}px` }}>
            <div
              style={{
                width: `${sidebarWidth}px`,
                padding: '38px 24px',
                boxSizing: 'border-box',
              }}
            >
              <div ref={measureSideHeaderRef}>{twoColSidebarHeaderNode}</div>
              {sidebarBlocks.map((b) => (
                <div
                  key={b.id}
                  ref={(el) => {
                    blockMeasureRefs.current[b.id] = el;
                  }}
                >
                  {b.node}
                </div>
              ))}
            </div>
            <div
              style={{
                width: `${mainWidth}px`,
                padding: `${theme.pagePadY}px 36px`,
                boxSizing: 'border-box',
              }}
            >
              <div ref={measureMainHeaderRef}>{twoColMainHeaderNode}</div>
              {mainBlocks.map((b) => (
                <div
                  key={b.id}
                  ref={(el) => {
                    blockMeasureRefs.current[b.id] = el;
                  }}
                >
                  {b.node}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Rendered Visible A4 Pages */}
      <div className="flex flex-col items-center gap-6">
        {Array.from({ length: visiblePageCount }).map((_, pageIdx) => {
          const scaledW = Math.round(A4_WIDTH_PX * scale);
          const scaledH = Math.round(A4_HEIGHT_PX * scale);

          return (
            <div key={`page-wrap-${pageIdx}`} className="flex flex-col items-center">
              {showPageLabels && totalPageCount > 1 && (
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500 no-print">
                  <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-slate-700">
                    Halaman {pageIdx + 1} dari {totalPageCount}
                  </span>
                </div>
              )}

              <div
                className="cv-scale-wrapper shadow-[0_6px_28px_rgba(15,23,42,0.1)] ring-1 ring-slate-200/80 bg-white overflow-hidden"
                style={{
                  width: `${scaledW}px`,
                  height: `${scaledH}px`,
                  borderRadius: scale < 0.5 ? '6px' : '4px',
                }}
              >
                <div
                  style={{
                    width: `${A4_WIDTH_PX}px`,
                    height: `${A4_HEIGHT_PX}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <div
                    ref={setPageRef(pageIdx)}
                    className="cv-a4-page"
                    style={{
                      width: `${A4_WIDTH_PX}px`,
                      height: `${A4_HEIGHT_PX}px`,
                      backgroundColor: '#ffffff',
                      color: '#0f172a',
                      fontFamily: theme.bodyFont,
                      lineHeight: theme.lineHeight,
                      position: 'relative',
                      overflow: 'hidden',
                      boxSizing: 'border-box',
                    }}
                  >
                    {!isTwoColumn ? (
                      <div
                        style={{
                          padding: `${theme.pagePadY}px ${theme.pagePadX}px`,
                          height: '100%',
                          boxSizing: 'border-box',
                          position: 'relative',
                        }}
                      >
                        {pageIdx === 0 && singleHeaderNode}
                        {pageIdx > 0 && settings.templateId === 'modern-professional' && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              height: '4px',
                              backgroundColor: theme.accent,
                            }}
                          />
                        )}
                        <div>
                          {renderBlockListForPage(
                            assignment.singlePages[pageIdx] ?? [],
                            singleBlockMap,
                            pageIdx
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          width: '100%',
                          height: '100%',
                          position: 'relative',
                        }}
                      >
                        {/* Left Sidebar */}
                        <div
                          style={{
                            width: `${sidebarWidth}px`,
                            minWidth: `${sidebarWidth}px`,
                            height: '100%',
                            backgroundColor: getAccentTintStrip(theme.accent),
                            borderRight: '1px solid #e2e8f0',
                            padding: '38px 24px',
                            boxSizing: 'border-box',
                            position: 'relative',
                          }}
                        >
                          <div
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              height: '5px',
                              backgroundColor: theme.accent,
                            }}
                          />
                          {pageIdx === 0 && twoColSidebarHeaderNode}
                          <div>
                            {renderBlockListForPage(
                              assignment.twoColSidebarPages[pageIdx] ?? [],
                              sidebarBlockMap,
                              pageIdx
                            )}
                          </div>
                        </div>

                        {/* Right Main Area */}
                        <div
                          style={{
                            width: `${mainWidth}px`,
                            height: '100%',
                            padding: `${theme.pagePadY}px 36px`,
                            boxSizing: 'border-box',
                          }}
                        >
                          {pageIdx === 0 && twoColMainHeaderNode}
                          <div>
                            {renderBlockListForPage(
                              assignment.twoColMainPages[pageIdx] ?? [],
                              mainBlockMap,
                              pageIdx
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Subtle A4 Page Footer when multi-page */}
                    {totalPageCount > 1 && (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '16px',
                          right: `${theme.pagePadX}px`,
                          fontSize: '9.5px',
                          color: '#94a3b8',
                          fontFamily: theme.bodyFont,
                        }}
                      >
                        {pageIdx + 1} / {totalPageCount}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
