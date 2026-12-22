import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, ErrorMessage, Form, FormFooter, FormSection, Heading, HelperMessage, Inline, Label,
  LoadingButton, SectionMessage, Spinner, Stack, Text, Textfield, useForm,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const fields = [
  ['projectId', 'Jira project ID'],
  ['storyTypeId', 'Story issue type ID'],
  ['backlogStatusId', 'Backlog status ID'],
];

const messages = {
  enrollment: 'Enrollment saved. Open a Story in the enrolled backlog status and select TicketAdvisor.',
  denied: 'A Jira administrator can manage enrollment.',
  invalid: 'Enter positive numeric IDs for scope. The optional acceptance field must look like customfield_10000.',
  invalidAcceptance: 'Enter an Acceptance Criteria field ID like customfield_10000, or leave it blank.',
  invalidKey: 'Enter a Jira issue key like TEAM-123.',
  issueUnavailable: 'The issue could not be opened. Check the key and your permission to view the issue, or enter IDs manually.',
  lookupUnavailable: 'Story lookup is unavailable. Try again or enter IDs manually.',
  notStory: 'Choose a Story in the backlog status you want to review, or enter IDs manually for a custom issue type.',
  unavailable: 'Enrollment is unavailable. Check your Jira access and try again.',
};

function StoryLookupForm({ issueKey, onPreview, onManual }) {
  const { register, handleSubmit, getFieldId, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { issueKey },
  });
  const [result, setResult] = useState(null);

  async function lookup(values) {
    setResult(null);
    try {
      const response = await invoke('lookupEnrollmentStory', values);
      if (response.kind === 'preview') onPreview(response.preview);
      else setResult(response.kind === 'unavailable' ? 'lookupUnavailable' : response.kind);
    } catch {
      setResult('lookupUnavailable');
    }
  }

  return (
    <Stack space="space.150">
      <Form onSubmit={handleSubmit(lookup)}>
        <FormSection>
          <Label labelFor={getFieldId('issueKey')}>Story issue key</Label>
          <Textfield {...register('issueKey', { required: true })} placeholder="TEAM-123" isRequired isReadOnly={isSubmitting} />
          {errors.issueKey
            ? <ErrorMessage>{messages.invalidKey}</ErrorMessage>
            : <HelperMessage>Use a Story currently in the backlog status you want TicketAdvisor to review.</HelperMessage>}
        </FormSection>
        <FormFooter align="start">
          <Inline space="space.100" shouldWrap>
            <LoadingButton type="submit" appearance="primary" isLoading={isSubmitting}>Look up Story</LoadingButton>
            <Button type="button" onClick={onManual} isDisabled={isSubmitting}>Enter IDs manually</Button>
          </Inline>
        </FormFooter>
      </Form>
      {result && <SectionMessage appearance="error"><Text>{messages[result]}</Text></SectionMessage>}
    </Stack>
  );
}

function EnrollmentForm({ enrollment, preview, onSaved, onLookup }) {
  const { register, handleSubmit, getFieldId, formState: { isSubmitting } } = useForm({
    defaultValues: preview ? { acceptanceFieldId: enrollment?.acceptanceFieldId ?? '' } : enrollment ?? {},
  });
  const [result, setResult] = useState(null);

  async function save(values) {
    setResult(null);
    try {
      const settings = preview ? { ...preview.settings, acceptanceFieldId: values.acceptanceFieldId } : values;
      const response = await invoke('saveEnrollment', settings);
      if (response.kind === 'enrollment') onSaved(response.enrollment);
      setResult(response.kind === 'invalid' && preview ? 'invalidAcceptance' : response.kind);
    } catch {
      setResult('unavailable');
    }
  }

  return (
    <Stack space="space.200">
      {preview && <Stack space="space.050">
        <Heading as="h2">Confirm enrollment</Heading>
        <Text>Scope from {preview.issueKey}</Text>
        <Text>Project {preview.project} ({preview.settings.projectId})</Text>
        <Text>Issue type {preview.issueType} ({preview.settings.storyTypeId})</Text>
        <Text>Backlog status {preview.status} ({preview.settings.backlogStatusId})</Text>
      </Stack>}
      <Form onSubmit={handleSubmit(save)}>
        <FormSection>
          {!preview && fields.map(([name, label]) => (
            <Stack key={name} space="space.050">
              <Label labelFor={getFieldId(name)}>{label}</Label>
              <Textfield {...register(name, { required: true })} isRequired isReadOnly={isSubmitting} />
            </Stack>
          ))}
          <Stack space="space.050">
            <Label labelFor={getFieldId('acceptanceFieldId')}>Acceptance Criteria field ID, optional</Label>
            <Textfield {...register('acceptanceFieldId')} isReadOnly={isSubmitting} />
          </Stack>
        </FormSection>
        <FormFooter align="start">
          <Inline space="space.100" shouldWrap>
            <LoadingButton type="submit" appearance="primary" isLoading={isSubmitting}>Save enrollment</LoadingButton>
            <Button type="button" onClick={onLookup} isDisabled={isSubmitting}>{preview ? 'Change Story' : 'Use a Story key'}</Button>
          </Inline>
        </FormFooter>
      </Form>
      {result && <SectionMessage appearance={result === 'enrollment' ? 'success' : 'error'}>
        <Text>{messages[result]}</Text>
      </SectionMessage>}
    </Stack>
  );
}

function EnrollmentSettings({ initialEnrollment }) {
  const [enrollment, setEnrollment] = useState(initialEnrollment);
  const [mode, setMode] = useState(initialEnrollment ? 'manual' : 'lookup');
  const [preview, setPreview] = useState(null);

  function showPreview(value) {
    setPreview(value);
    setMode('preview');
  }

  return (
    <Stack space="space.200">
      <Heading as="h1">TicketAdvisor enrollment</Heading>
      <Text>Choose one project, its Story type, and its backlog status. Reviews never change workflow or publish linked evidence into comments.</Text>
      {mode === 'lookup'
        ? <StoryLookupForm issueKey={preview?.issueKey ?? ''} onPreview={showPreview} onManual={() => setMode('manual')} />
        : <EnrollmentForm enrollment={enrollment} preview={mode === 'preview' ? preview : null} onSaved={setEnrollment} onLookup={() => setMode('lookup')} />}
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
  return <EnrollmentSettings initialEnrollment={result.enrollment} />;
}

ForgeReconciler.render(<Enrollment />);
