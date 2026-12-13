import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Form, FormFooter, FormSection, Heading, Label, SectionMessage,
  Spinner, Stack, Text, Textfield, useForm,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const fields = [
  ['projectId', 'Jira project ID'],
  ['storyTypeId', 'Story issue type ID'],
  ['backlogStatusId', 'Backlog status ID'],
  ['acceptanceFieldId', 'Acceptance Criteria field ID, optional'],
];

const messages = {
  enrollment: 'Enrollment saved.',
  denied: 'Jira administrator permission is required.',
  invalid: 'Enter positive numeric IDs for scope. The optional acceptance field must look like customfield_10000.',
  unavailable: 'Enrollment is unavailable. Check your Jira access and try again.',
};

function EnrollmentForm({ enrollment }) {
  const { register, handleSubmit, getFieldId } = useForm({ defaultValues: enrollment ?? {} });
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save(values) {
    setSaving(true);
    setResult(null);
    try {
      setResult((await invoke('saveEnrollment', values)).kind);
    } catch {
      setResult('unavailable');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack space="space.200">
      <Heading as="h1">TicketAdvisor enrollment</Heading>
      <Text>Choose one project, its Story type, and its backlog status. Reviews never change workflow or publish linked evidence into comments.</Text>
      <Form onSubmit={handleSubmit(save)}>
        <FormSection>
          {fields.map(([name, label]) => (
            <Stack key={name} space="space.050">
              <Label labelFor={getFieldId(name)}>{label}</Label>
              <Textfield {...register(name, { required: name !== 'acceptanceFieldId' })} isRequired={name !== 'acceptanceFieldId'} />
            </Stack>
          ))}
        </FormSection>
        <FormFooter><Button type="submit" appearance="primary" isDisabled={saving}>Save enrollment</Button></FormFooter>
      </Form>
      {result && <SectionMessage appearance={result === 'enrollment' ? 'success' : 'error'}>
        <Text>{messages[result]}</Text>
      </SectionMessage>}
    </Stack>
  );
}

function Enrollment() {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    invoke('getEnrollment').then(
      (value) => { if (active) setResult(value); },
      () => { if (active) setResult({ kind: 'unavailable' }); },
    );
    return () => { active = false; };
  }, []);

  if (!result) return <Spinner label="Loading enrollment" />;
  if (result.kind !== 'enrollment') return <Text>{messages[result.kind]}</Text>;
  return <EnrollmentForm enrollment={result.enrollment} />;
}

ForgeReconciler.render(<Enrollment />);
