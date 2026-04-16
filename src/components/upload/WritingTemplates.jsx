const TEMPLATE_LIBRARY = {
  Stories: [
    {
      id: "story-scene",
      label: "Scene opening",
      title: "The room was already waiting",
      subtitle: "A quiet opening that drops the reader into a scene.",
      content:
        "The room looked exactly as she had left it, except for the light. It had changed in a way that made every familiar object feel slightly less certain.\n\nShe stood at the door longer than necessary, as if memory itself needed a moment to recognise her.",
    },
    {
      id: "story-dialogue",
      label: "Dialogue opening",
      title: "He said it too casually",
      subtitle: "Start with a line that creates immediate curiosity.",
      content:
        "\"You came back earlier than I expected,\" he said, without looking up.\n\nIt was the kind of sentence that sounded harmless until you realised how much it already knew.",
    },
  ],
  Shayari: [
    {
      id: "shayari-reflective",
      label: "Reflective shayari",
      title: "Some silences still echo",
      subtitle: "Short poetic layout with emotional tone.",
      content:
        "कुछ ख़ामोशियाँ भी आवाज़ रखती हैं,\nबस उन्हें सुनने के लिए दिल ठहरा होना चाहिए।\n\nकुछ लोग चले जाते हैं,\nपर उनकी कमी दरवाज़े बंद होने के बाद सुनाई देती है।",
    },
    {
      id: "shayari-rain",
      label: "Rain mood",
      title: "Rain remembers",
      subtitle: "A soft, rainy-night poetic mood.",
      content:
        "बारिश ने आज फिर वही रास्ता चुना,\nजो तेरी यादों तक जाता था।\n\nखिड़की भीगी रही,\nऔर मैं देर तक अंदर सूखा नहीं।",
    },
  ],
  Books: [
    {
      id: "book-preface",
      label: "Preface",
      title: "Before the first chapter",
      subtitle: "A clean preface structure for long-form books.",
      content:
        "Every long book begins before its first page.\n\nThis one began as a note, then a paragraph, then a chapter that refused to remain small enough to ignore.\n\nWhat follows is not only a story, but the record of how attention changes a life.",
    },
  ],
  Notes: [
    {
      id: "notes-class",
      label: "Class notes",
      title: "Lecture notes — Topic name",
      subtitle: "Structured academic notes format.",
      content:
        "Overview:\n- Main concept\n- Why it matters\n- Key terms\n\nImportant points:\n1. First concept\n2. Second concept\n3. Example / application\n\nQuick revision:\n- One-line summary\n- Formula / definition\n- Common mistake",
    },
    {
      id: "notes-summary",
      label: "Summary sheet",
      title: "Revision summary",
      subtitle: "Useful for quick review notes.",
      content:
        "Topic summary:\n\nDefinition:\n\nCore ideas:\n- \n- \n- \n\nExamples:\n- \n- \n\nFinal takeaway:\n",
    },
  ],
  Thoughts: [
    {
      id: "thought-journal",
      label: "Reflective thought",
      title: "Slow thoughts deserve space",
      subtitle: "A one-paragraph reflective format.",
      content:
        "Not every thought needs to become an opinion immediately. Some thoughts become more honest when they are allowed to stay unfinished for a while.",
    },
  ],
};

const QUICK_INSERTS = {
  Stories: [
    { id: "chapter", label: "Add chapter heading", text: "\n\nChapter 1\n\n" },
    { id: "divider", label: "Add section break", text: "\n\n***\n\n" },
  ],
  Shayari: [
    { id: "stanza", label: "Add stanza break", text: "\n\n" },
    { id: "signature", label: "Add pen name", text: "\n\n— Your name" },
  ],
  Books: [
    { id: "part", label: "Add part heading", text: "\n\nPart I\n\n" },
    { id: "chapter", label: "Add chapter heading", text: "\n\nChapter 1\n\n" },
  ],
  Notes: [
    { id: "heading", label: "Add heading", text: "\n\nHeading:\n" },
    { id: "bullet", label: "Add bullets", text: "\n- \n- \n- " },
  ],
  Thoughts: [
    { id: "question", label: "Add question prompt", text: "\n\nWhat changed here?\n" },
    { id: "divider", label: "Add reflection break", text: "\n\n—\n\n" },
  ],
};

const WritingTemplates = ({ contentType, onApplyTemplate, onQuickInsert }) => {
  const templates = TEMPLATE_LIBRARY[contentType] || [];
  const quickInserts = QUICK_INSERTS[contentType] || [];

  return (
    <div className="space-y-5">
      <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Template starter
        </h3>
        <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
          Start from a strong structure instead of a blank screen.
        </p>

        <div className="mt-4 space-y-3">
          {templates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => onApplyTemplate(template)}
              className="w-full rounded-[22px] border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {template.label}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {template.subtitle}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Quick inserts
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {quickInserts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onQuickInsert(item.text)}
              className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WritingTemplates;