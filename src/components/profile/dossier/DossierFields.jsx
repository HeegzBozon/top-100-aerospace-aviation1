import InlineDossierField from './InlineDossierField';

const countWords = (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length;

// The lines the Fellow says about themselves. Each is edited in place. The first
// four are written to the account, with the story and the bio mirrored onto the
// record; the last four live on the record itself, so the public profile, the
// archive plates and the ballot all read one copy.
export default function DossierFields({ user, nominee, settings, onSave }) {
  const oneWord = user?.one_word || nominee?.one_word || '';
  const sixWord = settings?.six_word_story || user?.six_word_story || nominee?.six_word_story || '';
  const pitch = user?.headline || nominee?.title || nominee?.professional_role || '';
  const bio = user?.bio || nominee?.bio_extended || nominee?.bio || nominee?.description || '';
  // The record's own lines. These are stored on the honoree record rather than the
  // account, so the public profile, the archive plates and the ballot read one copy.
  const company = nominee?.company || nominee?.organization || '';
  const field = nominee?.industry || '';
  const country = nominee?.country || '';
  const linkedin = nominee?.linkedin_profile_url || user?.linkedin_url || '';

  return (
    <div>
      <InlineDossierField
        label="One word"
        value={oneWord}
        placeholder="RELENTLESS"
        maxLength={24}
        hint="The word a colleague would use about your work."
        validate={(next) => {
          if (/\s/.test(next)) return 'One word only, no spaces.';
          if (next.length > 24) return 'Keep it under 24 characters.';
          return null;
        }}
        onSave={(next) => onSave('one_word', next)}
      />

      <InlineDossierField
        label="Six word story"
        value={sixWord}
        placeholder="Grounded dreamer. Built wings. Never landed."
        maxLength={60}
        hint="Exactly six words. Punctuation is free."
        validate={(next) => {
          if (!next) return null;
          const n = countWords(next);
          if (n === 6) return null;
          return `That is ${n} word${n === 1 ? '' : 's'}. Exactly six.`;
        }}
        onSave={(next) => onSave('six_word_story', next)}
      />

      <InlineDossierField
        label="Elevator pitch"
        value={pitch}
        placeholder="Building the next generation of lunar landers"
        maxLength={140}
        hint="One line that sits under your name."
        onSave={(next) => onSave('headline', next)}
      />

      <InlineDossierField
        label="About"
        value={bio}
        multiline
        maxLength={1200}
        placeholder="What you work on, what you have shipped, and what you are chasing next."
        onSave={(next) => onSave('bio', next)}
      />

      <InlineDossierField
        label="Organisation"
        value={company}
        placeholder="Moonbase Alliance"
        maxLength={120}
        hint="Where the work is being done now."
        onSave={(next) => onSave('company', next)}
      />

      <InlineDossierField
        label="Field"
        value={field}
        placeholder="Astrobiology, space systems"
        maxLength={80}
        hint="The specialisation your record is filed under."
        onSave={(next) => onSave('industry', next)}
      />

      <InlineDossierField
        label="Based in"
        value={country}
        placeholder="Slovakia"
        maxLength={80}
        hint="The country the record is placed in."
        onSave={(next) => onSave('country', next)}
      />

      <InlineDossierField
        label="LinkedIn"
        value={linkedin}
        placeholder="https://www.linkedin.com/in/…"
        maxLength={240}
        hint="The profile the record is verified against."
        validate={(next) => {
          if (!next) return null;
          return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(next)
            ? null
            : 'A full address, starting with https://';
        }}
        onSave={(next) => onSave('linkedin_profile_url', next)}
      />
    </div>
  );
}