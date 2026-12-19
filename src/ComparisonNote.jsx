import React, { useState } from 'react';
import { Button, ErrorMessage, Form, Inline, Label, Link, Stack, Text, TextArea, useForm } from '@forge/react';

const choices = { different: 'Different needs', reuse: 'Potential reuse' };

export function ComparisonNote({ note, label, onUpdate }) {
  const [editing, setEditing] = useState(false);
  if (note.unavailable) return <Text>Personal notes unavailable.</Text>;
  const { targetId, token, version } = note;
  const update = (action, reason) => onUpdate({ targetId, token, version, choice: action, reason });
  return <Stack space="space.025">
    {note.changes.map(({ text, source }) => <Text key={source.url}>
      <Text as="span" weight="semibold" color="color.text.accent.yellow">Recheck · </Text>{text}
      {' · '}<Link href={source.url} openNewTab>{source.label}</Link>
    </Text>)}
    {editing ? <NoteForm note={note} label={label} update={update} cancel={() => setEditing(false)} /> : <>
      {note.changes.length > 0 && <Text>{note.choice === 'reuse'
        ? 'What can the team still reuse?' : 'Do these still need separate work?'}</Text>}
      {note.choice && <Text><Text as="span" weight="semibold">{note.changes.length ? 'Earlier note' : 'Your note'} · {choices[note.choice]} · </Text>{note.reason}</Text>}
      <Inline space="space.150" shouldWrap>
        <Button appearance="link" spacing="none" onClick={() => setEditing(true)}>
          {note.choice ? 'Review my note' : 'Record comparison'}
        </Button>
        {note.choice && <Button appearance="subtle" spacing="compact" onClick={() => update('remove')}>Remove note</Button>}
        {note.expires && <Text size="small">Private · Expires {new Date(note.expires).toLocaleString(undefined, {
          month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
        })}</Text>}
      </Inline>
    </>}
  </Stack>;
}

function NoteForm({ note, label, update, cancel }) {
  const [choice, setChoice] = useState(note.choice);
  const { register, getFieldId, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { reason: note.reason ?? '' },
  });
  return <Form onSubmit={handleSubmit(({ reason }) => choice && update(choice, reason))}>
    <Stack space="space.050">
      <Inline space="space.050" shouldWrap>
        {Object.entries(choices).map(([key, name]) => <Button type="button" key={key} spacing="compact"
          isSelected={choice === key} onClick={() => setChoice(key)}>{name}</Button>)}
      </Inline>
      <Label labelFor={getFieldId('reason')}>Why? · {label} · Private for 12 hours</Label>
      <TextArea {...register('reason', { required: true, validate: value => Boolean(value.trim()) })}
        isRequired minimumRows={3} maxLength={160} placeholder="What would the same change cover or miss?" />
      {errors.reason && <ErrorMessage>Enter a reason in 160 characters or fewer.</ErrorMessage>}
      <Inline space="space.100">
        <Button appearance="primary" spacing="compact" type="submit" isDisabled={!choice}>Save my note</Button>
        <Button appearance="subtle" spacing="compact" type="button" onClick={cancel}>Cancel</Button>
      </Inline>
    </Stack>
  </Form>;
}
