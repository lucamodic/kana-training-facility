import { withSupabase } from 'npm:@supabase/server@^1'

const MODEL = Deno.env.get('OPENAI_MODEL') || 'gpt-6-luna'
const OCR_PROMPT = `You are a meticulous Japanese manga text transcription specialist. Inspect the ENTIRE page, including small and faint writing. Read systematically from the top-right to bottom-left in Japanese manga reading order, checking each panel, every speech bubble, narration box, aside, and standalone line of spoken dialogue. Do a second careful visual scan before finalizing to ensure no text balloon was accidentally skipped. Transcribe all legible Japanese printed text EXACTLY as drawn, respecting kanji, kana, punctuation and line breaks when meaningful. A separate bubble must become a separate segment even if it is very short, and a multi-line bubble remains a single segment. Never add a separate segment that simply concatenates two or more already transcribed speech bubbles. Consider tiny peripheral bubbles as well as prominent ones. Do not omit a readable bubble merely because it is short, looks unimportant, or overlaps a drawing. Furigana can help identify words but must not be transcribed independently. Ignore decorative sound effects unless unmistakably spoken. Do not translate, romanize, infer obscured characters or generate images. For EACH transcribed bubble, provide a tight approximate bounding rectangle covering the actual written text: [top,left,bottom,right], measured against the entire image and normalized to integer coordinates 0..1000. Top and bottom refer to vertical location; left and right to horizontal location. This is required whenever the text is visibly localized, including tiny balloons and vertical lines. Example for a bubble in the upper right: {"japanese":"こんにちは","bbox":[90,690,230,920]}. Use bbox:null ONLY if the text position is genuinely impossible to determine. Return only a JSON object: {"segments":[{"japanese":"exact text","bbox":[90,690,230,920]}]}. If absolutely no text is readable return {"segments":[]}. Never fabricate text to increase the segment count.`
const OCR_REVIEW_PROMPT = `You are a second-pass Japanese manga OCR auditor. You will be shown an image and a JSON list of dialogues that the first pass already transcribed. Your ONLY task is to find legible text bubbles, narration or spoken dialogue which are genuinely ABSENT from that list. Scan every panel and edge of the entire image, including small vertical text. Compare visually with the existing transcriptions and do NOT repeat an existing bubble, do NOT propose mere punctuation variants, do NOT infer unreadable words, and do NOT invent additional dialogue. Return a JSON object ONLY, with missing bubbles as {"segments":[{"japanese":"exact missing Japanese text","bbox":null}]}. If nothing was missed return {"segments":[]}. For each genuinely missing bubble, return its tight bounding rectangle as [top,left,bottom,right] with integers 0..1000 relative to the entire image. Use null only if the location cannot be estimated.`
const OCR_LOCATE_PROMPT = `You locate already-transcribed Japanese manga text on an image. You will receive a numbered list of exact transcriptions from this same page. For EVERY supplied entry, find that text visually and return its tight bounding rectangle as [top,left,bottom,right], using integer coordinates 0..1000 relative to the entire image. Preserve each index exactly. Do not transcribe new text, translate, merge entries or omit entries. Return JSON only: {"segments":[{"index":0,"bbox":[90,690,230,920]}]}. Use bbox:null only when that specific text truly cannot be located.`
const EXPLAIN_PROMPT = `You are a careful Japanese reading tutor. You will receive an array of numbered manga dialogue transcriptions, not an image. For EACH entry, return exactly the same index and explain ONLY its given Japanese text. Provide: complete hiragana/katakana reading, Hepburn romaji, a natural English sentence translation, up to 12 useful vocabulary/particle entries with surface form, kana reading, romaji and English meaning, and up to 12 kanji with core English meaning, contextual reading where linguistically separable, and a brief note. For irregular jukujikun, do not invent per-kanji phonetics: use "part of whole word". Japanese proper names can be ambiguous: avoid unjustified certainty. Do not alter the supplied dialogue or invent missing words. Preserve indices. Return JSON only: {"segments":[{"index":0,"reading":"...","romaji":"...","english":"...","words":[{"surface":"...","reading":"...","romaji":"...","meaning":"..."}],"kanji":[{"character":"...","meaning":"...","reading_here":"...","note":"..."}]}]}.`

const str = (value: unknown, max = 700) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const object = (value: unknown): Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {}
const list = (value: unknown): unknown[] => Array.isArray(value) ? value : []
const errorResponse = (error: string, status = 502) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

function normalizeWords(value: unknown) {
  return list(value).slice(0, 20).map(row => {
    const item = object(row)
    return { surface: str(item.surface, 80), reading: str(item.reading, 120), romaji: str(item.romaji, 120), meaning: str(item.meaning, 240) }
  }).filter(item => item.surface)
}

function normalizeKanji(value: unknown) {
  return list(value).slice(0, 20).map(row => {
    const item = object(row)
    return { character: str(item.character, 4), meaning: str(item.meaning, 200), reading_here: str(item.reading_here, 100), note: str(item.note, 200) }
  }).filter(item => item.character)
}

function normalizeExplanation(value: unknown) {
  const row = object(value)
  return {
    reading: str(row.reading, 500),
    romaji: str(row.romaji, 650),
    english: str(row.english, 850),
    words: normalizeWords(row.words),
    kanji: normalizeKanji(row.kanji)
  }
}

function normalizeOCRSegments(value: unknown) {
  return list(object(value).segments).slice(0, 55).map(row => {
    const raw = object(row)
    const b = list(raw.bbox).map(Number)
    const bbox = b.length === 4 && b.every(n => Number.isFinite(n) && n >= 0 && n <= 1000) && b[2] > b[0] && b[3] > b[1] ? b : null
    return { japanese: str(raw.japanese, 500), reading: '', romaji: '', english: '', words: [], kanji: [], bbox }
  }).filter(row => row.japanese)
}

function textKey(value: string) {
  return value.normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu, '')
}

function sameRegion(a: {bbox: number[] | null}, b: {bbox: number[] | null}) {
  if (!a.bbox || !b.bbox) return true
  const first = a.bbox
  const second = b.bbox
  const intersection = Math.max(0, Math.min(first[2],second[2])-Math.max(first[0],second[0])) * Math.max(0,Math.min(first[3],second[3])-Math.max(first[1],second[1]))
  const firstArea = (first[2]-first[0])*(first[3]-first[1])
  const secondArea = (second[2]-second[0])*(second[3]-second[1])
  return firstArea > 0 && secondArea > 0 && intersection / Math.min(firstArea,secondArea) > .45
}

type OCRItem = ReturnType<typeof normalizeOCRSegments>[number]

function isComposite(item: OCRItem, all: OCRItem[]) {
  const full = textKey(item.japanese)
  if (full.length < 8) return false
  const parts = all.filter(other => other !== item).map(other => ({other, text:textKey(other.japanese)}))
    .filter(part => part.text.length >= 2 && part.text.length < full.length && full.includes(part.text))
  function search(offset: number, used: Set<number>, count: number, locationMatched: boolean): boolean {
    if (offset === full.length) return count >= 2 && locationMatched
    for (let i=0; i<parts.length; i++) {
      const part = parts[i]
      if (used.has(i) || !full.startsWith(part.text, offset)) continue
      const match = locationMatched || sameRegion(item,part.other)
      used.add(i)
      if (search(offset+part.text.length, used, count+1, match)) return true
      used.delete(i)
    }
    return false
  }
  return search(0, new Set(), 0, false)
}

function dedupeOCR(items: OCRItem[]) {
  const singles = items.filter(item => !isComposite(item, items))
  const kept: OCRItem[] = []
  for (const item of singles) {
    const key = textKey(item.japanese)
    const duplicate = kept.findIndex(other => textKey(other.japanese) === key &&
      (key.length >= 6 || (other.bbox !== null && item.bbox !== null)) && sameRegion(other,item))
    if (duplicate < 0) kept.push(item)
    else if (!kept[duplicate].bbox && item.bbox) kept[duplicate] = item
  }
  return kept
}

class OpenAIFailure extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function callOpenAI(key: string, stage: 'ocr' | 'ocr-review' | 'ocr-locate' | 'explain', content: unknown[]) {
  const requestBody = {
    model: stage === 'explain' ? MODEL : (Deno.env.get('OPENAI_OCR_MODEL') || MODEL),
    store: false,
    reasoning: { effort: 'low' },
    max_output_tokens: stage === 'explain' ? 8192 : 4096,
    instructions: stage === 'ocr' ? OCR_PROMPT : stage === 'ocr-review' ? OCR_REVIEW_PROMPT : stage === 'ocr-locate' ? OCR_LOCATE_PROMPT : EXPLAIN_PROMPT,
    input: [{ role: 'user', content }],
    text: { format: { type: 'json_object' } }
  }

  let response: Response
  try {
    response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(stage === 'explain' ? 60000 : 45000),
      body: JSON.stringify(requestBody)
    })
  } catch (error) {
    console.warn('ktf-manga: OpenAI network error', JSON.stringify({ stage, detail: String(error).slice(0, 100) }))
    throw new OpenAIFailure('OpenAI did not respond. Try again later.', 504)
  }

  const body = object(await response.json().catch(() => ({})))
  if (!response.ok) {
    const details = object(body.error)
    console.warn('ktf-manga: OpenAI upstream error', JSON.stringify({ stage, model: requestBody.model, status: response.status, code: str(details.code, 80), message: str(details.message, 220) }))
    const status = response.status === 429 ? 429 : response.status >= 500 ? 503 : 502
    throw new OpenAIFailure(`OpenAI ${stage} request failed (HTTP ${response.status}).`, status)
  }

  const text = list(body.output).flatMap(item => {
    const message = object(item)
    if (message.type !== 'message') return []
    return list(message.content).map(part => {
      const entry = object(part)
      return entry.type === 'output_text' ? str(entry.text, 150000) : ''
    })
  }).join('')

  if (body.status !== 'completed' || !text) {
    const incomplete = str(object(body.incomplete_details).reason, 100)
    console.warn('ktf-manga: incomplete OpenAI response', JSON.stringify({ stage, model: requestBody.model, status: str(body.status, 80), reason: incomplete }))
    throw new OpenAIFailure('OpenAI returned an incomplete response. Try fewer dialogues or a smaller page.', 502)
  }

  try {
    return JSON.parse(text)
  } catch {
    console.warn('ktf-manga: invalid OpenAI JSON', JSON.stringify({ stage, model: requestBody.model, length: text.length }))
    throw new OpenAIFailure('OpenAI returned invalid JSON. Try again.', 502)
  }
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, ctx) => {
    if (request.method !== 'GET' && request.method !== 'POST') return errorResponse('Method not allowed', 405)

    const allowedId = str(Deno.env.get('KTF_AI_ALLOWED_USER_ID'), 128)
    const allowedEmail = str(Deno.env.get('KTF_AI_ALLOWED_EMAIL'), 320).toLowerCase()
    if (!allowedId || !allowedEmail) return errorResponse('AI access configuration missing.', 503)

    const { data: authData, error: authError } = await ctx.supabase.auth.getUser()
    if (authError || !authData.user) return errorResponse('Authentication required.', 401)

    const user = authData.user
    const isAllowed = user.id === allowedId &&
      user.id === str(ctx.userClaims?.id, 128) &&
      str(user.email, 320).toLowerCase() === allowedEmail

    if (!isAllowed) return errorResponse('AI access denied.', 403)

    if (request.method === 'GET') return Response.json({ allowed: true }, { headers: { 'Cache-Control': 'no-store' } })

    if (Number(request.headers.get('content-length') || 0) > 5_500_000) return errorResponse('Request too large', 413)
    const key = Deno.env.get('OPENAI_API_KEY')
    if (!key) return errorResponse('OPENAI_API_KEY is missing from Supabase Edge Function Secrets.', 503)

    let data: Record<string, unknown>
    try {
      const rawBody = await request.text()
      if (rawBody.length > 5_500_000) return errorResponse('Request too large', 413)
      data = object(JSON.parse(rawBody))
    } catch {
      return errorResponse('Invalid JSON', 400)
    }

    const mode = str(data.mode, 30)
    const thorough = data.thorough === true
    if (!['image', 'explain', 'text'].includes(mode)) return errorResponse('Invalid mode', 400)
    const imageData = mode === 'image' ? str(data.imageData, 5_400_000) : ''
    const text = mode === 'text' ? str(data.text, 500) : ''
    const segments = mode === 'explain' ? list(data.segments).slice(0, 12).map((raw, index) => ({ index, japanese: str(object(raw).japanese, 500) })).filter(item => item.japanese) : []

    if (mode === 'image' && (data.mimeType !== 'image/jpeg' || imageData.length < 50 || imageData.length > 5_300_000 || !/^[A-Za-z0-9+/=]+$/.test(imageData))) return errorResponse('Invalid processed JPEG image', 400)
    if (mode === 'text' && !text) return errorResponse('Japanese text required', 400)
    if (mode === 'explain' && (!segments.length || list(data.segments).length > 12)) return errorResponse('Supply 1 to 12 Japanese dialogues', 400)

    const quota = await ctx.supabase.rpc('consume_ktf_manga_quota')
    if (quota.error) return errorResponse('Daily Manga Reader request limit reached or quota setup missing. Check setup/manga-quota.sql.', 429)

    try {
      if (mode === 'image') {
        const image = { type: 'input_image', image_url: `data:image/jpeg;base64,${imageData}`, detail: 'high' }
        const output = await callOpenAI(key, 'ocr', [
          { type: 'input_text', text: 'Transcribe every legible Japanese dialogue bubble and narration in this entire manga page. Return the requested JSON object only, and double-check that no bubble was missed.' },
          image
        ])
        let results = dedupeOCR(normalizeOCRSegments(output))
        const missingLocations=results.map((row,index)=>({row,index})).filter(entry=>!entry.row.bbox)
        if(missingLocations.length){
          try{
            const located=await callOpenAI(key,'ocr-locate',[
              {type:'input_text',text:`Locate every supplied transcription on this page. Preserve indices and return only bounding rectangles.\n\nTranscriptions:\n${JSON.stringify(missingLocations.map(entry=>({index:entry.index,japanese:entry.row.japanese})))}`},
              image
            ])
            for(const raw of list(object(located).segments)){
              const entry=object(raw)
              const index=Number(entry.index)
              const box=list(entry.bbox).map(Number)
              if(Number.isInteger(index)&&results[index]&&!results[index].bbox&&box.length===4&&box.every(n=>Number.isFinite(n)&&n>=0&&n<=1000)&&box[2]>box[0]&&box[3]>box[1])results[index].bbox=box
            }
          }catch(error){
            console.warn('ktf-manga: OCR location repair skipped',String(error).slice(0,180))
          }
        }
        let addedByReview = 0
        let reviewSucceeded = false
        if (thorough) {
          try {
            const review = await callOpenAI(key, 'ocr-review', [
              { type: 'input_text', text: `Double-check the image to find ONLY missed Japanese dialogue. Here are the bubbles already transcribed; do not repeat them. Return missing bubbles as a JSON object, or {"segments":[]} when none are missing.\n\nAlready found:\n${JSON.stringify(results.map(row => ({japanese:row.japanese,bbox:row.bbox})))}` },
              image
            ])
            reviewSucceeded = true
            const merged = dedupeOCR([...results, ...normalizeOCRSegments(review)].slice(0, 55))
            addedByReview = merged.filter(candidate => !results.some(original =>
              textKey(candidate.japanese) === textKey(original.japanese) && sameRegion(candidate, original))).length
            results = merged
          } catch (error) {
            console.warn('ktf-manga: OCR review skipped',String(error).slice(0,180))
          }
        }
        return Response.json({ segments: results, stage: 'ocr', reviewed: reviewSucceeded, addedByReview }, { headers: { 'Cache-Control': 'no-store' } })
      }
      const input = mode === 'text' ? [{ index: 0, japanese: text }] : segments
      const output = await callOpenAI(key, 'explain', [{ type: 'input_text', text: `Explain this Japanese text and return the requested JSON object.\n\nInput:\n${JSON.stringify(input)}` }])
      const responses = list(object(output).segments)
      const used = new Set<number>()
      const results = input.map((source, pos) => {
        let row = responses.map(object).find(item => Number(item.index) === source.index && !used.has(source.index))
        if (!row) row = object(responses[pos])
        used.add(source.index)
        return { index: source.index, japanese: source.japanese, ...normalizeExplanation(row) }
      })
      return Response.json({ segments: results, stage: 'explain' }, { headers: { 'Cache-Control': 'no-store' } })
    } catch (error) {
      if (error instanceof OpenAIFailure) return errorResponse(error.message, error.status)
      console.error('ktf-manga: unexpected function error', String(error).slice(0, 220))
      return errorResponse('Unexpected manga analysis error', 500)
    }
  })
}
