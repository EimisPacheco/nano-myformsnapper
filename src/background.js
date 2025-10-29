// Background service worker for AI form processing
// Google Chrome AI Hackathon 2025 - Using Firebase AI Logic SDK (OFFICIAL)

// ES6 Module Imports - Firebase AI Logic SDK (from npm package, bundled with webpack)
import { initializeApp } from 'firebase/app';
import { getAI, getGenerativeModel } from 'firebase/ai';

// Firebase Configuration (from firebase-config.js)
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA5y2cavuR-9yYn7puHBscZ64nAvhQ8L40",
  authDomain: "formfiller-5ee84.firebaseapp.com",
  projectId: "formfiller-5ee84",
  storageBucket: "formfiller-5ee84.firebasestorage.app",
  messagingSenderId: "935268754549",
  appId: "1:935268754549:web:620cce256bc12d42bd043c"
};

// Firebase AI Logic SDK - OFFICIAL IMPLEMENTATION
let firebaseApp = null;
let firebaseAI = null;
let isFirebaseInitialized = false;

/**
 * Initialize Firebase AI Logic SDK (OFFICIAL)
 *
 * Documentation: https://firebase.google.com/docs/ai-logic/hybrid-on-device-inference
 *
 * HYBRID INFERENCE MODES:
 * ✅ PREFER_ON_DEVICE (small forms ≤6000 tokens):
 *    - Primary: Chrome AI (Gemini Nano on-device)
 *    - Automatic fallback: Gemini Cloud API
 *
 * ✅ ONLY_IN_CLOUD (large/complex forms >6000 tokens):
 *    - Uses: Gemini Cloud API only
 *    - Reason: Exceeds on-device token limits
 *
 * This is the OFFICIAL Firebase AI Logic SDK implementation (required for hackathon qualification)
 */
async function initializeFirebase() {
  try {
    console.log('🔥 Initializing Firebase AI Logic SDK...');

    // Step 1: Initialize Firebase App
    firebaseApp = initializeApp(FIREBASE_CONFIG);
    console.log('   ✅ Firebase App initialized');

    // Step 2: Initialize Firebase AI service
    firebaseAI = getAI(firebaseApp);
    console.log('   ✅ Firebase AI service initialized');

    isFirebaseInitialized = true;

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎯 FIREBASE AI LOGIC SDK READY (OFFICIAL)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   Hybrid inference modes available:');
    console.log('   • PREFER_ON_DEVICE: Small forms (≤6000 tokens)');
    console.log('   • ONLY_IN_CLOUD: Large forms (>6000 tokens)');
    console.log('   Automatic fallback: On-device → Cloud');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return true;
  } catch (error) {
    console.error('❌ Firebase AI Logic SDK initialization failed:', error);
    isFirebaseInitialized = false;
    return false;
  }
}

// Initialize on startup
initializeFirebase().then(success => {
  if (success) {
    console.log('🎯 Firebase hybrid inference ready for form analysis');
  } else {
    console.log('⚙️ Running without Firebase configuration');
  }
});

// Google Cloud Configuration
const GOOGLE_CLOUD_CONFIG = {
  // Google Cloud Function for PDF extraction
  extractPdfUrl: 'https://us-central1-crafty-cairn-469222-a8.cloudfunctions.net/extract-pdf-text',

  // Gemini API for embeddings (requires API key from user)
  geminiEmbeddingUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent',

  // Chrome AI APIs (built-in, no API key needed)
  useChromeAI: true
};

console.log('🚀 MyFormSnapper Background Worker Started (Google Cloud + Chrome AI)');
console.log('✨ Using Chrome Prompt API (Gemini Nano) + Google Cloud Functions');

// Message handler for content script communication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Background received message:', request.action);

  // Handle different actions
  switch (request.action) {
    case 'extractPdfText':
      handleExtractPdfText(request, sendResponse);
      return true; // Keep channel open for async response

    case 'embedDocument':
      handleEmbedDocument(request, sendResponse);
      return true;

    case 'embedText':
      handleEmbedText(request, sendResponse);
      return true;

    case 'searchKnowledgeBase':
      handleSearchKnowledgeBase(request, sendResponse);
      return true;

    case 'queryWithChromeAI':
      handleQueryWithChromeAI(request, sendResponse);
      return true;

    case 'analyzeFormWithChromeAI':
      handleAnalyzeFormWithChromeAI(request, sendResponse);
      return true;

    case 'getApiKey':
      handleGetApiKey(request, sendResponse);
      return true;

    case 'saveApiKey':
      handleSaveApiKey(request, sendResponse);
      return true;

    default:
      console.warn('⚠️ Unknown action:', request.action);
      sendResponse({ success: false, error: 'Unknown action' });
      return false;
  }
});

/**
 * Extract PDF text using Google Cloud Function
 */
async function handleExtractPdfText(request, sendResponse) {
  try {
    console.log('📄 Extracting PDF text via Google Cloud Function...');

    // Support both pdfData and base64Content field names
    const base64Content = request.pdfData || request.base64Content;
    const fileName = request.fileName;

    console.log(`   Filename: ${fileName}`);
    console.log(`   Base64 length: ${base64Content?.length || 0} characters`);

    // Try different payload formats for the Google Cloud Function
    // Some Cloud Functions expect 'pdf_base64', others 'file', others 'data'
    const payload = {
      pdf_base64: base64Content,
      file: base64Content,
      data: base64Content,
      filename: fileName,
      name: fileName
    };

    console.log('🌐 Calling Google Cloud Function...');

    const response = await fetch(GOOGLE_CLOUD_CONFIG.extractPdfUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    console.log(`📡 Response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Google Cloud Function error:', errorText);
      console.error('❌ Response status:', response.status);
      throw new Error(`PDF extraction failed: ${response.status} - ${errorText.substring(0, 200)}`);
    }

    const result = await response.json();

    console.log('✅ PDF text extracted successfully');
    console.log(`   Text length: ${result.text?.length || 0} characters`);

    sendResponse({
      success: true,
      text: result.text,
      pageCount: result.pageCount || 1
    });

  } catch (error) {
    console.error('❌ Error extracting PDF:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Check if a chunk is a duplicate based on embedding similarity
 * @param {Array} newEmbedding - Embedding vector for the new chunk
 * @param {Array} existingChunks - Array of existing chunks with embeddings
 * @param {number} threshold - Similarity threshold (default 0.95 = 95%)
 * @returns {Object} {isDuplicate: boolean, matchedChunk: object, similarity: number}
 */
function isDuplicateChunk(newEmbedding, existingChunks, threshold = 0.95) {
  for (const existingChunk of existingChunks) {
    const similarity = cosineSimilarity(newEmbedding, existingChunk.embedding);

    if (similarity >= threshold) {
      return {
        isDuplicate: true,
        matchedChunk: existingChunk,
        similarity: similarity
      };
    }
  }

  return { isDuplicate: false, similarity: 0 };
}

/**
 * Calculate cosine similarity between two vectors
 * @param {Array} vecA - First vector
 * @param {Array} vecB - Second vector
 * @returns {number} Similarity score between 0 and 1
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }

  const dotProduct = vecA.reduce((sum, val, i) => sum + val * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(vecB.reduce((sum, val) => sum + val * val, 0));

  return magA === 0 || magB === 0 ? 0 : dotProduct / (magA * magB);
}

/**
 * Embed document using Gemini Embeddings
 * Stores in Chrome Local Storage (10MB limit)
 */
async function handleEmbedDocument(request, sendResponse) {
  try {
    console.log('📄 Embedding document:', request.fileName);
    console.log('┌─────────────────────────────────────────────');

    const { fileName, content, apiKey } = request;

    if (!apiKey) {
      throw new Error('Gemini API key is required. Please set it in the panel.');
    }

    // PHASE 1: Check if filename already exists (Overwrite Mode)
    const storageResult = await chrome.storage.local.get(['knowledgeBase', 'documentMetadata']);
    const existingKB = storageResult.knowledgeBase || [];
    const existingMetadata = storageResult.documentMetadata || [];

    const existingDoc = existingMetadata.find(doc => doc.fileName === fileName);
    let isOverwrite = false;
    let oldChunksCount = 0;

    if (existingDoc) {
      isOverwrite = true;
      const oldChunks = existingKB.filter(chunk => chunk.fileName === fileName);
      oldChunksCount = oldChunks.length;

      console.log('│ 📝 OVERWRITE MODE: File already exists');
      console.log(`│    Removing ${oldChunksCount} old chunks...`);

      // Remove old chunks and metadata
      const cleanedKB = existingKB.filter(chunk => chunk.fileName !== fileName);
      const cleanedMetadata = existingMetadata.filter(doc => doc.fileName !== fileName);

      await chrome.storage.local.set({
        knowledgeBase: cleanedKB,
        documentMetadata: cleanedMetadata
      });

      console.log('│    ✅ Old data removed - ready for fresh upload');
    }

    // Split content into chunks (500 characters)
    console.log('│ Step 1/4: Chunking text...');
    const chunks = chunkText(content, 500);
    console.log(`│ ✓ Split into ${chunks.length} chunks`);

    const embeddedChunks = [];
    const skippedChunks = [];

    // Get current knowledge base for deduplication (after potential cleanup)
    const currentStorage = await chrome.storage.local.get(['knowledgeBase']);
    const currentKB = currentStorage.knowledgeBase || [];

    // Embed each chunk using Gemini
    console.log('│ Step 2/4: Creating embeddings with Gemini...');
    if (!isOverwrite && currentKB.length > 0) {
      console.log(`│    ℹ️  Content deduplication enabled - checking against ${currentKB.length} existing chunks`);
    }
    const embeddingErrors = [];

    for (let i = 0; i < chunks.length; i++) {
      console.log(`│   → Chunk ${i + 1}/${chunks.length}: Calling Gemini API`);

      try {
        const embedding = await getGeminiEmbedding(chunks[i], apiKey);
        console.log(`│   ✓ Chunk ${i + 1}/${chunks.length}: Embedding created (${embedding.length} dimensions)`);

        // PHASE 2: Content-based deduplication (skip if overwrite mode or no existing chunks)
        if (!isOverwrite && currentKB.length > 0) {
          const duplicateCheck = isDuplicateChunk(embedding, currentKB, 0.95);

          if (duplicateCheck.isDuplicate) {
            console.log(`│   ⏭️  Chunk ${i + 1}/${chunks.length}: DUPLICATE detected (${(duplicateCheck.similarity * 100).toFixed(1)}% similar to "${duplicateCheck.matchedChunk.fileName}")`);

            skippedChunks.push({
              chunkIndex: i,
              text: chunks[i].substring(0, 50) + '...',
              similarity: duplicateCheck.similarity,
              matchedSource: duplicateCheck.matchedChunk.fileName
            });

            continue; // Skip storing this chunk
          }
        }

        // Not a duplicate - store it
        embeddedChunks.push({
          fileName: fileName,
          chunkIndex: i,
          text: chunks[i],
          embedding: embedding,
          timestamp: Date.now()
        });

        console.log(`│   ✅ Chunk ${i + 1}/${chunks.length}: Stored (unique content)`);

      } catch (error) {
        console.error(`│   ❌ Chunk ${i + 1}/${chunks.length}: Failed -`, error.message);
        embeddingErrors.push({ chunk: i + 1, error: error.message });
        // Continue with other chunks
      }
    }

    console.log(`│ ✓ Step 2/4 Complete: ${embeddedChunks.length}/${chunks.length} chunks embedded`);

    if (skippedChunks.length > 0) {
      console.log(`│   📊 Deduplication: ${skippedChunks.length} duplicate chunks skipped`);
      console.log(`│   💾 Storage saved: ${((skippedChunks.length / chunks.length) * 100).toFixed(1)}%`);
    }

    if (embeddedChunks.length === 0) {
      console.error('│ ❌ CRITICAL: NO chunks were embedded!');
      console.error('│ ❌ All embedding API calls failed');
      console.error('│ ❌ Errors:', embeddingErrors);
      throw new Error(`Failed to embed any chunks. First error: ${embeddingErrors[0]?.error || 'Unknown'}`);
    }

    if (embeddingErrors.length > 0) {
      console.warn(`│ ⚠️ ${embeddingErrors.length} chunks failed to embed`);
    }

    // Store in Chrome local storage
    console.log('│ Step 3/4: Storing in chrome.storage.local...');
    const storageResult2 = await chrome.storage.local.get(['knowledgeBase']);
    const currentKBForStorage = storageResult2.knowledgeBase || [];

    // Remove old embeddings for this file
    const filteredKB = currentKBForStorage.filter(doc => doc.fileName !== fileName);

    // Add new embeddings
    const updatedKB = [...filteredKB, ...embeddedChunks];

    // Check storage size (Chrome local storage has ~10MB limit)
    const estimatedSize = JSON.stringify(updatedKB).length;
    const maxSize = 10 * 1024 * 1024; // 10MB

    console.log(`│   Storage size: ${(estimatedSize / 1024 / 1024).toFixed(2)} MB / 10 MB`);

    if (estimatedSize > maxSize) {
      console.warn('│   ⚠️ Approaching storage limit, removing oldest chunks...');
      // Remove oldest chunks to stay under limit
      const sortedKB = updatedKB.sort((a, b) => b.timestamp - a.timestamp);
      let currentSize = 0;
      const prunedKB = [];

      for (const chunk of sortedKB) {
        const chunkSize = JSON.stringify(chunk).length;
        if (currentSize + chunkSize < maxSize * 0.9) { // Keep at 90% of limit
          prunedKB.push(chunk);
          currentSize += chunkSize;
        } else {
          break;
        }
      }

      await chrome.storage.local.set({ knowledgeBase: prunedKB });
      console.log(`│   Pruned to ${prunedKB.length} chunks (${(currentSize / 1024 / 1024).toFixed(2)} MB)`);
    } else {
      await chrome.storage.local.set({ knowledgeBase: updatedKB });
      console.log(`│ ✓ Step 3/4 Complete: Stored ${embeddedChunks.length} chunks`);
    }

    console.log('│ Step 4/4: Finalizing...');
    console.log(`└─────────────────────────────────────────────`);

    if (isOverwrite) {
      console.log(`✏️  Successfully UPDATED ${fileName}: ${oldChunksCount} old → ${embeddedChunks.length} new chunks`);
    } else if (skippedChunks.length > 0) {
      console.log(`✅ Successfully embedded ${embeddedChunks.length} NEW chunks for ${fileName}`);
      console.log(`   📊 ${skippedChunks.length} duplicates skipped - ${((skippedChunks.length / chunks.length) * 100).toFixed(1)}% storage saved`);
    } else {
      console.log(`✅ Successfully embedded ${embeddedChunks.length} chunks for ${fileName}`);
    }

    sendResponse({
      success: true,
      chunksEmbedded: embeddedChunks.length,
      chunksProcessed: embeddedChunks.length,
      totalChunks: chunks.length,
      documentId: `doc_${Date.now()}`,
      storageKey: fileName,
      fileName: fileName,
      // Deduplication stats
      isOverwrite: isOverwrite,
      oldChunksCount: isOverwrite ? oldChunksCount : undefined,
      duplicatesSkipped: skippedChunks.length,
      newChunks: embeddedChunks.length,
      storageEfficiency: skippedChunks.length > 0
        ? `${((skippedChunks.length / chunks.length) * 100).toFixed(1)}% saved`
        : undefined
    });

  } catch (error) {
    console.error('❌ Error embedding document:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Search knowledge base using cosine similarity
 */
async function handleSearchKnowledgeBase(request, sendResponse) {
  try {
    console.log('🔍 Searching knowledge base...');

    const { query, apiKey } = request;

    if (!apiKey) {
      throw new Error('Gemini API key is required');
    }

    // Get query embedding
    console.log('   Creating query embedding...');
    const queryEmbedding = await getGeminiEmbedding(query, apiKey, 'RETRIEVAL_QUERY');

    // Get stored chunks from local storage
    const storageResult = await chrome.storage.local.get(['knowledgeBase']);
    const knowledgeBase = storageResult.knowledgeBase || [];

    if (knowledgeBase.length === 0) {
      console.log('   ⚠️ Knowledge base is empty');
      sendResponse({ success: true, results: [] });
      return;
    }

    console.log(`   Searching through ${knowledgeBase.length} chunks...`);

    // Calculate cosine similarity for each chunk
    const results = knowledgeBase.map(chunk => ({
      ...chunk,
      similarity: cosineSimilarity(queryEmbedding, chunk.embedding)
    }))
    .filter(r => r.similarity > 0.3) // Filter low similarity
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5); // Top 5 results

    console.log(`✅ Found ${results.length} relevant chunks`);
    results.forEach((r, i) => {
      console.log(`   ${i + 1}. ${r.fileName} (chunk ${r.chunkIndex}) - similarity: ${r.similarity.toFixed(3)}`);
    });

    sendResponse({
      success: true,
      results: results
    });

  } catch (error) {
    console.error('❌ Error searching knowledge base:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Query Chrome AI (Prompt API) - Uses Gemini Nano locally
 */
async function handleQueryWithChromeAI(request, sendResponse) {
  try {
    console.log('🤖 Querying Chrome AI (Gemini Nano)...');

    const { prompt, context } = request;

    // Check if Chrome AI is available (official API)
    if (typeof LanguageModel === 'undefined') {
      throw new Error('Chrome AI is not available on this device');
    }

    const {available} = await LanguageModel.params();

    if (available === "no") {
      throw new Error('Chrome AI is not available on this device');
    }

    if (available === "after-download") {
      console.log('⏳ Chrome AI model needs to be downloaded...');
      sendResponse({
        success: false,
        error: 'Chrome AI model needs to be downloaded. Please wait for download to complete.',
        needsDownload: true
      });
      return;
    }

    console.log('   Creating AI session...');
    const session = await LanguageModel.create({
      systemPrompt: context || "You are a helpful assistant that answers questions based on the provided context."
    });

    console.log('   Sending prompt to Gemini Nano...');
    const result = await session.prompt(prompt);

    console.log('✅ Response received from Chrome AI');
    console.log(`   Response length: ${result.length} characters`);

    // Clean up session
    session.destroy();

    sendResponse({
      success: true,
      response: result
    });

  } catch (error) {
    console.error('❌ Error querying Chrome AI:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Analyze form using JavaScript (fallback when Chrome AI not available)
 * TIER 3: Last resort - always works but less accurate than AI methods
 */
function analyzeFormWithJavaScript(pageHTML) {
  console.log('📋 JavaScript Fallback Analysis Starting...');
  console.log('   Method: DOM-based form field detection');
  console.log('   Advantage: Works on any browser, no AI required');
  console.log('   Limitation: Cannot infer field meaning from context');
  console.log('');

  // Create a temporary DOM parser
  const parser = new DOMParser();
  const doc = parser.parseFromString(pageHTML, 'text/html');

  const detectedFields = [];

  // Find all form fields
  const inputs = doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])');
  const textareas = doc.querySelectorAll('textarea');
  const selects = doc.querySelectorAll('select');

  console.log('🔍 Scanning DOM for form elements...');
  console.log(`   Found ${inputs.length} <input> elements`);
  console.log(`   Found ${textareas.length} <textarea> elements`);
  console.log(`   Found ${selects.length} <select> elements`);

  // Process inputs
  inputs.forEach(input => {
    const field = extractFieldInfo(input, doc);
    if (field) detectedFields.push(field);
  });

  // Process textareas
  textareas.forEach(textarea => {
    const field = extractFieldInfo(textarea, doc);
    if (field) detectedFields.push(field);
  });

  // Process selects
  selects.forEach(select => {
    const field = extractFieldInfo(select, doc);
    if (field) detectedFields.push(field);
  });

  console.log('');
  console.log(`✅ Successfully extracted ${detectedFields.length} form fields`);
  console.log('📊 Confidence: 85% (JavaScript detection)');
  console.log('💡 For better accuracy, enable Firebase AI or Chrome AI');

  return {
    detectedFields: detectedFields,
    formPurpose: 'Form detected (JavaScript analysis)',
    confidence: 0.85
  };
}

/**
 * Extract field information from an element
 */
function extractFieldInfo(element, doc) {
  const tagName = element.tagName.toLowerCase();
  const type = element.type || tagName;
  const id = element.id;
  const name = element.name;
  const placeholder = element.placeholder;
  const ariaLabel = element.getAttribute('aria-label');
  const required = element.required || element.getAttribute('aria-required') === 'true';

  // Try to find label
  let label = '';

  // 1. Try aria-label
  if (ariaLabel) {
    label = ariaLabel;
  }
  // 2. Try associated label element
  else if (id) {
    const labelElement = doc.querySelector(`label[for="${id}"]`);
    if (labelElement) {
      label = labelElement.textContent.trim();
    }
  }
  // 3. Try parent label
  if (!label) {
    const parentLabel = element.closest('label');
    if (parentLabel) {
      label = parentLabel.textContent.trim();
    }
  }
  // 4. Try placeholder
  if (!label && placeholder) {
    label = placeholder;
  }
  // 5. Try name attribute
  if (!label && name) {
    label = name.replace(/[-_]/g, ' ').replace(/([A-Z])/g, ' $1').trim();
  }
  // 6. Fallback to id
  if (!label && id) {
    label = id.replace(/[-_]/g, ' ').replace(/([A-Z])/g, ' $1').trim();
  }

  // Skip if no label found
  if (!label) {
    return null;
  }

  // Create selector
  let selector = '';
  if (id) {
    selector = `#${id}`;
  } else if (name) {
    selector = `${tagName}[name="${name}"]`;
  } else {
    // Use a more complex selector
    selector = tagName;
    if (type !== tagName) selector += `[type="${type}"]`;
    if (placeholder) selector += `[placeholder="${placeholder}"]`;
  }

  return {
    selector: selector,
    type: type === 'select-one' ? 'select' : type,
    label: label,
    required: required,
    suggestedValue: null // Will be filled by knowledge base search
  };
}

/**
 * Analyze form using Gemini API Cloud (for large forms > 6000 tokens)
 */
async function analyzeFormWithGeminiCloud(pageHTML, apiKey, knowledgeBaseContext, customInstructions) {
  console.log('☁️  Analyzing form with Gemini API Cloud...');

  const prompt = `Analyze this HTML and detect all form fields. Look for:
- <input>, <textarea>, <select> elements
- Elements with role="textbox", role="radiogroup", role="checkbox"
- ARIA labels (aria-label, aria-labelledby)
- ContentEditable elements

PRIORITY SYSTEM:
1. DEFAULT: Use knowledge base for ALL fields
2. OVERRIDE: If custom instructions explicitly override a field, use that instead
3. NULL: Only if not in knowledge base AND not in custom instructions

${knowledgeBaseContext ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 KNOWLEDGE BASE (PRIMARY SOURCE - DEFAULT):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${knowledgeBaseContext.substring(0, 30000)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EXTRACT ALL fields from knowledge base BY DEFAULT:
- "First name"/"Given name" → first name from documents
- "Last name"/"Surname" → last name from documents
- "Full name" → full name from documents
- "Email" → email from documents
- "Company" → company from documents
- "Job title" → job title from documents

ALWAYS use knowledge base UNLESS custom instructions override!
` : ''}

${customInstructions ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ CUSTOM INSTRUCTIONS (OVERRIDES ONLY):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${customInstructions}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Use these to OVERRIDE knowledge base ONLY when explicitly stated:
- "Devpost username is X" → OVERRIDE Devpost username (use X, not from KB)
- "use email@x.com for non-work" → OVERRIDE non-work email fields (use this, not from KB)

If custom instructions DON'T mention a field:
→ USE KNOWLEDGE BASE (default source)
→ Example: "first name" not in custom → use first name from knowledge base
` : ''}

Return ONLY valid JSON in this exact format:
{
  "detectedFields": [
    {
      "selector": "CSS selector for the field",
      "type": "text|email|number|radio|checkbox|select|textarea",
      "label": "Field label text",
      "required": true/false,
      "suggestedValue": "extracted value from knowledge base or null"
    }
  ],
  "formPurpose": "description of the form",
  "confidence": 0.95
}

HTML to analyze:
${pageHTML}

Return the JSON response now.`;

  try {
    // CRITICAL: Standard model names not working with REST API
    // Using experimental model based on official SDK examples
    // Model name from official docs: https://ai.google.dev/gemini-api/docs/models/gemini
    // TODO: Replace with Firebase AI Logic (mandatory for hackathon - see firebase-config.js)
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192  // Increased for large forms
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    const text = result.candidates[0].content.parts[0].text;

    console.log('   Raw Gemini Cloud response:', text.substring(0, 500));

    // Parse JSON from response
    let analysis;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = JSON.parse(text);
      }
    } catch (parseError) {
      console.error('❌ Failed to parse Gemini Cloud response as JSON:', parseError);
      throw new Error('Gemini API returned invalid JSON format');
    }

    console.log(`✅ Detected ${analysis.detectedFields?.length || 0} fields with Gemini Cloud`);

    return analysis;

  } catch (error) {
    console.error('❌ Gemini Cloud API error:', error);
    throw error;
  }
}

/**
 * Analyze form using Hybrid AI Strategy
 *
 * UPDATED FOR HACKATHON - Priority order:
 * 1. Firebase AI Logic (PREFERRED - Qualifies for hackathon prize)
 *    - Automatic hybrid inference (on-device + cloud)
 *    - API key managed server-side
 *    - No client-side API key needed
 *
 * 2. Manual Hybrid (FALLBACK if Firebase not configured)
 *    - Small forms (< 6000 tokens): Chrome AI (Gemini Nano)
 *    - Large forms (> 6000 tokens): Gemini API Cloud
 *    - Requires user API key for large forms
 *
 * 3. JavaScript (LAST RESORT if all AI methods fail)
 *    - DOM-based form field detection
 *    - Always works, but less accurate
 */
async function handleAnalyzeFormWithChromeAI(request, sendResponse) {
  try {
    const { url, pageHTML, apiKey, knowledgeBaseContext, customInstructions } = request;

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 FORM ANALYSIS STARTING');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   URL: ${url}`);
    console.log(`   HTML length: ${pageHTML?.length || 0} characters`);
    console.log(`   Knowledge base: ${knowledgeBaseContext ? `${knowledgeBaseContext.length} characters ✅` : 'Not provided'}`);
    console.log(`   Custom instructions: ${customInstructions ? `"${customInstructions}" ✅` : 'None provided'}`);

    // Estimate tokens (rough: 4 chars = 1 token)
    const estimatedTokens = Math.ceil(pageHTML.length / 4);
    const kbTokens = knowledgeBaseContext ? Math.ceil(knowledgeBaseContext.length / 4) : 0;
    console.log(`   Estimated tokens: ${estimatedTokens} (form) + ${kbTokens} (knowledge base) = ${estimatedTokens + kbTokens} total`);
    console.log('');

    // ========================================
    // STRATEGY 1: Firebase AI Logic (PREFERRED)
    // ========================================
    console.log('📋 THREE-TIER STRATEGY:');
    console.log('   1️⃣  Firebase AI Logic (PREFERRED)');
    console.log('   2️⃣  Manual Hybrid (FALLBACK)');
    console.log('   3️⃣  JavaScript (LAST RESORT)');
    console.log('');

    if (isFirebaseInitialized) {
      console.log('╔═══════════════════════════════════════════╗');
      console.log('║  🎯 TIER 1: FIREBASE AI LOGIC             ║');
      console.log('╚═══════════════════════════════════════════╝');
      console.log('✅ Firebase AI Logic initialized');
      console.log(`   Form size: ${estimatedTokens} tokens`);
      console.log(`   Will use: ${estimatedTokens > 6000 ? 'prefer_in_cloud' : 'prefer_on_device'} mode`);

      try {
        console.log('');
        console.log('╔═══════════════════════════════════════════════════════════╗');
        console.log('║  🎯 USING: FIREBASE AI LOGIC SDK (TIER 1)               ║');
        console.log('╚═══════════════════════════════════════════════════════════╝');

        const analysis = await analyzeFormWithFirebaseAI(pageHTML, knowledgeBaseContext, estimatedTokens, customInstructions);

        console.log('');
        console.log('╔═══════════════════════════════════════════════════════════╗');
        console.log('║  ✅ SUCCESS - FIREBASE AI LOGIC COMPLETED                ║');
        console.log('╚═══════════════════════════════════════════════════════════╝');
        console.log('🔥 Official Firebase AI Logic SDK used (hackathon-compliant)');
        console.log(`📊 Mode: ${estimatedTokens > 6000 ? 'ONLY_IN_CLOUD (large form)' : 'PREFER_ON_DEVICE (small form)'}`);
        console.log(`📝 Fields detected: ${analysis.detectedFields?.length || 0}`);
        console.log('💡 Automatic fallback: On-device unavailable → Cloud');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        sendResponse({
          success: true,
          analysis: analysis,
          method: 'firebase_ai_logic_sdk',
          mode: estimatedTokens > 6000 ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE',
          reason: 'firebase_ai_logic_official_sdk',
          tier: 1
        });
        return;
      } catch (firebaseError) {
        console.log('');
        console.log('❌ TIER 1 FAILED:', firebaseError.message);
        console.log('⬇️  Falling back to TIER 2 (Manual Hybrid)...');
        console.log('');
        // Continue to fallback methods
      }
    } else {
      console.log('╔═══════════════════════════════════════════╗');
      console.log('║  ⚠️  TIER 1: NOT AVAILABLE                ║');
      console.log('╚═══════════════════════════════════════════╝');
      console.log('❌ Firebase AI Logic not initialized');
      console.log('💡 To use TIER 1: Configure Firebase (see FIREBASE-SETUP.md)');
      console.log('⬇️  Using TIER 2 (Manual Hybrid) instead...');
      console.log('');
    }

    // ========================================
    // STRATEGY 2: Manual Hybrid (FALLBACK)
    // ========================================
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║  🔧 USING: MANUAL GEMINI API (TIER 2 - FALLBACK)        ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log('⚠️  Not using Firebase AI Logic SDK (Tier 1 failed)');
    console.log('📡 Using direct Gemini API REST calls instead');

    const CHROME_AI_TOKEN_LIMIT = 6000; // Chrome AI (Gemini Nano) limit

    // For LARGE forms (> 6000 tokens): Use Gemini API Cloud
    if (estimatedTokens > CHROME_AI_TOKEN_LIMIT) {
      console.log(`⚠️  Form is LARGE (${estimatedTokens} > ${CHROME_AI_TOKEN_LIMIT} tokens)`);
      console.log('📊 Decision: Use Gemini API Cloud (direct API call)');

      if (!apiKey) {
        console.log('');
        console.log('❌ TIER 2 FAILED: No API key provided');
        console.log('💡 To use TIER 2 for large forms: Add API key in Settings');
        console.log('⬇️  Falling back to TIER 3 (JavaScript)...');
        console.log('');
        console.log('╔═══════════════════════════════════════════╗');
        console.log('║  📝 TIER 3: JAVASCRIPT                    ║');
        console.log('╚═══════════════════════════════════════════╝');
        console.log('✅ Using DOM-based form detection (always works)');
        const analysis = analyzeFormWithJavaScript(pageHTML);
        console.log('');
        console.log('✅ SUCCESS - JavaScript analysis completed');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        sendResponse({
          success: true,
          analysis: analysis,
          method: 'javascript',
          reason: 'large_form_no_api_key',
          tier: 3
        });
        return;
      }

      // Use Gemini API Cloud for large forms
      console.log('☁️  Calling Gemini 1.5 Flash API directly...');
      const analysis = await analyzeFormWithGeminiCloud(pageHTML, apiKey, knowledgeBaseContext, customInstructions);
      console.log('');
      console.log('✅ SUCCESS - Gemini API Cloud completed');
      console.log('☁️  Large form analyzed with cloud model');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      sendResponse({
        success: true,
        analysis: analysis,
        method: 'gemini_cloud',
        reason: 'form_too_large_for_chrome_ai',
        tier: 2
      });
      return;
    }

    // For SMALL forms: Try Chrome AI first (fast & private)
    console.log(`✅ Form is SMALL (${estimatedTokens} ≤ ${CHROME_AI_TOKEN_LIMIT} tokens)`);
    console.log('📊 Decision: Try Chrome AI (Gemini Nano on-device)');

    let useChromeAI = false;
    try {
      if (typeof LanguageModel !== 'undefined') {
        const {available} = await LanguageModel.params();
        if (available !== "no") {
          useChromeAI = true;
          console.log('🤖 Chrome AI (Gemini Nano) is available');
        }
      }
    } catch (e) {
      console.log('⚠️  Chrome AI not available:', e.message);
    }

    // If Chrome AI not available, use JavaScript-based detection
    if (!useChromeAI) {
      console.log('');
      console.log('❌ TIER 2 FAILED: Chrome AI not available');
      console.log('💡 To use TIER 2: Use Chrome Canary with AI enabled');
      console.log('⬇️  Falling back to TIER 3 (JavaScript)...');
      console.log('');
      console.log('╔═══════════════════════════════════════════╗');
      console.log('║  📝 TIER 3: JAVASCRIPT                    ║');
      console.log('╚═══════════════════════════════════════════╝');
      console.log('✅ Using DOM-based form detection (always works)');
      const analysis = analyzeFormWithJavaScript(pageHTML);
      console.log('');
      console.log('✅ SUCCESS - JavaScript analysis completed');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      sendResponse({
        success: true,
        analysis: analysis,
        method: 'javascript',
        reason: 'chrome_ai_not_available',
        tier: 3
      });
      return;
    }

    console.log('   Creating AI session...');
    const session = await LanguageModel.create({
      systemPrompt: `Form analyzer. DEFAULT: Use knowledge base. OVERRIDE: Use custom instructions only when explicitly stated.

JSON:
{
  "detectedFields": [{
    "selector": "CSS",
    "type": "text|email",
    "label": "label",
    "required": true/false,
    "suggestedValue": "value or null"
  }]
}`
    });

    const prompt = `Detect form fields.

PRIORITY:
1. DEFAULT: Use knowledge base for ALL fields
2. OVERRIDE: Custom instructions override ONLY when explicitly stated
3. NULL: If not in knowledge base AND not in custom

${knowledgeBaseContext ? `
📚 KNOWLEDGE BASE (PRIMARY - USE BY DEFAULT):
${knowledgeBaseContext.substring(0, 20000)}

Extract from KB by default:
- First name → first name from docs
- Last name → last name from docs
- Email → email from docs
- Company → company from docs

USE knowledge base UNLESS custom overrides!
` : ''}

${customInstructions ? `
⚠️ CUSTOM (OVERRIDES ONLY):
${customInstructions}

Override KB ONLY when explicitly stated.
If field NOT mentioned → USE KB.
Example: "first name" not in custom → use first name from KB
` : ''}

HTML:

HTML to analyze:
${pageHTML.substring(0, 50000)}

Return the JSON response now.`;

    console.log('📤 Sending to Chrome AI (Gemini Nano on-device)...');
    const result = await session.prompt(prompt);

    console.log('📥 Received response from Chrome AI');
    console.log('   Preview:', result.substring(0, 200) + '...');

    // Parse JSON from response
    let analysis;
    try {
      // Try to extract JSON from response (AI might add extra text)
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = JSON.parse(result);
      }
    } catch (parseError) {
      console.error('❌ Failed to parse AI response as JSON:', parseError);
      console.error('   Raw response:', result);
      throw new Error('AI returned invalid JSON format');
    }

    console.log(`✅ Parsed ${analysis.detectedFields?.length || 0} fields from response`);

    // Clean up session
    session.destroy();

    console.log('');
    console.log('✅ SUCCESS - Chrome AI (on-device) completed');
    console.log('🤖 Small form analyzed with Gemini Nano');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    sendResponse({
      success: true,
      analysis: analysis,
      method: 'chromeai',
      tier: 2
    });

  } catch (error) {
    console.error('❌ Error analyzing form:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Get Gemini API key from storage
 */
async function handleGetApiKey(request, sendResponse) {
  try {
    const result = await chrome.storage.local.get(['geminiApiKey']);
    sendResponse({
      success: true,
      apiKey: result.geminiApiKey || null
    });
  } catch (error) {
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Save Gemini API key to storage
 */
async function handleSaveApiKey(request, sendResponse) {
  try {
    await chrome.storage.local.set({ geminiApiKey: request.apiKey });
    console.log('✅ Gemini API key saved');
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Analyze form using Firebase AI Logic SDK (OFFICIAL)
 *
 * Documentation: https://firebase.google.com/docs/ai-logic/hybrid-on-device-inference
 *
 * INFERENCE MODES (as per official documentation):
 *
 * 1. PREFER_ON_DEVICE (small forms ≤6000 tokens):
 *    - Attempts on-device inference first (Chrome AI / Gemini Nano)
 *    - Automatically falls back to cloud (Gemini API) if unavailable
 *    - Best for: Simple forms, offline capability, privacy
 *
 * 2. ONLY_IN_CLOUD (large/complex forms >6000 tokens):
 *    - Uses cloud-hosted Gemini model only
 *    - Required for: Forms exceeding on-device token limits
 *    - Configurable: model name, temperature, topK, etc.
 *
 * This is the OFFICIAL Firebase AI Logic SDK implementation (required for hackathon)
 */
async function analyzeFormWithFirebaseAI(pageHTML, knowledgeBaseContext, estimatedTokens, customInstructions) {
  try {
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: red; font-weight: bold; font-size: 16px;');
    console.log('%c🔥 FIREBASE AI LOGIC SDK FUNCTION CALLED 🔥', 'color: red; font-weight: bold; font-size: 20px;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: red; font-weight: bold; font-size: 16px;');

    if (!isFirebaseInitialized || !firebaseAI) {
      console.log('%c❌ FIREBASE NOT INITIALIZED!', 'color: red; font-weight: bold; font-size: 18px;');
      throw new Error('Firebase AI Logic SDK not initialized');
    }

    console.log('%c✅ Firebase AI initialized - proceeding...', 'color: green; font-weight: bold; font-size: 16px;');

    // DETERMINE INFERENCE MODE based on form complexity and token count
    // As per documentation: https://firebase.google.com/docs/ai-logic/hybrid-on-device-inference#use_alternative_inference_modes
    const CHROME_AI_TOKEN_LIMIT = 6000;
    const useOnlyCloud = estimatedTokens > CHROME_AI_TOKEN_LIMIT;

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Inference Mode: ${useOnlyCloud ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE'}`);
    console.log(`   Reason: Form has ${estimatedTokens} tokens (limit: ${CHROME_AI_TOKEN_LIMIT})`);
    console.log(`   Knowledge base: ${knowledgeBaseContext ? 'Provided ✅' : 'Not provided'}`);
    console.log(`   Custom instructions: ${customInstructions ? '"' + customInstructions + '" ✅' : 'None'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Build system instruction
    const systemInstruction = `You are an expert form analyzer.

FILLING PRIORITY (CRITICAL):
1. DEFAULT: Use knowledge base documents for ALL fields
2. OVERRIDE: If custom instructions explicitly say to use a different value for a specific field, use that instead
3. NULL: Only if field is not in knowledge base AND not in custom instructions

${knowledgeBaseContext ? `

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 KNOWLEDGE BASE (PRIMARY SOURCE - USE THIS BY DEFAULT):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${knowledgeBaseContext.substring(0, 30000)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EXTRACT ALL VALUES FROM KNOWLEDGE BASE BY DEFAULT:
- "First name"/"Given name" → person's FIRST name from resume/documents
- "Last name"/"Surname"/"Family name" → person's LAST name from resume/documents
- "Full name"/"Name" → person's FULL name
- "Email" → email addresses from documents
- "Company" → company/organization names
- "Job title"/"Position" → job titles
- "Phone" → phone numbers
- "Address" → addresses

ALWAYS extract from knowledge base UNLESS custom instructions override!
` : ''}

${customInstructions ? `

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ CUSTOM INSTRUCTIONS (EXCEPTIONS/OVERRIDES ONLY):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${customInstructions}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ONLY use custom instructions to OVERRIDE knowledge base when explicitly stated:
- "My Devpost username is X" → OVERRIDE: use X for Devpost username (not from knowledge base)
- "use email@example.com for non-work emails" → OVERRIDE: use this email for GitHub/personal email fields (not work email from knowledge base)
- "My birthday is 01/01/1990" → OVERRIDE: use this date for birthday fields

If custom instructions DON'T mention a field:
→ USE KNOWLEDGE BASE VALUE (the default)
→ Example: Custom instructions don't mention "first name" → use first name from knowledge base
` : ''}

Return ONLY valid JSON in this exact format:
{
  "detectedFields": [
    {
      "selector": "CSS selector for the field",
      "type": "text|email|number|radio|checkbox|select|textarea",
      "label": "Field label text",
      "required": true/false,
      "suggestedValue": "VALUE EXTRACTED FROM KNOWLEDGE BASE or null if not found"
    }
  ],
  "formPurpose": "Brief description of the form",
  "confidence": 0.95
}`;

    const prompt = `${systemInstruction}

Analyze this HTML and detect all form fields. Look for:
- <input>, <textarea>, <select> elements
- Elements with role="textbox", role="radiogroup", role="checkbox"
- ARIA labels (aria-label, aria-labelledby)
- ContentEditable elements

HTML to analyze:
${pageHTML}

${knowledgeBaseContext ? 'REMEMBER: Extract values from the KNOWLEDGE BASE DOCUMENTS provided above and put them in suggestedValue fields.' : ''}

Return the JSON response now.`;

    // CREATE MODEL with Firebase AI Logic SDK
    // Official documentation: https://firebase.google.com/docs/ai-logic/hybrid-on-device-inference
    let model;

    if (useOnlyCloud) {
      // ONLY_IN_CLOUD mode for large/complex forms
      // As per docs: "Use ONLY_IN_CLOUD mode so that the SDK can only use a cloud-hosted model"
      console.log('   📤 Creating model with ONLY_IN_CLOUD mode...');
      model = getGenerativeModel(firebaseAI, {
        mode: 'ONLY_IN_CLOUD',  // Force cloud inference for large forms
        inCloudParams: {
          model: 'gemini-2.5-pro',  // Gemini 2.5 Pro (stable, most powerful, supported by Firebase AI Logic)
          temperature: 0.1,
          topK: 10,
          maxOutputTokens: 8192
        }
      });
      console.log('   ✅ Model created: ONLY_IN_CLOUD (Gemini 2.5 Pro)');
    } else {
      // PREFER_ON_DEVICE mode for small forms
      // As per docs: "SDK will use an on-device model if available, or fall back to cloud-hosted model"
      console.log('   📤 Creating model with PREFER_ON_DEVICE mode...');
      model = getGenerativeModel(firebaseAI, {
        mode: 'PREFER_ON_DEVICE',  // Try on-device first, auto-fallback to cloud
        inCloudParams: {
          model: 'gemini-2.5-pro',  // Fallback cloud model (Gemini 2.5 Pro)
          temperature: 0.1,
          topK: 10,
          maxOutputTokens: 8192
        }
      });
      console.log('   ✅ Model created: PREFER_ON_DEVICE (with Gemini 2.5 Pro fallback)');
    }

    // GENERATE CONTENT using Firebase AI Logic SDK
    console.log('   🚀 Sending request to Firebase AI Logic...');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: red; font-weight: bold;');
    console.log('%c🔥 USING FIREBASE AI LOGIC SDK (OFFICIAL) 🔥', 'color: red; font-weight: bold; font-size: 20px;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: red; font-weight: bold;');
    console.log(`%c   SDK: Firebase AI Logic SDK (OFFICIAL)`, 'color: red; font-weight: bold;');
    console.log(`%c   Mode: ${useOnlyCloud ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE'}`, 'color: red; font-weight: bold;');
    console.log(`%c   Model: gemini-2.5-pro`, 'color: red; font-weight: bold;');
    console.log(`%c   Method: getGenerativeModel() → generateContent()`, 'color: red; font-weight: bold;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: red; font-weight: bold;');

    const startTime = Date.now();
    const result = await model.generateContent(prompt);
    const endTime = Date.now();
    const responseText = result.response.text();

    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: green; font-weight: bold;');
    console.log('%c✅ FIREBASE AI LOGIC SDK SUCCESS ✅', 'color: green; font-weight: bold; font-size: 20px;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: green; font-weight: bold;');
    console.log(`%c   Time taken: ${endTime - startTime}ms`, 'color: green; font-weight: bold;');
    console.log(`%c   Mode used: ${useOnlyCloud ? 'ONLY_IN_CLOUD (cloud-only)' : 'PREFER_ON_DEVICE (on-device or cloud)'}`, 'color: green; font-weight: bold;');
    console.log(`%c   Response length: ${responseText.length} characters`, 'color: green; font-weight: bold;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: green; font-weight: bold;');

    // Parse JSON from response
    let analysis;
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = JSON.parse(responseText);
      }
    } catch (parseError) {
      console.error('❌ Failed to parse response as JSON:', parseError);
      throw new Error('Firebase AI Logic returned invalid JSON format');
    }

    console.log(`✅ Detected ${analysis.detectedFields?.length || 0} fields with Firebase AI Logic SDK`);
    console.log(`   🔥 Mode used: ${useOnlyCloud ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE'}`);

    return analysis;

  } catch (error) {
    console.error('❌ Firebase AI Logic SDK analysis failed:', error);
    console.error('   Error details:', error.message);
    throw error;
  }
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Get embedding from Gemini API
 */
async function getGeminiEmbedding(text, apiKey, taskType = 'RETRIEVAL_DOCUMENT') {
  const response = await fetch(`${GOOGLE_CLOUD_CONFIG.geminiEmbeddingUrl}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'models/gemini-embedding-001',
      content: {
        parts: [{ text: text }]
      },
      taskType: taskType,
      outputDimensionality: 768
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();

  if (!result.embedding || !result.embedding.values) {
    throw new Error('Invalid embedding response from Gemini');
  }

  return result.embedding.values;
}

/**
 * Handle embedText action - Create embedding for a single text (e.g., user question)
 */
async function handleEmbedText(request, sendResponse) {
  try {
    const { text, apiKey } = request;

    if (!text) {
      sendResponse({ success: false, error: 'Text is required' });
      return;
    }

    if (!apiKey) {
      sendResponse({ success: false, error: 'Gemini API key is required' });
      return;
    }

    console.log(`🔢 Creating embedding for text: "${text.substring(0, 50)}..."`);

    // Use RETRIEVAL_QUERY task type for search queries
    const embedding = await getGeminiEmbedding(text, apiKey, 'RETRIEVAL_QUERY');

    console.log(`✅ Embedding created: ${embedding.length} dimensions`);

    sendResponse({
      success: true,
      embedding: embedding
    });

  } catch (error) {
    console.error('❌ Error creating embedding:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Split text into chunks
 */
function chunkText(text, maxChunkSize = 500) {
  const chunks = [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length <= maxChunkSize) {
      currentChunk += sentence;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = sentence;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

// cosineSimilarity function already defined at line 232 - removed duplicate

console.log('✅ Background worker initialized');
console.log('📊 Storage: Chrome Local Storage (10MB limit)');
console.log('🤖 AI: Chrome Prompt API (Gemini Nano) + Gemini Embeddings');
console.log('☁️ Cloud: Google Cloud Functions for PDF extraction');

// Handle extension icon click - inject panel into active tab
chrome.action.onClicked.addListener(async (tab) => {
  console.log('🖱️ Extension icon clicked, injecting panel into tab:', tab.id);

  try {
    // Inject the panel by sending a message to content script
    await chrome.tabs.sendMessage(tab.id, { action: 'togglePanel' });
  } catch (error) {
    // If content script not loaded, inject it first
    console.log('📝 Content script not found, injecting scripts...');

    try {
      // Inject CSS
      await chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ['panel.css']
      });

      // Inject JavaScript files in order
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['form-detector.js', 'content.js', 'panel-injector.js']
      });

      // Wait a bit for scripts to initialize, then toggle panel
      setTimeout(async () => {
        try {
          await chrome.tabs.sendMessage(tab.id, { action: 'togglePanel' });
        } catch (e) {
          console.error('Failed to toggle panel after injection:', e);
        }
      }, 500);

    } catch (injectError) {
      console.error('Failed to inject content scripts:', injectError);
    }
  }
});
