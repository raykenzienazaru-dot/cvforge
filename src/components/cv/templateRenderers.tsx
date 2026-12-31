import React from 'react';
import {
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { getSectionHeading } from '../../data/presets';
import type {
  AchievementItem,
  AdditionalExperienceItem,
  CVData,
  CVHeadingLanguage,
  CVSectionKey,
  CVSettings,
  EducationItem,
  OrganizationItem,
  ProjectItem,
  SkillsData,
  WorkExperienceItem,
} from '../../types/cv';
import {
  cleanStringList,
  cleanText,
  ensureHref,
  formatUrlDisplay,
  getActiveAchievements,
  getActiveAdditional,
  getActiveEducation,
  getActiveOrganizations,
  getActiveProjects,
  getActiveSkills,
  getActiveWork,
  getInitials,
} from '../../utils/cvHelpers';
import { hexToRgba, type TemplateTheme } from './templateTheme';

export interface CVBlock {
  id: string;
  section: CVSectionKey;
  node: React.ReactNode;
  freshPageNode?: React.ReactNode;
  continuationNode?: React.ReactNode;
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} style={{ fontWeight: 700, color: '#0f172a' }}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

function formatCompactLinkLabel(
  url: string,
  idx: number,
  total: number,
  linkKind?: 'proof' | 'project' | 'archive'
): string {
  const lower = url.toLowerCase();
  if (linkKind === 'proof' || lower.includes('drive.google.com')) {
    return total > 1 ? `Bukti ${idx + 1}` : 'Bukti';
  }
  if (lower.includes('github.com')) {
    if (lower.includes('/tree/') || lower.includes('firmware')) return 'Firmware';
    if (lower.includes('tab=repositories')) return 'Repositori';
    return 'GitHub';
  }
  if (lower.includes('figma.com')) return 'Prototype';
  if (lower.endsWith('.pdf')) return 'Proposal PDF';
  if (lower.includes('#research')) return 'Arsip Riset';
  return 'Live';
}

function RenderLinkList({
  rawLink,
  prefix,
  theme,
  templateId,
  compact = false,
  inline = false,
  linkKind,
}: {
  rawLink?: string;
  prefix?: string;
  theme: TemplateTheme;
  templateId: CVSettings['templateId'];
  compact?: boolean;
  inline?: boolean;
  linkKind?: 'proof' | 'project' | 'archive';
}) {
  const raw = cleanText(rawLink);
  if (!raw) return null;
  const urls = raw
    .split('|')
    .map((u) => u.trim())
    .filter(Boolean);
  if (urls.length === 0) return null;

  const isTech = templateId === 'creative-technology';
  const useCompactLabels = templateId === 'one-page-compact' || inline;

  if (inline) {
    return (
      <span
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          gap: '4px',
          fontSize: `${theme.smallSize - 0.2}px`,
          lineHeight: 1.2,
        }}
      >
        {urls.map((url, idx) => (
          <React.Fragment key={`${url}-${idx}`}>
            {idx > 0 && <span style={{ color: '#94a3b8' }}>·</span>}
            <a
              href={ensureHref(url)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#1d4ed8',
                textDecoration: 'underline',
                fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
            >
              {useCompactLabels
                ? formatCompactLinkLabel(url, idx, urls.length, linkKind)
                : formatUrlDisplay(url)}
            </a>
          </React.Fragment>
        ))}
      </span>
    );
  }

  return (
    <div
      style={{
        marginTop: '2.5px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        gap: '3px 10px',
        fontSize: `${compact ? theme.smallSize - 0.8 : theme.smallSize - 0.3}px`,
        fontFamily: isTech ? theme.monoFont : theme.bodyFont,
        lineHeight: 1.35,
        textAlign: 'left',
      }}
    >
      {prefix && (
        <span style={{ fontWeight: 600, color: '#475569' }}>{prefix}</span>
      )}
      {urls.map((url, idx) => (
        <a
          key={`${url}-${idx}`}
          href={ensureHref(url)}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'flex-start',
            gap: '3px',
            color: '#1d4ed8',
            textDecoration: 'underline',
            textAlign: 'left',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
          }}
        >
          {templateId !== 'ats-friendly' && templateId !== 'one-page-compact' && (
            <ExternalLink size={9.5} style={{ flexShrink: 0, marginTop: '2.5px' }} />
          )}
          <span>
            {useCompactLabels
              ? formatCompactLinkLabel(url, idx, urls.length, linkKind)
              : formatUrlDisplay(url)}
          </span>
        </a>
      ))}
    </div>
  );
}

function justifiedProseStyle(compact = false): React.CSSProperties {
  return {
    textAlign: compact ? 'left' : 'justify',
    overflowWrap: 'anywhere',
  };
}

function SplitHeaderRow({
  left,
  right,
  gap = 12,
  marginTop,
  alignItems = 'flex-start',
}: {
  left: React.ReactNode;
  right?: React.ReactNode;
  gap?: number;
  marginTop?: string;
  alignItems?: 'flex-start' | 'center' | 'baseline';
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems,
        gap: `${gap}px`,
        flexWrap: 'nowrap',
        marginTop,
      }}
    >
      <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>{left}</div>
      {right ? (
        <div
          style={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
            textAlign: 'right',
          }}
        >
          {right}
        </div>
      ) : null}
    </div>
  );
}

interface PhotoBoxProps {
  photo: string;
  fullName: string;
  showPhoto: boolean;
  theme: TemplateTheme;
  shape: 'rounded' | 'circle' | 'square';
  width: number;
  height: number;
  darkBg?: boolean;
}

function isMonochromeAccent(accent: string): boolean {
  const low = accent.trim().toLowerCase();
  return low === '#000000' || low === '#0f172a' || low === '#111827';
}

function PhotoBox({
  photo,
  fullName,
  showPhoto,
  theme,
  shape,
  width,
  height,
  darkBg = false,
}: PhotoBoxProps) {
  if (!showPhoto) return null;

  const isMonochrome = isMonochromeAccent(theme.accent);
  const borderRadius =
    shape === 'circle' ? '9999px' : shape === 'rounded' ? '12px' : '6px';

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        minWidth: `${width}px`,
        borderRadius,
        overflow: 'hidden',
        border: darkBg
          ? `2.5px solid ${theme.accent}`
          : `2px solid ${isMonochrome ? '#cbd5e1' : theme.accentBorder}`,
        backgroundColor: darkBg ? '#1e293b' : isMonochrome ? '#f1f5f9' : theme.accentSoft,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {photo ? (
        <img
          src={photo}
          alt={fullName || 'Foto Profil'}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <span
          style={{
            fontFamily: theme.headingFont,
            fontSize: `${Math.round(width * 0.34)}px`,
            fontWeight: 700,
            color: darkBg ? '#e2e8f0' : theme.accent,
            letterSpacing: '0.04em',
          }}
        >
          {getInitials(fullName)}
        </span>
      )}
    </div>
  );
}

interface ContactEntry {
  key: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
}

function LinkedInIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function GitHubIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function buildContactEntries(
  data: CVData,
  iconSize = 11.5,
  iconColor = '#475569'
): ContactEntry[] {
  const p = data.personalInfo;
  const items: ContactEntry[] = [];
  if (cleanText(p.email)) {
    items.push({
      key: 'email',
      label: cleanText(p.email),
      icon: <Mail size={iconSize} color={iconColor} />,
      href: `mailto:${cleanText(p.email)}`,
    });
  }
  if (cleanText(p.phone)) {
    items.push({
      key: 'phone',
      label: cleanText(p.phone),
      icon: <Phone size={iconSize} color={iconColor} />,
    });
  }
  if (cleanText(p.location)) {
    items.push({
      key: 'location',
      label: cleanText(p.location),
      icon: <MapPin size={iconSize} color={iconColor} />,
    });
  }
  if (cleanText(p.linkedin)) {
    items.push({
      key: 'linkedin',
      label: formatUrlDisplay(p.linkedin),
      icon: <LinkedInIcon size={iconSize} color={iconColor} />,
      href: ensureHref(p.linkedin),
    });
  }
  if (cleanText(p.github)) {
    items.push({
      key: 'github',
      label: formatUrlDisplay(p.github),
      icon: <GitHubIcon size={iconSize} color={iconColor} />,
      href: ensureHref(p.github),
    });
  }
  if (cleanText(p.website)) {
    items.push({
      key: 'website',
      label: formatUrlDisplay(p.website),
      icon: <Globe size={iconSize} color={iconColor} />,
      href: ensureHref(p.website),
    });
  }
  return items;
}

function renderContactContent(entry: ContactEntry, darkBg = false): React.ReactNode {
  if (!entry.href) {
    return <span>{entry.label}</span>;
  }
  return (
    <a
      href={entry.href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        color: darkBg ? '#93c5fd' : '#1d4ed8',
        textDecoration: 'underline',
        overflowWrap: 'anywhere',
      }}
    >
      {entry.label}
    </a>
  );
}

export function renderHeaderForTemplate(
  data: CVData,
  settings: CVSettings,
  theme: TemplateTheme
): React.ReactNode {
  const p = data.personalInfo;
  const name = cleanText(p.fullName) || 'Nama Lengkap Anda';
  const jobTitle = cleanText(p.jobTitle);
  const templateId = settings.templateId;

  if (templateId === 'one-page-compact') {
    const location = cleanText(p.location);
    const subtitleParts = [jobTitle, location].filter(Boolean);
    const contacts = buildContactEntries(data, 10, '#1e293b').filter((c) =>
      subtitleParts.length > 0 && location ? c.key !== 'location' : true
    );
    const hasPhoto = settings.showPhoto;
    const mono = isMonochromeAccent(theme.accent);

    return (
      <div
        style={{
          display: 'flex',
          justifyContent: hasPhoto ? 'space-between' : 'center',
          alignItems: 'center',
          gap: '14px',
          paddingBottom: '5px',
          marginBottom: `${theme.sectionGap}px`,
          textAlign: hasPhoto ? 'left' : 'center',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: theme.headingFont,
              fontSize: `${theme.nameSize}px`,
              fontWeight: 800,
              color: mono ? '#000000' : '#0f172a',
              lineHeight: 1.08,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
            }}
          >
            {name}
          </h1>
          {subtitleParts.length > 0 && (
            <div
              style={{
                marginTop: '2px',
                fontSize: `${theme.roleSize}px`,
                fontWeight: 500,
                color: '#1e293b',
              }}
            >
              {subtitleParts.join(' | ')}
            </div>
          )}
          {contacts.length > 0 && (
            <div
              style={{
                marginTop: '3px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: hasPhoto ? 'flex-start' : 'center',
                alignItems: 'center',
                gap: '2px 10px',
                fontSize: `${theme.smallSize}px`,
                color: '#1e293b',
                lineHeight: 1.25,
              }}
            >
              {contacts.map((c) => {
                const displayEntry: ContactEntry =
                  c.key === 'linkedin'
                    ? { ...c, label: c.label.replace(/^linkedin\.com\//i, '') }
                    : c;
                return (
                  <span
                    key={c.key}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3.5px',
                    }}
                  >
                    {c.icon}
                    {renderContactContent(displayEntry)}
                  </span>
                );
              })}
            </div>
          )}
        </div>
        <PhotoBox
          photo={p.photo}
          fullName={name}
          showPhoto={settings.showPhoto}
          theme={theme}
          shape="rounded"
          width={58}
          height={68}
        />
      </div>
    );
  }

  if (templateId === 'ats-friendly') {
    const contacts = buildContactEntries(data, 11, '#334155');
    const centered = !settings.showPhoto;
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: centered ? 'center' : 'space-between',
          alignItems: 'flex-start',
          gap: '18px',
          paddingBottom: '10px',
          borderBottom: `1.5px solid #0f172a`,
          marginBottom: `${theme.sectionGap}px`,
          textAlign: centered ? 'center' : 'left',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: theme.headingFont,
              fontSize: `${theme.nameSize + 1}px`,
              fontWeight: 700,
              color: '#0f172a',
              lineHeight: 1.16,
              letterSpacing: '-0.01em',
            }}
          >
            {name}
          </h1>
          {jobTitle && (
            <div
              style={{
                marginTop: '3px',
                fontSize: `${theme.roleSize}px`,
                fontWeight: 600,
                color: '#334155',
              }}
            >
              {jobTitle}
            </div>
          )}
          {contacts.length > 0 && (
            <div
              style={{
                marginTop: '6px',
                fontSize: `${theme.smallSize}px`,
                color: '#334155',
                lineHeight: 1.45,
                overflowWrap: 'anywhere',
              }}
            >
              {contacts.map((c, idx) => (
                <React.Fragment key={c.key}>
                  {idx > 0 && <span style={{ margin: '0 6px', color: '#94a3b8' }}>|</span>}
                  {renderContactContent(c)}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
        <PhotoBox
          photo={p.photo}
          fullName={name}
          showPhoto={settings.showPhoto}
          theme={theme}
          shape="square"
          width={72}
          height={86}
        />
      </div>
    );
  }

  if (templateId === 'executive-professional') {
    const contacts = buildContactEntries(data, 11, theme.accent);
    const hasPhoto = settings.showPhoto;
    const phoneText = cleanText(p.phone);
    const emailText = cleanText(p.email);
    const locationText = cleanText(p.location);
    const linkItems = contacts.filter(
      (c) => c.key !== 'location' && c.key !== 'phone' && c.key !== 'email'
    );

    return (
      <div
        style={{
          marginBottom: `${theme.sectionGap + 2}px`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: hasPhoto ? 'flex-start' : 'center',
            textAlign: hasPhoto ? 'left' : 'center',
            gap: '20px',
          }}
        >
          {hasPhoto && (
            <PhotoBox
              photo={p.photo}
              fullName={name}
              showPhoto={settings.showPhoto}
              theme={theme}
              shape="square"
              width={90}
              height={110}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: theme.headingFont,
                fontSize: `${theme.nameSize + 2}px`,
                fontWeight: 700,
                color: '#0f172a',
                letterSpacing: '0.03em',
                textTransform: 'uppercase',
                lineHeight: 1.12,
              }}
            >
              {name}
            </h1>
            {jobTitle && (
              <div
                style={{
                  marginTop: '4px',
                  fontFamily: theme.headingFont,
                  fontSize: `${theme.roleSize}px`,
                  fontStyle: 'italic',
                  fontWeight: 500,
                  color: '#334155',
                }}
              >
                {jobTitle}
              </div>
            )}
            <div
              style={{
                marginTop: '8px',
                borderTop: `1.5px solid ${theme.accent}`,
                borderBottom: `1px solid ${theme.accentBorder}`,
                height: '3px',
              }}
            />
            {hasPhoto ? (
              <div
                style={{
                  marginTop: '7px',
                  fontSize: `${theme.smallSize}px`,
                  color: '#334155',
                  lineHeight: 1.48,
                }}
              >
                {locationText && <div>{locationText}</div>}
                {phoneText && <div>Telepon: {phoneText}</div>}
                {emailText && (
                  <div>
                    Email:{' '}
                    <a
                      href={`mailto:${emailText}`}
                      style={{ color: '#1d4ed8', textDecoration: 'underline', overflowWrap: 'anywhere' }}
                    >
                      {emailText}
                    </a>
                  </div>
                )}
                {linkItems.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginTop: '2px' }}>
                    {linkItems.map((c) => (
                      <span key={c.key} style={{ overflowWrap: 'anywhere' }}>
                        {renderContactContent(c)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              contacts.length > 0 && (
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '5px 14px',
                    fontSize: `${theme.smallSize}px`,
                    color: '#475569',
                  }}
                >
                  {contacts.map((c) => (
                    <span
                      key={c.key}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {c.icon}
                      {renderContactContent(c)}
                    </span>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'academic-research') {
    const contacts = buildContactEntries(data, 11, theme.accent);
    return (
      <div
        style={{
          paddingBottom: '13px',
          borderBottom: `1.5px solid #cbd5e1`,
          marginBottom: `${theme.sectionGap}px`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '18px',
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: theme.headingFont,
                fontSize: `${theme.nameSize}px`,
                fontWeight: 700,
                color: '#0f172a',
                lineHeight: 1.2,
              }}
            >
              {name}
            </h1>
            {jobTitle && (
              <div
                style={{
                  marginTop: '3px',
                  fontSize: `${theme.roleSize}px`,
                  fontWeight: 500,
                  fontStyle: 'italic',
                  color: theme.accent,
                }}
              >
                {jobTitle}
              </div>
            )}
            {contacts.length > 0 && (
              <div
                style={{
                  marginTop: '8px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '5px 14px',
                  fontSize: `${theme.smallSize}px`,
                  color: '#334155',
                }}
              >
                {contacts.map((c) => (
                  <span
                    key={c.key}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', overflowWrap: 'anywhere' }}
                  >
                    {c.icon}
                    {renderContactContent(c)}
                  </span>
                ))}
              </div>
            )}
          </div>
          <PhotoBox
            photo={p.photo}
            fullName={name}
            showPhoto={settings.showPhoto}
            theme={theme}
            shape="square"
            width={76}
            height={90}
          />
        </div>
      </div>
    );
  }

  if (templateId === 'creative-technology') {
    const contacts = buildContactEntries(data, 11, '#94a3b8');
    return (
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          margin: `-${theme.pagePadY}px -${theme.pagePadX}px ${theme.sectionGap + 4}px -${theme.pagePadX}px`,
          padding: `28px ${theme.pagePadX}px 24px ${theme.pagePadX}px`,
          borderBottom: `4px solid ${theme.accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'inline-block',
              fontFamily: theme.monoFont,
              fontSize: `${theme.smallSize - 1}px`,
              color: isMonochromeAccent(theme.accent) ? '#cbd5e1' : '#a5b4fc',
              letterSpacing: '0.06em',
              marginBottom: '4px',
            }}
          >
            {jobTitle ? `// ${jobTitle}` : '// CURRICULUM VITAE'}
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: theme.headingFont,
              fontSize: `${theme.nameSize + 1}px`,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            {name}
          </h1>
          {contacts.length > 0 && (
            <div
              style={{
                marginTop: '10px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px 14px',
                fontSize: `${theme.smallSize}px`,
                color: '#cbd5e1',
                fontFamily: theme.monoFont,
              }}
            >
              {contacts.map((c) => (
                <span
                  key={c.key}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', overflowWrap: 'anywhere' }}
                >
                  {c.icon}
                  {renderContactContent(c, true)}
                </span>
              ))}
            </div>
          )}
        </div>
        <PhotoBox
          photo={p.photo}
          fullName={name}
          showPhoto={settings.showPhoto}
          theme={theme}
          shape="circle"
          width={86}
          height={86}
          darkBg
        />
      </div>
    );
  }

  // Default: modern-professional
  const contacts = buildContactEntries(data, 11.5, theme.accent);
  return (
    <div
      style={{
        marginBottom: `${theme.sectionGap}px`,
        paddingBottom: '14px',
        borderBottom: `1.5px solid ${theme.accentBorder}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '6px',
          backgroundColor: theme.accent,
        }}
      />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: theme.headingFont,
              fontSize: `${theme.nameSize}px`,
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            {name}
          </h1>
          {jobTitle && (
            <div
              style={{
                marginTop: '3px',
                fontSize: `${theme.roleSize}px`,
                fontWeight: 600,
                color: theme.accent,
              }}
            >
              {jobTitle}
            </div>
          )}
          {contacts.length > 0 && (
            <div
              style={{
                marginTop: '9px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px 14px',
                fontSize: `${theme.smallSize}px`,
                color: '#475569',
              }}
            >
              {contacts.map((c) => (
                <span
                  key={c.key}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', overflowWrap: 'anywhere' }}
                >
                  {c.icon}
                  {renderContactContent(c)}
                </span>
              ))}
            </div>
          )}
        </div>
        <PhotoBox
          photo={p.photo}
          fullName={name}
          showPhoto={settings.showPhoto}
          theme={theme}
          shape="rounded"
          width={84}
          height={84}
        />
      </div>
    </div>
  );
}

function SectionHeading({
  title,
  templateId,
  theme,
  continuation = false,
  compact = false,
}: {
  title: string;
  templateId: CVSettings['templateId'];
  theme: TemplateTheme;
  continuation?: boolean;
  compact?: boolean;
}) {
  const displayTitle = continuation ? `${title} (lanjutan)` : title;

  if (templateId === 'one-page-compact') {
    const lineColor = isMonochromeAccent(theme.accent) ? '#000000' : theme.accent;
    return (
      <div
        style={{
          fontFamily: theme.headingFont,
          fontSize: `${theme.sectionTitleSize}px`,
          fontWeight: 700,
          color: lineColor,
          borderBottom: `1.5px solid ${lineColor}`,
          paddingBottom: '1px',
          marginBottom: '3.5px',
          letterSpacing: '0.01em',
        }}
      >
        {displayTitle}
      </div>
    );
  }

  if (templateId === 'ats-friendly') {
    return (
      <div
        style={{
          fontFamily: theme.headingFont,
          fontSize: `${theme.sectionTitleSize}px`,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#0f172a',
          borderBottom: `1.2px solid ${theme.accent}`,
          paddingBottom: '3px',
          marginBottom: '8px',
        }}
      >
        {displayTitle}
      </div>
    );
  }

  if (templateId === 'executive-professional') {
    return (
      <div
        style={{
          fontFamily: theme.headingFont,
          fontSize: `${theme.sectionTitleSize}px`,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: theme.accent,
          borderBottom: `1px solid ${theme.accentBorder}`,
          paddingBottom: '4px',
          marginBottom: '9px',
        }}
      >
        {displayTitle}
      </div>
    );
  }

  if (templateId === 'academic-research') {
    return (
      <div
        style={{
          fontFamily: theme.headingFont,
          fontSize: `${theme.sectionTitleSize}px`,
          fontWeight: 700,
          color: theme.accent,
          borderBottom: `1px solid #cbd5e1`,
          paddingBottom: '3px',
          marginBottom: '8px',
          letterSpacing: '0.02em',
        }}
      >
        {displayTitle}
      </div>
    );
  }

  if (templateId === 'creative-technology') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '9px',
        }}
      >
        <span
          style={{
            fontFamily: theme.monoFont,
            fontSize: `${theme.sectionTitleSize - 1}px`,
            fontWeight: 700,
            color: theme.accent,
          }}
        >
          #
        </span>
        <span
          style={{
            fontFamily: theme.headingFont,
            fontSize: `${theme.sectionTitleSize}px`,
            fontWeight: 700,
            color: '#0f172a',
            letterSpacing: '-0.01em',
          }}
        >
          {displayTitle}
        </span>
        <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
      </div>
    );
  }

  if (templateId === 'balanced-two-column') {
    return (
      <div
        style={{
          fontFamily: theme.headingFont,
          fontSize: `${theme.sectionTitleSize}px`,
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: '#0f172a',
          marginBottom: '9px',
        }}
      >
        {displayTitle}
      </div>
    );
  }

  // modern-professional & modern-two-column
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        paddingBottom: '4px',
        borderBottom: `1.5px solid ${theme.accentBorder}`,
        marginBottom: compact ? '7px' : '9px',
      }}
    >
      <span
        style={{
          width: '4px',
          height: `${theme.sectionTitleSize}px`,
          borderRadius: '2px',
          backgroundColor: theme.accent,
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontFamily: theme.headingFont,
          fontSize: `${compact ? theme.sectionTitleSize - 1 : theme.sectionTitleSize}px`,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: theme.accent,
        }}
      >
        {displayTitle}
      </span>
    </div>
  );
}

function BulletList({
  items,
  theme,
  dash = false,
}: {
  items: string[];
  theme: TemplateTheme;
  dash?: boolean;
}) {
  const cleaned = cleanStringList(items);
  if (cleaned.length === 0) return null;
  if (dash) {
    return (
      <div
        style={{
          margin: '4px 0 0 0',
          color: '#334155',
          fontSize: `${theme.bodySize - 0.3}px`,
          lineHeight: theme.lineHeight,
        }}
      >
        {cleaned.map((line, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px',
              marginBottom: '2.5px',
              overflowWrap: 'anywhere',
            }}
          >
            <span style={{ color: '#64748b', flexShrink: 0 }}>–</span>
            <span style={{ flex: 1, minWidth: 0, textAlign: 'justify', overflowWrap: 'anywhere' }}>
              <RichText text={line} />
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ul
      style={{
        margin: '4px 0 0 0',
        paddingLeft: '16px',
        color: '#334155',
        fontSize: `${theme.bodySize - 0.3}px`,
        lineHeight: theme.lineHeight,
        textAlign: 'justify',
      }}
    >
      {cleaned.map((line, i) => (
        <li key={i} style={{ marginBottom: '2px', overflowWrap: 'anywhere' }}>
          <RichText text={line} />
        </li>
      ))}
    </ul>
  );
}

function SkillRowView({
  label,
  tags,
  templateId,
  theme,
  compact = false,
  isLanguageRow = false,
}: {
  label: string;
  tags: string[];
  templateId: CVSettings['templateId'];
  theme: TemplateTheme;
  compact?: boolean;
  isLanguageRow?: boolean;
}) {
  if (tags.length === 0) return null;

  if (templateId === 'one-page-compact') {
    return (
      <div style={{ marginBottom: '1.5px', fontSize: `${theme.bodySize}px`, color: '#1e293b', lineHeight: 1.24 }}>
        <strong style={{ color: '#000000' }}>{label}: </strong>
        <span>{tags.join(', ')}</span>
      </div>
    );
  }

  if (templateId === 'ats-friendly') {
    return (
      <div style={{ marginBottom: '4px', fontSize: `${theme.bodySize}px`, color: '#1e293b' }}>
        <strong style={{ color: '#0f172a' }}>{label}: </strong>
        <span>{tags.join(', ')}</span>
      </div>
    );
  }

  if (templateId === 'executive-professional') {
    return (
      <div style={{ marginBottom: '6px' }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: `${theme.bodySize}px`,
            color: '#0f172a',
            marginBottom: '2px',
          }}
        >
          {label}
        </div>
        <ul
          style={{
            margin: 0,
            paddingLeft: '16px',
            color: '#334155',
            fontSize: `${theme.bodySize - 0.3}px`,
            lineHeight: theme.lineHeight,
          }}
        >
          <li style={{ overflowWrap: 'anywhere' }}>{tags.join(', ')}</li>
        </ul>
      </div>
    );
  }

  if (templateId === 'balanced-two-column') {
    if (isLanguageRow) {
      return (
        <div style={{ marginTop: '6px' }}>
          <div
            style={{
              fontSize: `${theme.smallSize}px`,
              fontWeight: 700,
              color: '#475569',
              marginBottom: '6px',
            }}
          >
            {label}
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '8px',
            }}
          >
            {tags.map((tag, idx) => {
              const match = tag.match(/^([^(]+?)\s*\(([^)]+)\)$/);
              const langName = match ? match[1].trim() : tag;
              const level = match ? match[2].trim() : '';
              return (
                <div key={`${tag}-${idx}`} style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: `${theme.smallSize + 0.3}px`,
                      color: '#0f172a',
                    }}
                  >
                    {langName}
                  </div>
                  {level && (
                    <div
                      style={{
                        fontSize: `${theme.smallSize - 0.8}px`,
                        fontStyle: 'italic',
                        color: '#64748b',
                      }}
                    >
                      {level}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div style={{ marginBottom: '7px' }}>
        <div
          style={{
            fontSize: `${theme.smallSize - 0.3}px`,
            fontWeight: 600,
            color: '#64748b',
            marginBottom: '4px',
          }}
        >
          {label}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              style={{
                display: 'inline-block',
                padding: '3px 8px',
                borderRadius: '6px',
                fontSize: `${theme.smallSize - 0.2}px`,
                fontWeight: 500,
                backgroundColor: '#ffffff',
                color: '#1e293b',
                border: '1px solid #94a3b8',
                lineHeight: 1.3,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const isTech = templateId === 'creative-technology';
  const isMonochrome = isMonochromeAccent(theme.accent);
  const pillBg = isTech ? '#f1f5f9' : isMonochrome ? '#f8fafc' : theme.accentSoft;
  const pillColor = isTech || isMonochrome ? '#0f172a' : theme.accent;
  const pillBorder = isTech || isMonochrome ? '#cbd5e1' : theme.accentBorder;

  return (
    <div style={{ marginBottom: compact ? '7px' : '6px' }}>
      <div
        style={{
          fontSize: `${theme.smallSize}px`,
          fontWeight: 600,
          color: '#475569',
          marginBottom: '4px',
        }}
      >
        {label}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            style={{
              display: 'inline-block',
              padding: compact ? '2px 7px' : '2.5px 8px',
              borderRadius: isTech ? '5px' : '9999px',
              fontSize: `${theme.smallSize - 0.3}px`,
              fontFamily: isTech ? theme.monoFont : theme.bodyFont,
              fontWeight: 500,
              backgroundColor: pillBg,
              color: pillColor,
              border: `1px solid ${pillBorder}`,
              lineHeight: 1.35,
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function buildWorkBlockItem(
  item: WorkExperienceItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme
): React.ReactNode {
  const workLocation = cleanText(item.location);

  if (templateId === 'one-page-compact') {
    const rightMeta = [cleanText(item.period), workLocation].filter(Boolean).join(' | ');
    return (
      <div>
        <SplitHeaderRow
          gap={8}
          left={
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#000000' }}>
              {cleanText(item.position) || cleanText(item.company)}
              {cleanText(item.position) && cleanText(item.company) ? ` — ${cleanText(item.company)}` : ''}
            </span>
          }
          right={
            rightMeta ? (
              <span style={{ fontSize: `${theme.smallSize}px`, color: '#334155' }}>
                {rightMeta}
              </span>
            ) : undefined
          }
        />
        {cleanText(item.description) && (
          <div style={{ marginTop: '1px', color: '#1e293b', fontSize: `${theme.bodySize}px`, lineHeight: theme.lineHeight, ...justifiedProseStyle() }}>
            <RichText text={cleanText(item.description)} />
          </div>
        )}
        <BulletList items={item.achievements} theme={theme} />
      </div>
    );
  }

  if (templateId === 'academic-research') {
    return (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '108px',
            minWidth: '108px',
            fontSize: `${theme.smallSize}px`,
            fontWeight: 600,
            color: '#64748b',
            paddingTop: '1px',
          }}
        >
          {cleanText(item.period) || '—'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.position)}
            {cleanText(item.company) ? ` — ${cleanText(item.company)}` : ''}
          </div>
          {cleanText(item.description) && (
            <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px`, ...justifiedProseStyle() }}>
              <RichText text={cleanText(item.description)} />
            </div>
          )}
          <BulletList items={item.achievements} theme={theme} />
        </div>
      </div>
    );
  }

  if (templateId === 'ats-friendly') {
    return (
      <div>
        <SplitHeaderRow
          gap={10}
          left={
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
              {cleanText(item.company) || cleanText(item.position)}
            </span>
          }
          right={
            workLocation ? (
              <span style={{ fontSize: `${theme.smallSize}px`, color: '#334155' }}>
                {workLocation}
              </span>
            ) : undefined
          }
        />
        {(cleanText(item.position) || cleanText(item.period)) && (
          <SplitHeaderRow
            gap={10}
            left={
              <span style={{ fontSize: `${theme.bodySize}px`, color: '#1e293b', fontWeight: 500 }}>
                {cleanText(item.company) ? cleanText(item.position) : ''}
              </span>
            }
            right={
              cleanText(item.period) ? (
                <span style={{ fontSize: `${theme.smallSize}px`, fontStyle: 'italic', color: '#475569' }}>
                  {cleanText(item.period)}
                </span>
              ) : undefined
            }
          />
        )}
        {cleanText(item.description) && (
          <div
            style={{
              marginTop: '3px',
              color: '#334155',
              fontSize: `${theme.bodySize}px`,
              ...justifiedProseStyle(),
            }}
          >
            <RichText text={cleanText(item.description)} />
          </div>
        )}
        <BulletList items={item.achievements} theme={theme} />
      </div>
    );
  }

  if (templateId === 'executive-professional') {
    return (
      <div>
        <SplitHeaderRow
          gap={10}
          left={
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
              {cleanText(item.position) || cleanText(item.company)}
            </span>
          }
          right={
            cleanText(item.period) ? (
              <span style={{ fontWeight: 700, fontSize: `${theme.smallSize}px`, color: '#0f172a' }}>
                {cleanText(item.period)}
              </span>
            ) : undefined
          }
        />
        {(cleanText(item.company) || workLocation) && (
          <SplitHeaderRow
            gap={10}
            left={
              <span style={{ fontStyle: 'italic', fontSize: `${theme.bodySize}px`, color: '#334155' }}>
                {cleanText(item.position) ? cleanText(item.company) : ''}
              </span>
            }
            right={
              workLocation ? (
                <span style={{ fontStyle: 'italic', fontSize: `${theme.smallSize}px`, color: '#475569' }}>
                  {workLocation}
                </span>
              ) : undefined
            }
          />
        )}
        {cleanText(item.description) && (
          <div
            style={{
              marginTop: '3px',
              color: '#334155',
              fontSize: `${theme.bodySize}px`,
              ...justifiedProseStyle(),
            }}
          >
            <RichText text={cleanText(item.description)} />
          </div>
        )}
        <BulletList items={item.achievements} theme={theme} />
      </div>
    );
  }

  if (templateId === 'balanced-two-column') {
    const metaLine = [cleanText(item.period), workLocation].filter(Boolean).join(' | ');
    return (
      <div>
        <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
          {cleanText(item.position) || cleanText(item.company)}
        </div>
        {cleanText(item.position) && cleanText(item.company) && (
          <div style={{ fontSize: `${theme.bodySize}px`, fontWeight: 500, color: '#1e293b' }}>
            {cleanText(item.company)}
          </div>
        )}
        {metaLine && (
          <div
            style={{
              fontSize: `${theme.smallSize}px`,
              fontStyle: 'italic',
              color: '#64748b',
              marginTop: '1px',
            }}
          >
            {metaLine}
          </div>
        )}
        {cleanText(item.description) && (
          <div
            style={{
              marginTop: '3px',
              color: '#334155',
              fontSize: `${theme.bodySize}px`,
              ...justifiedProseStyle(),
            }}
          >
            <RichText text={cleanText(item.description)} />
          </div>
        )}
        <BulletList items={item.achievements} theme={theme} dash />
      </div>
    );
  }

  return (
    <div>
      <SplitHeaderRow
        gap={12}
        left={
          <>
            <span
              style={{
                fontWeight: 700,
                fontSize: `${theme.itemTitleSize}px`,
                color: '#0f172a',
              }}
            >
              {cleanText(item.position) || cleanText(item.company)}
            </span>
            {cleanText(item.position) && cleanText(item.company) && (
              <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.bodySize}px` }}>
                {' · '}
                {cleanText(item.company)}
              </span>
            )}
          </>
        }
        right={
          cleanText(item.period) || workLocation ? (
            <span
              style={{
                fontSize: `${theme.smallSize}px`,
                fontWeight: 600,
                color: '#64748b',
                fontFamily: templateId === 'creative-technology' ? theme.monoFont : theme.bodyFont,
                display: 'inline-block',
                paddingTop: '1px',
              }}
            >
              {[cleanText(item.period), workLocation].filter(Boolean).join(' · ')}
            </span>
          ) : undefined
        }
      />
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '3px',
            color: '#334155',
            fontSize: `${theme.bodySize}px`,
            ...justifiedProseStyle(),
          }}
        >
          <RichText text={cleanText(item.description)} />
        </div>
      )}
      <BulletList items={item.achievements} theme={theme} />
    </div>
  );
}

function buildEducationBlockItem(
  item: EducationItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme,
  lang: CVHeadingLanguage,
  compact = false
): React.ReactNode {
  const yearRange = [cleanText(item.startYear), cleanText(item.endYear)]
    .filter(Boolean)
    .join(' – ');
  const gpaLabel = lang === 'en' ? 'GPA' : 'IPK';

  if (templateId === 'one-page-compact') {
    const rightMeta = [yearRange, cleanText(item.location)].filter(Boolean).join(' | ');
    return (
      <div>
        <SplitHeaderRow
          gap={8}
          left={
            <span style={{ fontSize: `${theme.itemTitleSize}px`, color: '#000000' }}>
              <strong>{cleanText(item.institution)}</strong>
              {cleanText(item.major) ? ` — ${cleanText(item.major)}` : ''}
              {cleanText(item.gpa) ? ` (${gpaLabel}: ${cleanText(item.gpa)})` : ''}
            </span>
          }
          right={
            rightMeta ? (
              <span style={{ fontSize: `${theme.smallSize}px`, color: '#334155' }}>
                {rightMeta}
              </span>
            ) : undefined
          }
        />
        {cleanText(item.description) && (
          <div
            style={{
              marginTop: '1px',
              color: '#334155',
              fontSize: `${theme.bodySize}px`,
              lineHeight: theme.lineHeight,
              ...justifiedProseStyle(),
            }}
          >
            <RichText text={cleanText(item.description)} />
          </div>
        )}
      </div>
    );
  }

  if (templateId === 'academic-research') {
    return (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '108px',
            minWidth: '108px',
            fontSize: `${theme.smallSize}px`,
            fontWeight: 600,
            color: '#64748b',
            paddingTop: '1px',
          }}
        >
          {yearRange || '—'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.institution)}
            {cleanText(item.location) ? `, ${cleanText(item.location)}` : ''}
          </div>
          {(cleanText(item.major) || cleanText(item.gpa)) && (
            <div style={{ fontSize: `${theme.bodySize}px`, color: theme.accent, fontWeight: 600 }}>
              {cleanText(item.major)}
              {cleanText(item.gpa) ? ` • ${gpaLabel}: ${cleanText(item.gpa)}` : ''}
            </div>
          )}
          {cleanText(item.description) && (
            <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px`, ...justifiedProseStyle() }}>
              {cleanText(item.description)}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div>
        <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize - 0.5}px`, color: '#0f172a' }}>
          {cleanText(item.institution)}
        </div>
        {cleanText(item.major) && (
          <div style={{ fontSize: `${theme.bodySize - 0.5}px`, fontWeight: 600, color: theme.accent }}>
            {cleanText(item.major)}
          </div>
        )}
        <div style={{ fontSize: `${theme.smallSize}px`, color: '#64748b', marginTop: '2px' }}>
          {[yearRange, cleanText(item.location)].filter(Boolean).join(' · ')}
          {cleanText(item.gpa) ? ` · ${gpaLabel}: ${cleanText(item.gpa)}` : ''}
        </div>
        {cleanText(item.description) && (
          <div style={{ marginTop: '3px', fontSize: `${theme.smallSize}px`, color: '#334155' }}>
            {cleanText(item.description)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <SplitHeaderRow
        gap={12}
        left={
          <>
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
              {cleanText(item.institution)}
            </span>
            {cleanText(item.location) && (
              <span style={{ color: '#64748b', fontSize: `${theme.smallSize}px` }}>
                {' · '}
                {cleanText(item.location)}
              </span>
            )}
          </>
        }
        right={
          yearRange ? (
            <span
              style={{
                fontSize: `${theme.smallSize}px`,
                fontWeight: 600,
                color: '#64748b',
                display: 'inline-block',
                paddingTop: '1px',
              }}
            >
              {yearRange}
            </span>
          ) : undefined
        }
      />
      {(cleanText(item.major) || cleanText(item.gpa)) && (
        <SplitHeaderRow
          gap={12}
          marginTop="2px"
          alignItems="center"
          left={
            <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.bodySize}px` }}>
              {cleanText(item.major)}
            </span>
          }
          right={
            cleanText(item.gpa) ? (
              <span
                style={{
                  fontSize: `${theme.smallSize}px`,
                  fontWeight: 600,
                  color: templateId === 'ats-friendly' ? '#0f172a' : theme.accent,
                  backgroundColor: templateId === 'ats-friendly' ? 'transparent' : theme.accentSoft,
                  padding: templateId === 'ats-friendly' ? '0' : '1px 7px',
                  borderRadius: '9999px',
                }}
              >
                {gpaLabel}: {cleanText(item.gpa)}
              </span>
            ) : undefined
          }
        />
      )}
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '3px',
            color: '#334155',
            fontSize: `${theme.bodySize}px`,
            ...justifiedProseStyle(),
          }}
        >
          {cleanText(item.description)}
        </div>
      )}
    </div>
  );
}

function buildOrgBlockItem(
  item: OrganizationItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme
): React.ReactNode {
  if (templateId === 'one-page-compact') {
    return (
      <div>
        <SplitHeaderRow
          gap={8}
          left={
            <span style={{ fontSize: `${theme.itemTitleSize}px`, color: '#000000' }}>
              <strong>{cleanText(item.role) || cleanText(item.organization)}</strong>
              {cleanText(item.role) && cleanText(item.organization)
                ? ` — ${cleanText(item.organization)}`
                : ''}
            </span>
          }
          right={
            cleanText(item.period) ? (
              <span style={{ fontSize: `${theme.smallSize}px`, color: '#334155' }}>
                {cleanText(item.period)}
              </span>
            ) : undefined
          }
        />
        {cleanText(item.description) && (
          <div
            style={{
              marginTop: '0.5px',
              color: '#334155',
              fontSize: `${theme.bodySize - 0.2}px`,
              lineHeight: theme.lineHeight,
              ...justifiedProseStyle(),
            }}
          >
            <RichText text={cleanText(item.description)} />
          </div>
        )}
      </div>
    );
  }

  if (templateId === 'academic-research') {
    return (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '108px',
            minWidth: '108px',
            fontSize: `${theme.smallSize}px`,
            fontWeight: 600,
            color: '#64748b',
          }}
        >
          {cleanText(item.period) || '—'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.role)}
            {cleanText(item.organization) ? ` — ${cleanText(item.organization)}` : ''}
          </div>
          {cleanText(item.description) && (
            <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px`, ...justifiedProseStyle() }}>
              {cleanText(item.description)}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <SplitHeaderRow
        gap={12}
        left={
          <>
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
              {cleanText(item.role) || cleanText(item.organization)}
            </span>
            {cleanText(item.role) && cleanText(item.organization) && (
              <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.bodySize}px` }}>
                {' · '}
                {cleanText(item.organization)}
              </span>
            )}
          </>
        }
        right={
          cleanText(item.period) ? (
            <span
              style={{
                fontSize: `${theme.smallSize}px`,
                fontWeight: 600,
                color: '#64748b',
                display: 'inline-block',
                paddingTop: '1px',
              }}
            >
              {cleanText(item.period)}
            </span>
          ) : undefined
        }
      />
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '3px',
            color: '#334155',
            fontSize: `${theme.bodySize}px`,
            ...justifiedProseStyle(),
          }}
        >
          {cleanText(item.description)}
        </div>
      )}
    </div>
  );
}

function buildProjectBlockItem(
  item: ProjectItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme,
  lang: CVHeadingLanguage,
  compactSingleLine = false
): React.ReactNode {
  const techs = cleanStringList(item.technologies);
  const isTechTemplate = templateId === 'creative-technology';
  const outcomeLabel = lang === 'en' ? 'Outcome' : 'Hasil';

  if (templateId === 'one-page-compact') {
    const bodyLine = [cleanText(item.description), cleanText(item.outcome)]
      .filter(Boolean)
      .join(' — ');
    if (compactSingleLine) {
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '5px',
            paddingLeft: '6px',
            fontSize: `${theme.bodySize}px`,
            lineHeight: theme.lineHeight,
            color: '#1e293b',
          }}
        >
          <span style={{ flexShrink: 0, color: '#000000' }}>•</span>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'left', overflowWrap: 'anywhere' }}>
            <strong style={{ color: '#000000' }}>{cleanText(item.name)}</strong>
            {techs.length > 0 ? (
              <span style={{ color: '#475569', fontSize: `${theme.smallSize}px` }}>
                {` (${techs.join(', ')})`}
              </span>
            ) : null}
            {bodyLine ? (
              <>
                {' — '}
                <RichText text={bodyLine} />
              </>
            ) : null}
            {cleanText(item.link) ? (
              <>
                {' · '}
                <RenderLinkList
                  rawLink={item.link}
                  theme={theme}
                  templateId={templateId}
                  inline
                  linkKind="project"
                />
              </>
            ) : null}
          </div>
        </div>
      );
    }
    return (
      <div>
        <SplitHeaderRow
          gap={8}
          left={
            <span style={{ fontSize: `${theme.itemTitleSize}px`, color: '#000000' }}>
              <strong>{cleanText(item.name)}</strong>
              {cleanText(item.role) ? (
                <span style={{ fontWeight: 500, color: '#334155' }}>
                  {` · ${cleanText(item.role)}`}
                </span>
              ) : null}
              {techs.length > 0 ? (
                <span style={{ color: '#475569', fontSize: `${theme.smallSize}px`, fontWeight: 400 }}>
                  {` | ${techs.join(', ')}`}
                </span>
              ) : null}
            </span>
          }
          right={
            cleanText(item.link) ? (
              <RenderLinkList
                rawLink={item.link}
                theme={theme}
                templateId={templateId}
                inline
                linkKind="project"
              />
            ) : undefined
          }
        />
        {bodyLine && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '5px',
              paddingLeft: '8px',
              marginTop: '0.5px',
              color: '#1e293b',
              fontSize: `${theme.bodySize}px`,
              lineHeight: theme.lineHeight,
            }}
          >
            <span style={{ flexShrink: 0, color: '#000000' }}>•</span>
            <span style={{ flex: 1, minWidth: 0, ...justifiedProseStyle() }}>
              <RichText text={bodyLine} />
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={
        isTechTemplate
          ? {
              borderLeft: `3px solid ${theme.accent}`,
              paddingLeft: '11px',
              backgroundColor: theme.accentLight,
              paddingTop: '7px',
              paddingBottom: '7px',
              paddingRight: '10px',
              borderRadius: '0 6px 6px 0',
            }
          : undefined
      }
    >
      <SplitHeaderRow
        gap={10}
        left={
          <>
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
              {cleanText(item.name)}
            </span>
            {cleanText(item.role) && (
              <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.smallSize}px` }}>
                {' · '}
                {cleanText(item.role)}
              </span>
            )}
          </>
        }
      />
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '3px',
            color: '#334155',
            fontSize: `${theme.bodySize}px`,
            ...justifiedProseStyle(),
          }}
        >
          <RichText text={cleanText(item.description)} />
        </div>
      )}
      {cleanText(item.outcome) && (
        <div
          style={{
            marginTop: '3px',
            color: '#1e293b',
            fontSize: `${theme.bodySize - 0.2}px`,
            ...justifiedProseStyle(),
          }}
        >
          <strong>{outcomeLabel}: </strong>
          <RichText text={cleanText(item.outcome)} />
        </div>
      )}
      <RenderLinkList
        rawLink={item.link}
        theme={theme}
        templateId={templateId}
      />
      {techs.length > 0 && (
        <div style={{ marginTop: '5px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {templateId === 'ats-friendly' ? (
            <span style={{ fontSize: `${theme.smallSize}px`, color: '#475569' }}>
              <strong>Tech:</strong> {techs.join(', ')}
            </span>
          ) : (
            techs.map((tech, idx) => (
              <span
                key={`${tech}-${idx}`}
                style={{
                  padding: '1.5px 7px',
                  borderRadius: '4px',
                  fontSize: `${theme.smallSize - 0.5}px`,
                  fontFamily: theme.monoFont,
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  color: '#334155',
                }}
              >
                {tech}
              </span>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function buildAchievementBlockItem(
  item: AchievementItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme,
  compact = false
): React.ReactNode {
  if (templateId === 'one-page-compact') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '5px',
          paddingLeft: '6px',
          fontSize: `${theme.bodySize}px`,
          lineHeight: theme.lineHeight,
          color: '#1e293b',
        }}
      >
        <span style={{ flexShrink: 0, color: '#000000' }}>•</span>
        <div style={{ flex: 1, minWidth: 0, textAlign: 'left', overflowWrap: 'anywhere' }}>
          <strong style={{ color: '#0f172a' }}>{cleanText(item.title)}</strong>
          {cleanText(item.issuer) ? ` — ${cleanText(item.issuer)}` : ''}
          {cleanText(item.year) ? ` (${cleanText(item.year)})` : ''}
          {cleanText(item.description) ? (
            <>
              {' · '}
              <RichText text={cleanText(item.description)} />
            </>
          ) : null}
          {cleanText(item.link) ? (
            <>
              {' · '}
              <RenderLinkList
                rawLink={item.link}
                theme={theme}
                templateId={templateId}
                inline
                linkKind="proof"
              />
            </>
          ) : null}
        </div>
      </div>
    );
  }

  if (templateId === 'academic-research') {
    return (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '108px',
            minWidth: '108px',
            fontSize: `${theme.smallSize}px`,
            fontWeight: 600,
            color: '#64748b',
          }}
        >
          {cleanText(item.year) || '—'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.title)}
            {cleanText(item.issuer) ? ` — ${cleanText(item.issuer)}` : ''}
          </div>
          {cleanText(item.description) && (
            <div style={{ marginTop: '2px', color: '#334155', fontSize: `${theme.bodySize}px`, ...justifiedProseStyle() }}>
              <RichText text={cleanText(item.description)} />
            </div>
          )}
          <RenderLinkList
            rawLink={item.link}
            prefix="Bukti:"
            theme={theme}
            templateId={templateId}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SplitHeaderRow
        gap={12}
        left={
          <>
            <span
              style={{
                fontWeight: 700,
                fontSize: `${compact ? theme.itemTitleSize - 0.6 : theme.itemTitleSize}px`,
                color: '#0f172a',
              }}
            >
              {cleanText(item.title)}
            </span>
            {cleanText(item.issuer) && (
              <span style={{ color: theme.accent, fontWeight: 500, fontSize: `${theme.smallSize}px` }}>
                {' · '}
                {cleanText(item.issuer)}
              </span>
            )}
          </>
        }
        right={
          cleanText(item.year) ? (
            <span
              style={{
                fontSize: `${theme.smallSize}px`,
                fontWeight: 600,
                color: '#64748b',
                display: 'inline-block',
                paddingTop: '1px',
              }}
            >
              {cleanText(item.year)}
            </span>
          ) : undefined
        }
      />
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '2px',
            color: '#334155',
            fontSize: `${compact ? theme.smallSize : theme.bodySize}px`,
            ...justifiedProseStyle(compact),
          }}
        >
          <RichText text={cleanText(item.description)} />
        </div>
      )}
      <RenderLinkList
        rawLink={item.link}
        prefix="Bukti:"
        theme={theme}
        templateId={templateId}
        compact={compact}
      />
    </div>
  );
}

function buildAdditionalBlockItem(
  item: AdditionalExperienceItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme
): React.ReactNode {
  if (templateId === 'one-page-compact') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '5px',
          paddingLeft: '6px',
          fontSize: `${theme.bodySize}px`,
          lineHeight: theme.lineHeight,
          color: '#1e293b',
        }}
      >
        <span style={{ flexShrink: 0, color: '#000000' }}>•</span>
        <div style={{ flex: 1, minWidth: 0, textAlign: 'left', overflowWrap: 'anywhere' }}>
          {cleanText(item.category) ? (
            <strong style={{ color: '#000000' }}>{cleanText(item.category)}: </strong>
          ) : null}
          <strong style={{ color: '#0f172a' }}>{cleanText(item.title)}</strong>
          {cleanText(item.organizer) ? ` — ${cleanText(item.organizer)}` : ''}
          {cleanText(item.period) ? ` (${cleanText(item.period)})` : ''}
          {cleanText(item.description) ? (
            <>
              {' — '}
              <RichText text={cleanText(item.description)} />
            </>
          ) : null}
          {cleanText(item.link) ? (
            <>
              {' · '}
              <RenderLinkList
                rawLink={item.link}
                theme={theme}
                templateId={templateId}
                inline
                linkKind="archive"
              />
            </>
          ) : null}
        </div>
      </div>
    );
  }

  if (templateId === 'academic-research') {
    return (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '108px',
            minWidth: '108px',
            fontSize: `${theme.smallSize}px`,
            fontWeight: 600,
            color: '#64748b',
          }}
        >
          {cleanText(item.period) || '—'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.category) ? `[${cleanText(item.category)}] ` : ''}
            {cleanText(item.title)}
            {cleanText(item.organizer) ? ` — ${cleanText(item.organizer)}` : ''}
          </div>
          {cleanText(item.description) && (
            <div style={{ marginTop: '2px', color: '#334155', fontSize: `${theme.bodySize}px`, ...justifiedProseStyle() }}>
              <RichText text={cleanText(item.description)} />
            </div>
          )}
          <RenderLinkList
            rawLink={item.link}
            prefix="Tautan:"
            theme={theme}
            templateId={templateId}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SplitHeaderRow
        gap={12}
        left={
          <>
            {cleanText(item.category) && (
              <span
                style={{
                  fontSize: `${theme.smallSize - 0.5}px`,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: theme.accent,
                  marginRight: '6px',
                }}
              >
                {cleanText(item.category)}
              </span>
            )}
            <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
              {cleanText(item.title)}
            </span>
            {cleanText(item.organizer) && (
              <span style={{ color: '#475569', fontSize: `${theme.smallSize}px` }}>
                {' · '}
                {cleanText(item.organizer)}
              </span>
            )}
          </>
        }
        right={
          cleanText(item.period) ? (
            <span
              style={{
                fontSize: `${theme.smallSize}px`,
                fontWeight: 600,
                color: '#64748b',
                display: 'inline-block',
                paddingTop: '1px',
              }}
            >
              {cleanText(item.period)}
            </span>
          ) : undefined
        }
      />
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '2px',
            color: '#334155',
            fontSize: `${theme.bodySize}px`,
            ...justifiedProseStyle(),
          }}
        >
          <RichText text={cleanText(item.description)} />
        </div>
      )}
      <RenderLinkList
        rawLink={item.link}
        prefix="Tautan:"
        theme={theme}
        templateId={templateId}
      />
    </div>
  );
}

function getSkillRows(
  skills: SkillsData,
  lang: CVHeadingLanguage
): Array<{ key: string; label: string; tags: string[] }> {
  const cleaned = getActiveSkills(skills);
  const labels =
    lang === 'en'
      ? {
          programmingLanguages: 'Programming Languages',
          tools: 'Tools & Technologies',
          hardSkills: 'Core & Hard Skills',
          softSkills: 'Soft Skills',
          languages: 'Languages',
        }
      : {
          programmingLanguages: 'Bahasa Pemrograman',
          tools: 'Tools & Teknologi',
          hardSkills: 'Hard Skills',
          softSkills: 'Soft Skills',
          languages: 'Kemampuan Bahasa',
        };

  return [
    { key: 'programmingLanguages', label: labels.programmingLanguages, tags: cleaned.programmingLanguages },
    { key: 'tools', label: labels.tools, tags: cleaned.tools },
    { key: 'hardSkills', label: labels.hardSkills, tags: cleaned.hardSkills },
    { key: 'softSkills', label: labels.softSkills, tags: cleaned.softSkills },
    { key: 'languages', label: labels.languages, tags: cleaned.languages },
  ].filter((r) => r.tags.length > 0);
}

export function buildSectionBlocks(
  sections: CVSectionKey[],
  data: CVData,
  settings: CVSettings,
  theme: TemplateTheme,
  options?: { compactSidebar?: boolean }
): CVBlock[] {
  const blocks: CVBlock[] = [];
  const compact = options?.compactSidebar ?? false;
  const templateId = settings.templateId;
  const lang = settings.language;

  for (let sIdx = 0; sIdx < sections.length; sIdx++) {
    const section = sections[sIdx];
    const title = getSectionHeading(section, lang);
    const topMargin = sIdx === 0 ? 0 : theme.sectionGap;

    if (section === 'summary') {
      const summary = cleanText(data.personalInfo.summary);
      if (!summary) continue;
      blocks.push({
        id: 'summary-0',
        section: 'summary',
        node: (
          <div style={{ paddingTop: `${topMargin}px` }}>
            <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
            <div
              style={
                templateId === 'executive-professional'
                  ? {
                      borderLeft: `3px solid ${theme.accent}`,
                      paddingLeft: '12px',
                      color: '#1e293b',
                      fontSize: `${theme.bodySize + 0.3}px`,
                      lineHeight: theme.lineHeight,
                      ...justifiedProseStyle(compact),
                    }
                  : {
                      color: '#334155',
                      fontSize: `${theme.bodySize}px`,
                      lineHeight: theme.lineHeight,
                      ...justifiedProseStyle(compact),
                    }
              }
            >
              <RichText text={summary} />
            </div>
          </div>
        ),
        freshPageNode: (
          <div>
            <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
            <div
              style={
                templateId === 'executive-professional'
                  ? {
                      borderLeft: `3px solid ${theme.accent}`,
                      paddingLeft: '12px',
                      color: '#1e293b',
                      fontSize: `${theme.bodySize + 0.3}px`,
                      lineHeight: theme.lineHeight,
                      ...justifiedProseStyle(compact),
                    }
                  : {
                      color: '#334155',
                      fontSize: `${theme.bodySize}px`,
                      lineHeight: theme.lineHeight,
                      ...justifiedProseStyle(compact),
                    }
              }
            >
              <RichText text={summary} />
            </div>
          </div>
        ),
      });
    } else if (section === 'workExperience') {
      const list = getActiveWork(data.workExperience);
      list.forEach((item, idx) => {
        const content = buildWorkBlockItem(item, templateId, theme);
        blocks.push({
          id: `work-${item.id}-${idx}`,
          section: 'workExperience',
          node: (
            <div style={{ paddingTop: `${idx === 0 ? topMargin : theme.itemGap}px` }}>
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    } else if (section === 'education') {
      const list = getActiveEducation(data.education);
      list.forEach((item, idx) => {
        const content = buildEducationBlockItem(item, templateId, theme, lang, compact);
        blocks.push({
          id: `edu-${item.id}-${idx}`,
          section: 'education',
          node: (
            <div style={{ paddingTop: `${idx === 0 ? topMargin : theme.itemGap}px` }}>
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    } else if (section === 'organizations') {
      const list = getActiveOrganizations(data.organizations);
      list.forEach((item, idx) => {
        const content = buildOrgBlockItem(item, templateId, theme);
        blocks.push({
          id: `org-${item.id}-${idx}`,
          section: 'organizations',
          node: (
            <div style={{ paddingTop: `${idx === 0 ? topMargin : theme.itemGap}px` }}>
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    } else if (section === 'projects') {
      const list = getActiveProjects(data.projects);
      list.forEach((item, idx) => {
        const compactSingleLine =
          templateId === 'one-page-compact' && list.length > 6 && idx >= 5;
        const content = buildProjectBlockItem(
          item,
          templateId,
          theme,
          lang,
          compactSingleLine
        );
        blocks.push({
          id: `proj-${item.id}-${idx}`,
          section: 'projects',
          node: (
            <div
              style={{
                paddingTop: `${
                  idx === 0 ? topMargin : compactSingleLine ? 1 : theme.itemGap
                }px`,
              }}
            >
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    } else if (section === 'skills') {
      const rows = getSkillRows(data.skills, lang);
      rows.forEach((row, idx) => {
        const content = (
          <SkillRowView
            label={row.label}
            tags={row.tags}
            templateId={templateId}
            theme={theme}
            compact={compact}
            isLanguageRow={row.key === 'languages'}
          />
        );
        blocks.push({
          id: `skills-${row.key}`,
          section: 'skills',
          node: (
            <div style={{ paddingTop: `${idx === 0 ? topMargin : templateId === 'one-page-compact' ? 1.5 : 3}px` }}>
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    } else if (section === 'achievements') {
      const list = getActiveAchievements(data.achievements);
      list.forEach((item, idx) => {
        const content = buildAchievementBlockItem(item, templateId, theme, compact);
        blocks.push({
          id: `ach-${item.id}-${idx}`,
          section: 'achievements',
          node: (
            <div
              style={{
                paddingTop: `${
                  idx === 0 ? topMargin : templateId === 'one-page-compact' ? 1.2 : theme.itemGap - 1
                }px`,
              }}
            >
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    } else if (section === 'additionalExperience') {
      const list = getActiveAdditional(data.additionalExperience);
      list.forEach((item, idx) => {
        const content = buildAdditionalBlockItem(item, templateId, theme);
        blocks.push({
          id: `add-${item.id}-${idx}`,
          section: 'additionalExperience',
          node: (
            <div
              style={{
                paddingTop: `${
                  idx === 0 ? topMargin : templateId === 'one-page-compact' ? 1.2 : theme.itemGap - 1
                }px`,
              }}
            >
              {idx === 0 && (
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
              )}
              {content}
            </div>
          ),
          freshPageNode:
            idx === 0 ? (
              <div>
                <SectionHeading title={title} templateId={templateId} theme={theme} compact={compact} />
                {content}
              </div>
            ) : undefined,
          continuationNode:
            idx > 0 ? (
              <div>
                <SectionHeading
                  title={title}
                  templateId={templateId}
                  theme={theme}
                  continuation
                  compact={compact}
                />
                {content}
              </div>
            ) : undefined,
        });
      });
    }
  }

  return blocks;
}

export function renderTwoColumnSidebarHeader(
  data: CVData,
  settings: CVSettings,
  theme: TemplateTheme
): React.ReactNode {
  const p = data.personalInfo;
  const name = cleanText(p.fullName) || 'Nama Lengkap Anda';
  const contacts = buildContactEntries(data, 11.5, theme.accent);
  const contactTitle = settings.language === 'en' ? 'Contact' : 'Kontak';

  return (
    <div style={{ marginBottom: `${theme.sectionGap}px` }}>
      {settings.showPhoto && (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <PhotoBox
            photo={p.photo}
            fullName={name}
            showPhoto={settings.showPhoto}
            theme={theme}
            shape="circle"
            width={112}
            height={112}
          />
        </div>
      )}
      {contacts.length > 0 && (
        <div>
          <SectionHeading
            title={contactTitle}
            templateId="modern-two-column"
            theme={theme}
            compact
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {contacts.map((c) => (
              <div
                key={c.key}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '7px',
                  fontSize: `${theme.smallSize}px`,
                  color: '#334155',
                  lineHeight: 1.4,
                  overflowWrap: 'anywhere',
                }}
              >
                <span style={{ marginTop: '2px', flexShrink: 0 }}>{c.icon}</span>
                <span style={{ minWidth: 0 }}>{renderContactContent(c)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function renderTwoColumnMainHeader(
  data: CVData,
  theme: TemplateTheme
): React.ReactNode {
  const p = data.personalInfo;
  const name = cleanText(p.fullName) || 'Nama Lengkap Anda';
  const jobTitle = cleanText(p.jobTitle);

  return (
    <div
      style={{
        paddingBottom: '14px',
        marginBottom: `${theme.sectionGap}px`,
        borderBottom: `2px solid ${theme.accent}`,
      }}
    >
      <h1
        style={{
          margin: 0,
          fontFamily: theme.headingFont,
          fontSize: `${theme.nameSize}px`,
          fontWeight: 800,
          color: '#0f172a',
          letterSpacing: '-0.02em',
          lineHeight: 1.15,
        }}
      >
        {name}
      </h1>
      {jobTitle && (
        <div
          style={{
            marginTop: '4px',
            fontSize: `${theme.roleSize}px`,
            fontWeight: 600,
            color: theme.accent,
          }}
        >
          {jobTitle}
        </div>
      )}
    </div>
  );
}

export function renderBalancedTwoColTopHeader(
  data: CVData,
  settings: CVSettings,
  theme: TemplateTheme
): React.ReactNode {
  const p = data.personalInfo;
  const name = cleanText(p.fullName) || 'Nama Lengkap Anda';
  const jobTitle = cleanText(p.jobTitle);
  const summary =
    !settings.disabledSections.includes('summary') ? cleanText(p.summary) : '';
  const contacts = buildContactEntries(data, 11.5, '#475569');

  return (
    <div style={{ marginBottom: `${theme.sectionGap}px` }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '18px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: theme.headingFont,
              fontSize: `${theme.nameSize + 1}px`,
              fontWeight: 700,
              color: '#0f172a',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            {name}
          </h1>
          {jobTitle && (
            <div
              style={{
                marginTop: '3px',
                fontSize: `${theme.roleSize + 0.5}px`,
                fontWeight: 500,
                color: '#64748b',
              }}
            >
              {jobTitle}
            </div>
          )}
          {summary && (
            <div
              style={{
                marginTop: '8px',
                fontSize: `${theme.bodySize}px`,
                color: '#334155',
                lineHeight: theme.lineHeight,
                ...justifiedProseStyle(),
              }}
            >
              <RichText text={summary} />
            </div>
          )}
        </div>
        <PhotoBox
          photo={p.photo}
          fullName={name}
          showPhoto={settings.showPhoto}
          theme={theme}
          shape="rounded"
          width={80}
          height={88}
        />
      </div>

      {contacts.length > 0 && (
        <div
          style={{
            marginTop: '11px',
            marginLeft: `-${theme.pagePadX}px`,
            marginRight: `-${theme.pagePadX}px`,
            padding: `8px ${theme.pagePadX}px`,
            backgroundColor: '#f1f5f9',
            borderTop: '1px solid #e2e8f0',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px 18px',
            fontSize: `${theme.smallSize}px`,
            color: '#334155',
          }}
        >
          {contacts.map((c) => (
            <span
              key={c.key}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                overflowWrap: 'anywhere',
              }}
            >
              {c.icon}
              {renderContactContent(c)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export const SIDEBAR_SECTION_SET = new Set<CVSectionKey>([
  'skills',
  'education',
  'achievements',
]);

export const BALANCED_RIGHT_SECTION_SET = new Set<CVSectionKey>([
  'skills',
  'education',
  'achievements',
]);

export function getAccentTintStrip(accent: string): string {
  return hexToRgba(accent, 0.05);
}
