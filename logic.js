// パチンコ行く前の心のチェック：質問の定義と判定（画面に依存しない純粋な部分）
// FXダッシュボードの「心のチェック」と同じルールで判定する。
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MindCheck = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function opt(level, label) {
    return { level: level, label: label };
  }

  var QUESTIONS = [
    {
      id: 'time',
      text: '使える時間は？',
      options: [opt('green', '打ちたいだけある'), opt('yellow', '少しだけ'), opt('red', '本当はやることがある')]
    },
    {
      id: 'work',
      text: '仕事や予定に響かない？',
      options: [opt('green', '響かない'), opt('yellow', '少し響く'), opt('red', '響く（明日早い・仕事中など）')]
    },
    {
      id: 'money',
      text: '使うお金は？',
      options: [opt('green', '遊び用のお金'), opt('yellow', '生活費から少し'), opt('red', '生活費・借りたお金')]
    },
    {
      id: 'debt',
      text: '借金は？',
      options: [opt('green', 'ない'), opt('yellow', 'あるけど返済は計画通り'), opt('red', '返済が苦しい')]
    },
    {
      id: 'reason',
      text: '行きたい理由は？',
      options: [opt('green', '打ちたい台がある・純粋に楽しみ'), opt('yellow', '暇・なんとなく'), opt('red', '取り返したい・ストレス発散')]
    },
    {
      id: 'revenge',
      text: '取り返したい負けはある？',
      options: [opt('green', 'ない'), opt('yellow', '少し気になる'), opt('red', 'ある')]
    },
    {
      id: 'mood',
      text: '今の気分・体調は？',
      options: [opt('green', '普通'), opt('yellow', '疲れてる'), opt('red', 'イライラ・落ち込んでる・お酒が入ってる')]
    },
    {
      id: 'secret',
      text: '行くこと、誰かに隠す？',
      options: [opt('green', '隠さない'), opt('yellow', 'わざわざ言わない'), opt('red', '隠す')]
    }
  ];

  var LEVEL_MARK = { green: '🟢', yellow: '🟡', red: '🔴' };

  var VERDICTS = {
    go: { key: 'go', label: '行ってOK', message: '今日は楽しんでおいで。使う額と帰る時間は、先に決めてから。' },
    watch: { key: 'watch', label: '今日は様子見', message: '気になるところが2つ以上。今日は行かずに、また今度。' },
    stop: { key: 'stop', label: '今日はやめとこ', message: '🔴があります。今日は行かない日。行きたい気持ちを、ここで一回止めよう。' }
  };

  function findQuestion(id) {
    for (var i = 0; i < QUESTIONS.length; i++) {
      if (QUESTIONS[i].id === id) return QUESTIONS[i];
    }
    return null;
  }

  // 回答（選んだ選択肢の文言）の色。該当なしは null
  function levelOf(question, answer) {
    for (var i = 0; i < question.options.length; i++) {
      if (question.options[i].label === answer) return question.options[i].level;
    }
    return null;
  }

  // 🔴が1つでも → やめとこ／🟡が2つ以上 → 様子見／それ以外 → 行ってOK
  function verdict(answers) {
    var flags = [];
    var reds = 0;
    var yellows = 0;
    QUESTIONS.forEach(function (q) {
      var level = levelOf(q, answers[q.id]);
      if (level === 'red') reds += 1;
      if (level === 'yellow') yellows += 1;
      if (level === 'red' || level === 'yellow') {
        flags.push({ id: q.id, text: q.text, answer: answers[q.id], level: level });
      }
    });
    var key = reds > 0 ? 'stop' : yellows >= 2 ? 'watch' : 'go';
    return { key: key, label: VERDICTS[key].label, message: VERDICTS[key].message, flags: flags };
  }

  return {
    QUESTIONS: QUESTIONS,
    LEVEL_MARK: LEVEL_MARK,
    VERDICTS: VERDICTS,
    findQuestion: findQuestion,
    levelOf: levelOf,
    verdict: verdict
  };
});
