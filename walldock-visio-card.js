/*
 * WallDock Pro — carte « Appeler la maison » (visio vers une tablette).
 *
 * type: custom:walldock-visio-card
 * tablets:
 *   - name: Salon
 *     device: walldock_22f765     # nom ESPHome de la tablette (service esphome.<device>_visio)
 *   - name: Cuisine
 *     device: walldock_xxxxxx
 *
 * Il faut ouvrir Home Assistant en https (accès à distance) avec un compte administrateur.
 */
class WallDockVisioCard extends HTMLElement {
  setConfig(config) {
    if (!Array.isArray(config.tablets) || !config.tablets.length || config.tablets.some((t) => !t.device)) {
      throw new Error("tablets: liste requise, chaque entrée avec device (ex. walldock_22f765)");
    }
    this._config = config;
    if (this.shadowRoot) this._build();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot) this._build();
  }

  getCardSize() { return 3; }

  disconnectedCallback() { this._finish(true); }

  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        .body { padding: 16px; }
        .title { font-size: 1.1em; font-weight: 500; margin-bottom: 12px; }
        .row { display: flex; gap: 8px; flex-wrap: wrap; }
        button { flex: 1; padding: 14px; border: 0; border-radius: 12px; font-size: 1em; color: #fff; cursor: pointer; }
        .call { background: #2e7d32; }
        .status { margin-top: 10px; opacity: 0.8; }
        .status:empty { display: none; }
        .view { position: fixed; inset: 0; z-index: 9999; background: #000; display: none; flex-direction: column; }
        .view video.remote { flex: 1; min-height: 0; width: 100%; object-fit: contain; }
        .view video.local { position: absolute; right: 12px; top: calc(12px + env(safe-area-inset-top));
                            width: 28%; max-width: 180px; border-radius: 10px; transform: scaleX(-1); }
        .view .state { color: #fff; text-align: center; padding: 8px; }
        .hangup { flex: 0; margin: 8px 24px calc(16px + env(safe-area-inset-bottom)); background: #c62828; }
      </style>
      <ha-card>
        <div class="body">
          <div class="title"></div>
          <div class="row"></div>
          <div class="status"></div>
        </div>
      </ha-card>
      <div class="view">
        <video class="remote" autoplay playsinline></video>
        <video class="local" autoplay playsinline muted></video>
        <div class="state"></div>
        <button class="hangup">Raccrocher</button>
      </div>`;
    root.querySelector(".title").textContent = this._config.title || "Appeler la maison";
    for (const tablet of this._config.tablets) {
      const button = document.createElement("button");
      button.className = "call";
      button.textContent = "📹 " + (tablet.name || tablet.device);
      button.onclick = () => this._call(tablet);
      root.querySelector(".row").appendChild(button);
    }
    root.querySelector(".hangup").onclick = () => this._finish(true);
  }

  _$(selector) { return this.shadowRoot.querySelector(selector); }

  _say(text) {
    this._$(".status").textContent = text;
    this._$(".view .state").textContent = text;
  }

  _send(call, type, data = "") {
    return this._hass.callService("esphome", call.tablet.device + "_visio", { type, session: call.session, donnees: data });
  }

  // Serveurs STUN/TURN de Home Assistant (accès à distance), demandés via une de ses caméras
  async _iceServers() {
    const cameras = Object.keys(this._hass.states).filter((id) => id.startsWith("camera."));
    for (const entity_id of cameras) {
      try {
        const answer = await this._hass.callWS({ type: "camera/webrtc/get_client_config", entity_id });
        const servers = answer && answer.configuration && answer.configuration.iceServers;
        if (servers && servers.length) return servers;
      } catch (e) { /* caméra sans WebRTC : on essaie la suivante */ }
    }
    return [{ urls: "stun:stun.l.google.com:19302" }];
  }

  async _call(tablet) {
    if (this._current) return;
    const call = { tablet, session: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), timers: [] };
    this._current = call;
    this._$(".view").style.display = "flex";
    this._say("Préparation…");
    try {
      if (!navigator.mediaDevices) throw new Error("Caméra inaccessible : ouvrez Home Assistant en https.");
      const media = await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (this._current !== call) { media.getTracks().forEach((t) => t.stop()); return; }
      call.media = media;
      this._$("video.local").srcObject = media;

      call.unsubscribe = await this._hass.connection.subscribeEvents((event) => this._onEvent(call, event.data), "esphome.walldock_visio");
      if (this._current !== call) { call.unsubscribe(); return; }

      const iceServers = await this._iceServers();
      const pc = new RTCPeerConnection({ iceServers });
      call.pc = pc;
      media.getTracks().forEach((t) => pc.addTrack(t, media));
      pc.ontrack = (e) => { this._$("video.remote").srcObject = e.streams[0]; };
      pc.onconnectionstatechange = () => {
        if (this._current !== call) return;
        if (pc.connectionState === "connected") this._say("");
        if (pc.connectionState === "failed") this._finish(true, "La liaison vidéo a échoué (réseau).");
      };
      await pc.setLocalDescription(await pc.createOffer());
      await new Promise((done) => {
        if (pc.iceGatheringState === "complete") return done();
        pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && done());
        setTimeout(done, 4000);
      });
      if (this._current !== call) return;

      this._say("Appel…");
      const caller = (this._hass.user && this._hass.user.name) || "";
      // Minuteur armé avant l'envoi : « sonnerie » peut arriver avant la fin de callService
      call.noRinging = setTimeout(() => this._finish(true, "La tablette ne répond pas."), 10000);
      call.timers.push(call.noRinging, setTimeout(() => {
        if (pc.connectionState !== "connected") this._finish(true, "Pas de réponse.");
      }, 60000));
      await this._send(call, "offer", JSON.stringify({ sdp: pc.localDescription.sdp, iceServers, caller }));
    } catch (e) {
      if (this._current === call) this._finish(false, (e && e.message) || "Appel impossible.");
    }
  }

  async _onEvent(call, data) {
    if (this._current !== call || data.session !== call.session) return;
    clearTimeout(call.noRinging);
    if (data.type === "ringing") return this._say("Ça sonne…");
    if (data.type === "answer") {
      this._say("Connexion…");
      try {
        await call.pc.setRemoteDescription({ type: "answer", sdp: data.data });
        // Plus de débit pour la vidéo, sinon l'image est floue en plein écran
        for (const sender of call.pc.getSenders().filter((s) => s.track && s.track.kind === "video")) {
          const p = sender.getParameters();
          if (p.encodings && p.encodings.length) {
            p.encodings[0].maxBitrate = 2500000;
            sender.setParameters(p).catch(() => {});
          }
        }
      } catch (e) {
        this._finish(true, "Réponse de la tablette illisible.");
      }
      return;
    }
    const messages = {
      declined: "Appel refusé.", missed: "Pas de réponse.", busy: "La tablette est déjà en ligne.",
      hangup: "Appel terminé.", error: "La tablette n'a pas pu prendre l'appel."
    };
    this._finish(false, messages[data.type] || "Appel terminé.");
  }

  _finish(tell, message = "") {
    const call = this._current;
    if (!call) return;
    this._current = null;
    call.timers.forEach(clearTimeout);
    if (tell && call.pc) this._send(call, "hangup").catch(() => {});
    if (call.unsubscribe) call.unsubscribe();
    if (call.pc) call.pc.close();
    if (call.media) call.media.getTracks().forEach((t) => t.stop());
    this._$("video.remote").srcObject = null;
    this._$("video.local").srcObject = null;
    this._$(".view").style.display = "none";
    this._say(message);
  }
}

if (!customElements.get("walldock-visio-card")) {
  customElements.define("walldock-visio-card", WallDockVisioCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "walldock-visio-card", name: "WallDock — Appeler la maison", description: "Visio vers une tablette WallDock Pro" });
}
