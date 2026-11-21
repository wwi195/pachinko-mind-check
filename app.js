// パチンコ行く前の心のチェック：画面（スタート → 1問ずつ → 気持ちを一言 → 判定）
// 記録はしない。答えはこのページの中だけで使い、どこにも送らない。
(function () {
  'use strict';

  var M = window.MindCheck;
  var app = document.getElementById('app');
  var TOTAL = M.QUESTIONS.length + 1; // +1 = 気持ちを一言で

  var state;

  function reset() {
    state = { step: 'start', index: 0, answers: {}, feeling: '', verdict: null };
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'onClick') node.addEventListener('click', attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function button(cls, text, onClick) {
    return el('button', { type: 'button', 'class': cls, text: text, onClick: onClick });
  }

  function progress(current) {
    return el('div', { 'class': 'progress' }, [
      el('p', { 'class': 'progress-text', text: current + ' / ' + TOTAL }),
      el('div', { 'class': 'progress-bar' }, [
        el('div', { 'class': 'progress-fill', style: 'width:' + Math.round((current / TOTAL) * 100) + '%' })
      ])
    ]);
  }

  function backButton(onClick) {
    return button('nav-back', '← 戻る', onClick);
  }

  function renderStart() {
    return [
      el('div', { 'class': 'intro' }, [
        el('p', { 'class': 'intro-lead', text: '行きたい気持ちは、誰にでもある。' }),
        el('p', { 'class': 'intro-text', text: 'でも、時間・仕事・お金・借金…行けない理由も、みんなある。' }),
        el('p', { 'class': 'intro-text', text: '行く前に、8つの質問で自分に聞いてみよう。' }),
        el('p', { 'class': 'intro-note', text: '答えはどこにも送られません。' })
      ]),
      button('primary', 'はじめる', function () {
        state.step = 'question';
        state.index = 0;
        render();
      })
    ];
  }

  function renderQuestion() {
    var q = M.QUESTIONS[state.index];
    var choices = el('div', { 'class': 'choices' }, q.options.map(function (o) {
      var selected = state.answers[q.id] === o.label;
      return button('choice' + (selected ? ' selected' : ''), M.LEVEL_MARK[o.level] + ' ' + o.label, function () {
        state.answers[q.id] = o.label;
        if (state.index < M.QUESTIONS.length - 1) {
          state.index += 1;
        } else {
          state.step = 'feeling';
        }
        render();
      });
    }));
    return [
      progress(state.index + 1),
      el('h1', { 'class': 'question', text: q.text }),
      choices,
      backButton(function () {
        if (state.index > 0) {
          state.index -= 1;
        } else {
          state.step = 'start';
        }
        render();
      })
    ];
  }

  function renderFeeling() {
    var input = el('textarea', { 'class': 'text', rows: '3', placeholder: '例：給料日だし、ちょっとだけ行きたい' });
    input.value = state.feeling;
    var next = button('primary', '判定を見る', function () {
      state.feeling = input.value.trim();
      state.verdict = M.verdict(state.answers);
      state.step = 'verdict';
      render();
    });
    function sync() { next.disabled = input.value.trim() === ''; }
    input.addEventListener('input', sync);
    sync();
    setTimeout(function () { input.focus(); }, 0);
    return [
      progress(TOTAL),
      el('h1', { 'class': 'question', text: '今の気持ちを、一言で' }),
      input,
      next,
      backButton(function () {
        state.feeling = input.value;
        state.index = M.QUESTIONS.length - 1;
        state.step = 'question';
        render();
      })
    ];
  }

  function renderVerdict() {
    var v = state.verdict;
    var flags = v.flags.length === 0 ? null : el('div', { 'class': 'flags' }, [
      el('p', { 'class': 'section-label', text: '引っかかったところ' }),
      el('ul', { 'class': 'flag-list' }, v.flags.map(function (f) {
        return el('li', { 'class': 'flag flag-' + f.level }, [
          el('span', { 'class': 'flag-q', text: M.LEVEL_MARK[f.level] + ' ' + f.text }),
          el('span', { 'class': 'flag-a', text: f.answer })
        ]);
      }))
    ]);
    return [
      el('div', { 'class': 'verdict verdict-' + v.key }, [
        el('p', { 'class': 'verdict-label', text: v.label }),
        el('p', { 'class': 'verdict-message', text: v.message })
      ]),
      flags,
      el('div', { 'class': 'feeling' }, [
        el('p', { 'class': 'section-label', text: 'さっきの自分の気持ち' }),
        el('p', { 'class': 'feeling-text', text: '「' + state.feeling + '」' })
      ]),
      button('secondary', 'もう一度やる', function () {
        reset();
        render();
      })
    ];
  }

  function render() {
    var parts;
    switch (state.step) {
      case 'question': parts = renderQuestion(); break;
      case 'feeling': parts = renderFeeling(); break;
      case 'verdict': parts = renderVerdict(); break;
      default: parts = renderStart();
    }
    app.innerHTML = '';
    parts.forEach(function (p) { if (p) app.appendChild(p); });
    window.scrollTo(0, 0);
  }

  reset();
  render();
})();
