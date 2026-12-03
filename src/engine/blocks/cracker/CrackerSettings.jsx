// Toolbar controls for the Christmas cracker: what's on the slip inside.
import Field from '../../components/shared/Field';
import TextArea from '../../components/shared/TextArea';

export default function CrackerSettings({ props, onChange }) {
  return (
    <Field label="What's inside">
      <TextArea value={props.message} onChange={(message) => onChange({ message })} rows={3} />
      <span className="text-xs leading-relaxed text-ink-soft">A joke, a memory, or a line just for them. It unfolds when they pull it.</span>
    </Field>
  );
}
