import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { callOpenAI } from '@/lib/ai';

export const dynamic = 'force-dynamic';

const DATA_DIR = path.join(process.cwd(), 'data', 'worship');
const SONGS_DIR = path.join(DATA_DIR, 'songs');

function sanitize(name: string): string {
  return name.replace(/[^\w\s\-().]/g, '_').substring(0, 120).trim();
}

export function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, '');
}

const CHORD_REGEX = /^[A-G][b#]?(?:m|min|maj|sus|add|dim|aug|[0-9]|\/[0-9])*(?:\/[A-G][b#]?(?:m|min|maj|sus|add|dim|aug|[0-9])*)?$/i;

function isChordToken(w: string): boolean {
  const cleaned = w.replace(/^[\(\[\{]+|[\)\]\},.:;]+$/g, '');
  if (!cleaned) return true;
  if (CHORD_REGEX.test(cleaned)) return true;
  if (/^(?:x\d+|\d+x|n\.?c\.?|tacet|rest)$/i.test(cleaned)) return true;
  if (/^[-–—()|/:.,•·]+$/.test(w)) return true;
  return false;
}

function isGuitarTabLine(l: string): boolean {
  return /^[eBGDAE]\s*\|[-0-9hpb/\\~xX|\s'^()]+$/.test(l) || /\|[-0-9hpb/\\~'\s]{4,}\|/.test(l);
}

function isChordLine(l: string): boolean {
  if (isGuitarTabLine(l)) return true;
  const unbracketed = l.replace(/\[[A-G][b#]?[^\]]*\]/g, '').trim();
  if (!unbracketed) return true;
  const words = unbracketed.split(/\s+/);
  return words.length > 0 && words.every(isChordToken);
}

function isNonLyricNoteHeader(l: string): boolean {
  const cleaned = l.trim().replace(/^[\[\(\s]+|[\]\):\s]+$/g, '').trim();
  if (!cleaned) return false;
  return /^(?:exhortation|pastor(?:'?s)?(?:\s+notes?|\s+cues?|\s+message)?|worship\s+leader(?:'?s)?(?:\s+space|\s+notes?|\s+cues?|\s+exhortation)?|leader(?:'?s)?\s+notes?|wl\s+notes?|notes?|spoken(?:\s+intro|\s+word|\s+outro)?|scripture(?:\s+reading)?|bible\s+reading|prayer|opening\s+prayer|closing\s+prayer|call\s+to\s+worship|welcome|intro\s+cues?|intro\s+notes?|stage\s+notes?|band\s+notes?|md\s+notes?|transition(?:\s+notes?)?|announcements?)$/i.test(
    cleaned
  );
}

function isNonLyricNoteLine(l: string): boolean {
  const trimmed = l.trim();
  if (!trimmed) return false;
  return /^(?:exhortation|pastor(?:'?s)?(?:\s+notes?)?|worship\s+leader(?:'?s)?(?:\s+notes?)?|leader(?:'?s)?\s+notes?|wl\s+notes?|notes?|spoken|scripture(?:\s+reading)?|prayer|call\s+to\s+worship|welcome|intro\s+cues?|intro\s+notes?|stage\s+notes?|band\s+notes?|md\s+notes?|cue)\s*[:\-–—]/i.test(
    trimmed
  );
}

function isPerformanceCue(l: string): boolean {
  if (isGuitarTabLine(l)) return true;
  if (isNonLyricNoteLine(l)) return true;
  if (/^\*.*\*?$/.test(l)) return true;
  if (/\*(?:piano|drum|guitar|bass|synth|acoustic|cymbal|swell|groove|breakdown|vamp|marching|snare|tom|layers|dynamics|build|all in|dropdown|hits|tempo|soft|loud)\b/i.test(l)) return true;
  if (/^(?:guitar|marching|breakdown|instrumental|vamp|intro|interlude|outro|coda|solo):?$/i.test(l)) return true;
  if (/^(?:capo\s+on|capo\s*:|tuning\s*:|tempo\s*:|bpm\s*:|key\s*:)/i.test(l)) return true;
  if (/^\((?:repeat|instrumental|solo|key\s+change|\d+x|x\d+|all|band|drums|build|to verse|pastor|exhortation|worship\s+leader|spoken)[^)]*\)$/i.test(l)) return true;
  if (/^[A-G][b#]?=\d+/i.test(l)) return true;
  return false;
}

export function matchSectionHeader(raw: string): string | null {
  const line = raw.trim();
  const m = line.match(/^\[?\s*(intro|verse\s*\d*|[a-g][b#]?erse\s*\d*|pre-?chorus\s*\d*|[a-g][b#]?re-?chorus\s*\d*|half-?chorus\s*\d*|post-?chorus\s*\d*|chorus\s*\d*|[a-g][b#]?horus\s*\d*|bridge\s*\d*|[a-g][b#]?ridge\s*\d*|interlude|instrumental\s*\d*|tag\s*\d*|outro|ending|refrain|vamp|coda)\b([^\]\n]*)/i);
  if (!m) return null;

  let type = m[1].toLowerCase().replace(/[\s-]/g, '');
  const rest = m[2] || '';

  const numMatch = m[1].match(/\d+/) || rest.match(/\d+/);
  const num = numMatch ? numMatch[0] : '';

  // Recover from accidental transposition (e.g. Dhorus -> chorus, C#ridge -> bridge)
  if (type.endsWith('horus') && !type.includes('pre')) type = 'chorus';
  if (type.endsWith('rechorus')) type = 'prechorus';
  if (type.endsWith('ridge')) type = 'bridge';
  if (type.endsWith('erse')) type = 'verse';

  if (type.startsWith('intro')) return '[Intro]';
  if (type.startsWith('verse')) return `[Verse ${num || 1}]`;
  if (type.startsWith('prechorus') || type.startsWith('pc')) return num ? `[Pre-Chorus ${num}]` : '[Pre-Chorus]';
  if (type.startsWith('postchorus') || type.startsWith('refrain') || type.startsWith('tag')) return num ? `[Tag ${num}]` : '[Tag]';
  if (type.startsWith('halfchorus') || type.startsWith('chorus')) return num ? `[Chorus ${num}]` : '[Chorus]';
  if (type.startsWith('bridge')) return num ? `[Bridge ${num}]` : '[Bridge]';
  if (type.startsWith('interlude') || type.startsWith('instrumental') || type.startsWith('vamp')) return '[Interlude]';
  if (type.startsWith('outro') || type.startsWith('coda')) return '[Outro]';
  if (type.startsWith('ending')) return '[Ending]';
  return null;
}

/**
 * Robust deterministic cleaner that formats lyrics strictly for ProPresenter:
 * - Square bracket group labels matching exact whitelist:
 *   [Intro], [Verse #], [Pre-Chorus #], [Chorus #], [Bridge #], [Interlude], [Tag], [Outro], [Ending]
 * - Strips chords, performance cues, and HTML entities
 * - Pairs lyrics into strictly 2 lines per slide without blank lines in between
 * - Uses 2 line breaks (\n\n) between slides and groups
 */
export function cleanAndFormatLyrics(rawText: string): string {
  const cleanText = decodeHtmlEntities(rawText || '');
  const lines = cleanText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const filtered: string[] = [];
  let inAsterisk = false;
  for (const line of lines) {
    if (!inAsterisk && line.includes('*') && (line.match(/\*/g) || []).length % 2 === 1) {
      const before = line.substring(0, line.indexOf('*')).trim();
      if (before) filtered.push(before);
      inAsterisk = true;
      continue;
    }
    if (inAsterisk) {
      if (line.includes('*')) {
        inAsterisk = false;
        const after = line.substring(line.lastIndexOf('*') + 1).trim();
        if (after) filtered.push(after);
      }
      continue;
    }
    filtered.push(line);
  }

  interface Group {
    header: string;
    lines: string[];
  }
  const groups: Group[] = [];
  let currentGroup: Group | null = null;
  let inNonLyricNoteSection = false;

  for (let i = 0; i < filtered.length; i++) {
    const line = filtered[i];

    // Skip entire Pastor Notes / Exhortation / Worship Leader Notes blocks until next real song section
    if (isNonLyricNoteHeader(line)) {
      if (currentGroup && currentGroup.lines.length > 0) {
        groups.push(currentGroup);
      }
      currentGroup = null;
      inNonLyricNoteSection = true;
      continue;
    }

    const header = matchSectionHeader(line);
    if (header) {
      inNonLyricNoteSection = false;
      // Merge immediately consecutive identical headers
      if (currentGroup && currentGroup.header === header) {
        continue;
      }
      if (currentGroup && currentGroup.lines.length > 0) {
        groups.push(currentGroup);
      }
      currentGroup = { header, lines: [] };
      continue;
    }

    if (inNonLyricNoteSection) continue;
    if (isPerformanceCue(line)) continue;
    if (isChordLine(line)) continue;

    let lyric = line
      .replace(/\[[A-G][b#]?[^\]]*\]/g, '')
      .replace(/\*.*?\*/g, '')
      .replace(/\((?:repeat|\d+x)[^)]*\)/gi, '')
      .replace(/\[\d+x\]/gi, '')
      .trim();

    if (!lyric || isChordLine(lyric)) continue;

    if (!currentGroup) {
      currentGroup = { header: '[Verse 1]', lines: [] };
    }
    currentGroup.lines.push(lyric);
  }

  if (currentGroup && currentGroup.lines.length > 0) {
    groups.push(currentGroup);
  }

  const outputSections: string[] = [];
  for (const g of groups) {
    if (g.lines.length === 0) continue;
    const slides: string[] = [];
    for (let i = 0; i < g.lines.length; i += 2) {
      if (i + 1 < g.lines.length) {
        slides.push(`${g.lines[i]}\n${g.lines[i + 1]}`);
      } else {
        slides.push(g.lines[i]);
      }
    }
    outputSections.push(`${g.header}\n${slides.join('\n\n')}`);
  }

  return outputSections.join('\n\n');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { songId, title, artist, chords, lyrics, forceRefresh } = body;

    const safeId = sanitize(songId || (title || '').toLowerCase().replace(/\s+/g, '-'));
    const filePath = safeId ? path.join(SONGS_DIR, `${safeId}.json`) : null;

    let existingSong: any = null;
    if (filePath) {
      try {
        const raw = await fs.readFile(filePath, 'utf-8');
        existingSong = JSON.parse(raw);
      } catch (_) {}
    }

    // Return saved ProPresenter lyrics immediately if available and not forcing refresh
    if (!forceRefresh && existingSong?.proPresenterLyrics && existingSong.proPresenterLyrics.trim()) {
      return NextResponse.json({
        ok: true,
        cached: true,
        proPresenterLyrics: cleanAndFormatLyrics(existingSong.proPresenterLyrics.trim()),
      });
    }

    const rawInput = (lyrics && lyrics.trim()) || (chords && chords.trim()) || existingSong?.lyrics || existingSong?.chords || '';
    if (!rawInput) {
      return NextResponse.json({ error: 'No chords or lyrics available to clean.' }, { status: 400 });
    }

    // Deterministic formatting as primary guaranteed foundation
    const deterministicClean = cleanAndFormatLyrics(rawInput);

    // AI Trainer Prompt for clean congregation-ready ProPresenter 7 slides
    const systemPrompt = `Format the worship song lyrics for ProPresenter 7. Identify the song groups and add a label for each group in bracket format, e.g. [Verse 1], [Verse 2], [Chorus], [Bridge], etc. Format each slide as 2 lines with NO blank line between the 2 lines, and 1 blank line (2 line breaks) between slides and between groups. Clean any copied formatting, chords, guitar tabs, or HTML characters.

STRICT REMOVAL RULES:
- REMOVE any [Intro], [Interlude], [Instrumental], or [Outro] that has NO sung lyrics/wordings (only chords, tabs, or instrumental cues). Only keep [Intro] if there are actual sung words in the intro.
- REMOVE all pastor notes, exhortations, worship leader notes, scripture readings, spoken intro cues, prayers, song title/artist headers, capo/key/BPM metadata, and band performance cues.
- Output ONLY singable congregation lyrics with bracket labels from this whitelist (use # for sequence numbers only if used in the song):

[Intro] (ONLY if it has sung words)
[Verse #]
[Pre-Chorus #]
[Chorus #]
[Bridge #]
[Interlude] or [Tag] (ONLY if it has sung words)
[Outro] or [Ending] (ONLY if it has sung words)`;

    let finalPro7Text = deterministicClean;

    try {
      const aiReply = await callOpenAI({
        model: 'gpt-4o-mini',
        systemPrompt,
        userPrompt: `Song: ${title || existingSong?.title || 'Worship Song'}\nArtist: ${artist || existingSong?.artist || ''}\n\n${rawInput}`,
        temperature: 0.1,
        timeoutMs: 15000,
      });

      // Verify AI reply is not truncated and contains valid brackets
      if (
        aiReply &&
        aiReply.length > deterministicClean.length * 0.6 &&
        aiReply.includes('[') &&
        aiReply.includes(']') &&
        !aiReply.includes('content_filter')
      ) {
        // Re-run through deterministic cleaner to enforce 100% bracket whitelist and 2-line slides
        const normalizedAiText = cleanAndFormatLyrics(aiReply);
        if (normalizedAiText.length > 50) {
          finalPro7Text = normalizedAiText;
        }
      }
    } catch (aiErr: any) {
      console.warn('[ai-clean-lyrics] AI completion fallback to deterministic cleaner:', aiErr?.message || aiErr);
    }

    // Separately save to song JSON file on disk
    if (filePath && existingSong) {
      try {
        existingSong.proPresenterLyrics = finalPro7Text;
        existingSong.updatedAt = Date.now();
        await fs.writeFile(filePath, JSON.stringify(existingSong, null, 2), 'utf-8');
      } catch (saveErr: any) {
        console.error('[ai-clean-lyrics] Failed to save proPresenterLyrics to file:', saveErr.message);
      }
    }

    return NextResponse.json({
      ok: true,
      cached: false,
      proPresenterLyrics: finalPro7Text,
    });
  } catch (err: any) {
    console.error('[ai-clean-lyrics] Endpoint error:', err);
    return NextResponse.json({ error: err.message || 'AI cleanup failed' }, { status: 500 });
  }
}
