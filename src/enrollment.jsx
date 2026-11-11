import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Form, FormFooter, FormSection, Heading, Label, SectionMessage,
  Spinner, Stack, Text, Textfield, useForm,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const fields = [
  ['projectId', 'Jira project ID'],
  ['componentId', 'Jira component ID'],
  ['pageId', 'Confluence page ID'],
];

const messages = {
  enrollment: 'Enrollment saved.',
  denied: 'Jira administrator permission is required.',
  invalid: 'Enter a positive numeric ID for each field.',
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
      <Heading as="h1">Decision Relay enrollment</Heading>
      <Text>Map one Jira component to its accepted decision page in Confluence.</Text>
      <Form onSubmit={handleSubmit(save)}>
        <FormSection>
          {fields.map(([name, label]) => (
            <Stack key={name} space="space.050">
              <Label labelFor={getFieldId(name)}>{label}</Label>
              <Textfield {...register(name, { required: true })} isRequired />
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
