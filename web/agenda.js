/*
 * The home screen's agenda: the next days of one or more Google Calendar agendas, read from their iCal addresses
 * (Google Agenda > the agenda's settings > Integrate calendar). Each agenda has its own colour (calendar_colors).
 * Only reads: the addresses come from config.properties, and nothing is sent to them. ES5, as the rest of web/.
 */
(function () {
  'use strict';

  var WINDOW_DAYS = 8;          // today and the next 7 days
  var REFRESH_MS = 15 * 60000;  // the addresses are read again every 15 minutes
  var DAY_MS = 86400000;
  var calendars = (window.CONFIG && window.CONFIG.calendars) || [];
  var events = [], loaded = false, started = false;

  /** iCal lines: a line that starts with a space or tab continues the one before it. */
  function unfold(text) {
    return text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  }

  /** 20261205T140000Z (UTC), 20261205T140000 (local time, as the calendar's own zone reads here) or 20261205 (all day). */
  function parseDate(value) {
    var m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value || '');
    if (!m) return null;
    if (!m[4]) return {date: new Date(+m[1], +m[2] - 1, +m[3]), allDay: true};
    if (m[7]) return {date: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])), allDay: false};
    return {date: new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]), allDay: false};
  }

  function parseRule(value) {
    var rule = {}, parts = value.split(';');
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      if (kv.length === 2) rule[kv[0]] = kv[1];
    }
    return rule;
  }

  function unescapeText(s) {
    return s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');
  }

  function parseEvents(text, color) {
    var lines = unfold(text), out = [], ev = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i], colon = line.indexOf(':');
      if (line === 'BEGIN:VEVENT') { ev = {exdays: {}, color: color}; continue; }
      if (line === 'END:VEVENT') { if (ev && ev.start && !ev.cancelled) out.push(ev); ev = null; continue; }
      if (!ev || colon < 0) continue;
      var key = line.slice(0, colon).split(';')[0], value = line.slice(colon + 1);
      if (key === 'DTSTART') {
        var s = parseDate(value);
        if (s) { ev.start = s.date; ev.allDay = s.allDay; }
      } else if (key === 'DTEND') {
        var e = parseDate(value);
        if (e) ev.end = e.date;
      } else if (key === 'SUMMARY') {
        ev.title = unescapeText(value);
      } else if (key === 'RRULE') {
        ev.rule = parseRule(value);
      } else if (key === 'EXDATE') {
        var ex = value.split(',');
        for (var j = 0; j < ex.length; j++) ev.exdays[ex[j].slice(0, 8)] = true;
      } else if (key === 'STATUS' && value === 'CANCELLED') {
        ev.cancelled = true;
      }
    }
    return out;
  }

  function dayKey(d) {
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  /**
   * The occurrences of one event that end after `from` and start before `to`. Repeats are worked out day by day from
   * the first one (DAILY, WEEKLY with BYDAY, MONTHLY by day of the month), with INTERVAL, UNTIL, COUNT and EXDATE.
   */
  function occurrences(ev, from, to) {
    var out = [], len = ev.end ? ev.end.getTime() - ev.start.getTime() : (ev.allDay ? DAY_MS : 3600000);
    if (len < 0) len = 0;
    var push = function (start) {
      var end = start + len;
      if (end > from && start < to) out.push({start: start, end: end, allDay: !!ev.allDay, title: ev.title || '', color: ev.color});
    };
    if (!ev.rule) { push(ev.start.getTime()); return out; }

    var rule = ev.rule, freq = rule.FREQ, interval = Math.max(1, parseInt(rule.INTERVAL, 10) || 1);
    var until = rule.UNTIL ? parseDate(rule.UNTIL) : null, untilMs = until ? until.date.getTime() : Infinity;
    var count = rule.COUNT ? parseInt(rule.COUNT, 10) : Infinity, made = 0;
    var days = {SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6}, byday = null;
    if (rule.BYDAY) {
      byday = {};
      var names = rule.BYDAY.split(',');
      for (var n = 0; n < names.length; n++) {
        var code = names[n].slice(-2);
        if (days.hasOwnProperty(code)) byday[days[code]] = true;
      }
    }
    var first = ev.start, dayCount = 0, weekStart = new Date(first.getFullYear(), first.getMonth(), first.getDate());
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));  // weeks start on Monday
    var day = new Date(first.getFullYear(), first.getMonth(), first.getDate());
    // Without COUNT nothing before the window matters, so the days are walked from the window's start (not from
    // a series that began years ago): the weeks and months are counted from the first date, so the result is the same.
    if (!rule.COUNT && new Date(from - DAY_MS) > day) {
      var fromDay = new Date(from - DAY_MS);
      day = new Date(fromDay.getFullYear(), fromDay.getMonth(), fromDay.getDate());
    }
    var limit = to;
    for (var guard = 0; guard < 4000 && day.getTime() <= limit && made < count; guard++, day.setDate(day.getDate() + 1)) {
      var diff = Math.round((day.getTime() - weekStart.getTime()) / DAY_MS);
      var daysSince = Math.round((day.getTime() - new Date(first.getFullYear(), first.getMonth(), first.getDate()).getTime()) / DAY_MS);
      var hit = false;
      if (freq === 'DAILY') hit = daysSince % interval === 0;
      else if (freq === 'WEEKLY') {
        var weeks = Math.floor(diff / 7);
        var wanted = byday ? byday[day.getDay()] : day.getDay() === first.getDay();
        hit = wanted && weeks % interval === 0 && diff >= 0;
      } else if (freq === 'MONTHLY') {
        var months = (day.getFullYear() - first.getFullYear()) * 12 + day.getMonth() - first.getMonth();
        hit = day.getDate() === first.getDate() && months % interval === 0 && months >= 0;
      }
      if (!hit) continue;
      var start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), first.getHours(), first.getMinutes(), first.getSeconds());
      if (start.getTime() > untilMs) break;
      made++;
      if (!ev.exdays[dayKey(day)]) push(start.getTime());
      dayCount++;
    }
    return out;
  }

  /** The agendas' events in the window from today on, in time order: [{start, end, allDay, title, color}]. */
  function upcoming(now, max) {
    var today = new Date(now), from = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    var to = from + WINDOW_DAYS * DAY_MS, list = [];
    for (var i = 0; i < events.length; i++) {
      var got = occurrences(events[i], Math.max(from, now - 3600000), to);
      for (var j = 0; j < got.length; j++) list.push(got[j]);
    }
    list.sort(function (a, b) { return a.start - b.start; });
    return list.slice(0, max);
  }

  function fetchAgenda(c, done) {
    var x = new XMLHttpRequest(), over = false;
    x.open('GET', c.url, true);
    x.timeout = 15000;
    x.onreadystatechange = function () {
      if (x.readyState !== 4 || over) return;
      over = true;
      if (x.status !== 200) { done(new Error('HTTP ' + x.status)); return; }
      done(null, x.responseText);
    };
    x.ontimeout = x.onerror = function () { if (!over) { over = true; done(new Error('no connection')); } };
    x.send();
  }

  /** Reads every agenda; onChange runs when the list changes. A failed agenda leaves the others on the screen. */
  function load(onChange) {
    var pending = calendars.length, all = [];
    for (var i = 0; i < calendars.length; i++) {
      (function (c) {
        fetchAgenda(c, function (err, text) {
          if (!err && text) {
            var got = parseEvents(text, c.color);
            for (var k = 0; k < got.length; k++) all.push(got[k]);
          }
          pending--;
          if (pending === 0) {
            events = all;
            loaded = true;
            if (onChange) onChange();
          }
        });
      })(calendars[i]);
    }
  }

  window.Agenda = {
    enabled: calendars.length > 0,
    ready: function () { return loaded; },
    upcoming: upcoming,
    /** Starts reading now and every 15 minutes after; once only. */
    start: function (onChange) {
      if (started || !calendars.length) return;
      started = true;
      load(onChange);
      setInterval(function () { load(onChange); }, REFRESH_MS);
    }
  };
})();
