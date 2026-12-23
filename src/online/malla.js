// Conexión directa entre jugadores (WebRTC). Si una red no lo permite, la sala usa el servidor.
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] };
export class Malla {
  constructor(yo, senal) { this.yo = yo; this.senal = senal; this.alDato = () => {}; this.p = new Map(); }
  sincronizar(ids) { for (const id of [...this.p.keys()]) if (!ids.includes(id)) this._cerrar(id); for (const id of ids) if (!this.p.has(id) && this.yo < id) this._ofrecer(id); }
  _nuevo(id) { this._cerrar(id); const pc = new RTCPeerConnection(ICE), o = { pc, dc: null }; this.p.set(id, o); pc.ondatachannel = (e) => this._canal(id, o, e.channel); return o; }
  _canal(id, o, dc) { o.dc = dc; dc.onmessage = (e) => { if (typeof e.data !== 'string' || e.data.length > 600) return; let d; try { d = JSON.parse(e.data); } catch { return; } this.alDato(id, d); }; }
  // Se espera a reunir las rutas para mandar un solo mensaje: el plan gratis limita los mensajes por segundo.
  _rutas(pc) { return new Promise((f) => { if (pc.iceGatheringState === 'complete') return f(); const t = setTimeout(f, 2000); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); f(); } }); }); }
  async _ofrecer(id) { try { const o = this._nuevo(id); this._canal(id, o, o.pc.createDataChannel('e', { ordered: false, maxRetransmits: 0 })); await o.pc.setLocalDescription(await o.pc.createOffer()); await this._rutas(o.pc); if (this.p.get(id) === o) this.senal(id, { tipo: 'offer', sdp: o.pc.localDescription.sdp }); } catch { /* queda el servidor */ } }
  async recibir(id, d) {
    try {
      if (d.tipo === 'offer') { const o = this._nuevo(id); await o.pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); await o.pc.setLocalDescription(await o.pc.createAnswer()); await this._rutas(o.pc); if (this.p.get(id) === o) this.senal(id, { tipo: 'answer', sdp: o.pc.localDescription.sdp }); }
      else if (d.tipo === 'answer') { const o = this.p.get(id); if (o?.pc.signalingState === 'have-local-offer') await o.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); }
    } catch { /* queda el servidor */ }
  }
  enviar(id, d) { const dc = this.p.get(id)?.dc; if (dc?.readyState !== 'open') return false; if (dc.bufferedAmount < 20000) dc.send(JSON.stringify(d)); return true; }
  _cerrar(id) { const o = this.p.get(id); if (o) { this.p.delete(id); o.pc.close(); } }
  cerrar() { for (const id of [...this.p.keys()]) this._cerrar(id); }
}
