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
          : `2px solid ${theme.accentBorder}`,
        backgroundColor: darkBg ? '#1e293b' : theme.accentSoft,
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
    });
  }
  if (cleanText(p.github)) {
    items.push({
      key: 'github',
      label: formatUrlDisplay(p.github),
      icon: <GitHubIcon size={iconSize} color={iconColor} />,
    });
  }
  if (cleanText(p.website)) {
    items.push({
      key: 'website',
      label: formatUrlDisplay(p.website),
      icon: <Globe size={iconSize} color={iconColor} />,
    });
  }
  return items;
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

  if (templateId === 'ats-friendly') {
    const contacts = buildContactEntries(data, 11, '#334155');
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '20px',
          paddingBottom: '12px',
          borderBottom: `2px solid ${theme.accent}`,
          marginBottom: `${theme.sectionGap}px`,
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
              lineHeight: 1.18,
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
                marginTop: '7px',
                fontSize: `${theme.smallSize}px`,
                color: '#334155',
                lineHeight: 1.45,
                overflowWrap: 'anywhere',
              }}
            >
              {contacts.map((c, idx) => (
                <React.Fragment key={c.key}>
                  {idx > 0 && <span style={{ margin: '0 6px', color: '#94a3b8' }}>|</span>}
                  <span>{c.label}</span>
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
          width={74}
          height={88}
        />
      </div>
    );
  }

  if (templateId === 'executive-professional') {
    const contacts = buildContactEntries(data, 11, theme.accent);
    const hasPhoto = settings.showPhoto;
    return (
      <div
        style={{
          paddingBottom: '14px',
          borderBottom: `2px solid ${theme.accent}`,
          boxShadow: `0 3px 0 -1px #ffffff, 0 4px 0 -1px ${theme.accentBorder}`,
          marginBottom: `${theme.sectionGap + 2}px`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: hasPhoto ? 'space-between' : 'center',
            textAlign: hasPhoto ? 'left' : 'center',
            gap: '20px',
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: theme.headingFont,
                fontSize: `${theme.nameSize + 2}px`,
                fontWeight: 700,
                color: '#0f172a',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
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
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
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
                  justifyContent: hasPhoto ? 'flex-start' : 'center',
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
                    <span>{c.label}</span>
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
            height={92}
          />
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
                    <span>{c.label}</span>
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
              color: '#a5b4fc',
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
                  <span>{c.label}</span>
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
                  <span>{c.label}</span>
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
}: {
  items: string[];
  theme: TemplateTheme;
}) {
  const cleaned = cleanStringList(items);
  if (cleaned.length === 0) return null;
  return (
    <ul
      style={{
        margin: '4px 0 0 0',
        paddingLeft: '16px',
        color: '#334155',
        fontSize: `${theme.bodySize - 0.3}px`,
        lineHeight: theme.lineHeight,
      }}
    >
      {cleaned.map((line, i) => (
        <li key={i} style={{ marginBottom: '2px', overflowWrap: 'anywhere' }}>
          {line}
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
}: {
  label: string;
  tags: string[];
  templateId: CVSettings['templateId'];
  theme: TemplateTheme;
  compact?: boolean;
}) {
  if (tags.length === 0) return null;

  if (templateId === 'ats-friendly') {
    return (
      <div style={{ marginBottom: '4px', fontSize: `${theme.bodySize}px`, color: '#1e293b' }}>
        <strong style={{ color: '#0f172a' }}>{label}: </strong>
        <span>{tags.join(', ')}</span>
      </div>
    );
  }

  const isTech = templateId === 'creative-technology';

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
              backgroundColor: isTech ? '#f1f5f9' : theme.accentSoft,
              color: isTech ? '#0f172a' : theme.accent,
              border: `1px solid ${isTech ? '#cbd5e1' : theme.accentBorder}`,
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
  const isAcademic = templateId === 'academic-research';
  if (isAcademic) {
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
            <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
              {cleanText(item.description)}
            </div>
          )}
          <BulletList items={item.achievements} theme={theme} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ minWidth: 0 }}>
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
        </div>
        {cleanText(item.period) && (
          <span
            style={{
              fontSize: `${theme.smallSize}px`,
              fontWeight: 600,
              color: '#64748b',
              fontFamily: templateId === 'creative-technology' ? theme.monoFont : theme.bodyFont,
              whiteSpace: 'nowrap',
            }}
          >
            {cleanText(item.period)}
          </span>
        )}
      </div>
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '3px',
            color: '#334155',
            fontSize: `${theme.bodySize}px`,
            overflowWrap: 'anywhere',
          }}
        >
          {cleanText(item.description)}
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
            <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.institution)}
          </span>
          {cleanText(item.location) && (
            <span style={{ color: '#64748b', fontSize: `${theme.smallSize}px` }}>
              {' · '}
              {cleanText(item.location)}
            </span>
          )}
        </div>
        {yearRange && (
          <span
            style={{
              fontSize: `${theme.smallSize}px`,
              fontWeight: 600,
              color: '#64748b',
              whiteSpace: 'nowrap',
            }}
          >
            {yearRange}
          </span>
        )}
      </div>
      {(cleanText(item.major) || cleanText(item.gpa)) && (
        <div
          style={{
            marginTop: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.bodySize}px` }}>
            {cleanText(item.major)}
          </span>
          {cleanText(item.gpa) && (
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
          )}
        </div>
      )}
      {cleanText(item.description) && (
        <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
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
            <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
              {cleanText(item.description)}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.role) || cleanText(item.organization)}
          </span>
          {cleanText(item.role) && cleanText(item.organization) && (
            <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.bodySize}px` }}>
              {' · '}
              {cleanText(item.organization)}
            </span>
          )}
        </div>
        {cleanText(item.period) && (
          <span style={{ fontSize: `${theme.smallSize}px`, fontWeight: 600, color: '#64748b' }}>
            {cleanText(item.period)}
          </span>
        )}
      </div>
      {cleanText(item.description) && (
        <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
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
  lang: CVHeadingLanguage
): React.ReactNode {
  const techs = cleanStringList(item.technologies);
  const isTechTemplate = templateId === 'creative-technology';
  const outcomeLabel = lang === 'en' ? 'Outcome' : 'Hasil';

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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <span style={{ fontWeight: 700, fontSize: `${theme.itemTitleSize}px`, color: '#0f172a' }}>
            {cleanText(item.name)}
          </span>
          {cleanText(item.role) && (
            <span style={{ color: theme.accent, fontWeight: 600, fontSize: `${theme.smallSize}px` }}>
              {' · '}
              {cleanText(item.role)}
            </span>
          )}
        </div>
        {cleanText(item.link) && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: `${theme.smallSize}px`,
              color: theme.accent,
              fontFamily: isTechTemplate ? theme.monoFont : theme.bodyFont,
              overflowWrap: 'anywhere',
            }}
          >
            {templateId !== 'ats-friendly' && <ExternalLink size={10} />}
            {formatUrlDisplay(item.link)}
          </span>
        )}
      </div>
      {cleanText(item.description) && (
        <div style={{ marginTop: '3px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
          {cleanText(item.description)}
        </div>
      )}
      {cleanText(item.outcome) && (
        <div style={{ marginTop: '3px', color: '#1e293b', fontSize: `${theme.bodySize - 0.2}px` }}>
          <strong>{outcomeLabel}: </strong>
          {cleanText(item.outcome)}
        </div>
      )}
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
            <div style={{ marginTop: '2px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
              {cleanText(item.description)}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ minWidth: 0 }}>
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
        </div>
        {cleanText(item.year) && (
          <span style={{ fontSize: `${theme.smallSize}px`, fontWeight: 600, color: '#64748b' }}>
            {cleanText(item.year)}
          </span>
        )}
      </div>
      {cleanText(item.description) && (
        <div
          style={{
            marginTop: '2px',
            color: '#334155',
            fontSize: `${compact ? theme.smallSize : theme.bodySize}px`,
          }}
        >
          {cleanText(item.description)}
        </div>
      )}
    </div>
  );
}

function buildAdditionalBlockItem(
  item: AdditionalExperienceItem,
  templateId: CVSettings['templateId'],
  theme: TemplateTheme
): React.ReactNode {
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
            <div style={{ marginTop: '2px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
              {cleanText(item.description)}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <div>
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
        </div>
        {cleanText(item.period) && (
          <span style={{ fontSize: `${theme.smallSize}px`, fontWeight: 600, color: '#64748b' }}>
            {cleanText(item.period)}
          </span>
        )}
      </div>
      {cleanText(item.description) && (
        <div style={{ marginTop: '2px', color: '#334155', fontSize: `${theme.bodySize}px` }}>
          {cleanText(item.description)}
        </div>
      )}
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
                      overflowWrap: 'anywhere',
                    }
                  : {
                      color: '#334155',
                      fontSize: `${theme.bodySize}px`,
                      lineHeight: theme.lineHeight,
                      overflowWrap: 'anywhere',
                    }
              }
            >
              {summary}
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
                      overflowWrap: 'anywhere',
                    }
                  : {
                      color: '#334155',
                      fontSize: `${theme.bodySize}px`,
                      lineHeight: theme.lineHeight,
                      overflowWrap: 'anywhere',
                    }
              }
            >
              {summary}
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
        const content = buildProjectBlockItem(item, templateId, theme, lang);
        blocks.push({
          id: `proj-${item.id}-${idx}`,
          section: 'projects',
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
          />
        );
        blocks.push({
          id: `skills-${row.key}`,
          section: 'skills',
          node: (
            <div style={{ paddingTop: `${idx === 0 ? topMargin : 3}px` }}>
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
            <div style={{ paddingTop: `${idx === 0 ? topMargin : theme.itemGap - 1}px` }}>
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
            <div style={{ paddingTop: `${idx === 0 ? topMargin : theme.itemGap - 1}px` }}>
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
                <span style={{ minWidth: 0 }}>{c.label}</span>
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

export const SIDEBAR_SECTION_SET = new Set<CVSectionKey>([
  'skills',
  'education',
  'achievements',
]);

export function getAccentTintStrip(accent: string): string {
  return hexToRgba(accent, 0.05);
}
