/* =========================================================================
   AMEBA — interactions
   ========================================================================= */
(function () {
  "use strict";
  var docEl = document.documentElement;
  docEl.classList.remove("no-js");
  docEl.classList.add("js");

  /* ---------------------------------------------------- Growth-ring motif
     Concentric, gently off-centre ellipses — a log cross-section that
     reads as tree rings, topographic contours, and an organic "Ameba". */
  function buildRings(opts) {
    opts = opts || {};
    var count = opts.count || 14;
    var size = 600;
    // Centres drift from outer ring to the pith, like real growth rings.
    var cx0 = 296, cy0 = 304, cxN = 342, cyN = 262;
    var rMax = 286, rMin = 9;
    var parts = [];
    for (var i = 0; i < count; i++) {
      var t = i / (count - 1);
      // ease the radius so inner rings sit closer together
      var rt = t * t * 0.45 + t * 0.55;
      var r = rMax + (rMin - rMax) * rt;
      var cx = cx0 + (cxN - cx0) * t;
      var cy = cy0 + (cyN - cy0) * t;
      var ry = r * (0.93 - 0.02 * Math.sin(i)); // slight organic wobble
      var accent = (i % 5 === 3);
      var op = (0.14 + 0.5 * t).toFixed(2);
      parts.push(
        '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) +
        '" rx="' + r.toFixed(1) + '" ry="' + ry.toFixed(1) +
        '" fill="none" stroke="' + (accent ? "var(--ochre)" : "var(--ink)") +
        '" stroke-width="1.05" vector-effect="non-scaling-stroke" opacity="' + op + '"/>'
      );
    }
    // a couple of radial cracks, as in a dried log
    parts.push('<path d="M' + cxN + ' ' + cyN + ' L150 96" stroke="var(--ink)" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0.18"/>');
    parts.push('<path d="M' + cxN + ' ' + cyN + ' L508 470" stroke="var(--ink)" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0.14"/>');
    // pith
    parts.push('<circle cx="' + cxN + '" cy="' + cyN + '" r="3.6" fill="var(--ochre)"/>');

    return '<svg class="rings' + (opts.spin ? " rings--spin" : "") +
      '" viewBox="0 0 ' + size + ' ' + size +
      '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      parts.join("") + "</svg>";
  }

  var ringHosts = document.querySelectorAll("[data-rings]");
  for (var h = 0; h < ringHosts.length; h++) {
    var spin = ringHosts[h].hasAttribute("data-rings-spin");
    ringHosts[h].innerHTML = buildRings({ spin: spin });
  }

  /* ----------------------------------------------------------- Reveals */
  var revealNodes = document.querySelectorAll("[data-reveal], [data-reveal-list]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || reduce) {
    for (var r = 0; r < revealNodes.length; r++) revealNodes[r].classList.add("is-in");
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    for (var n = 0; n < revealNodes.length; n++) io.observe(revealNodes[n]);
  }

  /* --------------------------------------------------- Header on scroll */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------- Mobile nav */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* --------------------------------------------------- Contact form
     No backend yet — a valid submit opens the visitor's email app with
     the enquiry prepared (mailto:), then confirms what happened. */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    var success = form.querySelector("[data-form-success]");

    var setFieldState = function (field, isValid) {
      field.classList.toggle("field-error", !isValid);
      field.setAttribute("aria-invalid", isValid ? "false" : "true");
      var msg = document.getElementById(field.getAttribute("aria-describedby") || "");
      if (msg) msg.hidden = isValid;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      var firstInvalid = null;
      var fields = form.querySelectorAll("input[required], textarea[required]");
      for (var f = 0; f < fields.length; f++) {
        var ok = !!fields[f].value.trim();
        setFieldState(fields[f], ok);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = fields[f];
        }
      }
      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var name = form.querySelector("#name").value.trim();
      var contact = form.querySelector("#contact-field").value.trim();
      var details = form.querySelector("#details").value.trim();
      var isDa = (document.documentElement.lang || "").toLowerCase().indexOf("da") === 0;
      var subject = (isDa ? "Projektforespørgsel — " : "Project enquiry — ") + name;
      var body = (isDa ? "Navn: " : "Name: ") + name +
        "\n" + (isDa ? "Kontakt: " : "Contact: ") + contact + "\n\n" + details;

      if (success) {
        success.hidden = false;
        requestAnimationFrame(function () { success.classList.add("is-in"); });
        success.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      }
      try {
        window.location.href = "mailto:info@ameba.dk" +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);
      } catch (err) { /* external protocol blocked — the address is shown on the page */ }
    });
    form.addEventListener("input", function (e) {
      if (e.target.classList.contains("field-error") && e.target.value.trim()) {
        setFieldState(e.target, true);
      }
    });
  }

  /* ------------------------------------------------- Ambient footage
     Every clip plays silently while in view and pauses when scrolled
     away — atmosphere, not catalogue. Held on its first frame for
     reduced-motion users. No controls, no captions. */
  var clips = document.querySelectorAll("video[data-ambient]");
  var motionPaused = sessionStorage.getItem("ameba-motion") === "off";
  if (clips.length) {
    var markLoaded = function (video) { video.classList.add("is-loaded"); };
    for (var v = 0; v < clips.length; v++) {
      clips[v].muted = true;
      clips[v].playsInline = true;
      clips[v].setAttribute("playsinline", "");
      // fade in once the first frame exists — no black flash
      if (clips[v].readyState >= 2) markLoaded(clips[v]);
      else clips[v].addEventListener("loadeddata", function () { markLoaded(this); });
    }
    var playClip = function (video) {
      if (motionPaused) return;
      if (video.hasAttribute("data-user-paused")) return;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    if (!reduce) {
      // a play() started before the media is ready can be aborted by the
      // pending #t=0.1 seek (the hero runs two copies of the same file) —
      // once data arrives, restart any in-view clip that was left paused
      var healClip = function (video) {
        if (video.closest("[data-home-bg]")) return;
        var r = video.getBoundingClientRect();
        if (video.paused && r.bottom > 0 && r.top < window.innerHeight) playClip(video);
      };
      for (var hc = 0; hc < clips.length; hc++) {
        clips[hc].addEventListener("loadeddata", function () { healClip(this); });
      }
      if ("IntersectionObserver" in window) {
        var clipIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) playClip(entry.target);
            else entry.target.pause();
          });
        }, { threshold: 0.25 });
        for (var c2 = 0; c2 < clips.length; c2++) {
          // the fixed home background is driven by syncHomeBg, not viewport entry
          if (!clips[c2].closest("[data-home-bg]")) clipIO.observe(clips[c2]);
        }
      } else {
        for (var c3 = 0; c3 < clips.length; c3++) playClip(clips[c3]);
      }
    } else {
      // reduced motion: still reveal the poster frame
      for (var c4 = 0; c4 < clips.length; c4++) {
        if (clips[c4].preload === "none") clips[c4].preload = "metadata";
      }
    }
  }

  /* ------------------------------------------- Before / after comparisons
     The invisible range input drives the wipe — pointer drag and arrow
     keys both work; --ba is the revealed share of the "before" photo. */
  var comparisons = document.querySelectorAll("[data-ba]");
  for (var b = 0; b < comparisons.length; b++) {
    (function (fig) {
      var range = fig.querySelector(".ba-range");
      if (!range) return;
      var apply = function () { fig.style.setProperty("--ba", range.value + "%"); };
      range.addEventListener("input", apply);
      apply();
    })(comparisons[b]);
  }

  /* ---------------------------------------------- Motion toggle (WCAG 2.2.2)
     One control halts and resumes every ambient clip; the choice
     persists for the visit. */
  var motionToggle = document.querySelector("[data-motion-toggle]");
  if (motionToggle) {
    var applyMotion = function () {
      motionToggle.setAttribute("aria-pressed", motionPaused ? "true" : "false");
      for (var m = 0; m < clips.length; m++) {
        if (motionPaused) clips[m].pause();
      }
      if (!motionPaused) window.dispatchEvent(new Event("scroll"));
    };
    if (motionPaused) applyMotion();
    motionToggle.addEventListener("click", function () {
      motionPaused = !motionPaused;
      sessionStorage.setItem("ameba-motion", motionPaused ? "off" : "on");
      applyMotion();
      if (!motionPaused) {
        // resume whatever is currently in view (home-bg is handled by syncHomeBg)
        for (var m2 = 0; m2 < clips.length; m2++) {
          if (clips[m2].closest("[data-home-bg]")) continue;
          var r = clips[m2].getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            var p2 = clips[m2].play();
            if (p2 && p2.catch) p2.catch(function () {});
          }
        }
      }
    });
  }

  /* The About fixed background video (.about-bg) needs no JS: it sits behind
     the transparent About content and is naturally covered by the opaque CTA
     and footer once you scroll to them. */

  /* Homepage fixed background video — visible only across the Philosophy +
     About range; released before the Services section. */
  var homeBg = document.querySelector("[data-home-bg]");
  if (homeBg) {
    var homeBgVideo = homeBg.querySelector("video");
    var startEl = document.querySelector(".pull-quote") || document.getElementById("philosophy");
    var servSec = document.getElementById("services");
    var syncHomeBg = function () {
      if (!startEl || !servSec) return;
      var vh = window.innerHeight;
      // only show once the "Arturs Mazurs — on method" pull-quote is reached
      var on = startEl.getBoundingClientRect().top < vh * 0.6 &&
               servSec.getBoundingClientRect().top > vh * 0.45;
      homeBg.classList.toggle("is-on", on);
      // don't decode video frames while the layer is invisible
      if (homeBgVideo && !reduce) {
        if (on && !motionPaused) {
          if (homeBgVideo.paused) {
            var hp = homeBgVideo.play();
            if (hp && hp.catch) hp.catch(function () {});
          }
        } else if (!homeBgVideo.paused) {
          homeBgVideo.pause();
        }
      }
    };
    syncHomeBg();
    window.addEventListener("scroll", syncHomeBg, { passive: true });
    window.addEventListener("resize", syncHomeBg, { passive: true });
  }

  // Hero film card — play/pause + sound controls. The card autoplays muted
  // like every ambient clip; pausing/unmuting here runs in a user gesture.
  // A manual pause sets data-user-paused so the ambient observer and the
  // loadeddata heal don't restart the film behind the visitor's back.
  var filmCards = document.querySelectorAll(".hero-film");
  for (var ff = 0; ff < filmCards.length; ff++) {
    (function (frame) {
      var film = frame.querySelector(".hero-film-frame video");
      if (!film) return;
      var playBtn = frame.querySelector("[data-play-toggle]");
      var soundBtn = frame.querySelector("[data-sound-toggle]");
      if (playBtn) {
        var playLabel = playBtn.querySelector("[data-play-label]");
        var syncPlayLabel = function () {
          if (playLabel) {
            playLabel.textContent = film.paused
              ? playBtn.getAttribute("data-label-play")
              : playBtn.getAttribute("data-label-pause");
          }
        };
        playBtn.addEventListener("click", function () {
          if (film.paused) {
            film.removeAttribute("data-user-paused");
            var pp = film.play();
            if (pp && pp.catch) pp.catch(function () {});
          } else {
            film.setAttribute("data-user-paused", "1");
            film.pause();
          }
        });
        // labels follow the element's real state, so an off-screen auto-pause
        // can't leave the button saying the opposite of what the film does
        film.addEventListener("play", syncPlayLabel);
        film.addEventListener("pause", syncPlayLabel);
        syncPlayLabel();
      }
      var ccBtn = frame.querySelector("[data-cc-toggle]");
      if (ccBtn && film.textTracks && film.textTracks.length) {
        var ccTrack = film.textTracks[0];
        ccTrack.mode = "hidden";
        var ccLabel = ccBtn.querySelector("[data-cc-label]");
        ccBtn.addEventListener("click", function () {
          var ccOn = ccTrack.mode !== "showing";
          ccTrack.mode = ccOn ? "showing" : "hidden";
          ccBtn.setAttribute("aria-pressed", ccOn ? "true" : "false");
          if (ccLabel) {
            ccLabel.textContent = ccOn
              ? ccBtn.getAttribute("data-label-cc-off")
              : ccBtn.getAttribute("data-label-cc-on");
          }
        });
      }
      if (soundBtn) {
        var soundLabel = soundBtn.querySelector("[data-sound-label]");
        soundBtn.addEventListener("click", function () {
          film.muted = !film.muted;
          if (!film.muted) {
            film.volume = 1;
            if (film.paused) {
              film.removeAttribute("data-user-paused");
              var sp = film.play();
              if (sp && sp.catch) sp.catch(function () {});
            }
          }
          soundBtn.classList.toggle("is-on", !film.muted);
          soundBtn.setAttribute("aria-pressed", film.muted ? "false" : "true");
          if (soundLabel) {
            soundLabel.textContent = film.muted
              ? soundBtn.getAttribute("data-label-unmute")
              : soundBtn.getAttribute("data-label-mute");
          }
        });
      }
    })(filmCards[ff]);
  }
})();
