const faqs = [
  {
    q: "What file formats are supported?",
    a: "CSV files today. We validate size, MIME type, and extension before processing anything.",
  },
  {
    q: "Is my data used to train AI models?",
    a: "No. Your uploads and reports are yours — never used for model training.",
  },
  {
    q: "What's the AI Growth Roadmap™?",
    a: "Three prioritized, high-impact recommendations, each with a reason, estimated impact, difficulty, time estimate, and a checklist to act on it.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Your Pro access continues until the end of the current billing period, then the account reverts to Free automatically.",
  },
];

export function FAQ() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <h2 className="mb-10 text-center text-3xl font-bold sm:text-4xl">
        Frequently asked questions
      </h2>
      <div className="space-y-6">
        {faqs.map((f) => (
          <div key={f.q} className="border-b border-slate-200 pb-6 dark:border-slate-800">
            <h3 className="font-semibold">{f.q}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
