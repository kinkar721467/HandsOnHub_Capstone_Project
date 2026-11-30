import test from "node:test";
import assert from "node:assert/strict";
import { averageScore, validateEvaluation, firstQuestion, evaluateAnswer, validateSpeechMetrics } from "../src/services/interview.service.js";
test("average ignores unanswered questions",()=>assert.equal(averageScore([{score:80},{score:61},{}]),71));
test("no answers have no score",()=>assert.equal(averageScore([{}]),null));
test("valid evaluation",()=>assert.equal(validateEvaluation({score:75,feedback:"Good",improvement:"Add detail",question:"Why?"},true).score,75));
test("invalid score rejected",()=>assert.throws(()=>validateEvaluation({score:101,feedback:"x",improvement:"y",question:"z"},true)));
test("missing next question rejected",()=>assert.throws(()=>validateEvaluation({score:50,feedback:"x",improvement:"y"},true)));
test("last answer needs no question",()=>assert.equal(validateEvaluation({score:50,feedback:"x",improvement:"y"},false).question,""));

test("Groq request uses server key, configured model and structured output", async t => {
  const originalKey = process.env.GROQ_API_KEY;
  const originalModel = process.env.GROQ_INTERVIEW_MODEL;
  process.env.GROQ_API_KEY = "test-key";
  process.env.GROQ_INTERVIEW_MODEL = "openai/gpt-oss-20b";
  t.after(() => {
    if (originalKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.GROQ_INTERVIEW_MODEL; else process.env.GROQ_INTERVIEW_MODEL = originalModel;
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer test-key");
    const body = JSON.parse(options.body);
    assert.equal(body.model, "openai/gpt-oss-20b");
    assert.equal(body.response_format.json_schema.strict, true);
    const result = body.response_format.json_schema.name === "interview_question"
      ? { question: "What is a REST API?" }
      : { score: 80, feedback: "Correct", improvement: "Add an example", question: "How do you handle errors?" };
    return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(result) } }] }) };
  });
  const question = await firstQuestion({type:"technical",difficulty:"easy",company:""});
  assert.equal(question, "What is a REST API?");
  const result = await evaluateAnswer({type:"technical",difficulty:"easy",company:"",turns:[{question,answer:""}]}, "An HTTP interface");
  assert.equal(result.score, 80);
  assert.equal(result.question, "How do you handle errors?");
});

test("speech rate is calculated from recording duration and words",()=>{
  assert.deepEqual(validateSpeechMetrics({durationSeconds:30,wordCount:60},"voice"),{durationSeconds:30,wordCount:60,wordsPerMinute:120});
});
test("speech metrics are optional and rejected for text mode",()=>{
  assert.equal(validateSpeechMetrics(undefined,"text"),undefined);
  assert.throws(()=>validateSpeechMetrics({durationSeconds:30,wordCount:60},"text"));
});
test("speech metrics reject invalid ranges",()=>{
  assert.throws(()=>validateSpeechMetrics({durationSeconds:0,wordCount:20},"video"));
  assert.throws(()=>validateSpeechMetrics({durationSeconds:121,wordCount:20},"video"));
  assert.throws(()=>validateSpeechMetrics({durationSeconds:20,wordCount:0},"video"));
});
