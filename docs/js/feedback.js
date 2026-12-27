/* Feedback button and dialog. The text goes to a small relay (tools/feedback-worker.js), which opens an issue without any player account.
   Until FEEDBACK_URL is filled in, the button stays hidden, so nobody writes something that goes nowhere. */
(() => {
  const FEEDBACK_URL = 'https://wa-game-feedback.ryanmark2014.workers.dev/';
  const url = window.FEEDBACK_TEST_URL || FEEDBACK_URL, btn = $('#b-feedback'); if (!url) return; btn.parentElement.hidden = false;
  const TYPES = [['bug', 'Report bug'], ['feature', 'Request feature'], ['other', 'Other']], CATS = ['Music business accuracy', 'Game play', 'Characters', 'Overall user interface', 'LOVE IT!!', 'Other'];
  const dlg = document.createElement('dialog'); dlg.id = 'fb'; dlg.setAttribute('aria-labelledby', 'fb-h'); document.body.append(dlg);
  for (const k of ['keydown', 'keyup']) dlg.addEventListener(k, e => e.stopPropagation()); // typing must not play the mini-games
  let busy = false; dlg.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
  btn.onclick = () => {
    const at = S ? S.phase : 'title'; busy = false;
    dlg.innerHTML = `<form><h2 id="fb-h">Feedback</h2><fieldset><legend>What kind of feedback is it?</legend><div class="fb-t">${TYPES.map(([v, t]) => `<label><input type="radio" name="type" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>
      <div id="fb-more" hidden><fieldset><legend>What is it about? Pick any, or none</legend><div class="fb-c">${CATS.map(c => `<label><input type="checkbox" name="cat" value="${esc(c)}"><span>${esc(c)}</span></label>`).join('')}</div></fieldset>
      <label class="fb-d" for="fb-text">Details<textarea id="fb-text" rows="5" maxlength="3000"></textarea></label><input id="fb-web" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="fb-n">This is posted publicly on the game's GitHub page without your name, so please leave out personal details. It includes your art style, screen size and where you are in the game.</p></div>
      <p id="fb-msg" role="alert"></p><div class="row"><button class="go alt" id="fb-no" type="button">Cancel</button><button class="go" id="fb-ok" type="submit" disabled>Submit</button></div></form>`;
    const f = dlg.querySelector('form'), ok = $('#fb-ok'), no = $('#fb-no'), msg = $('#fb-msg'); no.onclick = () => dlg.close();
    f.querySelectorAll('[name=type]').forEach(r => r.onchange = () => { $('#fb-more').hidden = false; ok.disabled = false; });
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const cats = [...f.querySelectorAll('[name=cat]:checked')].map(c => c.value), text = $('#fb-text').value.trim();
      if (!cats.length && !text) { msg.textContent = 'Tick a box or write a few words first.'; $('#fb-text').focus(); return; }
      busy = true; ok.disabled = no.disabled = true; ok.textContent = 'Sending'; msg.textContent = ''; const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac.signal, body: JSON.stringify({ type: f.elements.type.value, categories: cats, details: text, website: $('#fb-web').value, context: { style, phase: at, screen: innerWidth + 'x' + innerHeight } }) });
        if (!r.ok) throw r.status; busy = false; dlg.innerHTML = '<h2 id="fb-h">Thank you!</h2><p>Your feedback has been sent.</p><div class="row"><button class="go" id="fb-no" type="button">Close</button></div>'; $('#fb-no').onclick = () => dlg.close(); $('#fb-no').focus();
      } catch (x) { busy = false; ok.disabled = no.disabled = false; ok.textContent = 'Submit'; msg.textContent = x === 429 ? 'A lot of feedback is arriving right now. Please try again in an hour.' : 'That did not send. Your text is still here, so please try again.'; } finally { clearTimeout(t); }
    };
    dlg.showModal(); f.querySelector('[name=type]').focus();
  };
})();
