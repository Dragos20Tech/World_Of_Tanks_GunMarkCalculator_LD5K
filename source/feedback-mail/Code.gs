/* Puts the messages from the Feedback tab of the marks of excellence panel into the inbox of the person who owns this script.
   Its only permission is to add e-mails to that inbox: it cannot read, send or delete any. Set-up: README.md beside this file. */

// Run this once in the editor: Google asks for the permission, and a sample arrives.
function test() {
  deliver({ About: 'Idea', Message: 'It works! This is a sample from your own script.\n\nMessages from players will look like this one.', Panel: '1.15.2', Game: '2.4.2.2', Tank: 'B-C 25 t, 91.27%, 3,650, 2/3' });
}

// The mod sends its message here. When something goes wrong this ends with an error, and the mod tells the player that it was not sent.
function doPost(e) {
  if (e.postData.contents.length > 20000) throw new Error('too long');
  var sent = JSON.parse(e.postData.contents), m = {};
  Object.keys(LIMITS).forEach(function (k) { if (sent[k]) m[k] = String(sent[k]).trim().slice(0, LIMITS[k]); });
  if (!m.Message) throw new Error('no message');
  var cache = CacheService.getScriptCache(), hour = 'h' + Math.floor(Date.now() / 3600000), n = Number(cache.get(hour) || 0);
  if (n >= PER_HOUR) throw new Error('too many messages in this hour');
  deliver(m);
  cache.put(hour, String(n + 1), 3600);
  return ContentService.createTextOutput('{"success":"true"}').setMimeType(ContentService.MimeType.JSON);
}

var SENDER = 'LD5K-GMC', PER_HOUR = 60;
var LIMITS = { About: 40, Message: 2000, From: 200, Panel: 40, Game: 80, Language: 40, Screen: 80, Tank: 200, Settings: 2000, Errors: 6000 };
var FACES = 'https://raw.githubusercontent.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/main/marks/res/gui/maps/icons/lockdown_marks/200/';
var LOOKS = { 'Problem in the garage': ['#d92d3a', 'face_calm.png'], 'Problem in battle': ['#d92d3a', 'face_calm.png'], 'Idea': ['#e0a526', 'face_star.png'], 'Message': ['#2fa89c', 'face_grin.png'] };

function deliver(m) {
  var kind = LOOKS.hasOwnProperty(m.About) ? m.About : 'Message', address = /^[^\s@<>",;:()\\]+@[^\s@<>",;:()\\]+\.[^\s@<>",;:()\\]+$/.test(m.From || '') ? m.From : '';
  var first = m.Message.replace(/\s+/g, ' ');
  if (first.length > 70) first = first.slice(0, 70).replace(/\s\S*$/, '') + '...';
  var line = 'b' + Utilities.getUuid(), part = function (type, text) {
    return ['--' + line, 'Content-Type: text/' + type + '; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', base64(text).replace(/.{76}/g, '$&\r\n')];
  };
  var mail = ['From: ' + SENDER + ' <ld5k-gmc@feedback.invalid>', 'To: undisclosed-recipients:;'].concat(address ? ['Reply-To: <' + address + '>'] : [],
    ['Subject: ' + header(kind + ': ' + first), 'Date: ' + new Date().toUTCString().replace('GMT', '+0000'), 'Message-ID: <' + Utilities.getUuid() + '@feedback.invalid>', 'MIME-Version: 1.0',
      'Content-Type: multipart/alternative; boundary="' + line + '"', ''], part('plain', plain(m)), part('html', page(m, kind, address)), ['--' + line + '--', '']);
  Gmail.Users.Messages.insert({ raw: Utilities.base64EncodeWebSafe(mail.join('\r\n')), labelIds: ['INBOX', 'UNREAD'] }, 'me');
}

function base64(s) { return Utilities.base64Encode(s, Utilities.Charset.UTF_8); }
// letters beyond English in a subject: short pieces, each in base64
function header(s) {
  var letters = Array.from(s), out = [];
  while (letters.length) out.push('=?UTF-8?B?' + base64(letters.splice(0, 11).join('')) + '?=');
  return out.join('\r\n ');
}
function safe(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function lines(s) { return safe(s).replace(/\r?\n/g, '<br>'); }
var FACTS = ['Panel', 'Game', 'Language', 'Screen', 'Tank', 'Settings'];
function plain(m) {
  return m.Message + '\n\n' + ['From'].concat(FACTS, 'Errors').filter(function (k) { return m[k]; }).map(function (k) { return k + ': ' + m[k]; }).join('\n');
}

function page(m, kind, address) {
  var look = LOOKS[kind], font = 'font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;', dark = 'color:#1b2230', grey = 'color:#5b6472', table = '<table role="presentation" cellpadding="0" cellspacing="0"';
  var facts = FACTS.filter(function (k) { return m[k] && m[k] !== '-'; }).map(function (k) {
    return '<tr><td style="' + font + 'padding:6px 18px 6px 0;font-size:14px;white-space:nowrap;vertical-align:top;' + grey + '">' + k + '</td><td style="' + font + 'padding:6px 0;font-size:14px;' + dark + '">' + lines(m[k]) + '</td></tr>';
  }).join('');
  var who = address ? 'Press Reply to answer <b style="' + dark + '">' + safe(address) + '</b>' : m.From ? 'From <b style="' + dark + '">' + safe(m.From) + '</b>' : 'The player left no name or e-mail.';
  return table + ' width="100%" style="max-width:680px;background:#ffffff">'
    + '<tr><td style="background:#1b2230;padding:14px 24px">' + table + '><tr><td style="padding-right:16px"><img src="' + FACES + look[1] + '" width="76" alt="" style="display:block"></td>'
    + '<td style="' + font + 'font-size:22px;font-weight:700;color:#ffffff">' + kind + '</td></tr></table></td></tr>'
    + '<tr><td style="background:' + look[0] + ';height:4px;line-height:4px;font-size:0">&nbsp;</td></tr>'
    + '<tr><td style="' + font + 'padding:26px 24px 22px;font-size:18px;line-height:1.55;' + dark + '">' + lines(m.Message) + '</td></tr>'
    + '<tr><td style="' + font + 'padding:0 24px 24px;font-size:15px;' + grey + '">' + who + '</td></tr>'
    + (facts ? '<tr><td style="padding:14px 24px 16px;border-top:1px solid #dfe3e8">' + table + '>' + facts + '</table></td></tr>' : '')
    + (m.Errors && m.Errors !== '-' ? '<tr><td style="padding:0 24px 24px"><div style="' + font + 'font-size:14px;padding-bottom:6px;' + grey + '">Last errors</div><div style="background:#f3f5f7;border-left:3px solid #d92d3a;padding:12px 14px;'
      + 'font-family:Consolas,Menlo,monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;' + dark + '">' + safe(m.Errors) + '</div></td></tr>' : '') + '</table>';
}
