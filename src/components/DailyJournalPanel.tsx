import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { JOURNAL_MOOD_PRESETS, MOON_PHASES } from '../data/moonPhases';
import type { AppConfig, JournalEntry, LunarDayData } from '../types/lunar';
import { formatItalianDateLong, formatItalianDateShort, parseDateISO } from '../utils/lunarCalculations';

interface DailyJournalPanelProps {
  lunar: LunarDayData;
  config: AppConfig;
  entries: Record<string, JournalEntry>;
  onSaveEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (dateISO: string) => void;
  onSelectDate: (dateISO: string) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function DailyJournalPanel({
  lunar,
  config,
  entries,
  onSaveEntry,
  onDeleteEntry,
  onSelectDate,
  textareaRef,
}: DailyJournalPanelProps) {
  const existing = entries[lunar.dateISO];
  const [note, setNote] = useState(existing?.note ?? '');
  const [alignment, setAlignment] = useState<1 | 2 | 3 | 4 | 5>(existing?.alignment ?? 3);
  const [moodTag, setMoodTag] = useState(existing?.moodTag ?? JOURNAL_MOOD_PRESETS[0]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedIndicator, setSavedIndicator] = useState(false);

  useEffect(() => {
    setNote(existing?.note ?? '');
    setAlignment(existing?.alignment ?? 3);
    setMoodTag(existing?.moodTag ?? JOURNAL_MOOD_PRESETS[0]);
    setConfirmDelete(false);
    setSavedIndicator(false);
  }, [lunar.dateISO, existing?.note, existing?.alignment, existing?.moodTag]);

  const phaseDef = MOON_PHASES[lunar.phaseIndex];
  const phaseName = config.customPhases[phaseDef.key]?.name?.trim() || phaseDef.defaultName;

  const commitSave = (
    nextNote: string,
    nextAlignment: 1 | 2 | 3 | 4 | 5,
    nextMood: string
  ) => {
    if (!nextNote.trim() && !existing) {
      return;
    }
    onSaveEntry({
      dateISO: lunar.dateISO,
      note: nextNote,
      alignment: nextAlignment,
      moodTag: nextMood,
      updatedAt: new Date().toISOString(),
    });
    setSavedIndicator(true);
    window.setTimeout(() => setSavedIndicator(false), 1800);
  };

  const recentEntries = Object.values(entries)
    .filter((entry) => entry.note.trim().length > 0)
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
    .slice(0, 6);

  return (
    <section
      id="diario"
      className="surface-panel p-5 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-150"
    >
      <div>
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Diario giornaliero
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              {formatItalianDateLong(lunar.date)} · {phaseName}
            </p>
          </div>

          {savedIndicator && (
            <span className="text-xs font-medium shrink-0" style={{ color: 'var(--accent-primary)' }}>
              Salvato
            </span>
          )}
        </div>

        {/* Alignment & Mood interactive selectors */}
        <div className="space-y-4 mb-5">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span style={{ color: 'var(--text-muted)' }}>
                Indice di allineamento della riga
              </span>
              <span className="font-mono-tabular font-medium" style={{ color: 'var(--text-primary)' }}>
                {alignment} / 5
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {([1, 2, 3, 4, 5] as const).map((level) => {
                const active = alignment === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      setAlignment(level);
                      commitSave(note, level, moodTag);
                    }}
                    className="min-h-[38px] text-xs font-mono-tabular font-medium cursor-pointer transition-colors duration-150"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                      color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                      borderWidth: 'var(--surface-border-width)',
                      borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                      borderRadius: 'var(--surface-radius-sm)',
                    }}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
              Condizione tessile del giorno
            </span>
            <div className="flex flex-wrap gap-1.5">
              {JOURNAL_MOOD_PRESETS.map((preset) => {
                const active = moodTag === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setMoodTag(preset);
                      commitSave(note, alignment, preset);
                    }}
                    className="px-2.5 py-1.5 text-xs cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150"
                    style={{
                      backgroundColor: active
                        ? 'color-mix(in srgb, var(--accent-primary) 18%, var(--bg-elevated))'
                        : 'var(--bg-elevated)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                      borderWidth: 'var(--surface-border-width)',
                      borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                      borderRadius: 'var(--surface-radius-sm)',
                    }}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Journal Textarea */}
        <div>
          <label
            htmlFor="journal-note-input"
            className="block text-xs mb-2"
            style={{ color: 'var(--text-muted)' }}
          >
            Appunti ed episodi della giornata
          </label>
          <textarea
            ref={textareaRef}
            id="journal-note-input"
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Annota osservazioni lunari, tensione della cintura, imprevisti posturali o promemoria personali..."
            className="w-full p-3 text-sm leading-relaxed resize-y focus:outline-none focus-visible:ring-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              borderWidth: 'var(--surface-border-width)',
              borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--surface-radius-sm)',
            }}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => commitSave(note, alignment, moodTag)}
              className="min-h-[40px] px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-text)',
                borderRadius: 'var(--surface-radius-sm)',
              }}
            >
              Salva nota
            </button>

            {existing && (
              <div className="flex items-center gap-2">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs cursor-pointer transition-opacity hover:opacity-80"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Elimina</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteEntry(lunar.dateISO);
                        setNote('');
                        setConfirmDelete(false);
                      }}
                      className="min-h-[36px] px-2.5 font-medium cursor-pointer surface-elevated"
                      style={{ color: '#EF4444' }}
                    >
                      Conferma
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[36px] px-2 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Annulla
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent journal entries */}
      <div className="pt-5 hairline-top">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Voci recenti nel diario
          </h3>
          <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
            {recentEntries.length}
          </span>
        </div>

        {recentEntries.length === 0 ? (
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Nessuna nota salvata al momento. Scrivi un appunto per questo giorno per iniziare il tuo archivio.
          </p>
        ) : (
          <ul className="space-y-2">
            {recentEntries.map((entry) => {
              const isCurrent = entry.dateISO === lunar.dateISO;
              return (
                <li key={entry.dateISO}>
                  <button
                    type="button"
                    onClick={() => onSelectDate(entry.dateISO)}
                    className="w-full text-left p-2.5 cursor-pointer transition-colors duration-150"
                    style={{
                      backgroundColor: isCurrent
                        ? 'color-mix(in srgb, var(--accent-primary) 10%, var(--bg-elevated))'
                        : 'var(--bg-elevated)',
                      borderWidth: 'var(--surface-border-width)',
                      borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
                      borderColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-hairline)',
                      borderRadius: 'var(--surface-radius-sm)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-medium" style={{ color: 'var(--text-primary)' }}>
                        {formatItalianDateShort(parseDateISO(entry.dateISO))}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {entry.moodTag} · {entry.alignment}/5
                      </span>
                    </div>
                    <p
                      className="mt-1 text-xs truncate"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {entry.note}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
