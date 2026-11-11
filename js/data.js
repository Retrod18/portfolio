/* Single source of truth for the portfolio. The sections, the sky on the stage and the
   resume search all read from here, so edit content in one place. */
window.PORTFOLIO = {
  name: 'Dhruv Sharma',
  role: 'AI/ML engineer',
  location: 'Delhi, India',
  timezone: 'Asia/Kolkata',
  email: 'dhruvsharma292005@gmail.com',
  linkedin: 'https://www.linkedin.com/in/dhruvsharma29/',
  github: 'https://github.com/Retrod18',
  resume: 'assets/Dhruv_Sharma_Resume.pdf',

  // Shown on the right-hand stage as each section arrives. `sky` means the live star chart.
  stage: {
    hero: { sky: true, caption: 'Polaris, the pole star. In Sanskrit, Dhruva: the one star that does not move.' },
    work: { project: true },
    experience: { img: 'assets/img/jantar-mantar-1955.jpg', alt: 'Jantar Mantar in Delhi in 1955, seen from the top of the great sundial: two round observatory buildings among palm trees, a man walking down the steps.', caption: 'Jantar Mantar, Delhi, photographed by Madan Mahatta in 1955.' },
    ask: { sky: true, caption: 'Every star here is a passage of my resume. Ask, and the nearest ones light up.' },
    stack: { sky: true, caption: 'Skills as stars, grouped into six constellations. Open a group to draw it.' },
    numbers: { img: 'assets/img/samrat-yantra-mono.jpg', alt: 'The stone wall of the Samrat Yantra sundial at Jantar Mantar, Delhi, with a curved staircase beside it.', caption: 'Samrat Yantra, the great sundial at Jantar Mantar, Delhi.' },
    about: { img: 'assets/img/ursa-minor-chart.jpg', alt: 'A hand-coloured 1825 star card of Draco and Ursa Minor; the tip of the little bear\'s tail is labelled the Polar Star.', caption: 'Draco and Ursa Minor, Urania\'s Mirror, 1825. The bright star at the tip of the tail is the pole star.' }
  },

  experience: [
    {
      id: 'handshake',
      org: 'Handshake AI',
      role: 'AI Trainer, Project Dynamo',
      period: 'Jul – Aug 2026',
      text: 'Evaluated LLM responses on complex reasoning tasks for factual consistency, instruction adherence and output quality, against structured guidelines. Used human-in-the-loop feedback and prompt engineering to find failure modes and make the model\'s answers more reliable.',
      skills: ['LLM Evaluation', 'Prompt Engineering', 'LLMs', 'Generative AI']
    },
    {
      id: 'drdo',
      org: 'DRDO',
      role: 'AI/ML Engineer Intern, Defence Research & Development Organisation',
      period: 'Jan – Mar 2026',
      text: 'Architected and deployed LLM-powered RAG pipelines and autonomous agent systems for complex engineering problems. Built agents with LangChain and MCP for multi-step reasoning and document retrieval, from applied research through to cloud deployment.',
      skills: ['RAG Pipelines', 'AI Agents', 'LangChain', 'MCP', 'LLMs', 'Generative AI', 'Deep Learning', 'Python']
    },
    {
      id: 'renu',
      org: 'Renu Sharma Foundation',
      role: 'Lead Data Science Intern',
      period: 'Aug – Oct 2025',
      text: 'Engineered LLM-integrated data pipelines for resource optimisation in modular, reusable Python, for a 15% efficiency gain. Fine-tuned BERT-based NLP models with TensorFlow and Scikit-learn on more than 50,000 records, and automated the preprocessing, cutting manual effort by 25%.',
      skills: ['Python', 'Pandas', 'LLMs', 'BERT/GPT Fine-tuning', 'TensorFlow', 'Scikit-learn', 'NLP']
    }
  ],

  projects: [
    {
      id: 'docusense',
      name: 'DocuSense AI',
      kind: 'RAG platform',
      year: '2026',
      img: 'assets/img/docusense-ui.png',
      alt: 'The DocuSense AI landing page: "Intelligent Document Analysis for the Modern Scholar" with a Start Analysis button.',
      fit: 'contain',
      caption: 'DocuSense AI, live at docusenseai.vercel.app.',
      blurb: 'Ask questions of your own PDF, DOCX and TXT files and get answers grounded in them in under a second. A full-stack RAG pipeline with LangChain, FAISS and custom retrievers; a FastAPI backend with Google OAuth, summarisation and keyword and entity extraction; and a LangChain conversational agent. Deployed on Vercel, designed to move to AWS.',
      figure: ['under 1 s', 'per answer'],
      skills: ['RAG Pipelines', 'LangChain', 'FAISS', 'FastAPI', 'NLP', 'AI Agents', 'Python', 'Vercel', 'AWS'],
      links: [
        { label: 'Open the live demo', url: 'https://docusenseai.vercel.app' },
        { label: 'Frontend code', url: 'https://github.com/Retrod18/docusenseai-frontend' },
        { label: 'Backend code', url: 'https://github.com/Retrod18/docusenseai-backend' }
      ]
    },
    {
      id: 'bookwise',
      name: 'Bookwise ML',
      kind: 'Recommender',
      year: '2025',
      img: 'assets/img/card-catalog.jpg',
      alt: 'An open drawer of a wooden library card catalogue, packed with index cards.',
      caption: 'A subject catalogue at the University Library of Graz: retrieval before vectors.',
      blurb: 'A hybrid book recommender: TF-IDF embeddings with FAISS cosine-similarity retrieval, fuzzy matching for misspelt titles, served through FastAPI.',
      figure: ['under 200 ms', 'per recommendation'],
      skills: ['TF-IDF', 'FAISS', 'FastAPI', 'Python', 'Scikit-learn'],
      links: [{ label: 'Code on GitHub', url: 'https://github.com/Retrod18/bookrecommendationsystem' }]
    },
    {
      id: 'automl',
      name: 'AutoML Pipeline',
      kind: 'Data automation',
      year: '2025',
      img: 'assets/img/jacquard-loom.jpg',
      alt: 'A Jacquard loom with its chain of punched cards hanging beside the warp threads.',
      caption: 'A Jacquard loom and its punched cards, National Museum of Scotland: automation, programmed.',
      blurb: 'An automated preprocessing framework that prepares raw data for LLM input pipelines and vector-store ingestion, so new experiments start from clean data.',
      figure: ['30%', 'faster development cycles'],
      skills: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'LLMs'],
      links: [{ label: 'Code on GitHub', url: 'https://github.com/Retrod18/Auto_ml_project' }]
    },
    {
      id: 'housing',
      name: 'California Housing',
      kind: 'Regression model',
      year: '2025',
      img: 'assets/img/nevada-county-map-1880.jpg',
      alt: 'An 1880 survey map of Nevada County, California, showing townships, rivers and roads.',
      caption: 'Map of Nevada County, California, 1880. Library of Congress.',
      blurb: 'A model that predicts the median house value of any California district from its census metrics: preprocessing and feature work in Pandas and Scikit-learn, ending in a ridge regression model with a small app to try it.',
      figure: ['20,640', 'districts in the dataset'],
      skills: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
      links: [{ label: 'Code on GitHub', url: 'https://github.com/Retrod18/california_house_price_prediction_model' }]
    }
  ],

  numbers: [
    ['15%', 'more efficient resource allocation from the LLM-integrated pipelines I built at the Renu Sharma Foundation.'],
    ['25%', 'less manual work once I automated the preprocessing there.'],
    ['50,000+', 'records used to fine-tune BERT-based NLP models.'],
    ['30%', 'faster development cycles with AutoML Pipeline.'],
    ['<200 ms', 'to return a recommendation in Bookwise ML.'],
    ['8.3', 'CGPA in my BCA in Computer Science at IINTM.']
  ],


  categories: {
    genai: { label: 'AI & Generative AI', color: '#9b8cff' },
    ml: { label: 'Machine Learning', color: '#5ef0c8' },
    vector: { label: 'Vector Databases', color: '#ffc56b' },
    prog: { label: 'Programming', color: '#6cc4ff' },
    cloud: { label: 'Cloud & Deployment', color: '#ff7aa8' },
    tools: { label: 'Tools', color: '#c7f36b' }
  },

  skills: [
    ['LLMs', 'genai'], ['RAG Pipelines', 'genai'], ['LangChain', 'genai'], ['LangSmith', 'genai'],
    ['MCP', 'genai'], ['AI Agents', 'genai'], ['Prompt Engineering', 'genai'], ['LLM Evaluation', 'genai'],
    ['Generative AI', 'genai'],
    ['Scikit-learn', 'ml'], ['TensorFlow', 'ml'], ['PyTorch', 'ml'], ['NLP', 'ml'],
    ['BERT/GPT Fine-tuning', 'ml'], ['Deep Learning', 'ml'],
    ['FAISS', 'vector'], ['Chroma', 'vector'], ['Pinecone', 'vector'], ['TF-IDF', 'vector'],
    ['Python', 'prog'], ['Pandas', 'prog'], ['NumPy', 'prog'], ['SQL', 'prog'], ['NoSQL', 'prog'],
    ['FastAPI', 'prog'], ['Flask', 'prog'], ['React/Next.js', 'prog'],
    ['AWS', 'cloud'], ['Firebase', 'cloud'], ['Vercel', 'cloud'],
    ['GitHub', 'tools'], ['GitHub Copilot', 'tools'], ['Claude Code', 'tools'], ['Power BI', 'tools']
  ].map(([name, cat]) => ({ name, cat })),

  education: [
    { title: 'Master of Operational Research', org: 'University of Delhi (DU)', period: '2026 — 2028', detail: 'Pursuing' },
    { title: 'BCA (Computer Science)', org: 'IINTM (IP University), Delhi', period: 'Exp. 2026', detail: '8.3 CGPA' },
    { title: 'Class XII (CBSE)', org: 'Hira Lal Jain Sr. Sec. School, Delhi', period: '2023', detail: '78%' },
    { title: 'Class X (CBSE)', org: 'Canterbury Public School, Delhi', period: '2021', detail: '72%' }
  ],

  certs: [
    { id: 'cert-ds', title: 'Data Science Professional & Power BI Certification', org: 'IINTM', period: '2024 — 2025', skills: ['Power BI', 'Python', 'Pandas'] },
    { id: 'cert-cloud', title: 'Cloud Computing & Software Testing', org: 'NPTEL', period: '2023 — 2024', skills: [] }
  ],

  /* Knowledge base for the in-browser resume RAG. `text` is what gets embedded,
     `answer` is what the generator streams back, `anchor` is where sources link. */
  chunks: [
    { id: 'summary', title: 'Professional summary', anchor: '#about',
      text: 'AI ML engineer generative AI LLM applications RAG pipelines autonomous AI agents production systems Python LangChain MCP FastAPI vector databases FAISS Chroma Pinecone retrieval re-ranking evaluating LLM outputs reliability deployment cloud who is overview background specialize',
      answer: 'Dhruv is an AI/ML Engineer specializing in generative AI and LLM applications. He builds RAG pipelines, autonomous AI agents and production-ready systems with Python, LangChain, MCP and FastAPI, and works across vector databases (FAISS, Chroma, Pinecone), retrieval and re-ranking design, and LLM evaluation.' },
    { id: 'contact', title: 'Contact and links', anchor: '#contact',
      text: 'contact email reach hire linkedin github message connect get in touch mail',
      answer: 'You can reach Dhruv at dhruvsharma292005@gmail.com, on LinkedIn (linkedin.com/in/dhruvsharma29) or GitHub (github.com/Retrod18). The contact section at the bottom can draft the email for you.' },
    { id: 'location', title: 'Location', anchor: '#about',
      text: 'location based live city Delhi India timezone IST',
      answer: 'Dhruv is based in Delhi, India (IST, UTC+5:30).' },
    { id: 'status', title: 'Availability', anchor: '#contact',
      text: 'available availability open to work roles hiring job opportunities looking full time',
      answer: 'Dhruv is open to AI/ML roles, especially work on LLM applications, RAG systems and AI agents. The fastest route is email: dhruvsharma292005@gmail.com.' },
    { id: 'handshake', title: 'AI Trainer · Handshake AI', anchor: '#exp-handshake',
      text: 'AI Trainer Handshake AI Project Dynamo evaluated improved LLM generated responses complex reasoning factual consistency instruction adherence output quality evaluation guidelines human in the loop feedback prompt engineering failure modes reliability latest recent current experience',
      answer: 'At Handshake AI (Project Dynamo, Jul–Aug 2026) Dhruv worked as an AI Trainer. He evaluated LLM responses on complex reasoning tasks for factual consistency, instruction adherence and output quality, and used human-in-the-loop feedback and prompt engineering to surface failure modes and improve model reliability.' },
    { id: 'drdo', title: 'AI/ML Engineer Intern · DRDO', anchor: '#exp-drdo',
      text: 'AI ML Engineer Intern DRDO Defence Research Development Organisation architected deployed LLM powered RAG pipelines autonomous AI agent systems research R&D generative AI deep learning engineering LangChain MCP multi step reasoning document retrieval cloud deployment internship',
      answer: 'At DRDO (Defence Research & Development Organisation, Jan–Mar 2026) Dhruv was an AI/ML Engineer Intern. He architected and deployed LLM-powered RAG pipelines and autonomous agent systems, building agents with LangChain and MCP for multi-step reasoning and document retrieval, from applied research through to cloud deployment.' },
    { id: 'renu', title: 'Lead Data Science Intern · Renu Sharma Foundation', anchor: '#exp-renu',
      text: 'Lead Data Science Intern Renu Sharma Foundation LLM integrated data pipelines resource optimization efficiency gain 15% modular reusable Python fine tuned BERT NLP TensorFlow Scikit-learn 50000 records automated preprocessing manual effort 25% data science internship',
      answer: 'As Lead Data Science Intern at the Renu Sharma Foundation (Aug–Oct 2025), Dhruv engineered LLM-integrated data pipelines that delivered a 15% efficiency gain, and fine-tuned BERT-based NLP models on 50,000+ records with TensorFlow and Scikit-learn. Automating the preprocessing workflows cut manual effort by 25%.' },
    { id: 'docusense', title: 'DocuSense AI · RAG document intelligence', anchor: '#proj-docusense',
      text: 'DocuSense AI RAG powered document intelligence platform full stack LangChain FAISS custom retrievers context aware document question answering PDF DOCX TXT sub second response FastAPI Google OAuth summarization keyword entity extraction conversational agent Vercel AWS project best flagship',
      answer: 'DocuSense AI is a RAG-powered document intelligence platform. Dhruv built a full-stack pipeline with LangChain, FAISS and custom retrievers that answers questions over PDF, DOCX and TXT files in under a second. A FastAPI backend handles Google OAuth, summarization and keyword/entity extraction alongside a LangChain conversational agent, and it runs on Vercel with an AWS-ready design. You can try it live at docusenseai.vercel.app.' },
    { id: 'bookwise', title: 'Bookwise ML · vector recommendation engine', anchor: '#proj-bookwise',
      text: 'Bookwise ML vector based recommendation engine hybrid TF-IDF embeddings FAISS cosine similarity retrieval FastAPI fuzzy matching 200ms latency books recommend recommender project',
      answer: 'Bookwise ML is a hybrid recommendation engine. It uses TF-IDF embeddings with FAISS cosine-similarity retrieval and is served through FastAPI with fuzzy title matching at under 200 ms latency. This resume assistant uses the same TF-IDF + cosine retrieval idea.' },
    { id: 'automl', title: 'AutoML Pipeline · LLM-ready data automation', anchor: '#proj-automl',
      text: 'AutoML Pipeline LLM ready data automation framework scalable automated preprocessing LLM input pipelines vector store ingestion accelerating development cycles 30% project data engineering',
      answer: 'AutoML Pipeline is an LLM-ready data automation framework: a scalable automated preprocessing layer that feeds LLM input pipelines and vector-store ingestion. It sped up development cycles by 30%.' },
    { id: 'sk-genai', title: 'Skills · AI & Generative AI', anchor: '#stack',
      text: 'skills AI generative AI LLMs RAG pipelines LangChain LangSmith MCP AI agents prompt engineering LLM evaluation stack tech',
      answer: 'On the AI side Dhruv works with LLMs, RAG pipelines, LangChain, LangSmith, MCP, AI agents, prompt engineering, LLM evaluation and generative AI in general.' },
    { id: 'sk-ml', title: 'Skills · Machine Learning', anchor: '#stack',
      text: 'skills machine learning Scikit-learn TensorFlow PyTorch NLP BERT GPT fine tuning deep learning frameworks',
      answer: 'His machine learning toolkit covers Scikit-learn, TensorFlow, PyTorch, NLP, BERT/GPT fine-tuning and deep learning.' },
    { id: 'sk-vector', title: 'Skills · Vector databases', anchor: '#stack',
      text: 'skills vector databases FAISS Chroma Pinecone TF-IDF embeddings similarity search retrieval re-ranking',
      answer: 'For vector search Dhruv uses FAISS, Chroma, Pinecone and TF-IDF, and he designs retrieval and re-ranking systems on top of them.' },
    { id: 'sk-prog', title: 'Skills · Programming', anchor: '#stack',
      text: 'skills programming languages Python Pandas NumPy SQL NoSQL FastAPI Flask React Next.js backend frontend web',
      answer: 'He programs mainly in Python (Pandas, NumPy), plus SQL and NoSQL. He builds APIs with FastAPI and Flask and frontends with React/Next.js.' },
    { id: 'sk-cloud', title: 'Skills · Cloud & tools', anchor: '#stack',
      text: 'skills cloud deployment AWS Lambda EC2 S3 Firebase Vercel tools GitHub Copilot Claude Code Power BI devops deploy',
      answer: 'For cloud and deployment he uses AWS (Lambda, EC2, S3), Firebase and Vercel. Day to day he works with GitHub, GitHub Copilot, Claude Code and Power BI.' },
    { id: 'edu-msc', title: 'Master of Operational Research · University of Delhi', anchor: '#about',
      text: 'education masters master operational research University of Delhi DU pursuing 2026 2028 postgraduate degree studying current',
      answer: 'Dhruv is pursuing a Master of Operational Research at the University of Delhi (2026–2028).' },
    { id: 'edu-bca', title: 'BCA (Computer Science) · IINTM', anchor: '#about',
      text: 'education bachelor BCA computer science IINTM IP University Delhi 8.3 CGPA graduation undergraduate college degree school class XII X CBSE',
      answer: 'He holds a BCA in Computer Science from IINTM (IP University), Delhi, expected 2026, with an 8.3 CGPA. Before that he completed Class XII (CBSE, 78%) at Hira Lal Jain Sr. Sec. School and Class X (CBSE, 72%) at Canterbury Public School.' },
    { id: 'certs', title: 'Certifications', anchor: '#about',
      text: 'certifications certificate certified Data Science Professional Power BI IINTM Cloud Computing Software Testing NPTEL courses',
      answer: 'Dhruv is certified in Data Science Professional & Power BI (IINTM, 2024–2025) and Cloud Computing & Software Testing (NPTEL, 2023–2024).' },
    { id: 'housing', title: 'California Housing · regression model', anchor: '#proj-housing',
      text: 'California housing house price prediction regression model median house value districts census 20640 ridge regression Scikit-learn Pandas app project',
      answer: 'California Housing predicts the median house value of a California district from its census metrics. Dhruv worked through the 20,640-district dataset in Pandas and Scikit-learn and ended with a ridge regression model and a small app to try it.' },
    { id: 'name', title: 'The name Dhruv', anchor: '#about',
      text: 'name Dhruv meaning means Dhruva pole star Polaris Sanskrit fixed star north why pole star sky',
      answer: 'Dhruv is the Sanskrit name for the pole star, Polaris: the one star that stays put while the rest of the sky turns around it. That is why this site is built around a turning sky with one fixed point.' }
  ]
};
