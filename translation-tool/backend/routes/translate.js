const express = require('express');
const axios = require('axios');
const router = express.Router();

const USE_GOOGLE = String(process.env.USE_GOOGLE || 'false').toLowerCase() === 'true';
const GOOGLE_KEY = process.env.GOOGLE_TRANSLATE_API_KEY || '';
const MYMEMORY_EMAIL = process.env.MYMEMORY_EMAIL || '';

const MAX_CHARS = 500; // MyMemory free tier per-request limit

/**
 * Translate using Google Cloud Translation API (v2, REST, API key auth).
 * Only used if USE_GOOGLE=true and a key is provided in .env
 */
async function translateWithGoogle(text, source, target) {
  const url = 'https://translation.googleapis.com/language/translate2';
  const { data } = await axios.post(
    url,
    {
      q: text,
      target,
      source: source === 'auto' ? undefined : source,
      format: 'text'
    },
    { params: { key: GOOGLE_KEY }, timeout: 10000 }
  );

  const translation = data?.data?.translations?.[0];
  return {
    translatedText: translation?.translatedText,
    detectedSourceLanguage: translation?.detectedSourceLanguage || source
  };
}

/**
 * Translate using MyMemory Translation API (free, no key required).
 * Docs: https://mymemory.translated.net/doc/spec.php
 */
async function translateWithMyMemory(text, source, target) {
  const langpair = `${source === 'auto' ? 'autodetect' : source}|${target}`;
  const url = 'https://api.mymemory.translated.net/get';

  const { data } = await axios.get(url, {
    params: {
      q: text,
      langpair,
      de: MYMEMORY_EMAIL || undefined
    },
    timeout: 10000
  });

  if (!data || data.responseStatus !== 200 || !data.responseData) {
    const message = data?.responseDetails || 'Translation provider returned an error';
    throw new Error(message);
  }

  return {
    translatedText: data.responseData.translatedText,
    detectedSourceLanguage: data?.responseData?.match ? source : source
  };
}

router.post('/', async (req, res) => {
  try {
    const { text, source = 'auto', target } = req.body || {};

    // --- Validation ---
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Field "text" is required.' });
    }
    if (!target || typeof target !== 'string') {
      return res.status(400).json({ success: false, error: 'Field "target" (language code) is required.' });
    }
    if (source === target) {
      return res.status(400).json({
        success: false,
        error: 'Source and target languages must be different.'
      });
    }
    if (text.length > MAX_CHARS) {
      return res.status(400).json({
        success: false,
        error: `Text is too long. Please keep it under ${MAX_CHARS} characters per request.`
      });
    }

    let result;
    if (USE_GOOGLE && GOOGLE_KEY) {
      result = await translateWithGoogle(text, source, target);
    } else {
      result = await translateWithMyMemory(text, source, target);
    }

    if (!result.translatedText) {
      throw new Error('No translation returned by provider.');
    }

    return res.json({
      success: true,
      originalText: text,
      translatedText: result.translatedText,
      source,
      target,
      provider: USE_GOOGLE && GOOGLE_KEY ? 'google' : 'mymemory'
    });
  } catch (err) {
    const providerMessage = err.response?.data?.error?.message || err.message || 'Translation failed';
    console.error('Translate error:', providerMessage);
    return res.status(502).json({
      success: false,
      error: `Translation failed: ${providerMessage}`
    });
  }
});

module.exports = router;
