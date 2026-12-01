import type { HelpHome } from '@/content/help';
import type { ManualPage } from '@/content/manual';
import { ManualSteps } from '@/components/help/ManualSteps';

type Labels = HelpHome['manual'] & { words: string; numbers: string };

/**
 * A page's manual entry on the help site: the questions people ask there, problems by what you see, then its words
 * and numbers. The one renderer for every page.
 */
export function ManualPageView({ page, labels }: { page: ManualPage; labels: Labels }) {
  return (
    <>
      {page.questions && page.questions.length > 0 && (
        <div className="mt-5">
          <h5 className="font-semibold">{labels.peopleAsk}</h5>
          <div className="mt-2 grid gap-3">
            {page.questions.map((q) => (
              <details key={q.key} id={`q-${q.key}`} className="scroll-mt-24 rounded-lg border border-line p-3">
                <summary className="cursor-pointer font-medium">{q.question}</summary>
                <p className="mt-2">{q.answer}</p>
                {q.steps && <div className="mt-2"><ManualSteps steps={q.steps} seeLabel={labels.youSee} /></div>}
              </details>
            ))}
          </div>
        </div>
      )}
      {page.troubles && page.troubles.length > 0 && (
        <div className="mt-5">
          <h5 className="font-semibold">{labels.notRight}</h5>
          <div className="mt-2 grid gap-3">
            {page.troubles.map((t) => (
              <details key={t.key} id={`t-${t.key}`} className="scroll-mt-24 rounded-lg border border-line p-3">
                <summary className="cursor-pointer font-medium">{t.symptom}</summary>
                <p className="mt-2"><span className="font-semibold">{labels.likelyCause}: </span>{t.cause}</p>
                <div className="mt-2"><ManualSteps steps={t.steps} seeLabel={labels.youSee} /></div>
              </details>
            ))}
          </div>
        </div>
      )}
      {page.words && page.words.length > 0 && (
        <div className="mt-5">
          <h5 className="font-semibold">{labels.words}</h5>
          <dl className="mt-2 grid gap-2">{page.words.map((x) => <div key={x.word}><dt className="inline font-semibold">{x.word}: </dt><dd className="inline text-muted">{x.meaning}{x.example ? ` ${x.example}` : ''}</dd></div>)}</dl>
        </div>
      )}
      {page.numbers && page.numbers.length > 0 && (
        <div className="mt-5">
          <h5 className="font-semibold">{labels.numbers}</h5>
          <dl className="mt-2 grid gap-2">{page.numbers.map((x) => <div key={x.name}><dt className="inline font-semibold">{x.name}: </dt><dd className="inline text-muted">{x.how}</dd></div>)}</dl>
        </div>
      )}
    </>
  );
}
