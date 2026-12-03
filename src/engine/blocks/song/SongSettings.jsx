// Toolbar controls for the Song: upload the song, its name, and whether the
// gift box's first tap starts it. The file goes where the editor's `uploads`
// sends it (state/uploads.js); the page keeps only its address.
import { useContext, useState } from 'react';
import Field from '../../components/shared/Field';
import TextInput from '../../components/shared/TextInput';
import Button, { buttonClasses } from '../../components/shared/Button';
import { readFileAsDataURL } from '../../utils/readFileAsDataURL';
import { UploadsContext } from '../../state/uploads';

// "silent-night (1).mp3" → "silent night"
const nameOf = (file) =>
  file.name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/\s*\(\d+\)$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();

export default function SongSettings({ props, onChange }) {
  const uploads = useContext(UploadsContext);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const choose = async (file) => {
    if (!file) return;
    setBusy(true);
    setProblem('');
    try {
      const src = uploads?.song ? await uploads.song(file) : await readFileAsDataURL(file);
      onChange({ src, title: props.title || nameOf(file) });
    } catch (error) {
      setProblem(error?.message || "The song didn't upload. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Field label="Song">
        <div className="flex flex-wrap gap-2">
          <label className={`${buttonClasses()} ${busy ? 'pointer-events-none opacity-60' : ''}`}>
            {busy ? 'Uploading…' : props.src ? 'Change song' : 'Upload a song'}
            <input type="file" accept="audio/*" hidden disabled={busy} onChange={(e) => choose(e.target.files?.[0])} />
          </label>
          {props.src && !busy && <Button onClick={() => onChange({ src: '' })}>Remove</Button>}
        </div>
        {problem && <span className="text-xs text-red-700">{problem}</span>}
        {!props.src && !busy && !problem && <span className="text-xs leading-relaxed text-ink-soft">An MP3 or M4A, up to 15 MB. Until you add one, they won&apos;t see this.</span>}
      </Field>

      <Field label="Its name">
        <TextInput value={props.title} onChange={(title) => onChange({ title })} />
      </Field>

      <Field label="When it plays">
        <label className="flex items-start gap-2 text-[12px] leading-snug text-ink">
          <input type="checkbox" checked={Boolean(props.withBox)} onChange={(e) => onChange({ withBox: e.target.checked })} className="mt-0.5" />
          <span>
            Start it when they open the gift box
            <span className="block text-ink-soft">Otherwise it plays when they tap the music box.</span>
          </span>
        </label>
      </Field>
    </>
  );
}
