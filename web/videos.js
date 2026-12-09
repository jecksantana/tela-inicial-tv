/*
 * The newest videos of the home screen's YouTube channels (config.properties' youtube_channels), from each channel's
 * public feed (youtube.com/feeds/videos.xml): no key, no sign-in. Read when the drawer first opens, then every 30 minutes.
 */
var Videos = (function () {
  var list = [], started = false, timer = 0, onChange = null, readAt = 0;

  function get(url, done) {
    var x = new XMLHttpRequest(), over = false;
    x.open('GET', url, true);
    x.timeout = 15000;
    x.onreadystatechange = function () {
      if (x.readyState !== 4 || over) return;
      over = true;
      if (x.status !== 200) { done(null); return; }
      done(x.responseText);
    };
    x.ontimeout = x.onerror = function () { if (!over) { over = true; done(null); } };
    x.send();
  }

  function unescape(s) {
    return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }

  /** The feed's entries: [{id, title, at, channel}]. */
  function parse(xml, channel) {
    var out = [], parts = xml.split('<entry>');
    for (var i = 1; i < parts.length && out.length < 6; i++) {
      var e = parts[i], id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(e), title = /<title>([^<]*)<\/title>/.exec(e);
      var at = /<published>([^<]+)<\/published>/.exec(e);
      if (!id) continue;
      var t = at ? Date.parse(at[1]) : 0;
      out.push({id: id[1], title: title ? unescape(title[1]) : '', at: isNaN(t) ? 0 : t, channel: channel});
    }
    return out;
  }

  function read() {
    var chans = (window.CONFIG && window.CONFIG.channels) || [], left = chans.length, all = [];
    if (!left) return;
    readAt = Date.now();
    for (var i = 0; i < chans.length; i++) {
      (function (c) {
        get('https://www.youtube.com/feeds/videos.xml?channel_id=' + encodeURIComponent(c.id), function (xml) {
          if (xml) all = all.concat(parse(xml, c));
          if (--left) return;
          // Newest first, at most two per channel so one busy channel doesn't fill the row.
          all.sort(function (a, b) { return b.at - a.at; });
          var per = {}, out = [];
          for (var k = 0; k < all.length; k++) {
            var n = per[all[k].channel.id] || 0;
            if (n >= 2) continue;
            per[all[k].channel.id] = n + 1;
            out.push(all[k]);
          }
          if (out.length) list = out;   // a failed read keeps the last list
          if (onChange) onChange();
        });
      })(chans[i]);
    }
  }

  return {
    enabled: !!(window.CONFIG && window.CONFIG.channels && window.CONFIG.channels.length),
    start: function (changed) {
      onChange = changed;
      if (started) { if (Date.now() - readAt > 30 * 60000) read(); return; }
      started = true;
      read();
      timer = setInterval(read, 30 * 60000);
    },
    latest: function (n) { return list.slice(0, n); },
    ready: function () { return readAt > 0; },
    thumb: function (v) { return 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg'; }
  };
})();
