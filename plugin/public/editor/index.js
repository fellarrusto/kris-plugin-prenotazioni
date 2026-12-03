import { ref as L, useId as Me, onMounted as ve, onBeforeUnmount as Se, openBlock as l, createElementBlock as n, withModifiers as me, unref as C, normalizeStyle as Te, normalizeClass as te, createElementVNode as e, toDisplayString as c, renderSlot as he, createVNode as F, createCommentVNode as w, watch as pe, computed as T, Fragment as x, renderList as R, createBlock as Q, withCtx as P, createTextVNode as z, withDirectives as A, vModelText as q, vModelCheckbox as xe, inject as be, reactive as Re, vModelRadio as ce, vModelSelect as ze, shallowRef as Ee, provide as Ue, resolveDynamicComponent as Pe } from "vue";
import { pluginApi as Oe, KIcon as Y, useUiStore as se, KSwitch as ge, RichText as Ne, useSiteStore as Fe } from "@kris/editor";
const E = Oe("prenotazioni"), Ce = {
  pending: { label: "Da approvare", tone: "warn" },
  confirmed: { label: "Confermata", tone: "" },
  arrived: { label: "Arrivati", tone: "ok" },
  noshow: { label: "Non presentati", tone: "muted" },
  cancelled: { label: "Annullata", tone: "danger" },
  rejected: { label: "Rifiutata", tone: "danger" }
}, Be = { confirm: "Conferma", received: "Richiesta ricevuta", rejected: "Rifiutata", cancelled: "Annullata" }, Ae = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"], qe = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"], Le = (M) => String(M).padStart(2, "0"), de = (M) => `${M.getFullYear()}-${Le(M.getMonth() + 1)}-${Le(M.getDate())}`, ye = (M) => /* @__PURE__ */ new Date(`${M}T00:00:00`);
function Ge(M, h) {
  const g = ye(M);
  return g.setDate(g.getDate() + h), de(g);
}
function De(M, h) {
  const g = ye(`${M}-01`);
  return g.setMonth(g.getMonth() + h), de(g).slice(0, 7);
}
const Ie = (M) => new Intl.DateTimeFormat("it-IT", M), re = (M) => Ie({ weekday: "long", day: "numeric", month: "long" }).format(ye(M));
function Ve(M) {
  const h = Ie({ month: "long", year: "numeric" }).format(ye(`${M}-01`));
  return h.charAt(0).toUpperCase() + h.slice(1);
}
const ee = (M, h, g) => `${M} ${M === 1 ? h : g}`;
function Ke(M, h, g = "text/csv;charset=utf-8") {
  const $ = URL.createObjectURL(new Blob([h], { type: g })), i = document.createElement("a");
  i.href = $, i.download = M, document.body.appendChild(i), i.click(), i.remove(), setTimeout(() => URL.revokeObjectURL($), 1e3);
}
const Qe = ["role", "aria-labelledby"], Ye = { class: "pz-dialog-in" }, We = { class: "dialog-head" }, He = { class: "pz-dialog-title" }, Xe = ["id"], Je = { class: "dialog-body" }, Ze = {
  key: 0,
  class: "dialog-foot"
}, le = {
  __name: "Modal",
  props: {
    title: { type: String, required: !0 },
    width: { type: String, default: "520px" },
    drawer: Boolean,
    alert: Boolean
  },
  emits: ["close"],
  setup(M, { emit: h }) {
    const g = M, $ = h, i = L(null), t = Me();
    let b = null;
    ve(() => {
      var r;
      b = document.activeElement, (r = i.value) == null || r.showModal();
    }), Se(() => {
      var r;
      (r = i.value) == null || r.close(), b && document.contains(b) && b.focus();
    });
    function v(r) {
      if (r.target !== i.value) return;
      const d = i.value.getBoundingClientRect();
      (r.clientX < d.left || r.clientX > d.right || r.clientY < d.top || r.clientY > d.bottom) && $("close");
    }
    return (r, d) => (l(), n("dialog", {
      ref_key: "el",
      ref: i,
      class: te(["pz-dialog", { "pz-drawer": g.drawer }]),
      style: Te({ "--pz-w": g.width }),
      role: g.alert ? "alertdialog" : "dialog",
      "aria-labelledby": C(t),
      onCancel: d[1] || (d[1] = me((o) => $("close"), ["prevent"])),
      onClick: v
    }, [
      e("div", Ye, [
        e("div", We, [
          e("div", He, [
            e("h2", { id: C(t) }, c(g.title), 9, Xe),
            he(r.$slots, "subtitle")
          ]),
          g.alert ? w("", !0) : (l(), n("button", {
            key: 0,
            type: "button",
            class: "pz-icon-btn",
            "aria-label": "Chiudi",
            onClick: d[0] || (d[0] = (o) => $("close"))
          }, [
            F(C(Y), { name: "close" })
          ]))
        ]),
        e("div", Je, [
          he(r.$slots, "default")
        ]),
        r.$slots.foot ? (l(), n("div", Ze, [
          he(r.$slots, "foot")
        ])) : w("", !0)
      ])
    ], 46, Qe));
  }
}, et = { class: "field-label" }, tt = ["for"], lt = ["id", "value", "disabled"], at = ["value"], je = {
  __name: "TimeSelect",
  props: {
    modelValue: { type: String, default: "" },
    date: { type: String, default: "" },
    people: { type: Number, default: 1 },
    exclude: { type: Number, default: -1 },
    current: { type: String, default: "" },
    disabled: Boolean
  },
  emits: ["update:modelValue", "info"],
  setup(M, { emit: h }) {
    const g = M, $ = h, i = Me(), t = L(null);
    pe(
      () => g.date,
      async (d) => {
        if (t.value = null, !!/^\d{4}-\d{2}-\d{2}$/.test(d || ""))
          try {
            t.value = (await E.get("day-get", { date: d })).day;
          } catch {
            t.value = null;
          }
      },
      { immediate: !0 }
    );
    const b = T(() => {
      var o;
      const d = [];
      for (const s of ((o = t.value) == null ? void 0 : o.bands) || []) {
        const S = g.current >= s.from && g.current <= s.to ? g.people : 0;
        for (const I of s.slots) {
          const N = I.time === g.current ? g.people : 0, G = [];
          s.capacity && G.push(s.capacity - s.booked + S), t.value.capacity && G.push(t.value.capacity - I.booked + N), d.push({ time: I.time, left: G.length ? Math.min(...G) : null, off: I.off });
        }
      }
      return g.modelValue && !d.some((s) => s.time === g.modelValue) && d.unshift({ time: g.modelValue, left: null, off: !1 }), d;
    }), v = T(() => b.value.find((d) => d.time === g.modelValue)), r = T(() => {
      if (!t.value) return "";
      if (!t.value.open) return "Questo giorno è chiuso: la prenotazione si salva lo stesso.";
      const d = v.value;
      return d ? d.off ? `Le ${d.time} sono disattivate in questo giorno.` : d.left === null ? "" : d.left - g.people < 0 ? `Alle ${d.time} restano ${Math.max(0, d.left)} posti: la superi, ma si può.` : `Alle ${d.time} restano ${d.left} posti.` : "";
    });
    return pe(r, (d) => $("info", d), { immediate: !0 }), (d, o) => (l(), n("div", et, [
      e("label", { for: C(i) }, "Ora", 8, tt),
      e("select", {
        id: C(i),
        class: "input",
        value: g.modelValue,
        disabled: g.disabled || !g.date,
        onChange: o[0] || (o[0] = (s) => $("update:modelValue", s.target.value))
      }, [
        o[1] || (o[1] = e("option", {
          value: "",
          disabled: ""
        }, "Scegli", -1)),
        (l(!0), n(x, null, R(b.value, (s) => (l(), n("option", {
          key: s.time,
          value: s.time
        }, c(s.time) + c(s.off ? " · disattivato" : s.left !== null && s.left < g.people ? " · pieno" : ""), 9, at))), 128))
      ], 40, lt)
    ]));
  }
}, nt = { class: "muted pz-m0" }, ot = { class: "mono" }, st = {
  key: 0,
  class: "pz-note pz-outcome"
}, it = { class: "pz-strong" }, ut = { class: "pz-contacts" }, rt = ["href"], dt = ["href"], pt = {
  key: 2,
  class: "muted"
}, vt = {
  key: 1,
  class: "pz-alert pz-alert-danger"
}, mt = { class: "pz-grid3" }, ct = { class: "field-label" }, bt = ["disabled"], yt = { class: "field-label" }, ft = ["disabled"], gt = {
  key: 2,
  class: "muted pz-small pz-m0"
}, zt = {
  key: 3,
  class: "pz-row-btns"
}, kt = ["disabled"], $t = ["disabled"], _t = {
  key: 4,
  class: "pz-row-btns"
}, wt = ["disabled"], ht = {
  key: 5,
  class: "pz-row-btns"
}, Ct = ["disabled"], Vt = { class: "field-label" }, St = {
  key: 6,
  class: "pz-sent"
}, xt = { class: "pz-sent-body" }, Ut = { class: "muted pz-small" }, At = { class: "pz-strong" }, Lt = { class: "pz-sent-text" }, Mt = {
  key: 1,
  class: "muted"
}, Nt = { class: "pz-history" }, qt = { key: 0 }, Dt = { class: "mono" }, It = ["disabled"], jt = { class: "pz-m0" }, Tt = {
  key: 0,
  class: "pz-check"
}, Rt = { class: "field-label" }, Et = ["disabled"], Pt = {
  __name: "BookingDetail",
  props: { id: { type: Number, required: !0 } },
  emits: ["close", "changed", "review"],
  setup(M, { emit: h }) {
    const g = M, $ = h, i = se(), t = L(null), b = L({ people: 0, date: "", time: "", internal_notes: "" }), v = L(!1), r = L(!1), d = L({ send: !0, reason: "" });
    async function o() {
      try {
        t.value = await E.get("bookings-get", { id: g.id }), b.value = { people: t.value.people, date: t.value.date, time: t.value.time, internal_notes: t.value.internal_notes };
      } catch (y) {
        i.toast(y.message), $("close");
      }
    }
    ve(o);
    const s = T(() => t.value && ["pending", "confirmed"].includes(t.value.status)), S = T(() => {
      var k;
      if (!["cancelled", "rejected"].includes((k = t.value) == null ? void 0 : k.status)) return null;
      const y = t.value.history.findLast((U) => /^(Annullata|Rifiutata)/.test(U.what));
      return y && { what: t.value.reason ? y.what.replace(`: ${t.value.reason}`, "") : y.what, when: I(y.at), by: y.by };
    }), I = (y) => `${re(y.slice(0, 10)).replace(/^\S+ /, "")}, ${y.slice(11)}`, N = T(() => t.value && ["pending", "confirmed", "arrived"].includes(t.value.status)), G = T(() => t.value && (b.value.date !== t.value.date || b.value.time !== t.value.time || Number(b.value.people) !== t.value.people)), Z = T(() => t.value && (G.value || b.value.internal_notes !== t.value.internal_notes));
    async function j() {
      v.value = !0;
      try {
        const y = await E.post("bookings-update", { id: g.id, ...b.value, people: Number(b.value.people) });
        let k = "Modifiche salvate.";
        y.email === !0 && (k += " Il cliente riceve la nuova conferma."), y.email === !1 && (k += " La nuova conferma non è partita."), y.warning && (k += " " + y.warning), $("changed", k), $("close");
      } catch (y) {
        i.toast(y.message);
      } finally {
        v.value = !1;
      }
    }
    async function f(y, k, U = {}) {
      v.value = !0;
      try {
        const J = await E.post("bookings-status", { id: g.id, status: y, ...U });
        $("changed", k + (J.email === !1 ? " L’email non è partita." : "")), $("close");
      } catch (J) {
        i.toast(J.message);
      } finally {
        v.value = !1;
      }
    }
    async function u() {
      const y = t.value.people, k = t.value.time;
      await f("cancelled", `Prenotazione annullata. ${y} ${y === 1 ? "posto" : "posti"} di nuovo liberi alle ${k}.`, {
        send_email: d.value.send && !!t.value.email,
        reason: d.value.reason
      });
    }
    async function _() {
      try {
        const y = await E.post("bookings-resend", { id: g.id });
        i.toast(y.email ? "Email inviata di nuovo." : "L’email non è partita neanche stavolta: controlla l’indirizzo o l’hosting."), await o(), $("changed");
      } catch (y) {
        i.toast(y.message);
      }
    }
    return pe(
      () => b.value.date,
      (y, k) => {
        k && y !== k && (b.value.time = "");
      }
    ), (y, k) => (l(), n(x, null, [
      t.value && !r.value ? (l(), Q(le, {
        key: 0,
        title: t.value.name,
        drawer: "",
        width: "460px",
        onClose: k[10] || (k[10] = (U) => $("close"))
      }, {
        subtitle: P(() => {
          var U;
          return [
            e("p", nt, [
              z(c((U = C(Ce)[t.value.status]) == null ? void 0 : U.label) + " · ", 1),
              e("span", ot, c(t.value.code), 1),
              z(" · " + c(t.value.source === "panel" ? "dal pannello" : "dal sito"), 1)
            ])
          ];
        }),
        foot: P(() => [
          N.value ? (l(), n("button", {
            key: 0,
            type: "button",
            class: "btn pz-ghost pz-danger",
            onClick: k[9] || (k[9] = (U) => r.value = !0)
          }, "Annulla prenotazione")) : w("", !0),
          k[21] || (k[21] = e("span", { class: "pz-spacer" }, null, -1)),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: !Z.value || v.value || s.value && !b.value.time,
            onClick: j
          }, "Salva le modifiche", 8, It)
        ]),
        default: P(() => [
          S.value ? (l(), n("div", st, [
            e("span", it, c(S.value.what), 1),
            e("span", null, [
              z(c(S.value.when), 1),
              S.value.by ? (l(), n(x, { key: 0 }, [
                z(" · " + c(S.value.by), 1)
              ], 64)) : w("", !0)
            ]),
            e("span", null, c(t.value.reason ? `Motivo: ${t.value.reason}` : "Nessun motivo indicato"), 1)
          ])) : w("", !0),
          e("div", ut, [
            t.value.phone ? (l(), n("a", {
              key: 0,
              href: `tel:${t.value.phone.replace(/\s/g, "")}`
            }, c(t.value.phone), 9, rt)) : w("", !0),
            t.value.email ? (l(), n("a", {
              key: 1,
              href: `mailto:${t.value.email}`
            }, c(t.value.email), 9, dt)) : w("", !0),
            t.value.notes ? (l(), n("span", pt, "«" + c(t.value.notes) + "»", 1)) : w("", !0)
          ]),
          t.value.email_failed ? (l(), n("div", vt, [
            k[15] || (k[15] = e("span", null, "L'ultima email al cliente non è partita.", -1)),
            e("button", {
              type: "button",
              class: "btn btn-white btn-small",
              onClick: _
            }, "Riprova l'invio")
          ])) : w("", !0),
          e("div", mt, [
            e("label", ct, [
              k[16] || (k[16] = z("Persone", -1)),
              A(e("input", {
                "onUpdate:modelValue": k[0] || (k[0] = (U) => b.value.people = U),
                class: "input",
                type: "number",
                min: "1",
                disabled: !s.value
              }, null, 8, bt), [
                [q, b.value.people]
              ])
            ]),
            e("label", yt, [
              k[17] || (k[17] = z("Data", -1)),
              A(e("input", {
                "onUpdate:modelValue": k[1] || (k[1] = (U) => b.value.date = U),
                class: "input",
                type: "date",
                disabled: !s.value
              }, null, 8, ft), [
                [q, b.value.date]
              ])
            ]),
            F(je, {
              modelValue: b.value.time,
              "onUpdate:modelValue": k[2] || (k[2] = (U) => b.value.time = U),
              date: b.value.date,
              people: Number(b.value.people),
              exclude: t.value.id,
              current: t.value.date === b.value.date ? t.value.time : "",
              disabled: !s.value
            }, null, 8, ["modelValue", "date", "people", "exclude", "current", "disabled"])
          ]),
          s.value ? (l(), n("p", gt, "Se cambi data, ora o persone il cliente riceve una nuova conferma.")) : w("", !0),
          t.value.status === "confirmed" ? (l(), n("div", zt, [
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: v.value,
              onClick: k[3] || (k[3] = (U) => f("arrived", `${t.value.name}: arrivati.`))
            }, "Segna come arrivati", 8, kt),
            e("button", {
              type: "button",
              class: "btn btn-white",
              disabled: v.value,
              onClick: k[4] || (k[4] = (U) => f("noshow", `${t.value.name}: non presentati.`))
            }, "Non presentati", 8, $t)
          ])) : t.value.status === "pending" ? (l(), n("div", _t, [
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: v.value,
              onClick: k[5] || (k[5] = (U) => f("confirmed", "Prenotazione confermata. Il cliente riceve l’email."))
            }, "Accetta", 8, wt),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: k[6] || (k[6] = (U) => $("review"))
            }, "Rifiuta…")
          ])) : t.value.status === "arrived" || t.value.status === "noshow" ? (l(), n("div", ht, [
            e("button", {
              type: "button",
              class: "btn btn-white",
              disabled: v.value,
              onClick: k[7] || (k[7] = (U) => f("confirmed", `${t.value.name}: di nuovo confermata.`))
            }, "Torna a confermata", 8, Ct)
          ])) : w("", !0),
          e("label", Vt, [
            k[18] || (k[18] = z("Note interne", -1)),
            A(e("textarea", {
              "onUpdate:modelValue": k[8] || (k[8] = (U) => b.value.internal_notes = U),
              class: "input",
              rows: "2",
              placeholder: "Le vede solo chi usa il pannello"
            }, null, 512), [
              [q, b.value.internal_notes]
            ])
          ]),
          t.value.emails.length ? (l(), n("div", St, [
            k[19] || (k[19] = e("span", { class: "pz-strong pz-small" }, "Email al cliente", -1)),
            (l(!0), n(x, null, R(t.value.emails, (U, J) => (l(), n("details", {
              key: "m" + J,
              class: "pz-history"
            }, [
              e("summary", {
                class: te({ "pz-danger": !U.ok })
              }, c(C(Be)[U.type] || U.type) + " · " + c(I(U.at)) + c(U.ok ? "" : " · non partita"), 3),
              e("div", xt, [
                e("span", Ut, "A " + c(U.to), 1),
                U.text ? (l(), n(x, { key: 0 }, [
                  e("span", At, c(U.subject), 1),
                  e("span", Lt, c(U.text.trim()), 1)
                ], 64)) : (l(), n("span", Mt, "Il testo si conserva solo per le email inviate dalla versione 1.1.2."))
              ])
            ]))), 128))
          ])) : w("", !0),
          e("details", Nt, [
            k[20] || (k[20] = e("summary", null, "Cronologia", -1)),
            e("ul", null, [
              t.value.terms_version ? (l(), n("li", qt, "Condizioni accettate: versione " + c(t.value.terms_version), 1)) : w("", !0),
              (l(!0), n(x, null, R(t.value.history, (U, J) => (l(), n("li", {
                key: "h" + J
              }, [
                e("span", Dt, c(U.at), 1),
                e("span", null, [
                  z(c(U.what), 1),
                  U.by ? (l(), n(x, { key: 0 }, [
                    z(" · " + c(U.by), 1)
                  ], 64)) : w("", !0)
                ])
              ]))), 128))
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : w("", !0),
      t.value && r.value ? (l(), Q(le, {
        key: 1,
        title: `Annullare la prenotazione di ${t.value.name}?`,
        alert: "",
        width: "460px",
        onClose: k[14] || (k[14] = (U) => r.value = !1)
      }, {
        foot: P(() => [
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: k[13] || (k[13] = (U) => r.value = !1)
          }, "Tieni la prenotazione"),
          e("button", {
            type: "button",
            class: "btn btn-danger",
            disabled: v.value,
            onClick: u
          }, [
            F(C(Y), { name: "close" }),
            k[25] || (k[25] = z("Annulla prenotazione", -1))
          ], 8, Et)
        ]),
        default: P(() => [
          e("p", jt, c(t.value.people === 1 ? "Il posto" : `I ${t.value.people} posti`) + " delle " + c(t.value.time) + " di " + c(C(re)(t.value.date)) + " tornano prenotabili sul sito. Non si può tornare indietro: per ripristinarla dovrai crearne una nuova. ", 1),
          t.value.email ? (l(), n("label", Tt, [
            A(e("input", {
              "onUpdate:modelValue": k[11] || (k[11] = (U) => d.value.send = U),
              type: "checkbox"
            }, null, 512), [
              [xe, d.value.send]
            ]),
            k[22] || (k[22] = z()),
            e("span", null, "Invia l'email «Annullata» a " + c(t.value.email), 1)
          ])) : w("", !0),
          e("label", Rt, [
            k[23] || (k[23] = z("Motivo ", -1)),
            k[24] || (k[24] = e("span", { class: "muted" }, "Facoltativo, compare nell'email.", -1)),
            A(e("input", {
              "onUpdate:modelValue": k[12] || (k[12] = (U) => d.value.reason = U),
              class: "input",
              placeholder: "Per esempio: ci ha chiamato per disdire"
            }, null, 512), [
              [q, d.value.reason]
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : w("", !0)
    ], 64));
  }
}, Ot = {
  key: 0,
  class: "pz-empty"
}, Ft = { class: "pz-req-top" }, Bt = { class: "pz-grow" }, Gt = { class: "pz-strong" }, Kt = { class: "muted" }, Qt = { class: "muted pz-small" }, Yt = { class: "mono" }, Wt = {
  key: 0,
  class: "muted pz-small"
}, Ht = {
  key: 0,
  class: "pz-row-btns"
}, Xt = ["onClick"], Jt = ["disabled", "onClick"], Zt = {
  key: 0,
  class: "pz-reject"
}, el = { class: "pz-fieldset" }, tl = ["onUpdate:modelValue", "name", "value"], ll = { class: "pz-radio" }, al = ["onUpdate:modelValue", "name", "value"], nl = { class: "pz-radio" }, ol = ["onUpdate:modelValue", "name", "value"], sl = ["onUpdate:modelValue"], il = { class: "pz-row-btns pz-end" }, ul = ["onClick"], rl = ["disabled", "onClick"], dl = {
  __name: "ReviewDialog",
  emits: ["close", "changed"],
  setup(M, { emit: h }) {
    const g = h, $ = se(), i = be("pz-go"), t = L(null), b = Re({});
    ve(async () => {
      try {
        t.value = (await E.get("bookings-pending")).rows;
      } catch (d) {
        $.toast(d.message), t.value = [];
      }
    });
    const v = (d) => b[d] ?? (b[d] = { mode: "", label: "", pick: 0, custom: "", busy: !1 });
    async function r(d, o) {
      const s = v(d.id);
      let S = "";
      if (o === "rejected") {
        const I = d.reasons || [];
        if (s.pick < I.length) S = I[s.pick];
        else if (s.pick === I.length + 1 && (S = s.custom.trim(), !S))
          return $.toast("Scrivi il motivo, oppure scegli «Nessun motivo».");
      }
      s.busy = !0;
      try {
        const I = await E.post("bookings-status", { id: d.id, status: o, reason: S }), N = I.email === !1 ? "email non partita" : I.email ? "email inviata" : "senza email";
        s.mode = "done", s.label = (o === "confirmed" ? "Accettata, " : "Rifiutata, ") + N, s.ok = o === "confirmed", g("changed");
      } catch (I) {
        $.toast(I.message);
      } finally {
        s.busy = !1;
      }
    }
    return (d, o) => (l(), Q(le, {
      title: "Richieste da approvare",
      width: "600px",
      onClose: o[2] || (o[2] = (s) => g("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-primary",
          onClick: o[1] || (o[1] = (s) => g("close"))
        }, "Fatto")
      ]),
      default: P(() => [
        o[6] || (o[6] = e("p", { class: "muted pz-m0" }, "Finché non decidi, i posti restano occupati. Il cliente riceve un'email con la tua risposta.", -1)),
        t.value && !t.value.length ? (l(), n("p", Ot, "Nessuna richiesta in attesa.")) : w("", !0),
        (l(!0), n(x, null, R(t.value || [], (s) => (l(), n("div", {
          key: s.id,
          class: "pz-req"
        }, [
          e("div", Ft, [
            e("div", Bt, [
              e("div", Gt, [
                z(c(s.name) + " ", 1),
                e("span", Kt, "· " + c(s.people) + " persone", 1)
              ]),
              e("div", Qt, [
                z(c(s.when) + " · ", 1),
                e("span", Yt, c(s.phone), 1)
              ]),
              s.notes ? (l(), n("div", Wt, "«" + c(s.notes) + "»", 1)) : w("", !0)
            ]),
            v(s.id).mode ? v(s.id).mode === "done" ? (l(), n("span", {
              key: 1,
              class: te(["pz-small", v(s.id).ok ? "pz-ok" : "pz-danger"])
            }, c(v(s.id).label), 3)) : w("", !0) : (l(), n("div", Ht, [
              e("button", {
                type: "button",
                class: "btn btn-white btn-small",
                onClick: (S) => v(s.id).mode = "rejecting"
              }, "Rifiuta", 8, Xt),
              e("button", {
                type: "button",
                class: "btn btn-primary btn-small",
                disabled: v(s.id).busy,
                onClick: (S) => r(s, "confirmed")
              }, "Accetta", 8, Jt)
            ]))
          ]),
          v(s.id).mode === "rejecting" ? (l(), n("div", Zt, [
            e("fieldset", el, [
              o[5] || (o[5] = e("legend", { class: "pz-strong" }, [
                z("Motivo "),
                e("span", { class: "muted" }, "· lo legge il cliente nell'email")
              ], -1)),
              (l(!0), n(x, null, R(s.reasons, (S, I) => (l(), n("label", {
                key: I,
                class: "pz-radio"
              }, [
                A(e("input", {
                  "onUpdate:modelValue": (N) => v(s.id).pick = N,
                  type: "radio",
                  name: `rsn-${s.id}`,
                  value: I
                }, null, 8, tl), [
                  [ce, v(s.id).pick]
                ]),
                z(c(S), 1)
              ]))), 128)),
              e("label", ll, [
                A(e("input", {
                  "onUpdate:modelValue": (S) => v(s.id).pick = S,
                  type: "radio",
                  name: `rsn-${s.id}`,
                  value: s.reasons.length
                }, null, 8, al), [
                  [ce, v(s.id).pick]
                ]),
                o[3] || (o[3] = z("Nessun motivo nell'email", -1))
              ]),
              e("label", nl, [
                A(e("input", {
                  "onUpdate:modelValue": (S) => v(s.id).pick = S,
                  type: "radio",
                  name: `rsn-${s.id}`,
                  value: s.reasons.length + 1
                }, null, 8, ol), [
                  [ce, v(s.id).pick]
                ]),
                o[4] || (o[4] = z("Altro motivo…", -1))
              ])
            ]),
            v(s.id).pick === s.reasons.length + 1 ? A((l(), n("textarea", {
              key: 0,
              "onUpdate:modelValue": (S) => v(s.id).custom = S,
              class: "input",
              rows: "2",
              "aria-label": "Scrivi il motivo",
              placeholder: "Scrivi il motivo"
            }, null, 8, sl)), [
              [q, v(s.id).custom]
            ]) : w("", !0),
            e("a", {
              href: "#/app/prenotazioni/impostazioni",
              class: "muted pz-small",
              onClick: o[0] || (o[0] = me((S) => (g("close"), C(i)("impostazioni")), ["prevent"]))
            }, "Modifica l'elenco dei motivi in Impostazioni"),
            e("div", il, [
              e("button", {
                type: "button",
                class: "btn pz-ghost btn-small",
                onClick: (S) => v(s.id).mode = ""
              }, "Indietro", 8, ul),
              e("button", {
                type: "button",
                class: "btn btn-danger btn-small",
                disabled: v(s.id).busy,
                onClick: (S) => r(s, "rejected")
              }, "Rifiuta e avvisa il cliente", 8, rl)
            ])
          ])) : w("", !0)
        ]))), 128))
      ]),
      _: 1
    }));
  }
}, pl = { class: "pz-grid3" }, vl = { class: "field-label" }, ml = { class: "field-label" }, cl = {
  key: 0,
  class: "muted pz-small pz-m0"
}, bl = { class: "pz-grid2" }, yl = { class: "field-label" }, fl = { class: "field-label" }, gl = { class: "field-label" }, zl = { class: "field-label" }, kl = { class: "field-label" }, $l = { class: "pz-check" }, _l = ["disabled"], wl = {
  __name: "NewBooking",
  props: { date: { type: String, default: "" } },
  emits: ["close", "saved"],
  setup(M, { emit: h }) {
    const g = M, $ = h, i = se(), t = L({ people: 2, date: g.date, time: "", first_name: "", last_name: "", phone: "", email: "", notes: "", send_email: !0 }), b = L(""), v = L(!1);
    async function r() {
      v.value = !0;
      try {
        const d = await E.post("bookings-create", { ...t.value, people: Number(t.value.people) });
        let o = `Prenotazione salvata per le ${d.booking.time}.`;
        d.email === !0 && (o += " Il cliente riceve la conferma."), d.email === !1 && (o += " La conferma per email non è partita."), d.warning && (o += " " + d.warning), $("saved", o), $("close");
      } catch (d) {
        i.toast(d.message);
      } finally {
        v.value = !1;
      }
    }
    return (d, o) => (l(), Q(le, {
      title: "Nuova prenotazione",
      width: "560px",
      onClose: o[11] || (o[11] = (s) => $("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: o[10] || (o[10] = (s) => $("close"))
        }, "Annulla"),
        e("button", {
          type: "submit",
          form: "pz-new",
          class: "btn btn-primary",
          disabled: v.value || !t.value.time
        }, "Salva prenotazione", 8, _l)
      ]),
      default: P(() => [
        e("form", {
          id: "pz-new",
          class: "pz-form",
          onSubmit: me(r, ["prevent"])
        }, [
          e("div", pl, [
            e("label", vl, [
              o[12] || (o[12] = z("Persone", -1)),
              A(e("input", {
                "onUpdate:modelValue": o[0] || (o[0] = (s) => t.value.people = s),
                class: "input",
                type: "number",
                min: "1",
                required: ""
              }, null, 512), [
                [q, t.value.people]
              ])
            ]),
            e("label", ml, [
              o[13] || (o[13] = z("Data", -1)),
              A(e("input", {
                "onUpdate:modelValue": o[1] || (o[1] = (s) => t.value.date = s),
                class: "input",
                type: "date",
                required: ""
              }, null, 512), [
                [q, t.value.date]
              ])
            ]),
            F(je, {
              modelValue: t.value.time,
              "onUpdate:modelValue": o[2] || (o[2] = (s) => t.value.time = s),
              date: t.value.date,
              people: Number(t.value.people),
              onInfo: o[3] || (o[3] = (s) => b.value = s)
            }, null, 8, ["modelValue", "date", "people"])
          ]),
          b.value ? (l(), n("p", cl, c(b.value), 1)) : w("", !0),
          e("div", bl, [
            e("label", yl, [
              o[14] || (o[14] = z("Nome", -1)),
              A(e("input", {
                "onUpdate:modelValue": o[4] || (o[4] = (s) => t.value.first_name = s),
                class: "input",
                autocomplete: "off",
                required: ""
              }, null, 512), [
                [q, t.value.first_name]
              ])
            ]),
            e("label", fl, [
              o[15] || (o[15] = z("Cognome", -1)),
              A(e("input", {
                "onUpdate:modelValue": o[5] || (o[5] = (s) => t.value.last_name = s),
                class: "input",
                autocomplete: "off"
              }, null, 512), [
                [q, t.value.last_name]
              ])
            ]),
            e("label", gl, [
              o[16] || (o[16] = z("Telefono", -1)),
              A(e("input", {
                "onUpdate:modelValue": o[6] || (o[6] = (s) => t.value.phone = s),
                class: "input",
                type: "tel",
                autocomplete: "off"
              }, null, 512), [
                [q, t.value.phone]
              ])
            ]),
            e("label", zl, [
              o[17] || (o[17] = z("Email ", -1)),
              o[18] || (o[18] = e("span", { class: "muted" }, "Facoltativa", -1)),
              A(e("input", {
                "onUpdate:modelValue": o[7] || (o[7] = (s) => t.value.email = s),
                class: "input",
                type: "email",
                autocomplete: "off"
              }, null, 512), [
                [q, t.value.email]
              ])
            ])
          ]),
          e("label", kl, [
            o[19] || (o[19] = z("Note", -1)),
            A(e("textarea", {
              "onUpdate:modelValue": o[8] || (o[8] = (s) => t.value.notes = s),
              class: "input",
              rows: "2"
            }, null, 512), [
              [q, t.value.notes]
            ])
          ]),
          e("label", $l, [
            A(e("input", {
              "onUpdate:modelValue": o[9] || (o[9] = (s) => t.value.send_email = s),
              type: "checkbox"
            }, null, 512), [
              [xe, t.value.send_email]
            ]),
            o[20] || (o[20] = z()),
            o[21] || (o[21] = e("span", null, "Invia la conferma per email, se c'è l'indirizzo", -1))
          ])
        ], 32)
      ]),
      _: 1
    }));
  }
}, hl = { class: "pz-grid2" }, Cl = { class: "field-label" }, Vl = { class: "field-label" }, Sl = { class: "field-label" }, xl = ["disabled"], Ul = {
  __name: "ExportDialog",
  props: { date: { type: String, default: "" } },
  emits: ["close"],
  setup(M, { emit: h }) {
    const g = M, $ = h, i = se(), t = ye(g.date || de(/* @__PURE__ */ new Date())), b = L({
      from: de(new Date(t.getFullYear(), t.getMonth(), 1)),
      to: de(new Date(t.getFullYear(), t.getMonth() + 1, 0)),
      status: "all"
    }), v = L(!1);
    async function r() {
      if (b.value.to < b.value.from) return i.toast("La fine viene prima dell’inizio.");
      v.value = !0;
      try {
        const d = await E.get("bookings-export", b.value);
        Ke(d.filename, d.csv), i.toast(`File ${d.filename} scaricato: ${d.count} ${d.count === 1 ? "prenotazione" : "prenotazioni"}.`), $("close");
      } catch (d) {
        i.toast(d.message);
      } finally {
        v.value = !1;
      }
    }
    return (d, o) => (l(), Q(le, {
      title: "Esporta CSV",
      width: "440px",
      onClose: o[4] || (o[4] = (s) => $("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: o[3] || (o[3] = (s) => $("close"))
        }, "Annulla"),
        e("button", {
          type: "button",
          class: "btn btn-primary",
          disabled: v.value,
          onClick: r
        }, "Scarica il file", 8, xl)
      ]),
      default: P(() => [
        e("div", hl, [
          e("label", Cl, [
            o[5] || (o[5] = z("Dal", -1)),
            A(e("input", {
              "onUpdate:modelValue": o[0] || (o[0] = (s) => b.value.from = s),
              class: "input",
              type: "date"
            }, null, 512), [
              [q, b.value.from]
            ])
          ]),
          e("label", Vl, [
            o[6] || (o[6] = z("Al", -1)),
            A(e("input", {
              "onUpdate:modelValue": o[1] || (o[1] = (s) => b.value.to = s),
              class: "input",
              type: "date"
            }, null, 512), [
              [q, b.value.to]
            ])
          ])
        ]),
        e("label", Sl, [
          o[8] || (o[8] = z("Stato ", -1)),
          A(e("select", {
            "onUpdate:modelValue": o[2] || (o[2] = (s) => b.value.status = s),
            class: "input"
          }, [...o[7] || (o[7] = [
            e("option", { value: "all" }, "Tutti gli stati", -1),
            e("option", { value: "active" }, "Solo confermate e arrivati", -1)
          ])], 512), [
            [ze, b.value.status]
          ])
        ]),
        o[9] || (o[9] = e("p", { class: "muted pz-m0" }, "Il file si apre con Excel o Numbers.", -1))
      ]),
      _: 1
    }));
  }
}, Al = { class: "pz-body" }, Ll = {
  key: 0,
  class: "alert alert-error",
  role: "alert"
}, Ml = { class: "pz-daybar" }, Nl = { class: "pz-h2" }, ql = { class: "muted" }, Dl = { class: "pz-banner-text" }, Il = { class: "muted" }, jl = {
  key: 1,
  class: "pz-note"
}, Tl = {
  class: "pz-card pz-table-card",
  "aria-label": "Prenotazioni del giorno"
}, Rl = {
  key: 0,
  class: "pz-empty"
}, El = {
  key: 1,
  class: "pz-table"
}, Pl = { class: "mono pz-strong" }, Ol = ["onClick"], Fl = {
  key: 0,
  class: "pz-sub pz-danger"
}, Bl = {
  key: 1,
  class: "pz-sub"
}, Gl = { class: "mono" }, Kl = { class: "mono pz-small" }, Ql = ["href"], Yl = { class: "pz-c-act" }, Wl = ["disabled", "onClick"], Hl = ["disabled", "onClick"], Xl = ["disabled", "onClick"], Jl = ["aria-label", "onClick"], Zl = {
  key: 2,
  class: "muted"
}, ea = {
  __name: "Bookings",
  props: { query: { type: Object, default: () => ({}) } },
  setup(M) {
    const h = M, g = se(), $ = be("pz-go"), i = be("pz-actions"), t = L(null), b = L(""), v = L(h.query.new ? "new" : null), r = L(null), d = L(null), o = T(() => /^\d{4}-\d{2}-\d{2}$/.test(h.query.date || "") ? h.query.date : ""), s = T(() => {
      if (!t.value) return "";
      const j = re(t.value.date);
      return t.value.date === t.value.today ? `Oggi, ${j}` : j.charAt(0).toUpperCase() + j.slice(1);
    });
    async function S() {
      b.value = "";
      try {
        t.value = await E.get("bookings-day", o.value ? { date: o.value } : {});
      } catch (j) {
        b.value = j.message;
      }
    }
    pe(o, S, { immediate: !0 }), i.value = [
      { label: "Esporta CSV", run: () => v.value = "csv" },
      { label: "Nuova prenotazione", icon: "plus", primary: !0, run: () => v.value = "new" }
    ], Se(() => i.value = []);
    function I(j) {
      $("", { date: Ge(t.value.date, j) });
    }
    function N(j) {
      r.value = j.id, v.value = "detail";
    }
    async function G(j, f, u) {
      d.value = j.id;
      try {
        const _ = await E.post("bookings-status", { id: j.id, status: f });
        g.toast(u + (_.email === !1 ? " L’email non è partita: riprova dal dettaglio." : "")), await S();
      } catch (_) {
        g.toast(_.message);
      } finally {
        d.value = null;
      }
    }
    function Z(j) {
      j && g.toast(j), S();
    }
    return (j, f) => {
      var u, _;
      return l(), n("div", Al, [
        b.value ? (l(), n("div", Ll, [
          F(C(Y), { name: "warning" }),
          e("p", null, c(b.value), 1)
        ])) : w("", !0),
        t.value ? (l(), n(x, { key: 1 }, [
          e("div", Ml, [
            e("button", {
              type: "button",
              class: "pz-icon-btn",
              "aria-label": "Giorno precedente",
              onClick: f[0] || (f[0] = (y) => I(-1))
            }, [
              F(C(Y), { name: "back" })
            ]),
            e("h2", Nl, c(s.value), 1),
            e("button", {
              type: "button",
              class: "pz-icon-btn pz-flip",
              "aria-label": "Giorno successivo",
              onClick: f[1] || (f[1] = (y) => I(1))
            }, [
              F(C(Y), { name: "back" })
            ]),
            e("span", ql, c(C(ee)(t.value.count, "prenotazione", "prenotazioni")) + " · " + c(C(ee)(t.value.people, "persona", "persone")), 1),
            f[11] || (f[11] = e("span", { class: "pz-spacer" }, null, -1)),
            t.value.date !== t.value.today ? (l(), n("button", {
              key: 0,
              type: "button",
              class: "btn btn-white btn-small",
              onClick: f[2] || (f[2] = (y) => C($)(""))
            }, "Oggi")) : w("", !0),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: f[3] || (f[3] = (y) => C($)("calendario", { month: t.value.date.slice(0, 7) }))
            }, [
              F(C(Y), { name: "calendar" }),
              f[10] || (f[10] = z("Calendario", -1))
            ])
          ]),
          t.value.pending.count ? (l(), n("button", {
            key: 0,
            type: "button",
            class: "pz-banner",
            onClick: f[4] || (f[4] = (y) => v.value = "review")
          }, [
            f[12] || (f[12] = e("span", {
              class: "pz-dot",
              "aria-hidden": "true"
            }, null, -1)),
            e("span", Dl, [
              e("strong", null, c(C(ee)(t.value.pending.count, "richiesta da approvare", "richieste da approvare")), 1),
              e("span", Il, " · la prima per " + c(t.value.pending.first), 1)
            ]),
            f[13] || (f[13] = e("span", { class: "pz-banner-cta" }, "Rivedi", -1))
          ])) : w("", !0),
          t.value.day.open ? w("", !0) : (l(), n("p", jl, c(t.value.day.reason === "rest" ? "Giorno di riposo." : t.value.day.reason === "manual" ? "Giorno chiuso da te." : "Giorno in chiusura.") + " " + c(t.value.day.message) + " Le prenotazioni già fatte restano qui sotto. ", 1)),
          e("section", Tl, [
            t.value.rows.length ? (l(), n("table", El, [
              f[15] || (f[15] = e("thead", null, [
                e("tr", null, [
                  e("th", { class: "pz-c-time" }, "Ora"),
                  e("th", null, "Nome"),
                  e("th", { class: "pz-c-num" }, "Persone"),
                  e("th", null, "Telefono"),
                  e("th", null, "Stato"),
                  e("th", { class: "pz-c-act" }, [
                    e("span", { class: "sr-only" }, "Azioni")
                  ])
                ])
              ], -1)),
              e("tbody", null, [
                (l(!0), n(x, null, R(t.value.rows, (y) => {
                  var k, U;
                  return l(), n("tr", {
                    key: y.id,
                    class: te({ "is-dim": y.status === "cancelled" || y.status === "rejected" })
                  }, [
                    e("td", Pl, c(y.time), 1),
                    e("td", null, [
                      e("button", {
                        type: "button",
                        class: "pz-link",
                        onClick: (J) => N(y)
                      }, c(y.name), 9, Ol),
                      y.email_failed ? (l(), n("span", Fl, [
                        F(C(Y), { name: "warning" }),
                        f[14] || (f[14] = z("Email non partita", -1))
                      ])) : w("", !0),
                      y.notes ? (l(), n("span", Bl, c(y.notes), 1)) : w("", !0)
                    ]),
                    e("td", Gl, c(y.people), 1),
                    e("td", Kl, [
                      y.phone ? (l(), n("a", {
                        key: 0,
                        href: `tel:${y.phone.replace(/\s/g, "")}`
                      }, c(y.phone), 9, Ql)) : w("", !0)
                    ]),
                    e("td", null, [
                      e("span", {
                        class: te(["pz-status", `is-${(k = C(Ce)[y.status]) == null ? void 0 : k.tone}`])
                      }, c((U = C(Ce)[y.status]) == null ? void 0 : U.label), 3)
                    ]),
                    e("td", Yl, [
                      y.status === "confirmed" ? (l(), n("button", {
                        key: 0,
                        type: "button",
                        class: "btn btn-white btn-small",
                        disabled: d.value === y.id,
                        onClick: (J) => G(y, "arrived", `${y.name}: arrivati.`)
                      }, "Arrivati", 8, Wl)) : y.status === "pending" ? (l(), n("button", {
                        key: 1,
                        type: "button",
                        class: "btn btn-primary btn-small",
                        disabled: d.value === y.id,
                        onClick: (J) => G(y, "confirmed", `${y.name}: prenotazione confermata.`)
                      }, "Accetta", 8, Hl)) : y.status === "arrived" || y.status === "noshow" ? (l(), n("button", {
                        key: 2,
                        type: "button",
                        class: "btn pz-ghost btn-small",
                        disabled: d.value === y.id,
                        onClick: (J) => G(y, "confirmed", `${y.name}: di nuovo confermata.`)
                      }, "Ripristina", 8, Xl)) : w("", !0),
                      e("button", {
                        type: "button",
                        class: "btn btn-white btn-small",
                        "aria-label": `Gestisci la prenotazione di ${y.name}`,
                        onClick: (J) => N(y)
                      }, "Gestisci", 8, Jl)
                    ])
                  ], 2);
                }), 128))
              ])
            ])) : (l(), n("p", Rl, "Nessuna prenotazione in questo giorno."))
          ])
        ], 64)) : b.value ? w("", !0) : (l(), n("p", Zl, "Carico…")),
        v.value === "review" ? (l(), Q(dl, {
          key: 3,
          onClose: f[5] || (f[5] = (y) => v.value = null),
          onChanged: S
        })) : w("", !0),
        v.value === "detail" ? (l(), Q(Pt, {
          key: 4,
          id: r.value,
          onClose: f[6] || (f[6] = (y) => v.value = null),
          onChanged: Z,
          onReview: f[7] || (f[7] = (y) => v.value = "review")
        }, null, 8, ["id"])) : w("", !0),
        v.value === "new" ? (l(), Q(wl, {
          key: 5,
          date: (u = t.value) == null ? void 0 : u.date,
          onClose: f[8] || (f[8] = (y) => v.value = null),
          onSaved: Z
        }, null, 8, ["date"])) : w("", !0),
        v.value === "csv" ? (l(), Q(Ul, {
          key: 6,
          date: (_ = t.value) == null ? void 0 : _.date,
          onClose: f[9] || (f[9] = (y) => v.value = null)
        }, null, 8, ["date"])) : w("", !0)
      ]);
    };
  }
}, ta = { class: "pz-body" }, la = {
  key: 0,
  class: "alert alert-error",
  role: "alert"
}, aa = { class: "pz-daybar" }, na = { class: "pz-h2" }, oa = { class: "muted" }, sa = ["aria-label"], ia = {
  key: 0,
  class: "pz-month-empty"
}, ua = ["href", "aria-label", "onClick"], ra = { class: "pz-month-n" }, da = {
  key: 1,
  class: "pz-tag is-quiet"
}, pa = {
  __name: "MonthCalendar",
  props: { query: { type: Object, default: () => ({}) } },
  setup(M) {
    const h = M, g = be("pz-go"), $ = be("pz-actions"), i = L(null), t = L(""), b = T(() => /^\d{4}-\d{2}$/.test(h.query.month || "") ? h.query.month : "");
    pe(
      b,
      async () => {
        try {
          i.value = await E.get("bookings-month", b.value ? { month: b.value } : {});
        } catch (d) {
          t.value = d.message;
        }
      },
      { immediate: !0 }
    ), $.value = [{ label: "Nuova prenotazione", icon: "plus", primary: !0, run: () => g("", { new: "1" }) }], Se(() => $.value = []);
    const v = T(() => {
      if (!i.value) return [];
      const d = i.value.days[0].weekday - 1;
      return [...Array.from({ length: d }, () => null), ...i.value.days];
    }), r = (d) => g("calendario", { month: De(i.value.month, d) });
    return (d, o) => (l(), n("div", ta, [
      t.value ? (l(), n("div", la, [
        F(C(Y), { name: "warning" }),
        e("p", null, c(t.value), 1)
      ])) : w("", !0),
      i.value ? (l(), n(x, { key: 1 }, [
        e("div", aa, [
          e("button", {
            type: "button",
            class: "pz-icon-btn",
            "aria-label": "Mese precedente",
            onClick: o[0] || (o[0] = (s) => r(-1))
          }, [
            F(C(Y), { name: "back" })
          ]),
          e("h2", na, c(C(Ve)(i.value.month)), 1),
          e("button", {
            type: "button",
            class: "pz-icon-btn pz-flip",
            "aria-label": "Mese successivo",
            onClick: o[1] || (o[1] = (s) => r(1))
          }, [
            F(C(Y), { name: "back" })
          ]),
          e("span", oa, c(C(ee)(i.value.total, "prenotazione", "prenotazioni")) + " nel mese", 1),
          o[3] || (o[3] = e("span", { class: "pz-spacer" }, null, -1)),
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: o[2] || (o[2] = (s) => C(g)(""))
          }, "Torna all'elenco di oggi")
        ]),
        e("section", {
          class: "pz-card pz-month",
          "aria-label": C(Ve)(i.value.month)
        }, [
          (l(!0), n(x, null, R(C(qe), (s) => (l(), n("span", {
            key: s,
            class: "pz-month-wd",
            "aria-hidden": "true"
          }, c(s), 1))), 128)),
          (l(!0), n(x, null, R(v.value, (s, S) => (l(), n(x, { key: S }, [
            s ? (l(), n("a", {
              key: 1,
              class: te(["pz-month-day", { "is-today": s.date === i.value.today, "is-past": s.past, "is-closed": s.reason }]),
              href: `#/app/prenotazioni?date=${s.date}`,
              "aria-label": `${s.day}${s.count ? ", " + C(ee)(s.count, "prenotazione", "prenotazioni") : ""}${s.label ? ", " + s.label : ""}`,
              onClick: me((I) => C(g)("", { date: s.date }), ["prevent"])
            }, [
              e("span", ra, c(s.day), 1),
              s.count ? (l(), n("span", {
                key: 0,
                class: te(["pz-tag", { "is-dark": s.date === i.value.today }])
              }, c(C(ee)(s.count, "prenotazione", "prenotazioni")), 3)) : s.label ? (l(), n("span", da, c(s.label), 1)) : w("", !0)
            ], 10, ua)) : (l(), n("span", ia))
          ], 64))), 128))
        ], 8, sa),
        o[4] || (o[4] = e("p", { class: "muted pz-small" }, "Tocca un giorno per vedere le sue prenotazioni.", -1))
      ], 64)) : w("", !0)
    ]));
  }
}, va = { class: "pz-list-box" }, ma = { class: "mono pz-small pz-w-when" }, ca = { class: "pz-grow" }, ba = { class: "muted" }, ya = { class: "field-label" }, fa = ["disabled"], ga = {
  __name: "CancelMany",
  props: {
    list: { type: Array, required: !0 },
    // [{ id, when, name, people }]
    reason: { type: String, default: "" }
  },
  emits: ["close", "done"],
  setup(M, { emit: h }) {
    const g = M, $ = h, i = se(), t = L(g.reason), b = L(!1), v = g.list.length;
    async function r() {
      b.value = !0;
      try {
        const d = await E.post("bookings-cancel-many", { ids: g.list.map((s) => s.id), reason: t.value, send_email: !0 });
        let o = `${d.cancelled} ${d.cancelled === 1 ? "prenotazione annullata" : "prenotazioni annullate"}, email inviate.`;
        d.failed && (o = `${d.cancelled} annullate; ${d.failed} email non sono partite: le trovi segnate nell'elenco.`), $("done", o);
      } catch (d) {
        i.toast(d.message);
      } finally {
        b.value = !1;
      }
    }
    return (d, o) => (l(), Q(le, {
      title: `Annullare ${C(v) === 1 ? "una prenotazione" : C(v) + " prenotazioni"} e avvisare i clienti?`,
      alert: "",
      width: "480px",
      onClose: o[2] || (o[2] = (s) => $("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: o[1] || (o[1] = (s) => $("close"))
        }, "Non annullare"),
        e("button", {
          type: "button",
          class: "btn btn-danger",
          disabled: b.value,
          onClick: r
        }, "Annulla e invia le email", 8, fa)
      ]),
      default: P(() => [
        e("div", va, [
          (l(!0), n(x, null, R(g.list, (s) => (l(), n("div", {
            key: s.id,
            class: "pz-list-row"
          }, [
            e("span", ma, c(s.when), 1),
            e("span", ca, c(s.name), 1),
            e("span", ba, c(s.people) + " pers.", 1)
          ]))), 128))
        ]),
        o[5] || (o[5] = e("p", { class: "pz-m0" }, "Ognuno riceve l'email «Annullata». Non si può tornare indietro.", -1)),
        e("label", ya, [
          o[3] || (o[3] = z("Motivo ", -1)),
          o[4] || (o[4] = e("span", { class: "muted" }, "Facoltativo, compare nell'email", -1)),
          A(e("input", {
            "onUpdate:modelValue": o[0] || (o[0] = (s) => t.value = s),
            class: "input"
          }, null, 512), [
            [q, t.value]
          ])
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
}, za = { class: "pz-body pz-narrow" }, ka = {
  key: 0,
  class: "pz-card pz-daygrid"
}, $a = { class: "pz-mini" }, _a = { class: "pz-mini-head" }, wa = { class: "pz-strong pz-small" }, ha = { class: "pz-mini-grid" }, Ca = { key: 0 }, Va = ["aria-pressed", "aria-label", "onClick"], Sa = { class: "pz-dayslots" }, xa = { class: "pz-row-btns" }, Ua = { class: "pz-h3 pz-grow" }, Aa = { class: "muted pz-small" }, La = { class: "pz-slots" }, Ma = ["aria-pressed", "aria-label", "disabled", "onClick"], Na = { class: "mono" }, qa = { class: "pz-slot-sub" }, Da = {
  key: 0,
  class: "pz-alert pz-alert-warn"
}, Ia = { class: "pz-grow" }, ja = {
  key: 1,
  class: "pz-note"
}, Ta = {
  key: 1,
  class: "pz-card pz-rows"
}, Ra = {
  key: 0,
  class: "muted pz-small"
}, Ea = ["aria-label", "onClick"], Pa = { class: "muted pz-small pz-foot-note" }, Oa = {
  key: 2,
  class: "pz-card pz-rows"
}, Fa = { class: "pz-grow" }, Ba = { class: "pz-strong" }, Ga = ["aria-label", "onClick"], Ka = { class: "pz-section-head" }, Qa = { class: "pz-card pz-rows" }, Ya = {
  key: 0,
  class: "pz-empty"
}, Wa = { class: "pz-grow" }, Ha = { class: "pz-strong" }, Xa = { class: "muted pz-small" }, Ja = ["onClick"], Za = {
  key: 0,
  class: "pz-alert pz-alert-warn pz-full"
}, en = { class: "pz-grow" }, tn = ["onClick"], ln = ["onClick"], an = { class: "field-label" }, nn = ["onUpdate:modelValue"], on = { class: "field-label" }, sn = ["onUpdate:modelValue"], un = { class: "field-label" }, rn = ["onUpdate:modelValue", "placeholder"], dn = ["disabled", "onClick"], pn = { class: "muted pz-small pz-m0" }, vn = { class: "muted pz-small pz-m0" }, mn = ["disabled"], cn = {
  key: 0,
  class: "pz-grid2"
}, bn = { class: "field-label" }, yn = { class: "field-label" }, fn = {
  key: 1,
  class: "field-label"
}, gn = ["value"], zn = {
  key: 2,
  class: "field-label"
}, kn = { class: "pz-inline" }, $n = { class: "muted" }, _n = { class: "muted pz-small pz-m0" }, wn = ["disabled"], hn = { class: "pz-grid2" }, Cn = { class: "field-label" }, Vn = { class: "field-label" }, Sn = { class: "field-label" }, xn = { class: "field-label" }, Un = ["disabled"], An = { class: "pz-m0" }, Ln = {
  key: 0,
  class: "pz-fieldset"
}, Mn = { class: "pz-radio" }, Nn = { class: "pz-radio" }, qn = {
  key: 1,
  class: "field-label"
}, Dn = { class: "field-label" }, In = ["disabled"], jn = {
  __name: "Availability",
  setup(M) {
    const h = se(), g = L(null), $ = L([]), i = L(de(/* @__PURE__ */ new Date())), t = L(null), b = L(!1), v = L({}), r = L(null);
    async function d() {
      try {
        const p = await E.get("availability-get");
        g.value = p.rules, $.value = p.closures, await o(i.value);
      } catch (p) {
        h.toast(p.message);
      }
    }
    ve(d);
    async function o(p) {
      i.value = p, t.value = await E.get("day-get", { date: p });
    }
    const s = T(() => i.value.slice(0, 7)), S = T(() => {
      var a;
      const p = ((a = t.value) == null ? void 0 : a.month) || [];
      return p.length ? [...Array.from({ length: p[0].weekday - 1 }, () => null), ...p] : [];
    });
    async function I(p) {
      await o(`${De(s.value, p)}-01`);
    }
    const N = T(() => {
      var p;
      return (p = t.value) == null ? void 0 : p.day;
    }), G = (p, a, B) => B.length === 2 ? a === 0 ? "Pranzo" : "Cena" : `${p.from}–${p.to}`;
    async function Z(p) {
      b.value = !0;
      try {
        t.value = await E.post("day-toggle", { date: i.value, time: p.time }), h.toast(p.off ? `Le ${p.time} di nuovo prenotabili.` : `Le ${p.time} disattivate solo ${re(i.value)}.`);
      } catch (a) {
        h.toast(a.message);
      } finally {
        b.value = !1;
      }
    }
    const j = T(() => {
      var B;
      const p = ((B = N.value) == null ? void 0 : B.affected_off) || [], a = "off:" + i.value + ":" + p.map((X) => X.id).join(",");
      return !p.length || v.value[a] ? null : { key: a, list: p, people: p.reduce((X, ae) => X + ae.people, 0) };
    }), f = T(() => {
      const p = N.value;
      return !p || p.open ? "" : p.reason === "rest" ? `${Ae[p.weekday - 1]} è giorno di riposo. Lo cambi in «Orari della settimana».` : p.reason === "closure" ? `Questo giorno è nella chiusura «${p.closure.note || p.closure.message || "senza nome"}». La cambi in «Chiusure».` : "Hai chiuso questo giorno." + (p.message ? ` Sul sito: «${p.message}».` : "");
    });
    function u() {
      r.value = { kind: "closeDay", cancel: !0, message: "", reason: "" };
    }
    async function _() {
      const p = r.value;
      b.value = !0;
      try {
        const a = await E.post("day-close", { date: i.value, message: p.message, cancel: p.cancel && t.value.booked > 0, reason: p.reason });
        t.value = a, r.value = null, h.toast(`${re(i.value)} chiuso.` + (a.cancelled ? ` ${ee(a.cancelled, "prenotazione annullata", "prenotazioni annullate")}.` : ""));
      } catch (a) {
        h.toast(a.message);
      } finally {
        b.value = !1;
      }
    }
    async function y() {
      try {
        t.value = await E.post("day-reopen", { date: i.value }), h.toast(`${re(i.value)} di nuovo aperto.`);
      } catch (p) {
        h.toast(p.message);
      }
    }
    const k = T(
      () => Ae.map((p, a) => {
        var ae, ie;
        const B = ((ie = (ae = g.value) == null ? void 0 : ae.week) == null ? void 0 : ie[String(a + 1)]) || [], X = B.reduce((H, m) => H + U(m[0], m[1]).length, 0);
        return { key: String(a + 1), name: p, bands: B, label: B.length ? B.map((H) => `${H[0]}–${H[1]}${H[2] ? ` (${H[2]} posti)` : ""}`).join(" · ") : "Chiuso", count: X };
      })
    );
    function U(p, a) {
      var ie;
      const B = Number(((ie = g.value) == null ? void 0 : ie.cadence) || 30), X = (H) => /^\d{2}:\d{2}$/.test(H || "") ? Number(H.slice(0, 2)) * 60 + Number(H.slice(3)) : NaN, ae = [];
      for (let H = X(p); H <= X(a) && ae.length < 96; H += B) ae.push(`${String(Math.floor(H / 60)).padStart(2, "0")}:${String(H % 60).padStart(2, "0")}`);
      return ae;
    }
    function J(p) {
      r.value = { kind: "week", day: p.key, name: p.name, open: p.bands.length > 0, bands: (p.bands.length ? p.bands : [["19:00", "22:00"]]).map((a) => [...a]) };
    }
    const ke = T(() => {
      const p = r.value;
      if ((p == null ? void 0 : p.kind) !== "week" || !p.open) return "";
      const a = p.bands.flatMap((B) => U(B[0], B[1]));
      return a.length ? `${ee(a.length, "orario", "orari")}: ${a.join(", ")}` : "Nessun orario: controlla primo e ultimo arrivo.";
    });
    async function fe(p, a) {
      b.value = !0;
      try {
        g.value = (await E.post("availability-update", { rules: p })).rules, r.value = null, h.toast(a), await o(i.value);
      } catch (B) {
        h.toast(B.message);
      } finally {
        b.value = !1;
      }
    }
    function $e() {
      const p = r.value;
      fe({ week: { [p.day]: p.open ? p.bands : [] } }, `Orari di ${p.name.toLowerCase()} salvati. Valgono per le nuove prenotazioni.`);
    }
    const _e = [
      { key: "cadence", label: "Un orario ogni", unit: "minuti", value: (p) => `${p.cadence} minuti`, hint: "Gli orari di arrivo: ogni mezz'ora o ogni ora.", choices: [30, 60] },
      { key: "turn_capacity", label: "Posti per turno", unit: "persone", value: (p) => p.turn_capacity ? `${p.turn_capacity} persone` : "Nessun limite", hint: "Quante persone in tutto il turno, per esempio a cena. Vale per i turni senza un numero proprio, che si scrive in «Orari della settimana». 0 = nessun limite." },
      { key: "capacity", label: "Posti per orario di arrivo", unit: "persone", value: (p) => p.capacity ? `${p.capacity} persone` : "Nessun limite", hint: "Facoltativo: quante persone possono arrivare alla stessa ora, per non averle tutte insieme. 0 = nessun limite." },
      { key: "people", label: "Persone per prenotazione", value: (p) => `da ${p.min_people} a ${p.max_people}`, hint: "Il cliente sceglie in questo intervallo. Per gruppi più grandi ti chiama." },
      { key: "notice_hours", label: "Preavviso minimo", unit: "ore prima", value: (p) => `${p.notice_hours} ore`, hint: "Entro questo tempo dall'orario non si prenota più online." },
      { key: "horizon_days", label: "Prenotabile fino a", unit: "giorni in avanti", value: (p) => `${p.horizon_days} giorni in avanti`, hint: "Oltre, i giorni nel calendario del sito sono chiusi." },
      { key: "cancel_hours", label: "Annullamento online fino a", unit: "ore prima", value: (p) => p.cancel_hours ? `${p.cancel_hours} ore prima` : "fino all'orario", hint: "Dopo, la pagina del link invita a telefonare. 0 = fino all'orario." }
    ];
    function O(p) {
      const a = g.value;
      r.value = { kind: "rule", rule: p, num: p.key === "people" ? null : a[p.key], min: a.min_people, max: a.max_people };
    }
    function V() {
      const p = r.value, a = p.rule.key === "people" ? { min_people: Number(p.min), max_people: Number(p.max) } : { [p.rule.key]: Number(p.num) };
      fe(a, `${p.rule.label}: salvato.`);
    }
    function W(p) {
      r.value = p ? { kind: "closure", id: p.id, from: p.from, to: p.to === p.from ? "" : p.to, note: p.note, message: p.message } : { kind: "closure", id: null, from: i.value, to: "", note: "", message: "" };
    }
    async function D() {
      var a, B;
      const p = r.value;
      b.value = !0;
      try {
        const X = await E.post("closures-save", { id: p.id, from: p.from, to: p.to, note: p.note, message: p.message });
        $.value = X.closures, r.value = null, h.toast("Chiusura salvata." + ((B = (a = X.closure) == null ? void 0 : a.affected) != null && B.length ? ` Ci sono ${ee(X.closure.affected.length, "prenotazione", "prenotazioni")} in questi giorni.` : "")), await o(i.value);
      } catch (X) {
        h.toast(X.message);
      } finally {
        b.value = !1;
      }
    }
    async function oe() {
      const p = r.value;
      if (await h.confirm({ title: "Eliminare questa chiusura?", text: "I giorni tornano prenotabili sul sito secondo gli orari della settimana.", confirmLabel: "Elimina chiusura" }))
        try {
          $.value = (await E.post("closures-delete", { id: p.id })).closures, r.value = null, h.toast("Chiusura eliminata."), await o(i.value);
        } catch (B) {
          h.toast(B.message);
        }
    }
    function ue(p, a = "") {
      r.value = { kind: "cancel", list: p, reason: a };
    }
    async function we(p) {
      r.value = null, h.toast(p), await d();
    }
    return (p, a) => {
      var B, X, ae, ie, H;
      return l(), n("div", za, [
        a[54] || (a[54] = e("h2", { class: "pz-section" }, "Orari di un giorno", -1)),
        t.value ? (l(), n("section", ka, [
          e("div", $a, [
            e("div", _a, [
              e("button", {
                type: "button",
                class: "pz-icon-btn",
                "aria-label": "Mese precedente",
                onClick: a[0] || (a[0] = (m) => I(-1))
              }, [
                F(C(Y), { name: "back" })
              ]),
              e("span", wa, c(C(Ve)(s.value)), 1),
              e("button", {
                type: "button",
                class: "pz-icon-btn pz-flip",
                "aria-label": "Mese successivo",
                onClick: a[1] || (a[1] = (m) => I(1))
              }, [
                F(C(Y), { name: "back" })
              ])
            ]),
            e("div", ha, [
              (l(!0), n(x, null, R(C(qe), (m) => (l(), n("span", {
                key: m,
                class: "pz-mini-wd",
                "aria-hidden": "true"
              }, c(m.slice(0, 1)), 1))), 128)),
              (l(!0), n(x, null, R(S.value, (m, ne) => (l(), n(x, { key: ne }, [
                m ? (l(), n("button", {
                  key: 1,
                  type: "button",
                  class: te(["pz-mini-day", { "is-closed": m.reason, "has-off": m.has_off, "is-today": m.date === C(de)(/* @__PURE__ */ new Date()) }]),
                  "aria-pressed": m.date === i.value ? "true" : "false",
                  "aria-label": `${m.day}${m.label ? ", " + m.label : ""}${m.has_off ? ", con orari disattivati" : ""}`,
                  onClick: (K) => o(m.date)
                }, c(m.day), 11, Va)) : (l(), n("span", Ca))
              ], 64))), 128))
            ])
          ]),
          e("div", Sa, [
            e("div", xa, [
              e("h3", Ua, c(N.value.label.charAt(0).toUpperCase() + N.value.label.slice(1)), 1),
              N.value.open ? (l(), n("button", {
                key: 0,
                type: "button",
                class: "btn pz-ghost pz-muted-btn",
                onClick: u
              }, "Chiudi tutto il giorno")) : N.value.reason === "manual" ? (l(), n("button", {
                key: 1,
                type: "button",
                class: "btn btn-white",
                onClick: y
              }, "Riapri il giorno")) : w("", !0)
            ]),
            N.value.open ? (l(), n(x, { key: 0 }, [
              a[28] || (a[28] = e("p", { class: "muted pz-small pz-m0" }, "Tocca un orario per disattivarlo solo in questo giorno.", -1)),
              (l(!0), n(x, null, R(N.value.bands, (m, ne) => (l(), n("div", {
                key: m.from,
                class: "pz-band"
              }, [
                e("span", Aa, c(G(m, ne, N.value.bands)) + " · " + c(m.capacity ? `${m.booked} posti occupati su ${m.capacity}` : C(ee)(m.booked, "persona", "persone")), 1),
                e("div", La, [
                  (l(!0), n(x, null, R(m.slots, (K) => (l(), n("button", {
                    key: K.time,
                    type: "button",
                    class: te(["pz-slot", { "is-off": K.off, "is-busy": K.booked }]),
                    "aria-pressed": K.off ? "true" : "false",
                    "aria-label": `${K.time}, ${K.off ? "disattivato" : K.booked ? K.booked + " persone" : "libero"}`,
                    disabled: b.value,
                    onClick: (cs) => Z(K)
                  }, [
                    e("span", Na, c(K.time), 1),
                    e("span", qa, c(K.off ? "Disattivato" : K.booked ? `${K.booked} persone` : "Libero"), 1)
                  ], 10, Ma))), 128))
                ])
              ]))), 128)),
              j.value ? (l(), n("div", Da, [
                e("span", Ia, "Negli orari che hai disattivato ci sono già " + c(C(ee)(j.value.people, "persona prenotata", "persone prenotate")) + ".", 1),
                e("button", {
                  type: "button",
                  class: "btn btn-primary btn-small",
                  onClick: a[2] || (a[2] = (m) => ue(j.value.list))
                }, "Annulla e avvisa i clienti"),
                e("button", {
                  type: "button",
                  class: "btn btn-white btn-small",
                  onClick: a[3] || (a[3] = (m) => v.value[j.value.key] = !0)
                }, "Lasciale")
              ])) : w("", !0)
            ], 64)) : (l(), n("p", ja, c(f.value), 1))
          ])
        ])) : w("", !0),
        a[55] || (a[55] = e("h2", { class: "pz-section" }, "Orari della settimana", -1)),
        g.value ? (l(), n("section", Ta, [
          (l(!0), n(x, null, R(k.value, (m) => (l(), n("div", {
            key: m.key,
            class: "pz-setrow"
          }, [
            e("span", {
              class: te(["pz-strong pz-w-day", { "is-muted": !m.bands.length }])
            }, c(m.name), 3),
            e("span", {
              class: te(["mono pz-grow pz-small", { "is-muted": !m.bands.length }])
            }, c(m.label), 3),
            m.count ? (l(), n("span", Ra, c(C(ee)(m.count, "orario", "orari")), 1)) : w("", !0),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${m.name}`,
              onClick: (ne) => J(m)
            }, "Modifica", 8, Ea)
          ]))), 128)),
          e("p", Pa, "Un orario ogni " + c(g.value.cadence) + " minuti" + c(g.value.turn_capacity ? `, ${g.value.turn_capacity} posti per turno dove non è scritto altro` : "") + ". Le modifiche non toccano le prenotazioni già fatte.", 1)
        ])) : w("", !0),
        a[56] || (a[56] = e("h2", { class: "pz-section" }, "Regole", -1)),
        g.value ? (l(), n("section", Oa, [
          (l(), n(x, null, R(_e, (m) => e("div", {
            key: m.key,
            class: "pz-setrow"
          }, [
            e("span", Fa, c(m.label), 1),
            e("span", Ba, c(m.value(g.value)), 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${m.label}`,
              onClick: (ne) => O(m)
            }, "Modifica", 8, Ga)
          ])), 64))
        ])) : w("", !0),
        e("div", Ka, [
          a[30] || (a[30] = e("h2", { class: "pz-section pz-grow" }, "Chiusure", -1)),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            onClick: a[4] || (a[4] = (m) => W(null))
          }, [
            F(C(Y), { name: "plus" }),
            a[29] || (a[29] = z("Nuova chiusura", -1))
          ])
        ]),
        e("section", Qa, [
          $.value.length ? w("", !0) : (l(), n("p", Ya, "Nessuna chiusura. Aggiungi ferie e festività: in quei giorni il sito non accetta prenotazioni.")),
          (l(!0), n(x, null, R($.value, (m) => (l(), n("div", {
            key: m.id,
            class: "pz-setrow pz-wrap"
          }, [
            e("div", Wa, [
              e("div", Ha, c(m.label), 1),
              e("div", Xa, c(m.note ? m.note + " · " : "") + c(m.message ? `Sul sito: «${m.message}»` : "Nessun messaggio sul sito"), 1)
            ]),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              onClick: (ne) => W(m)
            }, "Modifica", 8, Ja),
            m.affected.length && !v.value["cl:" + m.id + ":" + m.affected.length] ? (l(), n("div", Za, [
              e("span", en, "Ci sono " + c(C(ee)(m.affected.length, "prenotazione", "prenotazioni")) + " in questi giorni.", 1),
              e("button", {
                type: "button",
                class: "btn btn-primary btn-small",
                onClick: (ne) => ue(m.affected, m.message)
              }, "Annulla e avvisa i clienti", 8, tn),
              e("button", {
                type: "button",
                class: "btn btn-white btn-small",
                onClick: (ne) => v.value["cl:" + m.id + ":" + m.affected.length] = !0
              }, "Lasciale", 8, ln)
            ])) : w("", !0)
          ]))), 128))
        ]),
        ((B = r.value) == null ? void 0 : B.kind) === "week" ? (l(), Q(le, {
          key: 3,
          title: `Orari di ${r.value.name.toLowerCase()}`,
          onClose: a[8] || (a[8] = (m) => r.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: a[7] || (a[7] = (m) => r.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: b.value,
              onClick: $e
            }, "Salva gli orari", 8, mn)
          ]),
          default: P(() => [
            F(C(ge), {
              modelValue: r.value.open,
              "onUpdate:modelValue": a[5] || (a[5] = (m) => r.value.open = m),
              label: "Aperto",
              text: r.value.open ? "Aperto" : "Chiuso tutto il giorno"
            }, null, 8, ["modelValue", "text"]),
            r.value.open ? (l(), n(x, { key: 0 }, [
              (l(!0), n(x, null, R(r.value.bands, (m, ne) => (l(), n("div", {
                key: ne,
                class: "pz-band-edit"
              }, [
                e("label", an, [
                  a[31] || (a[31] = z("Primo arrivo", -1)),
                  A(e("input", {
                    "onUpdate:modelValue": (K) => m[0] = K,
                    class: "input mono",
                    type: "time",
                    step: "1800"
                  }, null, 8, nn), [
                    [q, m[0]]
                  ])
                ]),
                e("label", on, [
                  a[32] || (a[32] = z("Ultimo arrivo", -1)),
                  A(e("input", {
                    "onUpdate:modelValue": (K) => m[1] = K,
                    class: "input mono",
                    type: "time",
                    step: "1800"
                  }, null, 8, sn), [
                    [q, m[1]]
                  ])
                ]),
                e("label", un, [
                  a[33] || (a[33] = z("Posti", -1)),
                  A(e("input", {
                    "onUpdate:modelValue": (K) => m[2] = K,
                    class: "input",
                    type: "number",
                    min: "0",
                    placeholder: g.value.turn_capacity || "Tutti"
                  }, null, 8, rn), [
                    [q, m[2]]
                  ])
                ]),
                e("button", {
                  type: "button",
                  class: "pz-icon-btn",
                  "aria-label": "Togli questo turno",
                  disabled: r.value.bands.length === 1,
                  onClick: (K) => r.value.bands.splice(ne, 1)
                }, [
                  F(C(Y), { name: "trash" })
                ], 8, dn)
              ]))), 128)),
              e("button", {
                type: "button",
                class: "btn btn-white btn-small pz-dashed",
                onClick: a[6] || (a[6] = (m) => r.value.bands.push(["19:00", "22:00"]))
              }, [
                F(C(Y), { name: "plus" }),
                a[34] || (a[34] = z("Aggiungi turno", -1))
              ]),
              e("p", pn, "Posti: quante persone in tutto il turno. Vuoto: " + c(g.value.turn_capacity ? `${g.value.turn_capacity}, come nelle regole` : "nessun limite") + ".", 1),
              e("p", vn, c(ke.value), 1)
            ], 64)) : w("", !0),
            a[35] || (a[35] = e("p", { class: "muted pz-small pz-m0" }, "Le modifiche valgono per le nuove prenotazioni.", -1))
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((X = r.value) == null ? void 0 : X.kind) === "rule" ? (l(), Q(le, {
          key: 4,
          title: r.value.rule.label,
          width: "440px",
          onClose: a[14] || (a[14] = (m) => r.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: a[13] || (a[13] = (m) => r.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: b.value,
              onClick: V
            }, "Salva", 8, wn)
          ]),
          default: P(() => [
            r.value.rule.key === "people" ? (l(), n("div", cn, [
              e("label", bn, [
                a[36] || (a[36] = z("Minimo", -1)),
                A(e("input", {
                  "onUpdate:modelValue": a[9] || (a[9] = (m) => r.value.min = m),
                  class: "input",
                  type: "number",
                  min: "1"
                }, null, 512), [
                  [q, r.value.min]
                ])
              ]),
              e("label", yn, [
                a[37] || (a[37] = z("Massimo", -1)),
                A(e("input", {
                  "onUpdate:modelValue": a[10] || (a[10] = (m) => r.value.max = m),
                  class: "input",
                  type: "number",
                  min: "1"
                }, null, 512), [
                  [q, r.value.max]
                ])
              ])
            ])) : r.value.rule.choices ? (l(), n("label", fn, [
              z(c(r.value.rule.label) + " ", 1),
              A(e("select", {
                "onUpdate:modelValue": a[11] || (a[11] = (m) => r.value.num = m),
                class: "input"
              }, [
                (l(!0), n(x, null, R(r.value.rule.choices, (m) => (l(), n("option", {
                  key: m,
                  value: m
                }, c(m) + " minuti", 9, gn))), 128))
              ], 512), [
                [ze, r.value.num]
              ])
            ])) : (l(), n("label", zn, [
              z(c(r.value.rule.label) + " ", 1),
              e("span", kn, [
                A(e("input", {
                  "onUpdate:modelValue": a[12] || (a[12] = (m) => r.value.num = m),
                  class: "input pz-num",
                  type: "number",
                  min: "0"
                }, null, 512), [
                  [q, r.value.num]
                ]),
                e("span", $n, c(r.value.rule.unit), 1)
              ])
            ])),
            e("p", _n, c(r.value.rule.hint), 1)
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((ae = r.value) == null ? void 0 : ae.kind) === "closure" ? (l(), Q(le, {
          key: 5,
          title: r.value.id === null ? "Nuova chiusura" : "Modifica chiusura",
          onClose: a[20] || (a[20] = (m) => r.value = null)
        }, {
          foot: P(() => [
            r.value.id !== null ? (l(), n("button", {
              key: 0,
              type: "button",
              class: "btn pz-ghost pz-danger",
              onClick: oe
            }, "Elimina chiusura")) : w("", !0),
            a[45] || (a[45] = e("span", { class: "pz-spacer" }, null, -1)),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: a[19] || (a[19] = (m) => r.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: b.value || !r.value.from,
              onClick: D
            }, "Salva chiusura", 8, Un)
          ]),
          default: P(() => [
            e("div", hn, [
              e("label", Cn, [
                a[38] || (a[38] = z("Dal", -1)),
                A(e("input", {
                  "onUpdate:modelValue": a[15] || (a[15] = (m) => r.value.from = m),
                  class: "input",
                  type: "date"
                }, null, 512), [
                  [q, r.value.from]
                ])
              ]),
              e("label", Vn, [
                a[39] || (a[39] = z("Al ", -1)),
                a[40] || (a[40] = e("span", { class: "muted" }, "Vuoto per un giorno solo", -1)),
                A(e("input", {
                  "onUpdate:modelValue": a[16] || (a[16] = (m) => r.value.to = m),
                  class: "input",
                  type: "date"
                }, null, 512), [
                  [q, r.value.to]
                ])
              ])
            ]),
            e("label", Sn, [
              a[41] || (a[41] = z("Motivo ", -1)),
              a[42] || (a[42] = e("span", { class: "muted" }, "Lo vedi solo tu", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[17] || (a[17] = (m) => r.value.note = m),
                class: "input",
                placeholder: "Per esempio: ferie di Natale"
              }, null, 512), [
                [q, r.value.note]
              ])
            ]),
            e("label", xn, [
              a[43] || (a[43] = z("Messaggio sul sito ", -1)),
              a[44] || (a[44] = e("span", { class: "muted" }, "Facoltativo. Compare nel calendario del modulo.", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[18] || (a[18] = (m) => r.value.message = m),
                class: "input"
              }, null, 512), [
                [q, r.value.message]
              ])
            ])
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((ie = r.value) == null ? void 0 : ie.kind) === "closeDay" ? (l(), Q(le, {
          key: 6,
          title: `Chiudere ${C(re)(i.value)}?`,
          alert: "",
          width: "480px",
          onClose: a[26] || (a[26] = (m) => r.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: a[25] || (a[25] = (m) => r.value = null)
            }, "Lascia aperto"),
            e("button", {
              type: "button",
              class: "btn btn-danger",
              disabled: b.value,
              onClick: _
            }, "Chiudi il giorno", 8, In)
          ]),
          default: P(() => [
            e("p", An, [
              a[46] || (a[46] = z(" Il sito non accetta più prenotazioni per questo giorno. ", -1)),
              t.value.booked ? (l(), n(x, { key: 0 }, [
                z("Ci sono già " + c(C(ee)(t.value.booked, "persona prenotata", "persone prenotate")) + ".", 1)
              ], 64)) : w("", !0)
            ]),
            t.value.booked ? (l(), n("fieldset", Ln, [
              a[49] || (a[49] = e("legend", { class: "pz-strong" }, "E le prenotazioni di quel giorno?", -1)),
              e("label", Mn, [
                A(e("input", {
                  "onUpdate:modelValue": a[21] || (a[21] = (m) => r.value.cancel = m),
                  type: "radio",
                  value: !0,
                  name: "pz-cd"
                }, null, 512), [
                  [ce, r.value.cancel]
                ]),
                a[47] || (a[47] = z("Annullale e scrivi ai clienti", -1))
              ]),
              e("label", Nn, [
                A(e("input", {
                  "onUpdate:modelValue": a[22] || (a[22] = (m) => r.value.cancel = m),
                  type: "radio",
                  value: !1,
                  name: "pz-cd"
                }, null, 512), [
                  [ce, r.value.cancel]
                ]),
                a[48] || (a[48] = z("Lasciale, li avviso io", -1))
              ])
            ])) : w("", !0),
            t.value.booked && r.value.cancel ? (l(), n("label", qn, [
              a[50] || (a[50] = z("Motivo nell'email ", -1)),
              a[51] || (a[51] = e("span", { class: "muted" }, "Facoltativo", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[23] || (a[23] = (m) => r.value.reason = m),
                class: "input"
              }, null, 512), [
                [q, r.value.reason]
              ])
            ])) : w("", !0),
            e("label", Dn, [
              a[52] || (a[52] = z("Messaggio sul sito ", -1)),
              a[53] || (a[53] = e("span", { class: "muted" }, "Facoltativo", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[24] || (a[24] = (m) => r.value.message = m),
                class: "input",
                placeholder: "Per esempio: chiusi per un evento privato"
              }, null, 512), [
                [q, r.value.message]
              ])
            ])
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((H = r.value) == null ? void 0 : H.kind) === "cancel" ? (l(), Q(ga, {
          key: 7,
          list: r.value.list,
          reason: r.value.reason,
          onClose: a[27] || (a[27] = (m) => r.value = null),
          onDone: we
        }, null, 8, ["list", "reason"])) : w("", !0)
      ]);
    };
  }
}, Tn = { class: "pz-body" }, Rn = {
  key: 0,
  class: "pz-email"
}, En = {
  class: "pz-card pz-tpl-list",
  "aria-label": "Modelli"
}, Pn = ["aria-current", "onClick"], On = { class: "pz-strong" }, Fn = { class: "muted pz-small" }, Bn = { class: "pz-card pz-tpl-edit" }, Gn = { class: "pz-row-btns" }, Kn = { class: "pz-h3 pz-grow" }, Qn = {
  key: 0,
  class: "seg",
  role: "group",
  "aria-label": "Lingua"
}, Yn = ["aria-pressed", "onClick"], Wn = {
  key: 1,
  class: "muted pz-small"
}, Hn = { class: "field-label" }, Xn = { class: "pz-body-field" }, Jn = { class: "pz-row-btns" }, Zn = ["aria-expanded"], eo = {
  key: 0,
  class: "pz-menu",
  role: "menu"
}, to = ["onClick"], lo = { class: "pz-ph" }, ao = { class: "muted pz-small" }, no = { class: "pz-tpl-foot" }, oo = ["disabled"], so = {
  key: 1,
  class: "muted"
}, io = { class: "pz-mail" }, uo = { class: "pz-mail-head" }, ro = ["innerHTML"], po = { class: "field-label" }, vo = { class: "muted pz-m0" }, mo = ["disabled"], co = {
  __name: "Emails",
  setup(M) {
    const h = se(), g = [
      { key: "confirm", name: "Conferma", to: "Al cliente" },
      { key: "received", name: "Richiesta ricevuta", to: "Al cliente, solo su approvazione" },
      { key: "rejected", name: "Rifiutata", to: "Al cliente" },
      { key: "cancelled", name: "Annullata", to: "Al cliente" },
      { key: "admin", name: "Nuova prenotazione", to: "A te" }
    ], $ = { it: "Italiano", en: "English" }, i = L(null), t = L("confirm"), b = L("it"), v = L({ subject: "", body: "" }), r = L(0), d = L(!1), o = L("body"), s = L(null), S = L(null), I = L(null), N = L(""), G = L(!1), Z = T(() => g.find((O) => O.key === t.value)), j = T(() => t.value === "admin" ? ["it"] : ["it", "en"]), f = T(() => {
      var O, V, W;
      return (W = (V = (O = i.value) == null ? void 0 : O.templates) == null ? void 0 : V[t.value]) == null ? void 0 : W[b.value];
    }), u = T(() => f.value && (v.value.subject !== f.value.subject || v.value.body !== f.value.body)), _ = T(() => {
      var V;
      const O = ((V = i.value) == null ? void 0 : V.placeholders) || {};
      return Object.keys(O).filter((W) => W !== "motivo" || t.value === "rejected" || t.value === "cancelled").map((W) => ({ key: W, example: W === "link_gestione" ? "link per annullare" : O[W] }));
    });
    function y() {
      f.value && (v.value = { subject: f.value.subject, body: f.value.body }, r.value++);
    }
    ve(async () => {
      try {
        i.value = await E.get("emails-get"), N.value = i.value.notify_email || "", y();
      } catch (O) {
        h.toast(O.message);
      }
    });
    async function k(O) {
      u.value && !await h.confirm({ title: "Lasciare le modifiche?", text: "Le modifiche a questo modello non sono salvate.", confirmLabel: "Lascia le modifiche" }) || (t.value = O, j.value.includes(b.value) || (b.value = "it"), d.value = !1, y());
    }
    async function U(O) {
      O !== b.value && (u.value && !await h.confirm({ title: "Lasciare le modifiche?", text: "Le modifiche in questa lingua non sono salvate.", confirmLabel: "Lascia le modifiche" }) || (b.value = O, y()));
    }
    pe(t, () => d.value = !1);
    function J(O) {
      var D;
      const V = `{{${O}}}`;
      if (d.value = !1, o.value === "subject" && s.value) {
        const oe = s.value, ue = oe.selectionStart ?? v.value.subject.length, we = oe.selectionEnd ?? ue;
        v.value.subject = v.value.subject.slice(0, ue) + V + v.value.subject.slice(we), requestAnimationFrame(() => {
          oe.focus(), oe.setSelectionRange(ue + V.length, ue + V.length);
        });
        return;
      }
      const W = (D = window.tinymce) == null ? void 0 : D.get("pz-email-body");
      W ? (W.focus(), W.insertContent(V)) : v.value.body += V;
    }
    async function ke() {
      G.value = !0;
      try {
        i.value = await E.post("emails-save", { type: t.value, lang: b.value, ...v.value }), y(), h.toast(`Modello «${Z.value.name}» salvato.`);
      } catch (O) {
        h.toast(O.message);
      } finally {
        G.value = !1;
      }
    }
    async function fe() {
      if (await h.confirm({ title: "Ripristinare il testo predefinito?", text: `Il modello «${Z.value.name}» in ${$[b.value].toLowerCase()} torna quello di partenza.`, confirmLabel: "Ripristina" }))
        try {
          i.value = await E.post("emails-reset", { type: t.value, lang: b.value }), y(), h.toast("Testo predefinito ripristinato.");
        } catch (V) {
          h.toast(V.message);
        }
    }
    async function $e() {
      d.value = !1;
      try {
        I.value = await E.post("emails-preview", { type: t.value, lang: b.value, ...v.value }), S.value = "preview";
      } catch (O) {
        h.toast(O.message);
      }
    }
    async function _e() {
      G.value = !0;
      try {
        await E.post("emails-test", { type: t.value, lang: b.value, to: N.value, ...v.value }), S.value = null, h.toast(`Email di prova inviata a ${N.value}.`);
      } catch (O) {
        h.toast(O.message);
      } finally {
        G.value = !1;
      }
    }
    return (O, V) => {
      var W;
      return l(), n("div", Tn, [
        i.value ? (l(), n("div", Rn, [
          e("nav", En, [
            (l(), n(x, null, R(g, (D) => e("button", {
              key: D.key,
              type: "button",
              class: "pz-tpl",
              "aria-current": D.key === t.value ? "true" : void 0,
              onClick: (oe) => k(D.key)
            }, [
              e("span", On, c(D.name), 1),
              e("span", Fn, c(D.to), 1)
            ], 8, Pn)), 64))
          ]),
          e("section", Bn, [
            e("div", Gn, [
              e("h2", Kn, c(Z.value.name), 1),
              j.value.length > 1 ? (l(), n("div", Qn, [
                (l(!0), n(x, null, R(j.value, (D) => (l(), n("button", {
                  key: D,
                  type: "button",
                  "aria-pressed": D === b.value ? "true" : "false",
                  onClick: (oe) => U(D)
                }, c($[D]), 9, Yn))), 128))
              ])) : (l(), n("span", Wn, "Solo italiano"))
            ]),
            e("label", Hn, [
              V[12] || (V[12] = z("Oggetto", -1)),
              A(e("input", {
                ref_key: "subjectEl",
                ref: s,
                "onUpdate:modelValue": V[0] || (V[0] = (D) => v.value.subject = D),
                class: "input",
                onFocus: V[1] || (V[1] = (D) => o.value = "subject")
              }, null, 544), [
                [q, v.value.subject]
              ])
            ]),
            e("div", Xn, [
              e("div", Jn, [
                V[13] || (V[13] = e("span", { class: "pz-strong pz-small pz-grow" }, "Testo", -1)),
                e("button", {
                  type: "button",
                  class: "btn pz-ghost btn-small",
                  "aria-expanded": d.value ? "true" : "false",
                  onClick: V[2] || (V[2] = (D) => d.value = !d.value)
                }, "Inserisci un segnaposto", 8, Zn)
              ]),
              d.value ? (l(), n("div", eo, [
                (l(!0), n(x, null, R(_.value, (D) => (l(), n("button", {
                  key: D.key,
                  type: "button",
                  role: "menuitem",
                  class: "pz-menu-item",
                  onClick: (oe) => J(D.key)
                }, [
                  e("span", lo, c(D.key), 1),
                  e("span", ao, c(D.example), 1)
                ], 8, to))), 128))
              ])) : w("", !0),
              (l(), n("div", {
                key: r.value,
                onFocusin: V[4] || (V[4] = (D) => o.value = "body")
              }, [
                F(C(Ne), {
                  id: "pz-email-body",
                  modelValue: v.value.body,
                  "onUpdate:modelValue": V[3] || (V[3] = (D) => v.value.body = D),
                  label: "Testo dell'email"
                }, null, 8, ["modelValue"])
              ], 32)),
              V[14] || (V[14] = e("p", { class: "muted pz-small pz-m0" }, [
                z("I segnaposto fra doppie graffe, come "),
                e("span", { class: "pz-ph" }, "nome"),
                z(", diventano i dati della prenotazione. Con "),
                e("code", null, "{{#if motivo}}…{{/if}}"),
                z(" una frase compare solo se c'è il motivo.")
              ], -1))
            ]),
            e("div", no, [
              e("button", {
                type: "button",
                class: "btn pz-ghost",
                onClick: $e
              }, "Anteprima"),
              e("button", {
                type: "button",
                class: "btn pz-ghost",
                onClick: V[5] || (V[5] = (D) => S.value = "test")
              }, "Invia una prova"),
              V[15] || (V[15] = e("span", { class: "pz-spacer" }, null, -1)),
              (W = f.value) != null && W.custom ? (l(), n("button", {
                key: 0,
                type: "button",
                class: "btn pz-ghost pz-muted-btn",
                onClick: fe
              }, "Ripristina il testo predefinito")) : w("", !0),
              e("button", {
                type: "button",
                class: "btn btn-primary",
                disabled: G.value || !u.value,
                onClick: ke
              }, "Salva il modello", 8, oo)
            ])
          ])
        ])) : (l(), n("p", so, "Carico…")),
        S.value === "preview" && I.value ? (l(), Q(le, {
          key: 2,
          title: `Anteprima · ${Z.value.name}`,
          width: "640px",
          onClose: V[8] || (V[8] = (D) => S.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: V[6] || (V[6] = (D) => S.value = "test")
            }, "Invia una prova"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              onClick: V[7] || (V[7] = (D) => S.value = null)
            }, "Chiudi")
          ]),
          default: P(() => [
            V[18] || (V[18] = e("p", { class: "muted pz-m0" }, "Con una prenotazione di esempio. Così la vede il cliente.", -1)),
            e("div", io, [
              e("div", uo, [
                e("span", null, [
                  V[16] || (V[16] = e("strong", null, "Da:", -1)),
                  z(" " + c(I.value.from), 1)
                ]),
                e("span", null, [
                  V[17] || (V[17] = e("strong", null, "Oggetto:", -1)),
                  z(" " + c(I.value.subject), 1)
                ])
              ]),
              e("div", {
                class: "pz-mail-body",
                innerHTML: I.value.html
              }, null, 8, ro)
            ])
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        S.value === "test" ? (l(), Q(le, {
          key: 3,
          title: "Invia una prova",
          width: "440px",
          onClose: V[11] || (V[11] = (D) => S.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: V[10] || (V[10] = (D) => S.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: G.value || !N.value,
              onClick: _e
            }, "Invia la prova", 8, mo)
          ]),
          default: P(() => [
            e("label", po, [
              V[19] || (V[19] = z("Invia a", -1)),
              A(e("input", {
                "onUpdate:modelValue": V[9] || (V[9] = (D) => N.value = D),
                class: "input",
                type: "email"
              }, null, 512), [
                [q, N.value]
              ])
            ]),
            e("p", vo, " Ricevi l'email «" + c(Z.value.name) + "» in " + c($[b.value].toLowerCase()) + ", con una prenotazione di esempio e il testo che vedi ora, anche se non l'hai salvato. Se non arriva entro qualche minuto, controlla lo spam: alcuni hosting non consegnano bene la posta. ", 1)
          ]),
          _: 1
        })) : w("", !0)
      ]);
    };
  }
}, bo = { class: "pz-body pz-narrow" }, yo = {
  key: 0,
  class: "pz-alert pz-alert-warn"
}, fo = { class: "pz-grow" }, go = { class: "pz-card" }, zo = {
  class: "pz-modes",
  role: "radiogroup",
  "aria-label": "Conferma delle prenotazioni"
}, ko = ["aria-checked"], $o = ["aria-checked"], _o = { class: "pz-setrow pz-limit-on" }, wo = ["disabled"], ho = {
  key: 0,
  class: "pz-setrow pz-wrap"
}, Co = { class: "pz-row-btns" }, Vo = ["disabled"], So = {
  key: 1,
  class: "pz-alert pz-alert-warn pz-limit-warn"
}, xo = { class: "pz-grow" }, Uo = { class: "pz-card pz-rows" }, Ao = { class: "pz-grow" }, Lo = { class: "pz-value" }, Mo = ["aria-label", "onClick"], No = { class: "pz-section-head" }, qo = { class: "pz-card pz-rows" }, Do = { class: "pz-card pz-rows" }, Io = { class: "pz-setrow" }, jo = { class: "pz-value" }, To = {
  key: 1,
  class: "muted"
}, Ro = { class: "field-label" }, Eo = { class: "field-label" }, Po = { class: "field-label" }, Oo = ["placeholder"], Fo = { class: "field-label" }, Bo = { class: "field-label" }, Go = { class: "field-label" }, Ko = {
  key: 0,
  class: "muted pz-small pz-m0"
}, Qo = {
  class: "seg pz-self-start",
  role: "group",
  "aria-label": "Lingua"
}, Yo = ["aria-pressed", "onClick"], Wo = { class: "field-label" }, Ho = { class: "field-label" }, Xo = { class: "muted pz-small pz-m0" }, Jo = { class: "field-label" }, Zo = ["value"], es = {
  class: "seg pz-self-start",
  role: "group",
  "aria-label": "Lingua"
}, ts = ["aria-pressed", "onClick"], ls = { class: "field-label" }, as = { class: "field-label" }, ns = ["disabled"], os = {
  __name: "Settings",
  setup(M) {
    const h = se(), g = Fe(), $ = L(null), i = L(null), t = L(!1), b = { it: "Italiano", en: "English" };
    ve(async () => {
      try {
        $.value = await E.get("settings-get");
      } catch (f) {
        h.toast(f.message);
      }
    });
    const v = T(() => {
      var f;
      return ((f = $.value) == null ? void 0 : f.settings) || {};
    }), r = T(() => {
      var f;
      return Object.keys(((f = g.schema) == null ? void 0 : f.pages) || {}).filter((u) => u !== "404");
    }), d = T(() => {
      var f, u, _;
      return [
        { key: "name", label: "Nome dell’attività", value: v.value.business_name || "Da compilare" },
        { key: "phone", label: "Telefono", value: v.value.business_phone || "Da compilare" },
        { key: "sender", label: "Email inviate da", value: v.value.sender_email ? `${v.value.sender_name || v.value.business_name} · ${v.value.sender_email}` : "Indirizzo del sito" },
        { key: "notify", label: "Avvisami delle nuove prenotazioni", value: v.value.notify ? v.value.notify_email + (v.value.notify_decide ? " · gestiscono dall’email" : "") : "Spento" },
        { key: "notes", label: "Campo note nel modulo", value: v.value.notes_field ? "Attivo" : "Spento" },
        { key: "terms", label: "Condizioni da accettare", value: `Versione ${((u = (f = $.value) == null ? void 0 : f.terms) == null ? void 0 : u.version) || 1}` },
        { key: "page", label: "Pagina dei link nelle email", value: v.value.manage_page ? `/${v.value.manage_page}` : (_ = $.value) != null && _.link_page ? `Quella del modulo (/${$.value.link_page})` : "Quella del modulo" }
      ];
    }), o = { name: "Nome dell’attività", phone: "Telefono dell’attività", sender: "Mittente delle email", notify: "Avvisi per te", notes: "Campo note", terms: "Condizioni da accettare", page: "Pagina dei link nelle email", reasons: "Motivi di rifiuto", keep: "Conservazione dei dati" };
    function s(f) {
      const u = $.value;
      i.value = {
        key: f,
        settings: { ...u.settings, notify_email: u.settings.notify_email.replaceAll(", ", `
`) },
        lang: "it",
        terms: { it: { ...u.terms.it }, en: { ...u.terms.en } },
        reasons: { it: (u.reasons.it || []).join(`
`), en: (u.reasons.en || []).join(`
`) },
        termsKey: 0
      };
    }
    async function S(f, u = "Impostazione salvata.") {
      t.value = !0;
      try {
        $.value = await E.post("settings-save", f), i.value = null, h.toast(u);
      } catch (_) {
        h.toast(_.message);
      } finally {
        t.value = !1;
      }
    }
    function I() {
      const f = i.value;
      return f.key === "terms" ? S({ terms: f.terms }, "Condizioni salvate. Le prenotazioni già fatte restano legate alla versione accettata.") : f.key === "reasons" ? S({ reasons: f.reasons }, "Motivi salvati.") : S({ settings: f.settings });
    }
    const N = L({ on: !1, people: "" });
    pe(
      () => v.value.auto_max_people,
      (f) => N.value = { on: f > 0, people: f || "" }
    );
    function G() {
      !N.value.on && v.value.auto_max_people && S({ settings: { auto_max_people: 0 } }, "Da ora tutte le prenotazioni sono confermate subito.");
    }
    function Z() {
      const f = Number(N.value.people);
      if (!Number.isInteger(f) || f < 1) return h.toast("Scrivi un numero di persone, da 1 in su.");
      S({ settings: { auto_max_people: f } }, `Da ora le prenotazioni per più di ${f} ${f === 1 ? "persona" : "persone"} aspettano la tua approvazione.`);
    }
    function j(f) {
      f !== v.value.mode && S({ settings: { mode: f } }, f === "auto" ? v.value.auto_max_people ? `Da ora le prenotazioni fino a ${v.value.auto_max_people} persone sono confermate subito.` : "Da ora le prenotazioni sono confermate subito." : "Da ora le nuove prenotazioni aspettano la tua approvazione.");
    }
    return (f, u) => (l(), n("div", bo, [
      $.value ? (l(), n(x, { key: 0 }, [
        !$.value.link_page || !v.value.business_name ? (l(), n("div", yo, [
          F(C(Y), { name: "warning" }),
          e("span", fo, [
            $.value.link_page ? w("", !0) : (l(), n(x, { key: 0 }, [
              z("Apri una volta la pagina del sito con il modulo di prenotazione: serve ai link nelle email. ")
            ], 64)),
            v.value.business_name ? w("", !0) : (l(), n(x, { key: 1 }, [
              z("Scrivi il nome dell'attività: compare nelle email.")
            ], 64))
          ])
        ])) : w("", !0),
        u[30] || (u[30] = e("h2", { class: "pz-section" }, "Come arrivano le prenotazioni", -1)),
        e("section", go, [
          e("div", zo, [
            e("button", {
              type: "button",
              role: "radio",
              class: "pz-mode",
              "aria-checked": v.value.mode !== "manual" ? "true" : "false",
              onClick: u[0] || (u[0] = (_) => j("auto"))
            }, [...u[22] || (u[22] = [
              e("span", { class: "pz-strong" }, "Confermate subito", -1),
              e("span", { class: "muted pz-small" }, "Il cliente riceve la conferma appena prenota.", -1)
            ])], 8, ko),
            e("button", {
              type: "button",
              role: "radio",
              class: "pz-mode",
              "aria-checked": v.value.mode === "manual" ? "true" : "false",
              onClick: u[1] || (u[1] = (_) => j("manual"))
            }, [...u[23] || (u[23] = [
              e("span", { class: "pz-strong" }, "Le approvi tu", -1),
              e("span", { class: "muted pz-small" }, "Il cliente riceve «richiesta ricevuta», poi la tua risposta.", -1)
            ])], 8, $o)
          ])
        ]),
        v.value.mode !== "manual" ? (l(), n("form", {
          key: 1,
          class: "pz-card pz-rows",
          onSubmit: me(Z, ["prevent"])
        }, [
          e("label", _o, [
            A(e("input", {
              "onUpdate:modelValue": u[2] || (u[2] = (_) => N.value.on = _),
              type: "checkbox",
              disabled: t.value,
              onChange: G
            }, null, 40, wo), [
              [xe, N.value.on]
            ]),
            u[24] || (u[24] = e("span", { class: "pz-grow" }, [
              z("Chiedi la mia approvazione per i gruppi numerosi"),
              e("span", { class: "muted pz-small pz-block" }, "Sopra il limite il cliente riceve «richiesta ricevuta» e decidi tu.")
            ], -1))
          ]),
          N.value.on ? (l(), n("div", ho, [
            u[26] || (u[26] = e("label", {
              for: "pz-limit",
              class: "pz-grow"
            }, "Conferma subito fino a", -1)),
            e("span", Co, [
              A(e("input", {
                id: "pz-limit",
                "onUpdate:modelValue": u[3] || (u[3] = (_) => N.value.people = _),
                class: "input pz-limit-n",
                type: "number",
                min: "1",
                max: "500",
                step: "1",
                required: ""
              }, null, 512), [
                [q, N.value.people]
              ]),
              u[25] || (u[25] = e("span", null, "persone", -1)),
              e("button", {
                type: "submit",
                class: "btn btn-primary",
                disabled: t.value || Number(N.value.people) === v.value.auto_max_people
              }, "Salva", 8, Vo)
            ])
          ])) : w("", !0),
          N.value.on && Number(N.value.people) >= $.value.max_people ? (l(), n("div", So, [
            F(C(Y), { name: "warning" }),
            e("span", xo, "Dal sito si prenota al massimo per " + c($.value.max_people) + " persone: con questo limite nessuna richiesta aspetta l'approvazione. Abbassalo, oppure alza il massimo in Disponibilità.", 1)
          ])) : w("", !0)
        ], 32)) : w("", !0),
        u[31] || (u[31] = e("h2", { class: "pz-section" }, "Attività e modulo", -1)),
        e("section", Uo, [
          (l(!0), n(x, null, R(d.value, (_) => (l(), n("div", {
            key: _.key,
            class: "pz-setrow"
          }, [
            e("span", Ao, c(_.label), 1),
            e("span", Lo, c(_.value), 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${_.label}`,
              onClick: (y) => s(_.key)
            }, "Modifica", 8, Mo)
          ]))), 128))
        ]),
        e("div", No, [
          u[27] || (u[27] = e("div", { class: "pz-grow" }, [
            e("h2", { class: "pz-section" }, "Motivi di rifiuto"),
            e("p", { class: "muted pz-small pz-m0" }, "Li scegli quando rifiuti una richiesta. Finiscono nell'email al cliente.")
          ], -1)),
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: u[4] || (u[4] = (_) => s("reasons"))
          }, "Modifica i motivi")
        ]),
        e("section", qo, [
          (l(!0), n(x, null, R($.value.reasons.it, (_) => (l(), n("div", {
            key: _,
            class: "pz-setrow"
          }, c(_), 1))), 128)),
          u[28] || (u[28] = e("div", { class: "pz-setrow muted" }, [
            z("Nessun motivo · Altro motivo… "),
            e("span", { class: "pz-small" }, "sempre disponibili")
          ], -1))
        ]),
        u[32] || (u[32] = e("h2", { class: "pz-section" }, "Dati dei clienti", -1)),
        e("section", Do, [
          e("div", Io, [
            u[29] || (u[29] = e("span", { class: "pz-grow" }, [
              z("Anonimizza le prenotazioni dopo"),
              e("span", { class: "muted pz-small pz-block" }, "Nome, telefono, email e note vengono tolti; restano data e persone.")
            ], -1)),
            e("span", jo, c(v.value.retention_months) + " mesi", 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": "Modifica conservazione",
              onClick: u[5] || (u[5] = (_) => s("keep"))
            }, "Modifica")
          ])
        ])
      ], 64)) : (l(), n("p", To, "Carico…")),
      i.value ? (l(), Q(le, {
        key: 2,
        title: o[i.value.key],
        width: i.value.key === "terms" ? "640px" : "480px",
        onClose: u[21] || (u[21] = (_) => i.value = null)
      }, {
        foot: P(() => [
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: u[20] || (u[20] = (_) => i.value = null)
          }, "Annulla"),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: t.value,
            onClick: I
          }, "Salva", 8, ns)
        ]),
        default: P(() => [
          i.value.key === "name" ? (l(), n(x, { key: 0 }, [
            e("label", Ro, [
              u[33] || (u[33] = z("Nome dell'attività", -1)),
              A(e("input", {
                "onUpdate:modelValue": u[6] || (u[6] = (_) => i.value.settings.business_name = _),
                class: "input"
              }, null, 512), [
                [q, i.value.settings.business_name]
              ])
            ]),
            u[34] || (u[34] = e("p", { class: "muted pz-small pz-m0" }, "Compare nelle email e nella pagina per annullare.", -1))
          ], 64)) : i.value.key === "phone" ? (l(), n(x, { key: 1 }, [
            e("label", Eo, [
              u[35] || (u[35] = z("Telefono", -1)),
              A(e("input", {
                "onUpdate:modelValue": u[7] || (u[7] = (_) => i.value.settings.business_phone = _),
                class: "input",
                type: "tel"
              }, null, 512), [
                [q, i.value.settings.business_phone]
              ])
            ]),
            u[36] || (u[36] = e("p", { class: "muted pz-small pz-m0" }, "Lo mostriamo a chi non può più prenotare o annullare online.", -1))
          ], 64)) : i.value.key === "sender" ? (l(), n(x, { key: 2 }, [
            e("label", Po, [
              u[37] || (u[37] = z("Nome del mittente", -1)),
              A(e("input", {
                "onUpdate:modelValue": u[8] || (u[8] = (_) => i.value.settings.sender_name = _),
                class: "input",
                placeholder: i.value.settings.business_name
              }, null, 8, Oo), [
                [q, i.value.settings.sender_name]
              ])
            ]),
            e("label", Fo, [
              u[38] || (u[38] = z("Indirizzo del mittente", -1)),
              A(e("input", {
                "onUpdate:modelValue": u[9] || (u[9] = (_) => i.value.settings.sender_email = _),
                class: "input",
                type: "email"
              }, null, 512), [
                [q, i.value.settings.sender_email]
              ])
            ]),
            u[40] || (u[40] = e("p", { class: "muted pz-small pz-m0" }, "Usa un indirizzo del dominio del sito: le email finiscono meno spesso nello spam. Vuoto: noreply@ del sito.", -1)),
            e("label", Bo, [
              u[39] || (u[39] = z("Le risposte dei clienti arrivano a", -1)),
              A(e("input", {
                "onUpdate:modelValue": u[10] || (u[10] = (_) => i.value.settings.reply_to = _),
                class: "input",
                type: "email"
              }, null, 512), [
                [q, i.value.settings.reply_to]
              ])
            ])
          ], 64)) : i.value.key === "notify" ? (l(), n(x, { key: 3 }, [
            F(C(ge), {
              modelValue: i.value.settings.notify,
              "onUpdate:modelValue": u[11] || (u[11] = (_) => i.value.settings.notify = _),
              label: "Avvisi",
              text: "Avvisami a ogni nuova prenotazione e annullamento"
            }, null, 8, ["modelValue"]),
            i.value.settings.notify ? (l(), n(x, { key: 0 }, [
              e("label", Go, [
                u[41] || (u[41] = z("Un indirizzo per riga", -1)),
                A(e("textarea", {
                  "onUpdate:modelValue": u[12] || (u[12] = (_) => i.value.settings.notify_email = _),
                  class: "input",
                  rows: "3"
                }, null, 512), [
                  [q, i.value.settings.notify_email]
                ])
              ]),
              F(C(ge), {
                modelValue: i.value.settings.notify_decide,
                "onUpdate:modelValue": u[13] || (u[13] = (_) => i.value.settings.notify_decide = _),
                label: "Gestione dall'email",
                text: "Possono accettare, rifiutare e annullare dall'email, senza accesso all'editor"
              }, null, 8, ["modelValue"]),
              i.value.settings.notify_decide ? (l(), n("p", Ko, "Se la richiesta è da approvare arrivano i link per accettare o rifiutare, validi 7 giorni; se è già confermata, il link per annullarla, valido fino all'orario prenotato. Chi legge l'email può decidere: metti solo indirizzi di persone fidate. Se togli un indirizzo, i suoi link smettono di funzionare.")) : w("", !0)
            ], 64)) : w("", !0)
          ], 64)) : i.value.key === "notes" ? (l(), n(x, { key: 4 }, [
            F(C(ge), {
              modelValue: i.value.settings.notes_field,
              "onUpdate:modelValue": u[14] || (u[14] = (_) => i.value.settings.notes_field = _),
              label: "Campo note",
              text: "Mostra il campo note nel modulo"
            }, null, 8, ["modelValue"]),
            u[42] || (u[42] = e("p", { class: "muted pz-small pz-m0" }, "Il cliente può scrivere allergie, seggiolone, occasioni. Lo vedi nell'elenco sotto il nome.", -1))
          ], 64)) : i.value.key === "terms" ? (l(), n(x, { key: 5 }, [
            e("div", Qo, [
              (l(), n(x, null, R(b, (_, y) => e("button", {
                key: y,
                type: "button",
                "aria-pressed": i.value.lang === y ? "true" : "false",
                onClick: (k) => (i.value.lang = y, i.value.termsKey++)
              }, c(_), 9, Yo)), 64))
            ]),
            e("label", Wo, [
              u[43] || (u[43] = z("Testo della casella", -1)),
              A(e("input", {
                "onUpdate:modelValue": u[15] || (u[15] = (_) => i.value.terms[i.value.lang].label = _),
                class: "input"
              }, null, 512), [
                [q, i.value.terms[i.value.lang].label]
              ])
            ]),
            e("div", Ho, [
              u[44] || (u[44] = e("span", null, "Condizioni", -1)),
              (l(), n("div", {
                key: i.value.termsKey
              }, [
                F(C(Ne), {
                  id: `pz-terms-${i.value.lang}`,
                  modelValue: i.value.terms[i.value.lang].text,
                  "onUpdate:modelValue": u[16] || (u[16] = (_) => i.value.terms[i.value.lang].text = _),
                  label: "Condizioni"
                }, null, 8, ["id", "modelValue"])
              ]))
            ]),
            e("p", Xo, "Il cliente le apre dal modulo prima di accettare. Se le cambi, le prenotazioni già fatte restano legate alla versione accettata (oggi la " + c($.value.terms.version) + ").", 1)
          ], 64)) : i.value.key === "page" ? (l(), n(x, { key: 6 }, [
            e("label", Jo, [
              u[46] || (u[46] = z("Pagina del sito ", -1)),
              A(e("select", {
                "onUpdate:modelValue": u[17] || (u[17] = (_) => i.value.settings.manage_page = _),
                class: "input"
              }, [
                u[45] || (u[45] = e("option", { value: "" }, "Quella con il modulo di prenotazione", -1)),
                (l(!0), n(x, null, R(r.value, (_) => (l(), n("option", {
                  key: _,
                  value: _
                }, "/" + c(_), 9, Zo))), 128))
              ], 512), [
                [ze, i.value.settings.manage_page]
              ])
            ]),
            u[47] || (u[47] = e("p", { class: "muted pz-small pz-m0" }, [
              z("Da qui il cliente vede e annulla la sua prenotazione, e chi riceve gli avvisi la gestisce. È una pagina pubblica, ma mostra una prenotazione solo a chi arriva dal link nell'email. Se ne vuoi una dedicata, deve contenere il blocco "),
              e("code", null, '<div k-plugin="prenotazioni:gestione"></div>'),
              z(".")
            ], -1))
          ], 64)) : i.value.key === "reasons" ? (l(), n(x, { key: 7 }, [
            e("div", es, [
              (l(), n(x, null, R(b, (_, y) => e("button", {
                key: y,
                type: "button",
                "aria-pressed": i.value.lang === y ? "true" : "false",
                onClick: (k) => i.value.lang = y
              }, c(_), 9, ts)), 64))
            ]),
            e("label", ls, [
              u[48] || (u[48] = z("Un motivo per riga", -1)),
              A(e("textarea", {
                "onUpdate:modelValue": u[18] || (u[18] = (_) => i.value.reasons[i.value.lang] = _),
                class: "input",
                rows: "7"
              }, null, 512), [
                [q, i.value.reasons[i.value.lang]]
              ])
            ]),
            u[49] || (u[49] = e("p", { class: "muted pz-small pz-m0" }, "L'ordine è quello che vedi quando rifiuti. «Nessun motivo» e «Altro motivo…» ci sono sempre.", -1))
          ], 64)) : i.value.key === "keep" ? (l(), n(x, { key: 8 }, [
            e("label", as, [
              u[51] || (u[51] = z("Anonimizza dopo ", -1)),
              A(e("select", {
                "onUpdate:modelValue": u[19] || (u[19] = (_) => i.value.settings.retention_months = _),
                class: "input"
              }, [...u[50] || (u[50] = [
                e("option", { value: 6 }, "6 mesi", -1),
                e("option", { value: 12 }, "12 mesi", -1),
                e("option", { value: 24 }, "24 mesi", -1)
              ])], 512), [
                [
                  ze,
                  i.value.settings.retention_months,
                  void 0,
                  { number: !0 }
                ]
              ])
            ]),
            u[52] || (u[52] = e("p", { class: "muted pz-small pz-m0" }, "Le prenotazioni più vecchie perdono nome, telefono, email e note. I numeri per giorno e orario restano. Indicalo nell'informativa privacy del sito.", -1))
          ], 64)) : w("", !0)
        ]),
        _: 1
      }, 8, ["title", "width"])) : w("", !0)
    ]));
  }
}, ss = { class: "pz" }, is = { class: "pz-head" }, us = {
  class: "btn btn-white",
  href: "#/"
}, rs = { class: "pz-head-actions" }, ds = ["onClick"], ps = {
  class: "pz-tabs",
  "aria-label": "Sezioni"
}, vs = ["href", "aria-current", "onClick"], ms = {
  __name: "Panel",
  props: {
    plugin: { type: Object, required: !0 },
    view: { type: String, default: "" },
    path: { type: String, default: "" },
    query: { type: Object, default: () => ({}) },
    go: { type: Function, required: !0 }
  },
  setup(M) {
    const h = M, g = [
      { key: "", label: "Prenotazioni" },
      { key: "disponibilita", label: "Disponibilità" },
      { key: "email", label: "Email" },
      { key: "impostazioni", label: "Impostazioni" }
    ], $ = T(() => h.path.split("/")[0] || ""), i = T(() => $.value === "calendario" ? "" : g.some((v) => v.key === $.value) ? $.value : ""), t = T(() => ({ "": $.value === "calendario" ? pa : ea, disponibilita: jn, email: co, impostazioni: os })[i.value]), b = Ee([]);
    return Ue("pz-actions", b), Ue("pz-go", (v, r) => h.go(v, r)), (v, r) => (l(), n("div", ss, [
      e("header", is, [
        e("a", us, [
          F(C(Y), { name: "back" }),
          r[0] || (r[0] = z("Torna all'editor", -1))
        ]),
        r[1] || (r[1] = e("h1", { class: "pz-title" }, "Prenotazioni", -1)),
        e("div", rs, [
          (l(!0), n(x, null, R(b.value, (d) => (l(), n("button", {
            key: d.label,
            type: "button",
            class: te(["btn", d.primary ? "btn-primary" : "pz-ghost"]),
            onClick: (o) => d.run()
          }, [
            d.icon ? (l(), Q(C(Y), {
              key: 0,
              name: d.icon
            }, null, 8, ["name"])) : w("", !0),
            z(c(d.label), 1)
          ], 10, ds))), 128))
        ])
      ]),
      e("nav", ps, [
        (l(), n(x, null, R(g, (d) => e("a", {
          key: d.key,
          href: `#/app/prenotazioni${d.key ? "/" + d.key : ""}`,
          class: te({ "is-on": i.value === d.key }),
          "aria-current": i.value === d.key ? "page" : void 0,
          onClick: me((o) => h.go(d.key), ["prevent"])
        }, c(d.label), 11, vs)), 64))
      ]),
      (l(), Q(Pe(t.value), {
        key: i.value,
        query: h.query
      }, null, 8, ["query"]))
    ]));
  }
}, fs = { views: { pannello: ms } };
export {
  fs as default
};
