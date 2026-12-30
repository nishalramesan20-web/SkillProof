import assert from 'node:assert/strict';
import {aiAvailable,aiProvider,answerStudent} from '../student-assistant.mjs';

const originalFetch=globalThis.fetch;
const previousKey=process.env.OPENAI_API_KEY;
const previousModel=process.env.OPENAI_MODEL;
try {
  delete process.env.OPENAI_API_KEY;
  assert.equal(aiAvailable(),false);
  await assert.rejects(()=>answerStudent([{role:'user',content:'Hello'}]),/not connected/);
  process.env.OPENAI_API_KEY='test-key-not-real';
  delete process.env.OPENAI_MODEL;
  assert.equal(aiProvider(),'OpenAI');
  globalThis.fetch=async (url,options)=>{
    assert.equal(url,'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization,'Bearer test-key-not-real');
    const payload=JSON.parse(options.body);
    assert.equal(payload.model,'gpt-5.4-mini');
    assert.equal(payload.store,false);
    assert.equal(payload.tools[0].type,'web_search');
    return Response.json({output:[{type:'message',content:[{type:'output_text',text:'A stack uses LIFO.',annotations:[{type:'url_citation',title:'Reference',url:'https://example.org/'}]}]}]});
  };
  const answer=await answerStudent([{role:'user',content:'What is a stack?'}]);
  assert.equal(answer.mode,'GPT');assert.match(answer.text,/LIFO/);assert.equal(answer.sources[0].url,'https://example.org/');
  globalThis.fetch=async()=>new Response('',{status:401});
  await assert.rejects(()=>answerStudent([{role:'user',content:'Hello'}]),/key was rejected/);
  globalThis.fetch=async()=>new Response('',{status:429});
  await assert.rejects(()=>answerStudent([{role:'user',content:'Hello'}]),/limit reached/);
  console.log('PASS: online AI request, citations and error handling (mock API)');
} finally {
  globalThis.fetch=originalFetch;
  if(previousKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=previousKey;
  if(previousModel===undefined)delete process.env.OPENAI_MODEL;else process.env.OPENAI_MODEL=previousModel;
}
