import crypto from "crypto";
import StringData from "../models/StringModel.js";

/* Helpers */
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

const analyze = (value) => {
  const length = value.length;
  const lower = value.toLowerCase();
  const is_palindrome = lower === lower.split("").reverse().join("");
  const unique_characters = new Set(value).size;
  const word_count = value.trim() === "" ? 0 : value.trim().split(/\s+/).length;
  const sha256_hash = sha256(value);

  const character_frequency_map = {};
  for (const ch of value) character_frequency_map[ch] = (character_frequency_map[ch] || 0) + 1;

  return {
    length,
    is_palindrome,
    unique_characters,
    word_count,
    sha256_hash,
    character_frequency_map,
  };
};

/* POST /strings */
export const createString = async (req, res) => {
  try {
    const { value } = req.body;
    if (value === undefined) return res.status(400).json({ error: 'Missing "value" field' });
    if (typeof value !== "string") return res.status(422).json({ error: '"value" must be a string' });

    const props = analyze(value);
    const existing = await StringData.findOne({ id: props.sha256_hash });
    if (existing) return res.status(409).json({ error: "String already exists in the system" });

    const doc = await StringData.create({
      id: props.sha256_hash,
      value,
      properties: props,
      created_at: new Date().toISOString(),
    });

    // Response must match spec: id, value, properties, created_at
    return res.status(201).json({
      id: doc.id,
      value: doc.value,
      properties: doc.properties,
      created_at: doc.created_at,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

/* GET /strings/:string_value */
export const getString = async (req, res) => {
  try {
    const rawValue = req.params.string_value;
    if (!rawValue) return res.status(400).json({ error: "Missing string parameter" });

    const hash = sha256(rawValue);
    const doc = await StringData.findOne({ id: hash });
    if (!doc) return res.status(404).json({ error: "String not found" });

    return res.status(200).json({
      id: doc.id,
      value: doc.value,
      properties: doc.properties,
      created_at: doc.created_at,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

/* GET /strings (with filters) */
export const getAllStrings = async (req, res) => {
  try {
    const {
      is_palindrome, min_length, max_length, word_count, contains_character,
    } = req.query;

    const filters = {};

    // Validate and apply is_palindrome
    if (is_palindrome !== undefined) {
      if (is_palindrome !== "true" && is_palindrome !== "false") {
        return res.status(400).json({ error: "is_palindrome must be true or false" });
      }
      filters["properties.is_palindrome"] = is_palindrome === "true";
    }

    // numeric filters
    if (min_length !== undefined) {
      const n = Number(min_length);
      if (!Number.isInteger(n) || n < 0) return res.status(400).json({ error: "min_length must be a non-negative integer" });
      filters["properties.length"] = { ...(filters["properties.length"] || {}), $gte: n };
    }
    if (max_length !== undefined) {
      const n = Number(max_length);
      if (!Number.isInteger(n) || n < 0) return res.status(400).json({ error: "max_length must be a non-negative integer" });
      filters["properties.length"] = { ...(filters["properties.length"] || {}), $lte: n };
    }
    if (word_count !== undefined) {
      const n = Number(word_count);
      if (!Number.isInteger(n) || n < 0) return res.status(400).json({ error: "word_count must be a non-negative integer" });
      filters["properties.word_count"] = n;
    }

    if (contains_character !== undefined) {
      if (typeof contains_character !== "string" || contains_character.length === 0) {
        return res.status(400).json({ error: "contains_character must be a non-empty string" });
      }
      // treat as single char search (but allow string)
      filters.value = { $regex: contains_character, $options: "i" };
    }

    const data = await StringData.find(filters).sort({ created_at: -1 });

    return res.status(200).json({
      data: data.map((d) => ({
        id: d.id,
        value: d.value,
        properties: d.properties,
        created_at: d.created_at,
      })),
      count: data.length,
      filters_applied: req.query,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

/* Natural language filter parser (simple heuristics) */
/* GET /strings/filter-by-natural-language?query=... */
export const naturalLanguageFilter = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ error: "Missing query parameter" });

    const q = query.toLowerCase();
    const parsed = {};
    // simple patterns:
    if (q.includes("palindromic") || q.includes("palindromic strings") || q.includes("palindromic string") || q.includes("palindromic strings")) {
      parsed["properties.is_palindrome"] = true;
    }
    if (q.includes("single word") || q.includes("one word") || q.includes("single-word")) {
      parsed["properties.word_count"] = 1;
    }
    // longer than N => min_length = N+?
    const longerMatch = q.match(/longer than (\d+)/);
    if (longerMatch) {
      const n = parseInt(longerMatch[1], 10);
      parsed["properties.length"] = { $gt: n };
    }
    // "strings longer than 10 characters" mapped as min_length = 11 in spec example; here we parse >n
    const containsLetter = q.match(/contain(?:ing)? the letter ([a-z])/); // e.g. "containing the letter z"
    if (containsLetter) {
      parsed.value = { $regex: containsLetter[1], $options: "i" };
    } else {
      const containsFirstVowel = q.match(/contain.*first vowel/);
      if (containsFirstVowel) {
        parsed.value = { $regex: "[aeiou]", $options: "i" };
      }
      const containsChar = q.match(/containing the letter (\w)/);
      if (containsChar) parsed.value = { $regex: containsChar[1], $options: "i" };
    }

    if (Object.keys(parsed).length === 0) {
      return res.status(400).json({ error: "Unable to parse natural language query" });
    }

    // check for conflicting filters: e.g., parsed.is_palindrome === true and parsed.properties.is_palindrome === false
    // (simple conflict detection: if both eq and not eq present)
    // For this simple parser conflicts are unlikely, but implement detection: if length filter is object and word_count exact mismatch etc.
    // Example: if parsed has both properties.word_count and properties.word_count contradictory - handle (not expected here)
    // If conflict -> 422
    // (Keep simple — no contradictions produced by our heuristics)

    const data = await StringData.find(parsed).sort({ created_at: -1 });

    return res.status(200).json({
      data: data.map((d) => ({
        id: d.id,
        value: d.value,
        properties: d.properties,
        created_at: d.created_at,
      })),
      count: data.length,
      interpreted_query: {
        original: query,
        parsed_filters: parsed,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

/* DELETE /strings/:string_value */
export const deleteString = async (req, res) => {
  try {
    const rawValue = req.params.string_value;
    if (!rawValue) return res.status(400).json({ error: "Missing string parameter" });

    const hash = sha256(rawValue);
    const deleted = await StringData.findOneAndDelete({ id: hash });
    if (!deleted) return res.status(404).json({ error: "String not found" });

    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};
