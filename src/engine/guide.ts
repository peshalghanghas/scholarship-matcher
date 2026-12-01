import { College, Scholarship, StudentProfile } from '../types';
import { stateAgency, stateName } from '../data/states';

export interface GuideStep {
  title: string;
  detail: string;
}

/**
 * Builds a step-by-step application plan for one award. The steps are general good practice plus
 * the specifics of the award type; always follow the provider's own instructions where they differ.
 */
export function buildGuide(
  s: Scholarship,
  p: StudentProfile,
  college?: College | null,
): GuideStep[] {
  const steps: GuideStep[] = [];
  const grad = p.level === 'graduate';
  const school = p.collegeName ?? 'your college';

  steps.push({
    title: 'Confirm you are eligible',
    detail:
      `Open the official page (${s.url}) and read the eligibility rules. Check citizenship or eligible non-citizen status, ` +
      `enrollment level (${p.level}), GPA${s.gpaMin ? ` of ${s.gpaMin.toFixed(2)}+` : ''}, and any residency or field-of-study rules. ` +
      'Amounts and rules change every year.',
  });

  if (s.category === 'Federal' || s.needBased || s.category === 'State') {
    steps.push({
      title: 'Create your FSA ID',
      detail:
        'Go to studentaid.gov and create a free FSA ID (your login for federal aid). ' +
        (grad
          ? 'Graduate students are treated as independent, so you will not need parent information.'
          : 'If you are a dependent student, one parent also needs their own FSA ID to sign.') +
        ' Never pay anyone to file the FAFSA. It is always free.',
    });
    steps.push({
      title: 'Complete the FAFSA',
      detail:
        'File the Free Application for Federal Student Aid at studentaid.gov as soon as it opens for your award year. ' +
        'Have your Social Security number and tax or income information ready. ' +
        `Add ${school} using its Federal School Code (search “Federal School Code” on studentaid.gov). ` +
        'Many state and college funds are first-come, first-served, so file early.',
    });
  }

  if (s.category === 'Federal' && !s.needBased && s.kind !== 'loan' && s.kind !== 'work-study') {
    steps.push({
      title: 'Open the award’s own application',
      detail: `Create an account on the program’s site (${s.url}) and start the application. Note the deadline: ${s.deadline}.`,
    });
  }

  if (s.category === 'State') {
    const agency = stateAgency(p.state);
    steps.push({
      title: `Apply through ${stateName(p.state)}’s agency`,
      detail:
        `The program is run by ${s.provider}. Check ${s.url} for the state application, residency documents and the exact deadline. ` +
        `Your state’s main agency is ${agency}. Some state awards use the FAFSA alone; others need a separate form.`,
    });
  }

  if (s.category === 'Institutional' || s.institution) {
    steps.push({
      title: `Contact ${s.institution ?? school}’s financial aid office`,
      detail:
        'Ask whether the award is automatic with admission or needs a separate application, and what the priority deadline is. ' +
        (college?.url ? `Start at the school’s site: ${college.url}. ` : '') +
        'Get the answer in writing (email) and note the person’s name.',
    });
  }

  if (s.category === 'Private' || s.category === 'Fellowship') {
    steps.push({
      title: 'Gather your documents',
      detail: grad
        ? 'Official transcripts, current CV or résumé, statement of purpose or research proposal, 2–3 recommenders, and any test scores (GRE or others) the program asks for.'
        : 'Official transcript, test scores if required, a résumé of activities and service, and proof of enrollment or admission.',
    });
    steps.push({
      title: 'Line up recommendations',
      detail: 'Ask recommenders at least 4 weeks before the deadline. Give them the award description, your résumé and the due date.',
    });
    steps.push({
      title: 'Write and polish your essay',
      detail: 'Answer the exact prompt. Use a specific story, not a list of achievements. Have a teacher, advisor or writing center read it, then proofread out loud.',
    });
    steps.push({
      title: 'Submit through the official site',
      detail: `Use only ${s.url}. Submit a day or two early and save the confirmation email or screenshot.`,
    });
  } else if (s.kind === 'loan') {
    steps.push({
      title: 'Accept loans only if you need them',
      detail: `After your aid offer arrives from ${school}, accept grants and scholarships first. Borrow only what you need, and complete loan counseling and the Master Promissory Note at studentaid.gov.`,
    });
  } else if (s.kind === 'work-study') {
    steps.push({
      title: 'Find a work-study job',
      detail: `Accept Federal Work-Study in your aid offer, then look for approved jobs through ${school}’s career or financial aid office. Pay comes from hours you work.`,
    });
  } else {
    steps.push({
      title: 'Review your aid offer',
      detail: `${school} will send an award letter or online offer. Compare it with your costs, accept or decline each item, and ask the financial aid office about anything missing or wrong.`,
    });
  }

  steps.push({
    title: 'Track the deadline',
    detail: `Deadline: ${s.deadline}. Put it on your calendar with a reminder two weeks ahead, and keep copies of everything you submit.`,
  });

  steps.push({
    title: 'Follow up and stay safe',
    detail:
      'Check your email and the application portal for requests. Respond within a few days. A legitimate scholarship never charges an application fee and never asks for your bank login.',
  });

  return steps;
}

export function generalChecklist(p: StudentProfile): string[] {
  const grad = p.level === 'graduate';
  return [
    'Create an FSA ID at studentaid.gov',
    'File the FAFSA every year, as early as it opens',
    `List ${p.collegeName ?? 'each college you are considering'} on your FAFSA`,
    grad
      ? 'Ask your department about assistantships, fellowships and tuition waivers'
      : 'Ask each college’s financial aid office about institutional scholarships and priority deadlines',
    `Check ${stateAgency(p.state)} for ${stateName(p.state)} grants`,
    'Make a deadline calendar and apply to many awards',
    'Compare award letters and accept grants and scholarships before loans',
  ];
}