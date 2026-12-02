/* Topic-first, Watch-first web edition: progressive enhancements only.
   Without JS every page stays readable: Watch + Study Notes + Read render cleanly,
   term cards open on hover/focus, and checks use native <details>. */
(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.add('js');

  /* -------------------------------------------------------------- Helpers */
  function setInlineCode(el, text) {
    if (!el) return;
    el.textContent = '';
    var parts = String(text || '').split(/`([^`]+)`/);
    for (var i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        var code = d.createElement('code');
        code.textContent = parts[i];
        el.appendChild(code);
      } else if (parts[i]) {
        el.appendChild(d.createTextNode(parts[i]));
      }
    }
  }

  function hideBrokenImg(img) {
    if (img) img.classList.add('img-failed');
  }

  /* Hide failed YouTube thumbnails cleanly so no broken-image icon overlays the dark stage. */
  d.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('a.yt, .topic-art-img')) {
      hideBrokenImg(t);
    }
  }, true);
  [].slice.call(d.querySelectorAll('a.yt img, .topic-art-img img')).forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) hideBrokenImg(img);
  });

  function ytIframe(vid, title, startSec, isStage, posterSrc) {
    var f = d.createElement('iframe');
    var q = '?autoplay=1&rel=0' + (startSec && startSec > 0 ? '&start=' + encodeURIComponent(String(startSec)) : '');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid) + q;
    f.title = title || 'Video';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('data-yt', vid);
    f.setAttribute('data-title', title || 'Video');
    f.setAttribute('data-stage', isStage ? '1' : '0');
    if (posterSrc) f.setAttribute('data-poster', posterSrc);
    return f;
  }

  function ytFacade(vid, title, isStage, posterSrc) {
    var a = d.createElement('a');
    a.className = isStage ? 'yt stage-yt' : 'yt';
    a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(vid);
    a.rel = 'noopener';
    a.setAttribute('data-yt', vid);
    a.setAttribute('data-title', title || 'Video');
    if (posterSrc) a.setAttribute('data-poster', posterSrc);
    var img = d.createElement('img');
    img.src = posterSrc || ('https://i.ytimg.com/vi/' + encodeURIComponent(vid) + '/hqdefault.jpg');
    img.alt = '';
    img.width = 480;
    img.height = 360;
    img.addEventListener('error', function () { hideBrokenImg(img); });
    var play = d.createElement('span');
    play.className = isStage ? 'yt-play yt-play-lg' : 'yt-play';
    play.setAttribute('aria-hidden', 'true');
    var vh = d.createElement('span');
    vh.className = 'vh';
    vh.textContent = 'Play the video: ' + (title || 'Video');
    a.appendChild(img);
    a.appendChild(play);
    a.appendChild(vh);
    return a;
  }

  function stopHiddenMedia(container) {
    if (!container) return;
    [].slice.call(container.querySelectorAll('iframe[data-yt]')).forEach(function (f) {
      var vid = f.getAttribute('data-yt');
      var title = f.getAttribute('data-title') || 'Video';
      var isStage = f.getAttribute('data-stage') === '1';
      var posterSrc = f.getAttribute('data-poster') || '';
      var card = f.closest('.watch-card');
      if (card) card.classList.remove('playing');
      if (f.parentNode) f.parentNode.replaceChild(ytFacade(vid, title, isStage, posterSrc), f);
    });
    [].slice.call(container.querySelectorAll('video')).forEach(function (v) {
      try { v.pause(); } catch (err) { /* ignore */ }
    });
  }

  /* Delegated click-to-play YouTube facade (Watch stage + inline Read Watch cards). */
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.yt[data-yt]') : null;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    var isStage = a.classList.contains('stage-yt');
    var f = ytIframe(a.getAttribute('data-yt'), a.getAttribute('data-title'), 0, isStage, a.getAttribute('data-poster') || '');
    var card = a.closest('.watch-card');
    if (card) card.classList.add('playing');
    a.parentNode.replaceChild(f, a);
    f.focus();
  });

  /* -------------------------------------------------------------- Watch / Read lane switcher (WATCH default) */
  var lanes = [].slice.call(d.querySelectorAll('[data-lane]'));
  var tabs = [].slice.call(d.querySelectorAll('[data-lane-tab]'));
  var bar = d.querySelector('.lanes-switch');
  var defaultLane = lanes.some(function (l) { return l.getAttribute('data-lane') === 'watch'; }) ? 'watch' : 'read';

  function showLane(name) {
    lanes.forEach(function (l) {
      var hide = l.getAttribute('data-lane') !== name;
      if (hide && !l.hidden) stopHiddenMedia(l);
      l.hidden = hide;
    });
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-lane-tab') === name;
      t.classList.toggle('on', on);
      if (on) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
  }

  function laneFromHash() {
    if (lanes.length < 2) return;
    var id = decodeURIComponent(location.hash.slice(1));
    if (id === 'read' || id === 'watch') {
      showLane(id);
      return;
    }
    var target = id && d.getElementById(id);
    var lane = target && target.closest('[data-lane]');
    showLane(lane ? lane.getAttribute('data-lane') : defaultLane);
  }

  if (lanes.length > 1) {
    laneFromHash();
    window.addEventListener('hashchange', laneFromHash);
    tabs.forEach(function (t) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        var name = t.getAttribute('data-lane-tab');
        showLane(name);
        history.replaceState(null, '', '#' + name);
        if (bar) {
          var top = bar.getBoundingClientRect().top + window.scrollY - 1;
          if (window.scrollY > top) window.scrollTo(0, top);
        }
      });
    });
  }

  function safePlay(v) {
    if (!v || typeof v.play !== 'function') return;
    try {
      var p = v.play();
      if (p && typeof p.catch === 'function') p.catch(function () { /* ignore autoplay policy */ });
    } catch (err) { /* ignore */ }
  }

  function seekAndPlay(v, sec, shouldPlay) {
    if (!v) return;
    var target = isFinite(sec) && sec >= 0 ? sec : 0;
    if (v._pendingSeekHandler) {
      v.removeEventListener('loadedmetadata', v._pendingSeekHandler);
      v._pendingSeekHandler = null;
    }
    try { v.currentTime = target; } catch (err) { /* wait for metadata */ }
    if (v.readyState < 1) {
      var onMeta = function () {
        v.removeEventListener('loadedmetadata', onMeta);
        v._pendingSeekHandler = null;
        try { v.currentTime = target; } catch (err) { /* ignore */ }
        if (shouldPlay) safePlay(v);
      };
      v._pendingSeekHandler = onMeta;
      v.addEventListener('loadedmetadata', onMeta);
    }
    if (shouldPlay) safePlay(v);
  }

  function setVideoTrack(v, vttHref) {
    if (!v) return;
    [].slice.call(v.querySelectorAll('track')).forEach(function (t) { t.remove(); });
    if (vttHref) {
      var tr = d.createElement('track');
      tr.kind = 'captions';
      tr.src = vttHref;
      tr.srclang = 'en';
      tr.label = 'English';
      tr.default = true;
      v.appendChild(tr);
    }
  }

  /* -------------------------------------------------------------- Multi-lesson Playlist Player */
  var playlistPlayer = d.querySelector('[data-player="playlist"]');
  if (playlistPlayer) {
    var isPreviewPlaylist = playlistPlayer.getAttribute('data-preview') === '1';
    var btns = [].slice.call(playlistPlayer.querySelectorAll('.playlist-btn[data-lesson-idx]'));
    var stageMedia = playlistPlayer.querySelector('[data-stage-media]');
    var stageTitle = playlistPlayer.querySelector('[data-stage-title]');
    var stageSummary = playlistPlayer.querySelector('[data-stage-summary]');
    var stageLabel = playlistPlayer.querySelector('[data-stage-label]');
    var stageDur = playlistPlayer.querySelector('[data-stage-dur]');
    var stageIncode = playlistPlayer.querySelector('[data-stage-incode]');
    var stageExt = playlistPlayer.querySelector('[data-stage-ext]');
    var stageFile = playlistPlayer.querySelector('[data-stage-file]');
    var stageVtt = playlistPlayer.querySelector('[data-stage-vtt]');
    var prevBtn = playlistPlayer.querySelector('[data-stage-prev]');
    var nextBtn = playlistPlayer.querySelector('[data-stage-next]');
    var currentIdx = btns.findIndex(function (b) {
      var li = b.closest('.playlist-item');
      return li && li.classList.contains('active');
    });
    if (currentIdx < 0) currentIdx = 0;

    function isPlayableBtn(b) {
      return Boolean(b && !b.disabled && b.getAttribute('aria-disabled') !== 'true');
    }

    function nextPlayableIdx(from, step) {
      for (var i = from + step; i >= 0 && i < btns.length; i += step) {
        if (isPlayableBtn(btns[i])) return i;
      }
      return -1;
    }

    function selectLesson(idx, autoplay, updateHash) {
      if (idx < 0 || idx >= btns.length || !isPlayableBtn(btns[idx])) return;
      currentIdx = idx;
      var btn = btns[idx];
      var key = btn.getAttribute('data-lesson-key') || '';
      var yt = btn.getAttribute('data-yt') || '';
      var film = btn.getAttribute('data-film') || '';
      var vtt = btn.getAttribute('data-vtt') || '';
      var title = btn.getAttribute('data-title') || '';
      var summary = btn.getAttribute('data-summary') || '';
      var label = btn.getAttribute('data-label') || '';
      var dur = btn.getAttribute('data-duration') || '';
      var incode = btn.getAttribute('data-incode') === '1';

      btns.forEach(function (b, i) {
        var li = b.closest('.playlist-item');
        var on = i === idx;
        if (li) li.classList.toggle('active', on);
        if (on) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });

      if (stageLabel) stageLabel.textContent = label;
      if (stageDur) stageDur.textContent = dur;
      if (stageIncode) stageIncode.hidden = !incode;
      if (stageTitle) stageTitle.textContent = title;
      setInlineCode(stageSummary, summary);
      if (stageExt) {
        if (yt) {
          stageExt.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(yt);
          stageExt.hidden = false;
        } else {
          stageExt.hidden = true;
        }
      }
      if (stageFile) {
        if (film) { stageFile.href = film; stageFile.hidden = false; }
        else { stageFile.hidden = true; }
      }
      if (stageVtt) {
        if (vtt) { stageVtt.href = vtt; stageVtt.hidden = false; }
        else { stageVtt.hidden = true; }
      }
      if (prevBtn) prevBtn.disabled = nextPlayableIdx(idx, -1) < 0;
      if (nextBtn) nextBtn.disabled = nextPlayableIdx(idx, 1) < 0;

      if (stageMedia) {
        stageMedia.innerHTML = '';
        if (yt) {
          stageMedia.appendChild(autoplay ? ytIframe(yt, title, 0, true) : ytFacade(yt, title, true));
        } else if (film) {
          var v = d.createElement('video');
          v.controls = true;
          v.preload = (autoplay || isPreviewPlaylist) ? 'metadata' : 'none';
          v.setAttribute('playsinline', '');
          v.src = film;
          v.setAttribute('aria-label', title);
          setVideoTrack(v, vtt);
          stageMedia.appendChild(v);
          if (autoplay) safePlay(v);
        } else {
          var ph = d.createElement('div');
          ph.className = 'stage-placeholder';
          var pk = d.createElement('p'); pk.className = 'stage-ph-k'; pk.textContent = label;
          var pt = d.createElement('p'); pt.className = 'stage-ph-t'; pt.textContent = title;
          var ps = d.createElement('p'); ps.className = 'stage-ph-sub'; ps.textContent = 'Read the structured notes below while the video link is added.';
          ph.appendChild(pk); ph.appendChild(pt); ph.appendChild(ps);
          stageMedia.appendChild(ph);
        }
      }

      if (updateHash && key) {
        history.replaceState(null, '', '#' + key);
      }
    }

    function syncLessonFromHash() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      var found = btns.findIndex(function (b) { return b.getAttribute('data-lesson-key') === id; });
      if (found >= 0 && found !== currentIdx && isPlayableBtn(btns[found])) {
        selectLesson(found, false, false);
      }
    }

    btns.forEach(function (b, idx) {
      if (!isPlayableBtn(b)) return;
      b.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
        e.preventDefault();
        selectLesson(idx, true, true);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () {
      var target = nextPlayableIdx(currentIdx, -1);
      if (target >= 0) selectLesson(target, true, true);
    });
    if (nextBtn) nextBtn.addEventListener('click', function () {
      var target = nextPlayableIdx(currentIdx, 1);
      if (target >= 0) selectLesson(target, true, true);
    });

    /* "Watch this lesson" links from Study Notes below the player */
    [].slice.call(d.querySelectorAll('[data-jump-idx]')).forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var idx = parseInt(link.getAttribute('data-jump-idx'), 10);
        if (!isNaN(idx) && isPlayableBtn(btns[idx])) {
          showLane('watch');
          selectLesson(idx, true, true);
          playlistPlayer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    /* Deep links on load AND live hashchange (back/forward or programmatic #lesson-key jumps) */
    syncLessonFromHash();
    window.addEventListener('hashchange', syncLessonFromHash);
  }

  /* -------------------------------------------------------------- Master Video + Chapter Rail + In Code Switcher (Local MP4 & YouTube) */
  var masterPlayer = d.querySelector('[data-player="master"]');
  if (masterPlayer) {
    var mStage = masterPlayer.querySelector('[data-stage-media]');
    var mVideo = mStage ? mStage.querySelector('video') : null;
    var isYtMaster = Boolean(masterPlayer.getAttribute('data-master-yt'));
    var mLabel = masterPlayer.querySelector('[data-stage-label]');
    var mDur = masterPlayer.querySelector('[data-stage-dur]');
    var mIncode = masterPlayer.querySelector('[data-stage-incode]');
    var mTitle = masterPlayer.querySelector('[data-stage-title]');
    var mSummary = masterPlayer.querySelector('[data-stage-summary]');
    var mPrev = masterPlayer.querySelector('[data-chapter-prev]');
    var mNext = masterPlayer.querySelector('[data-chapter-next]');
    var mFile = masterPlayer.querySelector('[data-stage-file]');
    var mVtt = masterPlayer.querySelector('[data-stage-vtt]');
    var mExt = masterPlayer.querySelector('[data-stage-ext]');
    var mRailK = masterPlayer.querySelector('[data-rail-k]');
    var mRailSub = masterPlayer.querySelector('[data-rail-sub]');
    var trackTabs = [].slice.call(masterPlayer.querySelectorAll('[data-track-tab]'));
    var chapterLists = {
      master: masterPlayer.querySelector('[data-chapter-list="master"]'),
      'in-code': masterPlayer.querySelector('[data-chapter-list="in-code"]')
    };
    var activeTrack = 'master';
    var activeChIdx = 0;

    function activeChapterBtns() {
      var list = chapterLists[activeTrack];
      return list ? [].slice.call(list.querySelectorAll('.chapter-rail-btn')) : [];
    }

    function updateYtExt(trackName, sec) {
      if (!mExt || !isYtMaster) return;
      var ytId = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-yt' : 'data-master-yt') || '';
      if (!ytId) { mExt.hidden = true; return; }
      var tSec = Math.max(0, Math.floor(sec || 0));
      mExt.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(ytId) + (tSec > 0 ? '&t=' + tSec + 's' : '');
      mExt.hidden = false;
    }

    function renderYtTrack(trackName, seekSec, shouldPlay) {
      if (!mStage || !isYtMaster) return;
      var ytId = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-yt' : 'data-master-yt') || '';
      if (!ytId) return;
      var trackTitle = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-title' : 'data-master-title') || 'Video';
      var posterSrc = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-poster' : 'data-master-poster') || '';
      var tSec = Math.max(0, Math.floor(seekSec || 0));
      mStage.innerHTML = '';
      if (shouldPlay || tSec > 0) {
        mStage.appendChild(ytIframe(ytId, trackTitle, tSec, true, posterSrc));
      } else {
        mStage.appendChild(ytFacade(ytId, trackTitle, true, posterSrc));
      }
      updateYtExt(trackName, tSec);
    }

    function highlightChapter(idx) {
      var listBtns = activeChapterBtns();
      if (!listBtns.length) return;
      idx = Math.max(0, Math.min(idx, listBtns.length - 1));
      activeChIdx = idx;
      listBtns.forEach(function (b, i) {
        var li = b.closest('.playlist-item');
        var on = i === idx;
        if (li) li.classList.toggle('active', on);
        if (on) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      var btn = listBtns[idx];
      var masterPrefix = masterPlayer.getAttribute('data-master-prefix') || 'Master Video';
      var prefix = activeTrack === 'in-code' ? 'In Code' : masterPrefix;
      var ts = btn.getAttribute('data-label') || '00:00';
      var sec = parseFloat(btn.getAttribute('data-seek')) || 0;
      if (mLabel) mLabel.textContent = prefix + ' · ' + ts;
      if (mDur) mDur.textContent = btn.getAttribute('data-duration') || '';
      if (mIncode) mIncode.hidden = activeTrack !== 'in-code';
      if (mTitle) mTitle.textContent = btn.getAttribute('data-title') || '';
      setInlineCode(mSummary, btn.getAttribute('data-summary') || '');
      if (mPrev) mPrev.disabled = idx <= 0;
      if (mNext) mNext.disabled = idx >= listBtns.length - 1;
      updateYtExt(activeTrack, sec);
    }

    function switchTrack(trackName, seekSec, shouldPlay) {
      if (trackName !== 'master' && trackName !== 'in-code') return;
      var hasSource = isYtMaster
        ? Boolean(masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-yt' : 'data-master-yt'))
        : Boolean(masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-mp4' : 'data-master-mp4'));
      if (!hasSource) return;
      var trackTitle = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-title' : 'data-master-title') || 'Video';
      var railSub = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-sub' : 'data-master-sub') || '';
      var changed = trackName !== activeTrack;
      activeTrack = trackName;

      trackTabs.forEach(function (tab) {
        var on = tab.getAttribute('data-track-tab') === trackName;
        tab.classList.toggle('on', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      Object.keys(chapterLists).forEach(function (k) {
        if (chapterLists[k]) chapterLists[k].hidden = k !== trackName;
      });
      if (mRailK) mRailK.textContent = trackName === 'in-code' ? 'In Code' : 'Chapters';
      if (mRailSub && railSub) mRailSub.textContent = railSub.replace(/&middot;/g, '·');

      if (isYtMaster) {
        renderYtTrack(trackName, seekSec || 0, Boolean(shouldPlay));
        highlightChapter(0);
        return;
      }

      var mp4 = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-mp4' : 'data-master-mp4') || '';
      var vtt = masterPlayer.getAttribute(trackName === 'in-code' ? 'data-incode-vtt' : 'data-master-vtt') || '';
      if (mFile) { mFile.href = mp4; mFile.hidden = false; }
      if (mVtt) {
        if (vtt) { mVtt.href = vtt; mVtt.hidden = false; }
        else { mVtt.hidden = true; }
      }

      if (mVideo && changed) {
        try { mVideo.pause(); } catch (err) { /* ignore */ }
        mVideo.src = mp4;
        mVideo.setAttribute('aria-label', trackTitle);
        setVideoTrack(mVideo, vtt);
        mVideo.load();
      }
      highlightChapter(0);
      if (mVideo && typeof seekSec === 'number') {
        seekAndPlay(mVideo, seekSec, Boolean(shouldPlay));
      }
    }

    trackTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.getAttribute('data-track-tab');
        switchTrack(name, 0, false);
      });
    });

    [].slice.call(masterPlayer.querySelectorAll('.chapter-rail-btn')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var track = btn.getAttribute('data-track') || 'master';
        var idx = parseInt(btn.getAttribute('data-chapter-idx'), 10) || 0;
        var sec = parseFloat(btn.getAttribute('data-seek')) || 0;
        if (isYtMaster) {
          if (track !== activeTrack) switchTrack(track, sec, true);
          else renderYtTrack(track, sec, true);
          highlightChapter(idx);
          return;
        }
        if (track !== activeTrack) switchTrack(track, sec, true);
        else seekAndPlay(mVideo, sec, true);
        highlightChapter(idx);
      });
    });

    if (mPrev) mPrev.addEventListener('click', function () {
      var listBtns = activeChapterBtns();
      if (activeChIdx > 0 && listBtns[activeChIdx - 1]) listBtns[activeChIdx - 1].click();
    });
    if (mNext) mNext.addEventListener('click', function () {
      var listBtns = activeChapterBtns();
      if (activeChIdx + 1 < listBtns.length && listBtns[activeChIdx + 1]) listBtns[activeChIdx + 1].click();
    });

    if (mVideo) {
      mVideo.addEventListener('timeupdate', function () {
        var listBtns = activeChapterBtns();
        if (!listBtns.length) return;
        var t = mVideo.currentTime || 0;
        var found = 0;
        for (var i = 0; i < listBtns.length; i++) {
          var start = parseFloat(listBtns[i].getAttribute('data-seek')) || 0;
          if (t + 0.15 >= start) found = i;
        }
        if (found !== activeChIdx) highlightChapter(found);
      });
    }

    [].slice.call(d.querySelectorAll('[data-master-seek]')).forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var track = link.getAttribute('data-master-track') || 'master';
        var sec = parseFloat(link.getAttribute('data-master-seek')) || 0;
        showLane('watch');
        if (isYtMaster) {
          if (track !== activeTrack) switchTrack(track, sec, true);
          else renderYtTrack(track, sec, true);
        } else if (track !== activeTrack) {
          switchTrack(track, sec, true);
        } else {
          seekAndPlay(mVideo, sec, true);
        }
        var listBtns = activeChapterBtns();
        var matchIdx = 0;
        for (var i = 0; i < listBtns.length; i++) {
          var st = parseFloat(listBtns[i].getAttribute('data-seek')) || 0;
          if (sec + 0.15 >= st) matchIdx = i;
        }
        highlightChapter(matchIdx);
        masterPlayer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* -------------------------------------------------------------- Preview Scenes & QA Grids Drawer + Lightbox */
  [].slice.call(d.querySelectorAll('[data-qa-play]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.qa-card');
      var slot = card && card.querySelector('[data-qa-slot]');
      if (!slot) return;
      if (!slot.hidden && slot.firstChild) {
        stopHiddenMedia(slot);
        slot.innerHTML = '';
        slot.hidden = true;
        btn.textContent = '▶ Play scene';
        return;
      }
      var drawer = btn.closest('[data-qa-drawer]');
      if (drawer) {
        [].slice.call(drawer.querySelectorAll('[data-qa-slot]')).forEach(function (other) {
          if (other !== slot && !other.hidden) {
            stopHiddenMedia(other);
            other.innerHTML = '';
            other.hidden = true;
            var ob = other.closest('.qa-card') && other.closest('.qa-card').querySelector('[data-qa-play]');
            if (ob) ob.textContent = '▶ Play scene';
          }
        });
      }
      var v = d.createElement('video');
      v.controls = true;
      v.preload = 'metadata';
      v.setAttribute('playsinline', '');
      v.src = btn.getAttribute('data-qa-play') || '';
      v.setAttribute('aria-label', btn.getAttribute('data-qa-title') || 'Scene preview');
      setVideoTrack(v, btn.getAttribute('data-qa-vtt') || '');
      slot.innerHTML = '';
      slot.appendChild(v);
      slot.hidden = false;
      btn.textContent = 'Hide player';
      safePlay(v);
    });
  });

  var qaLightboxes = [].slice.call(d.querySelectorAll('[data-qa-lightbox]'));
  if (qaLightboxes.length && typeof HTMLDialogElement === 'function') {
    var dlg = d.createElement('dialog');
    dlg.className = 'qa-lightbox';
    dlg.innerHTML =
      '<div class="qa-lb-head"><p class="qa-lb-title"></p>' +
      '<div class="qa-lb-actions"><a class="qa-lb-raw" href="#" target="_blank" rel="noopener">Open raw PNG ↗</a>' +
      '<button type="button" class="qa-lb-close">Close</button></div></div>' +
      '<div class="qa-lb-body"><img alt=""></div>';
    d.body.appendChild(dlg);
    var lbTitle = dlg.querySelector('.qa-lb-title');
    var lbRaw = dlg.querySelector('.qa-lb-raw');
    var lbImg = dlg.querySelector('.qa-lb-body img');
    var lbClose = dlg.querySelector('.qa-lb-close');
    lbClose.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    qaLightboxes.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
        if (typeof dlg.showModal !== 'function') return;
        e.preventDefault();
        var src = a.getAttribute('data-qa-lightbox') || a.getAttribute('href') || '';
        var cap = a.getAttribute('data-qa-caption') || '4x4 QA Frame Grid';
        lbTitle.textContent = cap;
        lbRaw.href = src;
        lbImg.src = src;
        lbImg.alt = cap;
        dlg.showModal();
      });
    });
  }

  /* -------------------------------------------------------------- Single-video Chapter Timestamp Jumps */
  var singlePlayer = d.querySelector('[data-player="single"]');
  if (singlePlayer) {
    var singleMedia = singlePlayer.querySelector('[data-stage-media]');
    [].slice.call(singlePlayer.querySelectorAll('.chapter-jump[data-seek]')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sec = parseInt(btn.getAttribute('data-seek'), 10) || 0;
        var yt = btn.getAttribute('data-yt') || '';
        var title = btn.getAttribute('data-title') || 'Video';
        if (yt && singleMedia) {
          singleMedia.innerHTML = '';
          singleMedia.appendChild(ytIframe(yt, title, sec, true));
        } else if (singleMedia) {
          var v = singleMedia.querySelector('video');
          if (v) seekAndPlay(v, sec, true);
        }
        singlePlayer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* -------------------------------------------------------------- Topic Hub: Status + Collection filters + live search */
  var grid = d.getElementById('topic-grid');
  if (grid) {
    var cards = [].slice.call(grid.querySelectorAll('.topic-card'));
    var statusPills = [].slice.call(d.querySelectorAll('.filter-pill[data-filter-status]'));
    var pills = [].slice.call(d.querySelectorAll('.filter-pill[data-filter-col]'));
    var search = d.getElementById('topic-search');
    var statusEl = d.getElementById('catalog-status');
    var emptyEl = d.getElementById('catalog-empty');
    var resetBtn = d.getElementById('catalog-reset');
    var activeStatus = 'all';
    var activeCol = 'all';

    function applyFilter(syncUrl) {
      var q = search ? search.value.trim().toLowerCase() : '';
      var shown = 0;
      cards.forEach(function (card) {
        var st = card.getAttribute('data-status') || 'live';
        var cols = (card.getAttribute('data-collections') || '').split(',');
        var hay = card.getAttribute('data-search') || '';
        var statusOk = activeStatus === 'all' || st === activeStatus;
        var colOk = activeCol === 'all' || cols.indexOf(activeCol) !== -1;
        var qOk = !q || hay.indexOf(q) !== -1;
        var vis = statusOk && colOk && qOk;
        card.hidden = !vis;
        if (vis) shown += 1;
      });
      statusPills.forEach(function (p) {
        var on = p.getAttribute('data-filter-status') === activeStatus;
        p.classList.toggle('on', on);
        p.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      pills.forEach(function (p) {
        var on = p.getAttribute('data-filter-col') === activeCol;
        p.classList.toggle('on', on);
        p.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
      if (statusEl) {
        if (activeStatus === 'all' && activeCol === 'all' && !q) {
          statusEl.textContent = cards.length + (cards.length === 1 ? ' topic' : ' topics');
        } else {
          statusEl.textContent = 'Showing ' + shown + ' of ' + cards.length + ' topics';
        }
      }
      if (syncUrl && window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (activeCol === 'all') url.searchParams.delete('collection');
        else url.searchParams.set('collection', activeCol);
        if (activeStatus === 'all') url.searchParams.delete('status');
        else url.searchParams.set('status', activeStatus);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    }

    statusPills.forEach(function (p) {
      p.addEventListener('click', function () {
        activeStatus = p.getAttribute('data-filter-status') || 'all';
        applyFilter(true);
      });
    });
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        activeCol = p.getAttribute('data-filter-col') || 'all';
        applyFilter(true);
      });
    });
    if (search) {
      search.addEventListener('input', function () { applyFilter(false); });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeStatus = 'all';
        activeCol = 'all';
        if (search) search.value = '';
        applyFilter(true);
      });
    }

    /* Initial ?collection=<slug> & ?status=preview|live param sync */
    try {
      var sp = new URLSearchParams(window.location.search);
      var initialCol = sp.get('collection');
      if (initialCol && pills.some(function (p) { return p.getAttribute('data-filter-col') === initialCol; })) {
        activeCol = initialCol;
      }
      var initialSt = sp.get('status');
      if (initialSt && statusPills.some(function (p) { return p.getAttribute('data-filter-status') === initialSt; })) {
        activeStatus = initialSt;
      }
    } catch (err) { /* ignore */ }
    applyFilter(false);
  }

  /* -------------------------------------------------------------- Preview CLI command copy buttons */
  [].slice.call(d.querySelectorAll('.cmd-copy[data-copy-text]')).forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy-text') || '';
      var done = function () {
        b.textContent = 'Copied';
        b.classList.add('done');
        setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('done'); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
      } else { fallback(text); done(); }
    });
  });

  /* -------------------------------------------------------------- Read lane: Copy button on listings */
  [].slice.call(d.querySelectorAll('figure.listing')).forEach(function (fig) {
    var cap = fig.querySelector('figcaption');
    var code = fig.querySelector('pre code');
    if (!cap || !code) return;
    var b = d.createElement('button');
    b.type = 'button';
    b.className = 'copy';
    b.textContent = 'Copy';
    b.setAttribute('aria-label', 'Copy ' + (fig.getAttribute('data-file') || 'the listing'));
    cap.appendChild(b);
    b.addEventListener('click', function () {
      var text = code.textContent.replace(/\n$/, '') + '\n';
      var done = function () {
        b.textContent = 'Copied';
        b.classList.add('done');
        setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('done'); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
      } else { fallback(text); done(); }
    });
  });
  function fallback(text) {
    var t = d.createElement('textarea');
    t.value = text;
    t.setAttribute('readonly', '');
    t.style.position = 'fixed';
    t.style.opacity = '0';
    d.body.appendChild(t);
    t.select();
    try { d.execCommand('copy'); } catch (e) { /* ignore */ }
    d.body.removeChild(t);
  }

  /* -------------------------------------------------------------- Read lane: Term cards */
  function place(wrap) {
    var card = wrap.querySelector('.term-card');
    if (!card || window.matchMedia('(max-width: 640px)').matches) return;
    card.style.left = '0px';
    var r = card.getBoundingClientRect();
    var over = r.right - (d.documentElement.clientWidth - 12);
    if (over > 0) card.style.left = (-Math.min(over, r.left - 12)) + 'px';
  }
  [].slice.call(d.querySelectorAll('.term-wrap')).forEach(function (wrap) {
    var dfn = wrap.querySelector('dfn');
    wrap.addEventListener('mouseenter', function () { wrap.classList.remove('closed'); place(wrap); });
    dfn.addEventListener('focus', function () { wrap.classList.remove('closed'); place(wrap); });
    dfn.addEventListener('blur', function () { wrap.classList.remove('closed'); });
    dfn.addEventListener('keydown', function (e) { if (e.key === 'Escape') wrap.classList.add('closed'); });
    dfn.addEventListener('mousedown', function (e) {
      if (d.activeElement === dfn) { e.preventDefault(); dfn.blur(); wrap.classList.add('closed'); }
    });
  });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && d.activeElement && d.activeElement.matches('dfn.term')) d.activeElement.blur();
  });

  /* -------------------------------------------------------------- Read lane: Side TOC active section */
  var tocLinks = [].slice.call(d.querySelectorAll('.toc-side a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && byId[en.target.id]) {
          tocLinks.forEach(function (a) { a.classList.remove('here-now'); });
          byId[en.target.id].classList.add('here-now');
        }
      });
    }, { rootMargin: '-10% 0px -80% 0px' });
    Object.keys(byId).forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });
  }
})();
