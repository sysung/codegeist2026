// The first unanswered input determines the smallest useful edit to the Story.
const missingInput = {
  'User need': ['User problem unclear', 'The team could solve the wrong problem.', 'Describe the task one user struggles to finish.'],
  Outcome: ['User benefit unclear', 'A working feature could still leave users stuck.', 'Name what users should be able to do afterward.'],
  Audience: ['Audience missing', 'Different users may need different solutions.', 'Name the group that experiences the problem.'],
  'Existing work': ['Prior work unchecked', 'Another team may already cover this need.', 'Compare one related Story by audience and outcome.'],
  'Prior decisions': ['Decision history missing', 'Past constraints could change the scope.', 'Link the decision or record where you looked.'],
  Alternatives: ['Alternatives missing', 'A smaller change may deliver the same benefit.', 'Compare this idea with the current workaround.'],
  Risks: ['Risks missing', 'A dependency could change the cost of delivery.', 'Record one risk and who can check it.'],
  'Acceptance criteria': ['Acceptance criteria missing', 'The team lacks a clear way to verify delivery.', 'Write one observable result for the proposed behavior.'],
  Validation: ['Pilot measure missing', 'A working feature alone cannot show user benefit.', 'Choose how to observe the stated user outcome.'],
  'Success threshold': ['Pilot threshold missing', 'The pilot lacks a rule for deciding whether to continue.', 'Set the minimum user outcome that warrants continuing.'],
  Evidence: ['Supporting evidence missing', 'Demand still rests on an assumption.', 'Record one recent example from an affected user.'],
  Counterevidence: ['Contrary evidence missing', 'The proposal may overlook users it would not help.', 'Record one case where the current workflow is enough.'],
  Visibility: ['Access rules unclear', 'The team may expose the feature to the wrong people.', 'Name who can see it and who can change it.'],
  Uncertainty: ['Open questions unclear', 'An assumption may go unchecked before scheduling.', 'Name one unknown and who can resolve it.'],
};

const inputsPresent = {
  need: ['User and benefit stated', 'The Story gives the team an outcome to check.', 'Confirm the need with someone in that audience.'],
  overlap: ['Prior work documented', 'The Story records what the owner knows about earlier work.', 'Check whether earlier decisions still apply.'],
  risk: ['Tradeoff review recorded', 'The owner has a starting point for comparing options.', 'Check the risk assessment against the current workaround.'],
  validation: ['Pilot criteria stated', 'The team has a measure and a threshold for the pilot.', 'Confirm the measure captures the intended benefit.'],
  bias: ['Evidence review recorded', 'The evidence behind the proposal is open to review.', 'Look for a case that challenges the strongest claim.'],
  access: ['Access and uncertainty stated', 'The team can review who is affected.', 'Confirm the visibility rule with the affected users.'],
};

export function findingCopy(finding) {
  const [label, impact, action] = missingInput[finding.missing[0]] ?? inputsPresent[finding.id];
  return { label, impact, action };
}
