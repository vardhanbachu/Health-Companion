/* =============================================
   script.js — Health Companion
   Mood Analysis & Personal Wellness Journal
   Internship Project | CS Undergraduate

   Sections:
   1. Sentiment Analysis Data
   2. Analysis Engine
   3. Display Results
   4. LocalStorage (Save / Load / Clear)
   5. Journal History Table
   6. Mood Trend Bars
   7. Modal
   8. Daily Tip
   9. Navbar
   10. Initialization
   ============================================= */


// =============================================
// SECTION 1: SENTIMENT ANALYSIS DATA
// Keyword lists and response content per mood
// =============================================

// Keywords used to detect each sentiment category
const POSITIVE_KEYWORDS = [
  'happy', 'happiness', 'good', 'great', 'amazing', 'excited', 'excited',
  'confident', 'motivated', 'productive', 'successful', 'excellent',
  'wonderful', 'joy', 'joyful', 'love', 'proud', 'grateful', 'thankful',
  'hopeful', 'cheerful', 'energetic', 'inspired', 'optimistic', 'glad',
  'calm', 'peaceful', 'relaxed', 'bright', 'fantastic', 'positive'
];

const NEGATIVE_KEYWORDS = [
  'sad', 'sadness', 'angry', 'anger', 'stressed', 'stress', 'worried',
  'worry', 'depressed', 'depression', 'upset', 'frustrated', 'frustration',
  'tired', 'anxious', 'anxiety', 'pressure', 'overwhelmed', 'exhausted',
  'scared', 'lonely', 'hopeless', 'miserable', 'terrible', 'awful',
  'nervous', 'unhappy', 'struggling', 'difficult', 'hate', 'confused',
  'lost', 'drained', 'irritated', 'fear', 'bad'
];

const NEUTRAL_KEYWORDS = [
  'okay', 'ok', 'fine', 'normal', 'average', 'regular', 'alright',
  'moderate', 'so-so', 'ordinary', 'neutral', 'usual', 'typical'
];

// Emoji display for each mood category
const MOOD_EMOJI = {
  positive: '😊 Positive',
  negative: '😟 Negative',
  neutral:  '😐 Neutral'
};

// Short summary sentences injected into the result
const MOOD_SUMMARIES = {
  positive: 'Your journal entry suggests a positive emotional state. You appear to be managing well and maintaining a healthy outlook.',
  negative: 'Your journal entry indicates that you may be experiencing stress, pressure, or emotional difficulty. It\'s okay — recognising this is the first step.',
  neutral:  'Your journal entry appears emotionally balanced. Your state seems stable, though it may be worth checking in with yourself regularly.'
};

// Intro text shown before recommendations
const REC_INTRO = {
  positive: 'You appear to be in a positive state of mind.',
  negative: 'You may be experiencing stress or emotional pressure.',
  neutral:  'Your emotional state appears balanced.'
};

// Recommendation lists for each mood
const RECOMMENDATIONS = {
  positive: [
    'Continue your productive habits',
    'Celebrate small achievements',
    'Maintain consistency in your routine',
    'Share positivity with others around you'
  ],
  negative: [
    'Take short breaks during study or work sessions',
    'Organise tasks into smaller, manageable goals',
    'Get enough sleep — 7 to 8 hours per night',
    'Practice relaxation techniques such as deep breathing',
    'Talk with trusted friends or family if you feel overwhelmed'
  ],
  neutral: [
    'Maintain your daily routine',
    'Continue healthy habits — sleep, exercise, hydration',
    'Monitor your wellbeing regularly by journaling'
  ]
};


// =============================================
// SECTION 2: SENTIMENT ANALYSIS ENGINE
// Core function that processes the journal text
// =============================================

/**
 * Analyzes a journal entry string.
 * Returns an object with: mood, confidence, matchedWords
 */
function analyzeText(text) {
  // Step 1: Clean and tokenize
  // Lowercase, remove punctuation, split into individual words
  var cleaned = text.toLowerCase().replace(/[^a-z\s]/g, '');
  var words = cleaned.split(/\s+/).filter(function(w) { return w.length > 0; });

  // Step 2: Find keyword matches for each category
  var posMatches = words.filter(function(w) { return POSITIVE_KEYWORDS.indexOf(w) !== -1; });
  var negMatches = words.filter(function(w) { return NEGATIVE_KEYWORDS.indexOf(w) !== -1; });
  var neuMatches = words.filter(function(w) { return NEUTRAL_KEYWORDS.indexOf(w) !== -1; });

  var posScore = posMatches.length;
  var negScore = negMatches.length;
  var neuScore = neuMatches.length;
  var totalMatches = posScore + negScore + neuScore;

  // Step 3: Determine dominant sentiment
  var mood, matchedWords, confidence;

  if (totalMatches === 0) {
    // No keywords found: default to neutral, low confidence
    mood = 'neutral';
    matchedWords = [];
    confidence = 30 + Math.floor(Math.random() * 15); // 30–44
  } else {
    if (posScore >= negScore && posScore >= neuScore) {
      mood = 'positive';
      matchedWords = posMatches;
    } else if (negScore >= posScore && negScore >= neuScore) {
      mood = 'negative';
      matchedWords = negMatches;
    } else {
      mood = 'neutral';
      matchedWords = neuMatches;
    }

    // Confidence: ratio of dominant matches to total words, mapped to 50–95
    var ratio = matchedWords.length / words.length;
    confidence = Math.min(95, Math.max(50, Math.round(ratio * 100 + 50)));
  }

  // Remove duplicate matched words
  matchedWords = matchedWords.filter(function(w, i, arr) {
    return arr.indexOf(w) === i;
  });

  return {
    mood: mood,
    confidence: confidence,
    matchedWords: matchedWords
  };
}


// =============================================
// SECTION 3: DISPLAY RESULTS
// Shows analysis output in the results section
// =============================================

function displayResults(result) {
  var resultsSection = document.getElementById('results');

  // Show the results section if it was hidden
  resultsSection.classList.remove('results-hidden');
  resultsSection.style.display = 'block';

  // Detected mood
  document.getElementById('resultMood').textContent = MOOD_EMOJI[result.mood];

  // Confidence score
  document.getElementById('resultConfidence').textContent = result.confidence + '%';

  // Matched keywords — shown as tags
  var keywordList = document.getElementById('keywordList');
  var keywordsBlock = document.getElementById('keywordsBlock');
  keywordList.innerHTML = '';

  if (result.matchedWords.length > 0) {
    keywordsBlock.style.display = 'block';
    result.matchedWords.forEach(function(word) {
      var tag = document.createElement('span');
      tag.className = 'kw-tag kw-' + result.mood.substring(0, 3);
      tag.textContent = word;
      keywordList.appendChild(tag);
    });
  } else {
    keywordsBlock.style.display = 'none';
  }

  // Mood summary
  document.getElementById('resultSummary').textContent = MOOD_SUMMARIES[result.mood];

  // Recommendations
  document.getElementById('recIntro').textContent = REC_INTRO[result.mood];
  var recList = document.getElementById('recList');
  recList.innerHTML = '';
  RECOMMENDATIONS[result.mood].forEach(function(item) {
    var li = document.createElement('li');
    li.textContent = item;
    recList.appendChild(li);
  });

  // Smoothly scroll to results
  setTimeout(function() {
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}


// =============================================
// SECTION 4: LOCAL STORAGE
// Save, load, and clear journal history
// =============================================

var STORAGE_KEY = 'hc_journal_entries';

/** Returns the full history array from localStorage */
function getHistory() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/** Saves a new entry to the beginning of the history array */
function saveEntry(text, mood, confidence) {
  var history = getHistory();
  var now = new Date();

  var entry = {
    text: text,
    mood: mood,
    confidence: confidence,
    date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    id: Date.now()   // unique ID for each entry
  };

  history.unshift(entry);   // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/** Clears all stored entries */
function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
}


// =============================================
// SECTION 5: HISTORY TABLE
// Renders journal entries in the table
// =============================================

function renderHistoryTable() {
  var history = getHistory();
  var tbody   = document.getElementById('historyBody');
  var emptyMsg = document.getElementById('emptyMsg');
  var countEl = document.getElementById('historyCount');

  tbody.innerHTML = '';
  countEl.textContent = history.length + (history.length === 1 ? ' entry' : ' entries');

  if (history.length === 0) {
    emptyMsg.style.display = 'block';
    return;
  }
  emptyMsg.style.display = 'none';

  history.forEach(function(entry) {
    var moodClass = { positive: 'mood-pos', negative: 'mood-neg', neutral: 'mood-neu' }[entry.mood] || 'mood-neu';
    var moodEmoji = { positive: '😊', negative: '😟', neutral: '😐' }[entry.mood] || '😐';

    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + escapeHTML(entry.date) + '</td>' +
      '<td>' + escapeHTML(entry.time) + '</td>' +
      '<td><span class="mood-badge ' + moodClass + '">' + moodEmoji + ' ' + capitalise(entry.mood) + '</span></td>' +
      '<td><button class="view-btn" data-id="' + entry.id + '">View Entry</button></td>';
    tbody.appendChild(tr);
  });

  // Attach click handlers to all "View Entry" buttons
  tbody.querySelectorAll('.view-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var id = parseInt(btn.dataset.id);
      openModal(id);
    });
  });
}


// =============================================
// SECTION 6: MOOD TREND BARS
// Simple progress bars showing mood distribution
// =============================================

function renderTrendBars() {
  var history = getHistory();
  var total = history.length;

  var pos = 0, neg = 0, neu = 0;
  history.forEach(function(entry) {
    if (entry.mood === 'positive') pos++;
    else if (entry.mood === 'negative') neg++;
    else neu++;
  });

  // Calculate percentages (avoid dividing by zero)
  var posPct = total > 0 ? Math.round((pos / total) * 100) : 0;
  var negPct = total > 0 ? Math.round((neg / total) * 100) : 0;
  var neuPct = total > 0 ? Math.round((neu / total) * 100) : 0;

  // Update bar widths
  document.getElementById('barPos').style.width = posPct + '%';
  document.getElementById('barNeg').style.width = negPct + '%';
  document.getElementById('barNeu').style.width = neuPct + '%';

  // Update count labels
  document.getElementById('countPos').textContent = pos;
  document.getElementById('countNeg').textContent = neg;
  document.getElementById('countNeu').textContent = neu;

  // Total summary text
  var totalEl = document.getElementById('trendTotal');
  if (total === 0) {
    totalEl.textContent = 'No entries yet.';
  } else {
    totalEl.textContent = 'Based on ' + total + ' journal ' + (total === 1 ? 'entry' : 'entries') + '.';
  }
}


// =============================================
// SECTION 7: MODAL
// Shows full journal entry text on "View Entry"
// =============================================

function openModal(id) {
  var history = getHistory();
  var entry = null;

  // Find the entry with the matching ID
  for (var i = 0; i < history.length; i++) {
    if (history[i].id === id) { entry = history[i]; break; }
  }
  if (!entry) return;

  var moodEmoji = { positive: '😊', negative: '😟', neutral: '😐' }[entry.mood] || '😐';

  document.getElementById('modalTitle').textContent = 'Journal Entry — ' + entry.date;
  document.getElementById('modalMeta').textContent  = entry.time + '  ·  ' + moodEmoji + ' ' + capitalise(entry.mood) + '  ·  Confidence: ' + entry.confidence + '%';
  document.getElementById('modalText').textContent  = entry.text;

  document.getElementById('entryModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';   // prevent scroll behind modal
}

function closeModal() {
  document.getElementById('entryModal').classList.add('hidden');
  document.body.style.overflow = '';
}

// Close on X button
document.getElementById('modalClose').addEventListener('click', closeModal);

// Close on backdrop click
document.getElementById('entryModal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
});


// =============================================
// SECTION 8: ANALYZE BUTTON + CHAR COUNT
// Main user interaction — analyze and save entry
// =============================================

var journalInput = document.getElementById('journalInput');
var charCountEl  = document.getElementById('charCount');

// Update character counter as user types
journalInput.addEventListener('input', function() {
  var len = journalInput.value.length;
  charCountEl.textContent = len + ' / 1500';
  charCountEl.style.color = len > 1400 ? '#c0392b' : '';
});

// Analyze mood on button click
document.getElementById('analyzeBtn').addEventListener('click', function() {
  var text = journalInput.value.trim();

  if (!text) {
    alert('Please write something in your journal before analyzing.');
    journalInput.focus();
    return;
  }
  if (text.length < 5) {
    alert('Please write a bit more — at least a sentence or two works best.');
    journalInput.focus();
    return;
  }

  // Run analysis
  var result = analyzeText(text);

  // Display results on page
  displayResults(result);

  // Save to LocalStorage
  saveEntry(text, result.mood, result.confidence);

  // Refresh history table and trend bars
  renderHistoryTable();
  renderTrendBars();
});

// Also support Ctrl+Enter to submit
journalInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && e.ctrlKey) {
    document.getElementById('analyzeBtn').click();
  }
});


// =============================================
// SECTION 9: CLEAR HISTORY BUTTON
// =============================================

document.getElementById('clearBtn').addEventListener('click', function() {
  var confirmed = confirm('Are you sure you want to permanently delete all journal entries? This cannot be undone.');
  if (confirmed) {
    clearHistory();
    renderHistoryTable();
    renderTrendBars();
  }
});


// =============================================
// SECTION 10: NAVBAR (mobile hamburger)
// =============================================

document.getElementById('hamburger').addEventListener('click', function() {
  var navLinks = document.querySelector('.nav-links');
  navLinks.classList.toggle('open');
});

// Close mobile nav when a link is clicked
document.querySelectorAll('.nav-links a').forEach(function(link) {
  link.addEventListener('click', function() {
    document.querySelector('.nav-links').classList.remove('open');
  });
});


// =============================================
// UTILITY FUNCTIONS
// =============================================

/** Capitalise first letter of a string */
function capitalise(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Escape HTML to prevent XSS when inserting user text into the DOM */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}


// =============================================
// INITIALIZATION
// Runs once when the page loads
// =============================================

(function init() {
  renderHistoryTable();   // load stored journal entries
  renderTrendBars();      // load mood trend bars
})();