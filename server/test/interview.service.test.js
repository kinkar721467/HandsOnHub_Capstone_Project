import test from "node:test";
import assert from "node:assert/strict";
import { averageScore, validateEvaluation } from "../src/services/interview.service.js";
test("average ignores unanswered questions",()=>assert.equal(averageScore([{score:80},{score:61},{}]),71));
test("no answers have no score",()=>assert.equal(averageScore([{}]),null));
test("valid evaluation",()=>assert.equal(validateEvaluation({score:75,feedback:"Good",improvement:"Add detail",question:"Why?"},true).score,75));
test("invalid score rejected",()=>assert.throws(()=>validateEvaluation({score:101,feedback:"x",improvement:"y",question:"z"},true)));
test("missing next question rejected",()=>assert.throws(()=>validateEvaluation({score:50,feedback:"x",improvement:"y"},true)));
test("last answer needs no question",()=>assert.equal(validateEvaluation({score:50,feedback:"x",improvement:"y"},false).question,""));
