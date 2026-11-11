/* Resume search that runs in the browser: TF-IDF vectors and cosine similarity over the
   passages in data.js, query expansion, a title-match re-rank, then an answer composed only
   from the passages it found. The same retrieval idea as Bookwise ML. */
(() => {
  const D = window.PORTFOLIO;

  const STOP = new Set('a an the and or of to in on for with at by from is are was were be been being his her he she him their they them what which who whom how does do did can could would should has have had about tell me you your dhruvs sharma i my we our it its this that these those any some please give show list know anything there here into than then so as also more most very just much many doing done'.split(' '));
  const SYN = {
    experience: ['intern', 'internship', 'role', 'work'], work: ['experience', 'intern', 'role'], job: ['experience', 'role', 'available'],
    worked: ['experience', 'intern'], internship: ['intern', 'experience'], recent: ['latest'], latest: ['recent'],
    project: ['built', 'platform', 'engine'], projects: ['project', 'built'], build: ['built', 'project'], built: ['project'], made: ['built', 'project'],
    skill: ['skills', 'stack'], skills: ['stack', 'tech'], stack: ['skills', 'tech'], tech: ['skills', 'stack'], technologies: ['skills', 'stack'], tools: ['skills', 'tools'],
    education: ['degree', 'university', 'college'], study: ['education', 'pursuing', 'university', 'degree'], studying: ['education', 'pursuing', 'university'], studied: ['education', 'bachelor'],
    college: ['education', 'university'], university: ['education'], degree: ['education', 'bachelor', 'master'], qualification: ['education', 'degree'], gpa: ['cgpa'], marks: ['cgpa'],
    contact: ['email', 'reach', 'linkedin', 'github'], reach: ['contact', 'email'], email: ['contact', 'mail'], hire: ['contact', 'available', 'open'], phone: ['contact'],
    live: ['location', 'based'], located: ['location', 'based'], from: ['location'], city: ['location'],
    rag: ['retrieval', 'augmented', 'generation', 'pipelines'], retrieval: ['rag', 'retrievers'], llm: ['llms', 'language', 'model'], llms: ['llm'], gpt: ['llm', 'bert'],
    agent: ['agents', 'autonomous', 'mcp'], agents: ['agent', 'autonomous', 'mcp'], agentic: ['agents', 'autonomous'],
    vector: ['faiss', 'chroma', 'pinecone', 'embeddings'], embeddings: ['vector', 'tf-idf'], database: ['vector', 'faiss', 'sql'], databases: ['vector', 'databases'],
    cloud: ['aws', 'vercel', 'firebase', 'deployment'], deploy: ['deployment', 'deployed', 'cloud'], aws: ['cloud', 'lambda'],
    certifications: ['certification', 'certified'], certificate: ['certifications'], certified: ['certifications'], courses: ['certifications'],
    drdo: ['defence', 'research'], defence: ['drdo'], defense: ['defence', 'drdo'], handshake: ['trainer'], evaluation: ['evaluated', 'evaluating'], evaluate: ['evaluation', 'evaluated'],
    recommendation: ['bookwise', 'recommender'], book: ['bookwise', 'books'], books: ['bookwise'], document: ['docusense', 'documents', 'pdf'], documents: ['docusense', 'pdf'],
    house: ['housing', 'california'], housing: ['california', 'regression'], regression: ['housing'],
    finetuning: ['fine', 'tuned', 'bert'], bert: ['fine', 'tuned', 'nlp'], nlp: ['bert', 'language'], ml: ['machine', 'learning'], ai: ['generative'],
    automation: ['automated', 'automl'], data: ['pipelines', 'preprocessing'], python: ['pandas', 'numpy'], frontend: ['react', 'next'], backend: ['fastapi', 'flask'],
    who: ['overview', 'summary'], about: ['summary', 'overview'], summary: ['overview'], open: ['available', 'opportunities'], available: ['availability', 'open'],
    mean: ['meaning', 'name'], meaning: ['name', 'means'], name: ['meaning', 'dhruv'], star: ['pole', 'polaris'], polaris: ['pole', 'star'], dhruv: ['name', 'pole']
  };

  const stem = (w) => (w.length > 4 ? w.replace(/(ings|ing|ies|ied|ed|es|s)$/, '') : w);
  const tokenize = (text) => text.toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z0-9+#]+/)
    .filter((w) => w && w.length > 1 && !STOP.has(w))
    .map(stem);

  // ── index ──
  const docs = D.chunks.map((c) => tokenize(`${c.title} ${c.title} ${c.text}`));
  const titleTokens = D.chunks.map((c) => new Set(tokenize(c.title)));
  const df = new Map();
  docs.forEach((toks) => new Set(toks).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const N = docs.length;
  const idf = (t) => Math.log((N + 1) / ((df.get(t) || 0) + 1)) + 1;
  const normalise = (weights) => {
    let norm = 0;
    weights.forEach((w) => { norm += w * w; });
    norm = Math.sqrt(norm) || 1;
    weights.forEach((w, t) => weights.set(t, w / norm));
    return weights;
  };
  const docVecs = docs.map((toks) => {
    const tf = new Map();
    toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    const w = new Map();
    tf.forEach((f, t) => w.set(t, (1 + Math.log(f)) * idf(t)));
    return normalise(w);
  });

  function embedQuery(q) {
    const raw = tokenize(q);
    const terms = new Map();
    raw.forEach((t) => terms.set(t, (terms.get(t) || 0) + idf(t)));
    q.toLowerCase().split(/[^a-z0-9+#]+/).forEach((w) => {
      (SYN[w] || SYN[stem(w)] || []).forEach((s) => {
        const st = stem(s);
        if (!terms.has(st)) terms.set(st, idf(st) * 0.45);
      });
    });
    [...terms.keys()].forEach((t) => { if (!df.has(t)) terms.delete(t); });
    return { vec: normalise(terms), raw };
  }

  function retrieve(q, k = 3) {
    const t0 = performance.now();
    const { vec, raw } = embedQuery(q);
    const ranked = docVecs.map((dv, i) => {
      let s = 0;
      vec.forEach((w, t) => { s += w * (dv.get(t) || 0); });
      const hits = raw.filter((t) => titleTokens[i].has(t)).length;
      const boost = hits ? Math.min(0.15, hits * 0.07) : 0;
      return { i, chunk: D.chunks[i], score: s + boost };
    }).sort((a, b) => b.score - a.score);
    return { top: ranked.slice(0, k), terms: vec.size, ms: performance.now() - t0 };
  }

  function compose(top) {
    const best = top[0];
    if (!best || best.score < 0.12) {
      return {
        text: "I couldn't find a confident match for that in my resume. Try asking about the RAG work at DRDO, DocuSense AI, my skills, or how to reach me.",
        sources: []
      };
    }
    let text = best.chunk.answer;
    const sources = [best];
    const second = top[1];
    if (second && second.score > best.score * 0.78 && second.score > 0.2) {
      text += ' ' + second.chunk.answer;
      sources.push(second);
    }
    return { text, sources };
  }

  window.RAG = { retrieve, compose, size: N };
})();
