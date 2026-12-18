"use strict";

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;

// ---- Settings you can change ----
const ROUND_SIZE = 10;
const PASS_MARK = 7;            // correct answers needed to earn points
const POINTS_PER_ROUND = 2;     // points awarded for a passed round
const MAX_ROUNDS_PER_DAY = 5;   // per user, UTC day
const QUESTION_SECONDS = 10;
const GRACE_MS = 3000;          // network allowance on top of the timer
const MIN_ROUND_MS = 15000;     // a real round cannot finish faster than this

function requireAuth(req) {
  if (!req.auth) throw new HttpsError("unauthenticated", "Please log in first.");
  return req.auth.uid;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Starts a round. Correct answers are never sent to the browser.
exports.startRound = onCall(async (req) => {
  const uid = requireAuth(req);
  const today = new Date().toISOString().slice(0, 10);
  const userRef = db.doc(`users/${uid}`);

  const bank = await db.collection("questions").get();
  if (bank.size < ROUND_SIZE) {
    throw new HttpsError("failed-precondition", "Question bank is not ready.");
  }
  const picked = shuffle(bank.docs).slice(0, ROUND_SIZE);

  return db.runTransaction(async (t) => {
    const u = (await t.get(userRef)).data() || {};
    const roundsToday = u.lastRoundDate === today ? (u.roundsToday || 0) : 0;
    if (roundsToday >= MAX_ROUNDS_PER_DAY) {
      throw new HttpsError("resource-exhausted", "Daily round limit reached. Come back tomorrow!");
    }

    const roundRef = db.collection("rounds").doc();
    const now = Date.now();
    t.set(roundRef, {
      uid,
      qids: picked.map((d) => d.id),
      answers: {},
      finished: false,
      startedAtMs: now,
      lastAtMs: now,
    });
    t.set(userRef, { lastRoundDate: today, roundsToday: roundsToday + 1 }, { merge: true });

    return {
      roundId: roundRef.id,
      seconds: QUESTION_SECONDS,
      questions: picked.map((d) => ({
        id: d.id,
        question: d.data().question,
        options: shuffle(d.data().options),
      })),
    };
  });
});

// Checks one answer on the server.
exports.submitAnswer = onCall(async (req) => {
  const uid = requireAuth(req);
  const { roundId, qid, choice } = req.data || {};
  if (typeof roundId !== "string" || typeof qid !== "string") {
    throw new HttpsError("invalid-argument", "Bad request.");
  }

  const roundRef = db.doc(`rounds/${roundId}`);
  const correctAnswer = (await db.doc(`questions/${qid}`).get()).data()?.answer;
  if (!correctAnswer) throw new HttpsError("not-found", "Question not found.");

  return db.runTransaction(async (t) => {
    const round = (await t.get(roundRef)).data();
    if (!round || round.uid !== uid || round.finished || !round.qids.includes(qid)) {
      throw new HttpsError("failed-precondition", "Invalid round.");
    }
    if (round.answers[qid] !== undefined) {
      throw new HttpsError("already-exists", "Already answered.");
    }

    const now = Date.now();
    const inTime = now - round.lastAtMs <= QUESTION_SECONDS * 1000 + GRACE_MS;
    const correct = inTime && typeof choice === "string" && choice === correctAnswer;

    t.update(roundRef, {
      [`answers.${qid}`]: { choice: typeof choice === "string" ? choice : null, correct },
      lastAtMs: now,
    });
    return { correct, correctAnswer, timedOut: !inTime };
  });
});

// Ends the round and awards points on the server.
exports.finishRound = onCall(async (req) => {
  const uid = requireAuth(req);
  const { roundId } = req.data || {};
  if (typeof roundId !== "string") throw new HttpsError("invalid-argument", "Bad request.");

  const roundRef = db.doc(`rounds/${roundId}`);
  const userRef = db.doc(`users/${uid}`);
  const boardRef = db.doc(`leaderboard/${uid}`);
  const name = String(req.auth.token.name || "Learner " + uid.substring(0, 5)).substring(0, 30);

  return db.runTransaction(async (t) => {
    const round = (await t.get(roundRef)).data();
    const user = (await t.get(userRef)).data() || {};
    if (!round || round.uid !== uid || round.finished) {
      throw new HttpsError("failed-precondition", "Invalid round.");
    }

    const correctCount = Object.values(round.answers).filter((a) => a.correct).length;
    const tooFast = Date.now() - round.startedAtMs < MIN_ROUND_MS;
    const earned = !tooFast && correctCount >= PASS_MARK ? POINTS_PER_ROUND : 0;
    const total = (user.points || 0) + earned;

    t.update(roundRef, { finished: true, correctCount, earned });
    t.set(userRef, { points: total }, { merge: true });
    t.set(boardRef, { name, points: total, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

    return { correctCount, earned, total, passMark: PASS_MARK, roundSize: ROUND_SIZE };
  });
});
