// SPDX-License-Identifier: AGPL-3.0-or-later
import {isDeepStrictEqual} from 'node:util';
import {cardReadingContext} from './cardReading';

type Json = Record<string, any>;
const record = (value: unknown): value is Json => value !== null && typeof value === 'object' && !Array.isArray(value);
export const MODEL_RESULT_VERSION = 'NS_MINDMAP_SINGLE_RESULT_0128';

/** Model-facing presentation only; run AFTER native checks and reference observers.
 * Full native results must remain available to internal read/write guards.
 * Return one JSON string, rather than serializing content and structuredContent
 * copies of the same result. Never truncate the map or alter the source file.
 */
export function modelResult(name: string, result: Json): Json | string {
  if (!['mindmap_read','deck_read_card'].includes(name) || result.isError) return result;
  const data = result.structuredContent;
  if (!record(data)) return result;
  if(name==='mindmap_read'&&(data.format !== 'kityminder-json' || data.versionVerified !== true || !record(data.mindmap))) return result;
  if(name==='deck_read_card'&&(!record(data.card)||typeof data.version!=='string'||!/^[a-f0-9]{64}$/.test(data.version)||!record(data.cardPosition)))return result;
  if (!Array.isArray(result.content) || result.content.some((block: Json) => !record(block) || block.type !== 'text' || typeof block.text !== 'string')) return result;

  // Remove raw JSON only when it is exactly the same data as the retained map.
  const output = {...data};
  if (name==='mindmap_read'&&typeof data.text === 'string') {
    try { if (!isDeepStrictEqual(JSON.parse(data.text), data.mindmap)) return result; }
    catch { return result; }
    delete output.text;
  }

  // Preserve text that is not merely a serialization of structured fields.
  const additionalContent: string[] = [];
  for (const block of result.content) {
    let parsed: unknown;
    try { parsed = JSON.parse(block.text); } catch { additionalContent.push(block.text); continue; }
    const duplicate = record(parsed) && Object.keys(parsed).every(key => Object.hasOwn(data, key) && isDeepStrictEqual(parsed[key], data[key]));
    if (!duplicate) additionalContent.push(block.text);
  }
  const reading=name==='deck_read_card'&&!Object.hasOwn(data,'cardReading')?cardReadingContext(data):undefined;
  const presented=reading?{cardReading:reading,...output}:output;
  return JSON.stringify(additionalContent.length ? {result: presented, additionalContent} : presented);
}
