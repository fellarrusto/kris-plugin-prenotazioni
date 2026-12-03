import { ref as S, useId as Me, onMounted as ve, onBeforeUnmount as Ue, openBlock as t, createElementBlock as s, withModifiers as me, unref as h, normalizeStyle as Te, normalizeClass as Z, createElementVNode as e, toDisplayString as b, renderSlot as Ce, createVNode as O, createCommentVNode as _, watch as de, computed as I, Fragment as U, renderList as j, createBlock as F, withCtx as E, createTextVNode as k, withDirectives as x, vModelText as M, vModelCheckbox as xe, inject as be, reactive as Ee, vModelRadio as ce, vModelSelect as ze, shallowRef as Re, provide as Se, resolveDynamicComponent as Pe } from "vue";
import { pluginApi as Oe, KIcon as Y, useUiStore as ne, KSwitch as ge, RichText as Ne, useSiteStore as Fe } from "@kris/editor";
const T = Oe("prenotazioni"), he = {
  pending: { label: "Da approvare", tone: "warn" },
  confirmed: { label: "Confermata", tone: "" },
  arrived: { label: "Arrivati", tone: "ok" },
  noshow: { label: "Non presentati", tone: "muted" },
  cancelled: { label: "Annullata", tone: "danger" },
  rejected: { label: "Rifiutata", tone: "danger" }
}, Ae = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"], qe = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"], Le = (A) => String(A).padStart(2, "0"), re = (A) => `${A.getFullYear()}-${Le(A.getMonth() + 1)}-${Le(A.getDate())}`, ye = (A) => /* @__PURE__ */ new Date(`${A}T00:00:00`);
function Be(A, $) {
  const z = ye(A);
  return z.setDate(z.getDate() + $), re(z);
}
function De(A, $) {
  const z = ye(`${A}-01`);
  return z.setMonth(z.getMonth() + $), re(z).slice(0, 7);
}
const Ie = (A) => new Intl.DateTimeFormat("it-IT", A), pe = (A) => Ie({ weekday: "long", day: "numeric", month: "long" }).format(ye(A));
function Ve(A) {
  const $ = Ie({ month: "long", year: "numeric" }).format(ye(`${A}-01`));
  return $.charAt(0).toUpperCase() + $.slice(1);
}
const J = (A, $, z) => `${A} ${A === 1 ? $ : z}`;
function Ge(A, $, z = "text/csv;charset=utf-8") {
  const w = URL.createObjectURL(new Blob([$], { type: z })), u = document.createElement("a");
  u.href = w, u.download = A, document.body.appendChild(u), u.click(), u.remove(), setTimeout(() => URL.revokeObjectURL(w), 1e3);
}
const Ke = ["role", "aria-labelledby"], Ye = { class: "pz-dialog-in" }, We = { class: "dialog-head" }, He = { class: "pz-dialog-title" }, Qe = ["id"], Xe = { class: "dialog-body" }, Je = {
  key: 0,
  class: "dialog-foot"
}, ee = {
  __name: "Modal",
  props: {
    title: { type: String, required: !0 },
    width: { type: String, default: "520px" },
    drawer: Boolean,
    alert: Boolean
  },
  emits: ["close"],
  setup(A, { emit: $ }) {
    const z = A, w = $, u = S(null), l = Me();
    let y = null;
    ve(() => {
      var d;
      y = document.activeElement, (d = u.value) == null || d.showModal();
    }), Ue(() => {
      var d;
      (d = u.value) == null || d.close(), y && document.contains(y) && y.focus();
    });
    function m(d) {
      if (d.target !== u.value) return;
      const p = u.value.getBoundingClientRect();
      (d.clientX < p.left || d.clientX > p.right || d.clientY < p.top || d.clientY > p.bottom) && w("close");
    }
    return (d, p) => (t(), s("dialog", {
      ref_key: "el",
      ref: u,
      class: Z(["pz-dialog", { "pz-drawer": z.drawer }]),
      style: Te({ "--pz-w": z.width }),
      role: z.alert ? "alertdialog" : "dialog",
      "aria-labelledby": h(l),
      onCancel: p[1] || (p[1] = me((o) => w("close"), ["prevent"])),
      onClick: m
    }, [
      e("div", Ye, [
        e("div", We, [
          e("div", He, [
            e("h2", { id: h(l) }, b(z.title), 9, Qe),
            Ce(d.$slots, "subtitle")
          ]),
          z.alert ? _("", !0) : (t(), s("button", {
            key: 0,
            type: "button",
            class: "pz-icon-btn",
            "aria-label": "Chiudi",
            onClick: p[0] || (p[0] = (o) => w("close"))
          }, [
            O(h(Y), { name: "close" })
          ]))
        ]),
        e("div", Xe, [
          Ce(d.$slots, "default")
        ]),
        d.$slots.foot ? (t(), s("div", Je, [
          Ce(d.$slots, "foot")
        ])) : _("", !0)
      ])
    ], 46, Ke));
  }
}, Ze = { class: "field-label" }, et = ["for"], tt = ["id", "value", "disabled"], lt = ["value"], je = {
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
  setup(A, { emit: $ }) {
    const z = A, w = $, u = Me(), l = S(null);
    de(
      () => z.date,
      async (p) => {
        if (l.value = null, !!/^\d{4}-\d{2}-\d{2}$/.test(p || ""))
          try {
            l.value = (await T.get("day-get", { date: p })).day;
          } catch {
            l.value = null;
          }
      },
      { immediate: !0 }
    );
    const y = I(() => {
      var o;
      const p = [];
      for (const i of ((o = l.value) == null ? void 0 : o.bands) || [])
        for (const V of i.slots) {
          const q = V.time === z.current ? z.people : 0, L = l.value.capacity - V.booked + q;
          p.push({ time: V.time, left: L, off: V.off });
        }
      return z.modelValue && !p.some((i) => i.time === z.modelValue) && p.unshift({ time: z.modelValue, left: null, off: !1 }), p;
    }), m = I(() => y.value.find((p) => p.time === z.modelValue)), d = I(() => {
      if (!l.value) return "";
      if (!l.value.open) return "Questo giorno è chiuso: la prenotazione si salva lo stesso.";
      const p = m.value;
      return !p || p.left === null ? "" : p.off ? `Le ${p.time} sono disattivate in questo giorno.` : p.left - z.people < 0 ? `Alle ${p.time} restano ${Math.max(0, p.left)} posti: la superi, ma si può.` : `Alle ${p.time} restano ${p.left} posti.`;
    });
    return de(d, (p) => w("info", p), { immediate: !0 }), (p, o) => (t(), s("div", Ze, [
      e("label", { for: h(u) }, "Ora", 8, et),
      e("select", {
        id: h(u),
        class: "input",
        value: z.modelValue,
        disabled: z.disabled || !z.date,
        onChange: o[0] || (o[0] = (i) => w("update:modelValue", i.target.value))
      }, [
        o[1] || (o[1] = e("option", {
          value: "",
          disabled: ""
        }, "Scegli", -1)),
        (t(!0), s(U, null, j(y.value, (i) => (t(), s("option", {
          key: i.time,
          value: i.time
        }, b(i.time) + b(i.off ? " · disattivato" : i.left !== null && i.left < z.people ? " · pieno" : ""), 9, lt))), 128))
      ], 40, tt)
    ]));
  }
}, at = { class: "muted pz-m0" }, nt = { class: "mono" }, ot = { class: "pz-contacts" }, st = ["href"], it = ["href"], ut = {
  key: 2,
  class: "muted"
}, rt = {
  key: 0,
  class: "pz-alert pz-alert-danger"
}, dt = { class: "pz-grid3" }, pt = { class: "field-label" }, vt = ["disabled"], mt = { class: "field-label" }, ct = ["disabled"], bt = {
  key: 1,
  class: "muted pz-small pz-m0"
}, yt = {
  key: 2,
  class: "pz-row-btns"
}, ft = ["disabled"], gt = ["disabled"], zt = {
  key: 3,
  class: "pz-row-btns"
}, kt = ["disabled"], $t = {
  key: 4,
  class: "pz-row-btns"
}, _t = ["disabled"], wt = {
  key: 5,
  class: "muted pz-m0"
}, Ct = { class: "field-label" }, ht = { class: "pz-history" }, Vt = { key: 0 }, Ut = { class: "mono" }, xt = { class: "mono" }, St = ["disabled"], At = { class: "pz-m0" }, Lt = {
  key: 0,
  class: "pz-check"
}, Mt = { class: "field-label" }, Nt = ["disabled"], qt = {
  __name: "BookingDetail",
  props: { id: { type: Number, required: !0 } },
  emits: ["close", "changed", "review"],
  setup(A, { emit: $ }) {
    const z = A, w = $, u = ne(), l = S(null), y = S({ people: 0, date: "", time: "", internal_notes: "" }), m = S(!1), d = S(!1), p = S({ send: !0, reason: "" });
    async function o() {
      try {
        l.value = await T.get("bookings-get", { id: z.id }), y.value = { people: l.value.people, date: l.value.date, time: l.value.time, internal_notes: l.value.internal_notes };
      } catch (a) {
        u.toast(a.message), w("close");
      }
    }
    ve(o);
    const i = I(() => l.value && ["pending", "confirmed"].includes(l.value.status)), V = I(() => l.value && ["pending", "confirmed", "arrived"].includes(l.value.status)), q = I(() => l.value && (y.value.date !== l.value.date || y.value.time !== l.value.time || Number(y.value.people) !== l.value.people)), L = I(() => l.value && (q.value || y.value.internal_notes !== l.value.internal_notes));
    async function H() {
      m.value = !0;
      try {
        const a = await T.post("bookings-update", { id: z.id, ...y.value, people: Number(y.value.people) });
        let r = "Modifiche salvate.";
        a.email === !0 && (r += " Il cliente riceve la nuova conferma."), a.email === !1 && (r += " La nuova conferma non è partita."), a.warning && (r += " " + a.warning), w("changed", r), w("close");
      } catch (a) {
        u.toast(a.message);
      } finally {
        m.value = !1;
      }
    }
    async function G(a, r, f = {}) {
      m.value = !0;
      try {
        const Q = await T.post("bookings-status", { id: z.id, status: a, ...f });
        w("changed", r + (Q.email === !1 ? " L’email non è partita." : "")), w("close");
      } catch (Q) {
        u.toast(Q.message);
      } finally {
        m.value = !1;
      }
    }
    async function D() {
      const a = l.value.people, r = l.value.time;
      await G("cancelled", `Prenotazione annullata. ${a} ${a === 1 ? "posto" : "posti"} di nuovo liberi alle ${r}.`, {
        send_email: p.value.send && !!l.value.email,
        reason: p.value.reason
      });
    }
    async function g() {
      try {
        const a = await T.post("bookings-resend", { id: z.id });
        u.toast(a.email ? "Email inviata di nuovo." : "L’email non è partita neanche stavolta: controlla l’indirizzo o l’hosting."), await o(), w("changed");
      } catch (a) {
        u.toast(a.message);
      }
    }
    return de(
      () => y.value.date,
      (a, r) => {
        r && a !== r && (y.value.time = "");
      }
    ), (a, r) => (t(), s(U, null, [
      l.value && !d.value ? (t(), F(ee, {
        key: 0,
        title: l.value.name,
        drawer: "",
        width: "460px",
        onClose: r[10] || (r[10] = (f) => w("close"))
      }, {
        subtitle: E(() => {
          var f;
          return [
            e("p", at, [
              k(b((f = h(he)[l.value.status]) == null ? void 0 : f.label) + " · ", 1),
              e("span", nt, b(l.value.code), 1),
              k(" · " + b(l.value.source === "panel" ? "dal pannello" : "dal sito"), 1)
            ])
          ];
        }),
        foot: E(() => [
          V.value ? (t(), s("button", {
            key: 0,
            type: "button",
            class: "btn pz-ghost pz-danger",
            onClick: r[9] || (r[9] = (f) => d.value = !0)
          }, "Annulla prenotazione")) : _("", !0),
          r[20] || (r[20] = e("span", { class: "pz-spacer" }, null, -1)),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: !L.value || m.value || i.value && !y.value.time,
            onClick: H
          }, "Salva le modifiche", 8, St)
        ]),
        default: E(() => [
          e("div", ot, [
            l.value.phone ? (t(), s("a", {
              key: 0,
              href: `tel:${l.value.phone.replace(/\s/g, "")}`
            }, b(l.value.phone), 9, st)) : _("", !0),
            l.value.email ? (t(), s("a", {
              key: 1,
              href: `mailto:${l.value.email}`
            }, b(l.value.email), 9, it)) : _("", !0),
            l.value.notes ? (t(), s("span", ut, "«" + b(l.value.notes) + "»", 1)) : _("", !0)
          ]),
          l.value.email_failed ? (t(), s("div", rt, [
            r[15] || (r[15] = e("span", null, "L'ultima email al cliente non è partita.", -1)),
            e("button", {
              type: "button",
              class: "btn btn-white btn-small",
              onClick: g
            }, "Riprova l'invio")
          ])) : _("", !0),
          e("div", dt, [
            e("label", pt, [
              r[16] || (r[16] = k("Persone", -1)),
              x(e("input", {
                "onUpdate:modelValue": r[0] || (r[0] = (f) => y.value.people = f),
                class: "input",
                type: "number",
                min: "1",
                disabled: !i.value
              }, null, 8, vt), [
                [M, y.value.people]
              ])
            ]),
            e("label", mt, [
              r[17] || (r[17] = k("Data", -1)),
              x(e("input", {
                "onUpdate:modelValue": r[1] || (r[1] = (f) => y.value.date = f),
                class: "input",
                type: "date",
                disabled: !i.value
              }, null, 8, ct), [
                [M, y.value.date]
              ])
            ]),
            O(je, {
              modelValue: y.value.time,
              "onUpdate:modelValue": r[2] || (r[2] = (f) => y.value.time = f),
              date: y.value.date,
              people: Number(y.value.people),
              exclude: l.value.id,
              current: l.value.date === y.value.date ? l.value.time : "",
              disabled: !i.value
            }, null, 8, ["modelValue", "date", "people", "exclude", "current", "disabled"])
          ]),
          i.value ? (t(), s("p", bt, "Se cambi data, ora o persone il cliente riceve una nuova conferma.")) : _("", !0),
          l.value.status === "confirmed" ? (t(), s("div", yt, [
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: m.value,
              onClick: r[3] || (r[3] = (f) => G("arrived", `${l.value.name}: arrivati.`))
            }, "Segna come arrivati", 8, ft),
            e("button", {
              type: "button",
              class: "btn btn-white",
              disabled: m.value,
              onClick: r[4] || (r[4] = (f) => G("noshow", `${l.value.name}: non presentati.`))
            }, "Non presentati", 8, gt)
          ])) : l.value.status === "pending" ? (t(), s("div", zt, [
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: m.value,
              onClick: r[5] || (r[5] = (f) => G("confirmed", "Prenotazione confermata. Il cliente riceve l’email."))
            }, "Accetta", 8, kt),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: r[6] || (r[6] = (f) => w("review"))
            }, "Rifiuta…")
          ])) : l.value.status === "arrived" || l.value.status === "noshow" ? (t(), s("div", $t, [
            e("button", {
              type: "button",
              class: "btn btn-white",
              disabled: m.value,
              onClick: r[7] || (r[7] = (f) => G("confirmed", `${l.value.name}: di nuovo confermata.`))
            }, "Torna a confermata", 8, _t)
          ])) : _("", !0),
          l.value.reason && (l.value.status === "cancelled" || l.value.status === "rejected") ? (t(), s("p", wt, "Motivo: " + b(l.value.reason), 1)) : _("", !0),
          e("label", Ct, [
            r[18] || (r[18] = k("Note interne", -1)),
            x(e("textarea", {
              "onUpdate:modelValue": r[8] || (r[8] = (f) => y.value.internal_notes = f),
              class: "input",
              rows: "2",
              placeholder: "Le vede solo chi usa il pannello"
            }, null, 512), [
              [M, y.value.internal_notes]
            ])
          ]),
          e("details", ht, [
            r[19] || (r[19] = e("summary", null, "Cronologia", -1)),
            e("ul", null, [
              l.value.terms_version ? (t(), s("li", Vt, "Condizioni accettate: versione " + b(l.value.terms_version), 1)) : _("", !0),
              (t(!0), s(U, null, j(l.value.history, (f, Q) => (t(), s("li", {
                key: "h" + Q
              }, [
                e("span", Ut, b(f.at), 1),
                e("span", null, [
                  k(b(f.what), 1),
                  f.by ? (t(), s(U, { key: 0 }, [
                    k(" · " + b(f.by), 1)
                  ], 64)) : _("", !0)
                ])
              ]))), 128)),
              (t(!0), s(U, null, j(l.value.emails, (f, Q) => (t(), s("li", {
                key: "m" + Q
              }, [
                e("span", xt, b(f.at), 1),
                e("span", {
                  class: Z({ "pz-danger": !f.ok })
                }, "Email «" + b(f.type) + "» a " + b(f.to) + ": " + b(f.ok ? "inviata" : "non partita"), 3)
              ]))), 128))
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : _("", !0),
      l.value && d.value ? (t(), F(ee, {
        key: 1,
        title: `Annullare la prenotazione di ${l.value.name}?`,
        alert: "",
        width: "460px",
        onClose: r[14] || (r[14] = (f) => d.value = !1)
      }, {
        foot: E(() => [
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: r[13] || (r[13] = (f) => d.value = !1)
          }, "Tieni la prenotazione"),
          e("button", {
            type: "button",
            class: "btn btn-danger",
            disabled: m.value,
            onClick: D
          }, [
            O(h(Y), { name: "close" }),
            r[24] || (r[24] = k("Annulla prenotazione", -1))
          ], 8, Nt)
        ]),
        default: E(() => [
          e("p", At, b(l.value.people === 1 ? "Il posto" : `I ${l.value.people} posti`) + " delle " + b(l.value.time) + " di " + b(h(pe)(l.value.date)) + " tornano prenotabili sul sito. Non si può tornare indietro: per ripristinarla dovrai crearne una nuova. ", 1),
          l.value.email ? (t(), s("label", Lt, [
            x(e("input", {
              "onUpdate:modelValue": r[11] || (r[11] = (f) => p.value.send = f),
              type: "checkbox"
            }, null, 512), [
              [xe, p.value.send]
            ]),
            r[21] || (r[21] = k()),
            e("span", null, "Invia l'email «Annullata» a " + b(l.value.email), 1)
          ])) : _("", !0),
          e("label", Mt, [
            r[22] || (r[22] = k("Motivo ", -1)),
            r[23] || (r[23] = e("span", { class: "muted" }, "Facoltativo, compare nell'email.", -1)),
            x(e("input", {
              "onUpdate:modelValue": r[12] || (r[12] = (f) => p.value.reason = f),
              class: "input",
              placeholder: "Per esempio: ci ha chiamato per disdire"
            }, null, 512), [
              [M, p.value.reason]
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : _("", !0)
    ], 64));
  }
}, Dt = {
  key: 0,
  class: "pz-empty"
}, It = { class: "pz-req-top" }, jt = { class: "pz-grow" }, Tt = { class: "pz-strong" }, Et = { class: "muted" }, Rt = { class: "muted pz-small" }, Pt = { class: "mono" }, Ot = {
  key: 0,
  class: "muted pz-small"
}, Ft = {
  key: 0,
  class: "pz-row-btns"
}, Bt = ["onClick"], Gt = ["disabled", "onClick"], Kt = {
  key: 0,
  class: "pz-reject"
}, Yt = { class: "pz-fieldset" }, Wt = ["onUpdate:modelValue", "name", "value"], Ht = { class: "pz-radio" }, Qt = ["onUpdate:modelValue", "name", "value"], Xt = { class: "pz-radio" }, Jt = ["onUpdate:modelValue", "name", "value"], Zt = ["onUpdate:modelValue"], el = { class: "pz-row-btns pz-end" }, tl = ["onClick"], ll = ["disabled", "onClick"], al = {
  __name: "ReviewDialog",
  emits: ["close", "changed"],
  setup(A, { emit: $ }) {
    const z = $, w = ne(), u = be("pz-go"), l = S(null), y = Ee({});
    ve(async () => {
      try {
        l.value = (await T.get("bookings-pending")).rows;
      } catch (p) {
        w.toast(p.message), l.value = [];
      }
    });
    const m = (p) => y[p] ?? (y[p] = { mode: "", label: "", pick: 0, custom: "", busy: !1 });
    async function d(p, o) {
      const i = m(p.id);
      let V = "";
      if (o === "rejected") {
        const q = p.reasons || [];
        if (i.pick < q.length) V = q[i.pick];
        else if (i.pick === q.length + 1 && (V = i.custom.trim(), !V))
          return w.toast("Scrivi il motivo, oppure scegli «Nessun motivo».");
      }
      i.busy = !0;
      try {
        const q = await T.post("bookings-status", { id: p.id, status: o, reason: V }), L = q.email === !1 ? "email non partita" : q.email ? "email inviata" : "senza email";
        i.mode = "done", i.label = (o === "confirmed" ? "Accettata, " : "Rifiutata, ") + L, i.ok = o === "confirmed", z("changed");
      } catch (q) {
        w.toast(q.message);
      } finally {
        i.busy = !1;
      }
    }
    return (p, o) => (t(), F(ee, {
      title: "Richieste da approvare",
      width: "600px",
      onClose: o[2] || (o[2] = (i) => z("close"))
    }, {
      foot: E(() => [
        e("button", {
          type: "button",
          class: "btn btn-primary",
          onClick: o[1] || (o[1] = (i) => z("close"))
        }, "Fatto")
      ]),
      default: E(() => [
        o[6] || (o[6] = e("p", { class: "muted pz-m0" }, "Finché non decidi, i posti restano occupati. Il cliente riceve un'email con la tua risposta.", -1)),
        l.value && !l.value.length ? (t(), s("p", Dt, "Nessuna richiesta in attesa.")) : _("", !0),
        (t(!0), s(U, null, j(l.value || [], (i) => (t(), s("div", {
          key: i.id,
          class: "pz-req"
        }, [
          e("div", It, [
            e("div", jt, [
              e("div", Tt, [
                k(b(i.name) + " ", 1),
                e("span", Et, "· " + b(i.people) + " persone", 1)
              ]),
              e("div", Rt, [
                k(b(i.when) + " · ", 1),
                e("span", Pt, b(i.phone), 1)
              ]),
              i.notes ? (t(), s("div", Ot, "«" + b(i.notes) + "»", 1)) : _("", !0)
            ]),
            m(i.id).mode ? m(i.id).mode === "done" ? (t(), s("span", {
              key: 1,
              class: Z(["pz-small", m(i.id).ok ? "pz-ok" : "pz-danger"])
            }, b(m(i.id).label), 3)) : _("", !0) : (t(), s("div", Ft, [
              e("button", {
                type: "button",
                class: "btn btn-white btn-small",
                onClick: (V) => m(i.id).mode = "rejecting"
              }, "Rifiuta", 8, Bt),
              e("button", {
                type: "button",
                class: "btn btn-primary btn-small",
                disabled: m(i.id).busy,
                onClick: (V) => d(i, "confirmed")
              }, "Accetta", 8, Gt)
            ]))
          ]),
          m(i.id).mode === "rejecting" ? (t(), s("div", Kt, [
            e("fieldset", Yt, [
              o[5] || (o[5] = e("legend", { class: "pz-strong" }, [
                k("Motivo "),
                e("span", { class: "muted" }, "· lo legge il cliente nell'email")
              ], -1)),
              (t(!0), s(U, null, j(i.reasons, (V, q) => (t(), s("label", {
                key: q,
                class: "pz-radio"
              }, [
                x(e("input", {
                  "onUpdate:modelValue": (L) => m(i.id).pick = L,
                  type: "radio",
                  name: `rsn-${i.id}`,
                  value: q
                }, null, 8, Wt), [
                  [ce, m(i.id).pick]
                ]),
                k(b(V), 1)
              ]))), 128)),
              e("label", Ht, [
                x(e("input", {
                  "onUpdate:modelValue": (V) => m(i.id).pick = V,
                  type: "radio",
                  name: `rsn-${i.id}`,
                  value: i.reasons.length
                }, null, 8, Qt), [
                  [ce, m(i.id).pick]
                ]),
                o[3] || (o[3] = k("Nessun motivo nell'email", -1))
              ]),
              e("label", Xt, [
                x(e("input", {
                  "onUpdate:modelValue": (V) => m(i.id).pick = V,
                  type: "radio",
                  name: `rsn-${i.id}`,
                  value: i.reasons.length + 1
                }, null, 8, Jt), [
                  [ce, m(i.id).pick]
                ]),
                o[4] || (o[4] = k("Altro motivo…", -1))
              ])
            ]),
            m(i.id).pick === i.reasons.length + 1 ? x((t(), s("textarea", {
              key: 0,
              "onUpdate:modelValue": (V) => m(i.id).custom = V,
              class: "input",
              rows: "2",
              "aria-label": "Scrivi il motivo",
              placeholder: "Scrivi il motivo"
            }, null, 8, Zt)), [
              [M, m(i.id).custom]
            ]) : _("", !0),
            e("a", {
              href: "#/app/prenotazioni/impostazioni",
              class: "muted pz-small",
              onClick: o[0] || (o[0] = me((V) => (z("close"), h(u)("impostazioni")), ["prevent"]))
            }, "Modifica l'elenco dei motivi in Impostazioni"),
            e("div", el, [
              e("button", {
                type: "button",
                class: "btn pz-ghost btn-small",
                onClick: (V) => m(i.id).mode = ""
              }, "Indietro", 8, tl),
              e("button", {
                type: "button",
                class: "btn btn-danger btn-small",
                disabled: m(i.id).busy,
                onClick: (V) => d(i, "rejected")
              }, "Rifiuta e avvisa il cliente", 8, ll)
            ])
          ])) : _("", !0)
        ]))), 128))
      ]),
      _: 1
    }));
  }
}, nl = { class: "pz-grid3" }, ol = { class: "field-label" }, sl = { class: "field-label" }, il = {
  key: 0,
  class: "muted pz-small pz-m0"
}, ul = { class: "pz-grid2" }, rl = { class: "field-label" }, dl = { class: "field-label" }, pl = { class: "field-label" }, vl = { class: "field-label" }, ml = { class: "field-label" }, cl = { class: "pz-check" }, bl = ["disabled"], yl = {
  __name: "NewBooking",
  props: { date: { type: String, default: "" } },
  emits: ["close", "saved"],
  setup(A, { emit: $ }) {
    const z = A, w = $, u = ne(), l = S({ people: 2, date: z.date, time: "", first_name: "", last_name: "", phone: "", email: "", notes: "", send_email: !0 }), y = S(""), m = S(!1);
    async function d() {
      m.value = !0;
      try {
        const p = await T.post("bookings-create", { ...l.value, people: Number(l.value.people) });
        let o = `Prenotazione salvata per le ${p.booking.time}.`;
        p.email === !0 && (o += " Il cliente riceve la conferma."), p.email === !1 && (o += " La conferma per email non è partita."), p.warning && (o += " " + p.warning), w("saved", o), w("close");
      } catch (p) {
        u.toast(p.message);
      } finally {
        m.value = !1;
      }
    }
    return (p, o) => (t(), F(ee, {
      title: "Nuova prenotazione",
      width: "560px",
      onClose: o[11] || (o[11] = (i) => w("close"))
    }, {
      foot: E(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: o[10] || (o[10] = (i) => w("close"))
        }, "Annulla"),
        e("button", {
          type: "submit",
          form: "pz-new",
          class: "btn btn-primary",
          disabled: m.value || !l.value.time
        }, "Salva prenotazione", 8, bl)
      ]),
      default: E(() => [
        e("form", {
          id: "pz-new",
          class: "pz-form",
          onSubmit: me(d, ["prevent"])
        }, [
          e("div", nl, [
            e("label", ol, [
              o[12] || (o[12] = k("Persone", -1)),
              x(e("input", {
                "onUpdate:modelValue": o[0] || (o[0] = (i) => l.value.people = i),
                class: "input",
                type: "number",
                min: "1",
                required: ""
              }, null, 512), [
                [M, l.value.people]
              ])
            ]),
            e("label", sl, [
              o[13] || (o[13] = k("Data", -1)),
              x(e("input", {
                "onUpdate:modelValue": o[1] || (o[1] = (i) => l.value.date = i),
                class: "input",
                type: "date",
                required: ""
              }, null, 512), [
                [M, l.value.date]
              ])
            ]),
            O(je, {
              modelValue: l.value.time,
              "onUpdate:modelValue": o[2] || (o[2] = (i) => l.value.time = i),
              date: l.value.date,
              people: Number(l.value.people),
              onInfo: o[3] || (o[3] = (i) => y.value = i)
            }, null, 8, ["modelValue", "date", "people"])
          ]),
          y.value ? (t(), s("p", il, b(y.value), 1)) : _("", !0),
          e("div", ul, [
            e("label", rl, [
              o[14] || (o[14] = k("Nome", -1)),
              x(e("input", {
                "onUpdate:modelValue": o[4] || (o[4] = (i) => l.value.first_name = i),
                class: "input",
                autocomplete: "off",
                required: ""
              }, null, 512), [
                [M, l.value.first_name]
              ])
            ]),
            e("label", dl, [
              o[15] || (o[15] = k("Cognome", -1)),
              x(e("input", {
                "onUpdate:modelValue": o[5] || (o[5] = (i) => l.value.last_name = i),
                class: "input",
                autocomplete: "off"
              }, null, 512), [
                [M, l.value.last_name]
              ])
            ]),
            e("label", pl, [
              o[16] || (o[16] = k("Telefono", -1)),
              x(e("input", {
                "onUpdate:modelValue": o[6] || (o[6] = (i) => l.value.phone = i),
                class: "input",
                type: "tel",
                autocomplete: "off"
              }, null, 512), [
                [M, l.value.phone]
              ])
            ]),
            e("label", vl, [
              o[17] || (o[17] = k("Email ", -1)),
              o[18] || (o[18] = e("span", { class: "muted" }, "Facoltativa", -1)),
              x(e("input", {
                "onUpdate:modelValue": o[7] || (o[7] = (i) => l.value.email = i),
                class: "input",
                type: "email",
                autocomplete: "off"
              }, null, 512), [
                [M, l.value.email]
              ])
            ])
          ]),
          e("label", ml, [
            o[19] || (o[19] = k("Note", -1)),
            x(e("textarea", {
              "onUpdate:modelValue": o[8] || (o[8] = (i) => l.value.notes = i),
              class: "input",
              rows: "2"
            }, null, 512), [
              [M, l.value.notes]
            ])
          ]),
          e("label", cl, [
            x(e("input", {
              "onUpdate:modelValue": o[9] || (o[9] = (i) => l.value.send_email = i),
              type: "checkbox"
            }, null, 512), [
              [xe, l.value.send_email]
            ]),
            o[20] || (o[20] = k()),
            o[21] || (o[21] = e("span", null, "Invia la conferma per email, se c'è l'indirizzo", -1))
          ])
        ], 32)
      ]),
      _: 1
    }));
  }
}, fl = { class: "pz-grid2" }, gl = { class: "field-label" }, zl = { class: "field-label" }, kl = { class: "field-label" }, $l = ["disabled"], _l = {
  __name: "ExportDialog",
  props: { date: { type: String, default: "" } },
  emits: ["close"],
  setup(A, { emit: $ }) {
    const z = A, w = $, u = ne(), l = ye(z.date || re(/* @__PURE__ */ new Date())), y = S({
      from: re(new Date(l.getFullYear(), l.getMonth(), 1)),
      to: re(new Date(l.getFullYear(), l.getMonth() + 1, 0)),
      status: "all"
    }), m = S(!1);
    async function d() {
      if (y.value.to < y.value.from) return u.toast("La fine viene prima dell’inizio.");
      m.value = !0;
      try {
        const p = await T.get("bookings-export", y.value);
        Ge(p.filename, p.csv), u.toast(`File ${p.filename} scaricato: ${p.count} ${p.count === 1 ? "prenotazione" : "prenotazioni"}.`), w("close");
      } catch (p) {
        u.toast(p.message);
      } finally {
        m.value = !1;
      }
    }
    return (p, o) => (t(), F(ee, {
      title: "Esporta CSV",
      width: "440px",
      onClose: o[4] || (o[4] = (i) => w("close"))
    }, {
      foot: E(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: o[3] || (o[3] = (i) => w("close"))
        }, "Annulla"),
        e("button", {
          type: "button",
          class: "btn btn-primary",
          disabled: m.value,
          onClick: d
        }, "Scarica il file", 8, $l)
      ]),
      default: E(() => [
        e("div", fl, [
          e("label", gl, [
            o[5] || (o[5] = k("Dal", -1)),
            x(e("input", {
              "onUpdate:modelValue": o[0] || (o[0] = (i) => y.value.from = i),
              class: "input",
              type: "date"
            }, null, 512), [
              [M, y.value.from]
            ])
          ]),
          e("label", zl, [
            o[6] || (o[6] = k("Al", -1)),
            x(e("input", {
              "onUpdate:modelValue": o[1] || (o[1] = (i) => y.value.to = i),
              class: "input",
              type: "date"
            }, null, 512), [
              [M, y.value.to]
            ])
          ])
        ]),
        e("label", kl, [
          o[8] || (o[8] = k("Stato ", -1)),
          x(e("select", {
            "onUpdate:modelValue": o[2] || (o[2] = (i) => y.value.status = i),
            class: "input"
          }, [...o[7] || (o[7] = [
            e("option", { value: "all" }, "Tutti gli stati", -1),
            e("option", { value: "active" }, "Solo confermate e arrivati", -1)
          ])], 512), [
            [ze, y.value.status]
          ])
        ]),
        o[9] || (o[9] = e("p", { class: "muted pz-m0" }, "Il file si apre con Excel o Numbers.", -1))
      ]),
      _: 1
    }));
  }
}, wl = { class: "pz-body" }, Cl = {
  key: 0,
  class: "alert alert-error",
  role: "alert"
}, hl = { class: "pz-daybar" }, Vl = { class: "pz-h2" }, Ul = { class: "muted" }, xl = { class: "pz-banner-text" }, Sl = { class: "muted" }, Al = {
  key: 1,
  class: "pz-note"
}, Ll = {
  class: "pz-card pz-table-card",
  "aria-label": "Prenotazioni del giorno"
}, Ml = {
  key: 0,
  class: "pz-empty"
}, Nl = {
  key: 1,
  class: "pz-table"
}, ql = { class: "mono pz-strong" }, Dl = ["onClick"], Il = {
  key: 0,
  class: "pz-sub pz-danger"
}, jl = {
  key: 1,
  class: "pz-sub"
}, Tl = { class: "mono" }, El = { class: "mono pz-small" }, Rl = ["href"], Pl = { class: "pz-c-act" }, Ol = ["disabled", "onClick"], Fl = ["disabled", "onClick"], Bl = ["disabled", "onClick"], Gl = {
  key: 2,
  class: "muted"
}, Kl = {
  __name: "Bookings",
  props: { query: { type: Object, default: () => ({}) } },
  setup(A) {
    const $ = A, z = ne(), w = be("pz-go"), u = be("pz-actions"), l = S(null), y = S(""), m = S($.query.new ? "new" : null), d = S(null), p = S(null), o = I(() => /^\d{4}-\d{2}-\d{2}$/.test($.query.date || "") ? $.query.date : ""), i = I(() => {
      if (!l.value) return "";
      const D = pe(l.value.date);
      return l.value.date === l.value.today ? `Oggi, ${D}` : D.charAt(0).toUpperCase() + D.slice(1);
    });
    async function V() {
      y.value = "";
      try {
        l.value = await T.get("bookings-day", o.value ? { date: o.value } : {});
      } catch (D) {
        y.value = D.message;
      }
    }
    de(o, V, { immediate: !0 }), u.value = [
      { label: "Esporta CSV", run: () => m.value = "csv" },
      { label: "Nuova prenotazione", icon: "plus", primary: !0, run: () => m.value = "new" }
    ], Ue(() => u.value = []);
    function q(D) {
      w("", { date: Be(l.value.date, D) });
    }
    function L(D) {
      d.value = D.id, m.value = "detail";
    }
    async function H(D, g, a) {
      p.value = D.id;
      try {
        const r = await T.post("bookings-status", { id: D.id, status: g });
        z.toast(a + (r.email === !1 ? " L’email non è partita: riprova dal dettaglio." : "")), await V();
      } catch (r) {
        z.toast(r.message);
      } finally {
        p.value = null;
      }
    }
    function G(D) {
      D && z.toast(D), V();
    }
    return (D, g) => {
      var a, r;
      return t(), s("div", wl, [
        y.value ? (t(), s("div", Cl, [
          O(h(Y), { name: "warning" }),
          e("p", null, b(y.value), 1)
        ])) : _("", !0),
        l.value ? (t(), s(U, { key: 1 }, [
          e("div", hl, [
            e("button", {
              type: "button",
              class: "pz-icon-btn",
              "aria-label": "Giorno precedente",
              onClick: g[0] || (g[0] = (f) => q(-1))
            }, [
              O(h(Y), { name: "back" })
            ]),
            e("h2", Vl, b(i.value), 1),
            e("button", {
              type: "button",
              class: "pz-icon-btn pz-flip",
              "aria-label": "Giorno successivo",
              onClick: g[1] || (g[1] = (f) => q(1))
            }, [
              O(h(Y), { name: "back" })
            ]),
            e("span", Ul, b(h(J)(l.value.count, "prenotazione", "prenotazioni")) + " · " + b(h(J)(l.value.people, "persona", "persone")), 1),
            g[11] || (g[11] = e("span", { class: "pz-spacer" }, null, -1)),
            l.value.date !== l.value.today ? (t(), s("button", {
              key: 0,
              type: "button",
              class: "btn btn-white btn-small",
              onClick: g[2] || (g[2] = (f) => h(w)(""))
            }, "Oggi")) : _("", !0),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: g[3] || (g[3] = (f) => h(w)("calendario", { month: l.value.date.slice(0, 7) }))
            }, [
              O(h(Y), { name: "calendar" }),
              g[10] || (g[10] = k("Calendario", -1))
            ])
          ]),
          l.value.pending.count ? (t(), s("button", {
            key: 0,
            type: "button",
            class: "pz-banner",
            onClick: g[4] || (g[4] = (f) => m.value = "review")
          }, [
            g[12] || (g[12] = e("span", {
              class: "pz-dot",
              "aria-hidden": "true"
            }, null, -1)),
            e("span", xl, [
              e("strong", null, b(h(J)(l.value.pending.count, "richiesta da approvare", "richieste da approvare")), 1),
              e("span", Sl, " · la prima per " + b(l.value.pending.first), 1)
            ]),
            g[13] || (g[13] = e("span", { class: "pz-banner-cta" }, "Rivedi", -1))
          ])) : _("", !0),
          l.value.day.open ? _("", !0) : (t(), s("p", Al, b(l.value.day.reason === "rest" ? "Giorno di riposo." : l.value.day.reason === "manual" ? "Giorno chiuso da te." : "Giorno in chiusura.") + " " + b(l.value.day.message) + " Le prenotazioni già fatte restano qui sotto. ", 1)),
          e("section", Ll, [
            l.value.rows.length ? (t(), s("table", Nl, [
              g[15] || (g[15] = e("thead", null, [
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
                (t(!0), s(U, null, j(l.value.rows, (f) => {
                  var Q, se;
                  return t(), s("tr", {
                    key: f.id,
                    class: Z({ "is-dim": f.status === "cancelled" || f.status === "rejected" })
                  }, [
                    e("td", ql, b(f.time), 1),
                    e("td", null, [
                      e("button", {
                        type: "button",
                        class: "pz-link",
                        onClick: (ie) => L(f)
                      }, b(f.name), 9, Dl),
                      f.email_failed ? (t(), s("span", Il, [
                        O(h(Y), { name: "warning" }),
                        g[14] || (g[14] = k("Email non partita", -1))
                      ])) : _("", !0),
                      f.notes ? (t(), s("span", jl, b(f.notes), 1)) : _("", !0)
                    ]),
                    e("td", Tl, b(f.people), 1),
                    e("td", El, [
                      f.phone ? (t(), s("a", {
                        key: 0,
                        href: `tel:${f.phone.replace(/\s/g, "")}`
                      }, b(f.phone), 9, Rl)) : _("", !0)
                    ]),
                    e("td", null, [
                      e("span", {
                        class: Z(["pz-status", `is-${(Q = h(he)[f.status]) == null ? void 0 : Q.tone}`])
                      }, b((se = h(he)[f.status]) == null ? void 0 : se.label), 3)
                    ]),
                    e("td", Pl, [
                      f.status === "confirmed" ? (t(), s("button", {
                        key: 0,
                        type: "button",
                        class: "btn btn-white btn-small",
                        disabled: p.value === f.id,
                        onClick: (ie) => H(f, "arrived", `${f.name}: arrivati.`)
                      }, "Arrivati", 8, Ol)) : f.status === "pending" ? (t(), s("button", {
                        key: 1,
                        type: "button",
                        class: "btn btn-primary btn-small",
                        disabled: p.value === f.id,
                        onClick: (ie) => H(f, "confirmed", `${f.name}: prenotazione confermata.`)
                      }, "Accetta", 8, Fl)) : f.status === "arrived" || f.status === "noshow" ? (t(), s("button", {
                        key: 2,
                        type: "button",
                        class: "btn pz-ghost btn-small",
                        disabled: p.value === f.id,
                        onClick: (ie) => H(f, "confirmed", `${f.name}: di nuovo confermata.`)
                      }, "Annulla", 8, Bl)) : _("", !0)
                    ])
                  ], 2);
                }), 128))
              ])
            ])) : (t(), s("p", Ml, "Nessuna prenotazione in questo giorno."))
          ])
        ], 64)) : y.value ? _("", !0) : (t(), s("p", Gl, "Carico…")),
        m.value === "review" ? (t(), F(al, {
          key: 3,
          onClose: g[5] || (g[5] = (f) => m.value = null),
          onChanged: V
        })) : _("", !0),
        m.value === "detail" ? (t(), F(qt, {
          key: 4,
          id: d.value,
          onClose: g[6] || (g[6] = (f) => m.value = null),
          onChanged: G,
          onReview: g[7] || (g[7] = (f) => m.value = "review")
        }, null, 8, ["id"])) : _("", !0),
        m.value === "new" ? (t(), F(yl, {
          key: 5,
          date: (a = l.value) == null ? void 0 : a.date,
          onClose: g[8] || (g[8] = (f) => m.value = null),
          onSaved: G
        }, null, 8, ["date"])) : _("", !0),
        m.value === "csv" ? (t(), F(_l, {
          key: 6,
          date: (r = l.value) == null ? void 0 : r.date,
          onClose: g[9] || (g[9] = (f) => m.value = null)
        }, null, 8, ["date"])) : _("", !0)
      ]);
    };
  }
}, Yl = { class: "pz-body" }, Wl = {
  key: 0,
  class: "alert alert-error",
  role: "alert"
}, Hl = { class: "pz-daybar" }, Ql = { class: "pz-h2" }, Xl = { class: "muted" }, Jl = ["aria-label"], Zl = {
  key: 0,
  class: "pz-month-empty"
}, ea = ["href", "aria-label", "onClick"], ta = { class: "pz-month-n" }, la = {
  key: 1,
  class: "pz-tag is-quiet"
}, aa = {
  __name: "MonthCalendar",
  props: { query: { type: Object, default: () => ({}) } },
  setup(A) {
    const $ = A, z = be("pz-go"), w = be("pz-actions"), u = S(null), l = S(""), y = I(() => /^\d{4}-\d{2}$/.test($.query.month || "") ? $.query.month : "");
    de(
      y,
      async () => {
        try {
          u.value = await T.get("bookings-month", y.value ? { month: y.value } : {});
        } catch (p) {
          l.value = p.message;
        }
      },
      { immediate: !0 }
    ), w.value = [{ label: "Nuova prenotazione", icon: "plus", primary: !0, run: () => z("", { new: "1" }) }], Ue(() => w.value = []);
    const m = I(() => {
      if (!u.value) return [];
      const p = u.value.days[0].weekday - 1;
      return [...Array.from({ length: p }, () => null), ...u.value.days];
    }), d = (p) => z("calendario", { month: De(u.value.month, p) });
    return (p, o) => (t(), s("div", Yl, [
      l.value ? (t(), s("div", Wl, [
        O(h(Y), { name: "warning" }),
        e("p", null, b(l.value), 1)
      ])) : _("", !0),
      u.value ? (t(), s(U, { key: 1 }, [
        e("div", Hl, [
          e("button", {
            type: "button",
            class: "pz-icon-btn",
            "aria-label": "Mese precedente",
            onClick: o[0] || (o[0] = (i) => d(-1))
          }, [
            O(h(Y), { name: "back" })
          ]),
          e("h2", Ql, b(h(Ve)(u.value.month)), 1),
          e("button", {
            type: "button",
            class: "pz-icon-btn pz-flip",
            "aria-label": "Mese successivo",
            onClick: o[1] || (o[1] = (i) => d(1))
          }, [
            O(h(Y), { name: "back" })
          ]),
          e("span", Xl, b(h(J)(u.value.total, "prenotazione", "prenotazioni")) + " nel mese", 1),
          o[3] || (o[3] = e("span", { class: "pz-spacer" }, null, -1)),
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: o[2] || (o[2] = (i) => h(z)(""))
          }, "Torna all'elenco di oggi")
        ]),
        e("section", {
          class: "pz-card pz-month",
          "aria-label": h(Ve)(u.value.month)
        }, [
          (t(!0), s(U, null, j(h(qe), (i) => (t(), s("span", {
            key: i,
            class: "pz-month-wd",
            "aria-hidden": "true"
          }, b(i), 1))), 128)),
          (t(!0), s(U, null, j(m.value, (i, V) => (t(), s(U, { key: V }, [
            i ? (t(), s("a", {
              key: 1,
              class: Z(["pz-month-day", { "is-today": i.date === u.value.today, "is-past": i.past, "is-closed": i.reason }]),
              href: `#/app/prenotazioni?date=${i.date}`,
              "aria-label": `${i.day}${i.count ? ", " + h(J)(i.count, "prenotazione", "prenotazioni") : ""}${i.label ? ", " + i.label : ""}`,
              onClick: me((q) => h(z)("", { date: i.date }), ["prevent"])
            }, [
              e("span", ta, b(i.day), 1),
              i.count ? (t(), s("span", {
                key: 0,
                class: Z(["pz-tag", { "is-dark": i.date === u.value.today }])
              }, b(h(J)(i.count, "prenotazione", "prenotazioni")), 3)) : i.label ? (t(), s("span", la, b(i.label), 1)) : _("", !0)
            ], 10, ea)) : (t(), s("span", Zl))
          ], 64))), 128))
        ], 8, Jl),
        o[4] || (o[4] = e("p", { class: "muted pz-small" }, "Tocca un giorno per vedere le sue prenotazioni.", -1))
      ], 64)) : _("", !0)
    ]));
  }
}, na = { class: "pz-list-box" }, oa = { class: "mono pz-small pz-w-when" }, sa = { class: "pz-grow" }, ia = { class: "muted" }, ua = { class: "field-label" }, ra = ["disabled"], da = {
  __name: "CancelMany",
  props: {
    list: { type: Array, required: !0 },
    // [{ id, when, name, people }]
    reason: { type: String, default: "" }
  },
  emits: ["close", "done"],
  setup(A, { emit: $ }) {
    const z = A, w = $, u = ne(), l = S(z.reason), y = S(!1), m = z.list.length;
    async function d() {
      y.value = !0;
      try {
        const p = await T.post("bookings-cancel-many", { ids: z.list.map((i) => i.id), reason: l.value, send_email: !0 });
        let o = `${p.cancelled} ${p.cancelled === 1 ? "prenotazione annullata" : "prenotazioni annullate"}, email inviate.`;
        p.failed && (o = `${p.cancelled} annullate; ${p.failed} email non sono partite: le trovi segnate nell'elenco.`), w("done", o);
      } catch (p) {
        u.toast(p.message);
      } finally {
        y.value = !1;
      }
    }
    return (p, o) => (t(), F(ee, {
      title: `Annullare ${h(m) === 1 ? "una prenotazione" : h(m) + " prenotazioni"} e avvisare i clienti?`,
      alert: "",
      width: "480px",
      onClose: o[2] || (o[2] = (i) => w("close"))
    }, {
      foot: E(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: o[1] || (o[1] = (i) => w("close"))
        }, "Non annullare"),
        e("button", {
          type: "button",
          class: "btn btn-danger",
          disabled: y.value,
          onClick: d
        }, "Annulla e invia le email", 8, ra)
      ]),
      default: E(() => [
        e("div", na, [
          (t(!0), s(U, null, j(z.list, (i) => (t(), s("div", {
            key: i.id,
            class: "pz-list-row"
          }, [
            e("span", oa, b(i.when), 1),
            e("span", sa, b(i.name), 1),
            e("span", ia, b(i.people) + " pers.", 1)
          ]))), 128))
        ]),
        o[5] || (o[5] = e("p", { class: "pz-m0" }, "Ognuno riceve l'email «Annullata». Non si può tornare indietro.", -1)),
        e("label", ua, [
          o[3] || (o[3] = k("Motivo ", -1)),
          o[4] || (o[4] = e("span", { class: "muted" }, "Facoltativo, compare nell'email", -1)),
          x(e("input", {
            "onUpdate:modelValue": o[0] || (o[0] = (i) => l.value = i),
            class: "input"
          }, null, 512), [
            [M, l.value]
          ])
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
}, pa = { class: "pz-body pz-narrow" }, va = {
  key: 0,
  class: "pz-card pz-daygrid"
}, ma = { class: "pz-mini" }, ca = { class: "pz-mini-head" }, ba = { class: "pz-strong pz-small" }, ya = { class: "pz-mini-grid" }, fa = { key: 0 }, ga = ["aria-pressed", "aria-label", "onClick"], za = { class: "pz-dayslots" }, ka = { class: "pz-row-btns" }, $a = { class: "pz-h3 pz-grow" }, _a = { class: "muted pz-small" }, wa = { class: "pz-slots" }, Ca = ["aria-pressed", "aria-label", "disabled", "onClick"], ha = { class: "mono" }, Va = { class: "pz-slot-sub" }, Ua = {
  key: 0,
  class: "pz-alert pz-alert-warn"
}, xa = { class: "pz-grow" }, Sa = {
  key: 1,
  class: "pz-note"
}, Aa = {
  key: 1,
  class: "pz-card pz-rows"
}, La = {
  key: 0,
  class: "muted pz-small"
}, Ma = ["aria-label", "onClick"], Na = { class: "muted pz-small pz-foot-note" }, qa = {
  key: 2,
  class: "pz-card pz-rows"
}, Da = { class: "pz-grow" }, Ia = { class: "pz-strong" }, ja = ["aria-label", "onClick"], Ta = { class: "pz-section-head" }, Ea = { class: "pz-card pz-rows" }, Ra = {
  key: 0,
  class: "pz-empty"
}, Pa = { class: "pz-grow" }, Oa = { class: "pz-strong" }, Fa = { class: "muted pz-small" }, Ba = ["onClick"], Ga = {
  key: 0,
  class: "pz-alert pz-alert-warn pz-full"
}, Ka = { class: "pz-grow" }, Ya = ["onClick"], Wa = ["onClick"], Ha = { class: "field-label" }, Qa = ["onUpdate:modelValue"], Xa = { class: "field-label" }, Ja = ["onUpdate:modelValue"], Za = ["disabled", "onClick"], en = { class: "muted pz-small pz-m0" }, tn = ["disabled"], ln = {
  key: 0,
  class: "pz-grid2"
}, an = { class: "field-label" }, nn = { class: "field-label" }, on = {
  key: 1,
  class: "field-label"
}, sn = ["value"], un = {
  key: 2,
  class: "field-label"
}, rn = { class: "pz-inline" }, dn = { class: "muted" }, pn = { class: "muted pz-small pz-m0" }, vn = ["disabled"], mn = { class: "pz-grid2" }, cn = { class: "field-label" }, bn = { class: "field-label" }, yn = { class: "field-label" }, fn = { class: "field-label" }, gn = ["disabled"], zn = { class: "pz-m0" }, kn = {
  key: 0,
  class: "pz-fieldset"
}, $n = { class: "pz-radio" }, _n = { class: "pz-radio" }, wn = {
  key: 1,
  class: "field-label"
}, Cn = { class: "field-label" }, hn = ["disabled"], Vn = {
  __name: "Availability",
  setup(A) {
    const $ = ne(), z = S(null), w = S([]), u = S(re(/* @__PURE__ */ new Date())), l = S(null), y = S(!1), m = S({}), d = S(null);
    async function p() {
      try {
        const v = await T.get("availability-get");
        z.value = v.rules, w.value = v.closures, await o(u.value);
      } catch (v) {
        $.toast(v.message);
      }
    }
    ve(p);
    async function o(v) {
      u.value = v, l.value = await T.get("day-get", { date: v });
    }
    const i = I(() => u.value.slice(0, 7)), V = I(() => {
      var n;
      const v = ((n = l.value) == null ? void 0 : n.month) || [];
      return v.length ? [...Array.from({ length: v[0].weekday - 1 }, () => null), ...v] : [];
    });
    async function q(v) {
      await o(`${De(i.value, v)}-01`);
    }
    const L = I(() => {
      var v;
      return (v = l.value) == null ? void 0 : v.day;
    }), H = (v, n, P) => P.length === 2 ? n === 0 ? "Pranzo" : "Cena" : `${v.from}–${v.to}`;
    async function G(v) {
      y.value = !0;
      try {
        l.value = await T.post("day-toggle", { date: u.value, time: v.time }), $.toast(v.off ? `Le ${v.time} di nuovo prenotabili.` : `Le ${v.time} disattivate solo ${pe(u.value)}.`);
      } catch (n) {
        $.toast(n.message);
      } finally {
        y.value = !1;
      }
    }
    const D = I(() => {
      var P;
      const v = ((P = L.value) == null ? void 0 : P.affected_off) || [], n = "off:" + u.value + ":" + v.map((W) => W.id).join(",");
      return !v.length || m.value[n] ? null : { key: n, list: v, people: v.reduce((W, te) => W + te.people, 0) };
    }), g = I(() => {
      const v = L.value;
      return !v || v.open ? "" : v.reason === "rest" ? `${Ae[v.weekday - 1]} è giorno di riposo. Lo cambi in «Orari della settimana».` : v.reason === "closure" ? `Questo giorno è nella chiusura «${v.closure.note || v.closure.message || "senza nome"}». La cambi in «Chiusure».` : "Hai chiuso questo giorno." + (v.message ? ` Sul sito: «${v.message}».` : "");
    });
    function a() {
      d.value = { kind: "closeDay", cancel: !0, message: "", reason: "" };
    }
    async function r() {
      const v = d.value;
      y.value = !0;
      try {
        const n = await T.post("day-close", { date: u.value, message: v.message, cancel: v.cancel && l.value.booked > 0, reason: v.reason });
        l.value = n, d.value = null, $.toast(`${pe(u.value)} chiuso.` + (n.cancelled ? ` ${J(n.cancelled, "prenotazione annullata", "prenotazioni annullate")}.` : ""));
      } catch (n) {
        $.toast(n.message);
      } finally {
        y.value = !1;
      }
    }
    async function f() {
      try {
        l.value = await T.post("day-reopen", { date: u.value }), $.toast(`${pe(u.value)} di nuovo aperto.`);
      } catch (v) {
        $.toast(v.message);
      }
    }
    const Q = I(
      () => Ae.map((v, n) => {
        var te, oe;
        const P = ((oe = (te = z.value) == null ? void 0 : te.week) == null ? void 0 : oe[String(n + 1)]) || [], W = P.reduce((X, c) => X + se(c[0], c[1]).length, 0);
        return { key: String(n + 1), name: v, bands: P, label: P.length ? P.map((X) => `${X[0]}–${X[1]}`).join(" · ") : "Chiuso", count: W };
      })
    );
    function se(v, n) {
      var oe;
      const P = Number(((oe = z.value) == null ? void 0 : oe.cadence) || 30), W = (X) => /^\d{2}:\d{2}$/.test(X || "") ? Number(X.slice(0, 2)) * 60 + Number(X.slice(3)) : NaN, te = [];
      for (let X = W(v); X <= W(n) && te.length < 96; X += P) te.push(`${String(Math.floor(X / 60)).padStart(2, "0")}:${String(X % 60).padStart(2, "0")}`);
      return te;
    }
    function ie(v) {
      d.value = { kind: "week", day: v.key, name: v.name, open: v.bands.length > 0, bands: (v.bands.length ? v.bands : [["19:00", "22:00"]]).map((n) => [...n]) };
    }
    const ke = I(() => {
      const v = d.value;
      if ((v == null ? void 0 : v.kind) !== "week" || !v.open) return "";
      const n = v.bands.flatMap((P) => se(P[0], P[1]));
      return n.length ? `${J(n.length, "orario", "orari")}: ${n.join(", ")}` : "Nessun orario: controlla primo e ultimo arrivo.";
    });
    async function fe(v, n) {
      y.value = !0;
      try {
        z.value = (await T.post("availability-update", { rules: v })).rules, d.value = null, $.toast(n), await o(u.value);
      } catch (P) {
        $.toast(P.message);
      } finally {
        y.value = !1;
      }
    }
    function $e() {
      const v = d.value;
      fe({ week: { [v.day]: v.open ? v.bands : [] } }, `Orari di ${v.name.toLowerCase()} salvati. Valgono per le nuove prenotazioni.`);
    }
    const _e = [
      { key: "cadence", label: "Un orario ogni", unit: "minuti", value: (v) => `${v.cadence} minuti`, hint: "Gli orari di arrivo: ogni mezz'ora o ogni ora.", choices: [30, 60] },
      { key: "capacity", label: "Posti per orario", unit: "persone", value: (v) => `${v.capacity} persone`, hint: "Quante persone possono arrivare nello stesso orario." },
      { key: "people", label: "Persone per prenotazione", value: (v) => `da ${v.min_people} a ${v.max_people}`, hint: "Il cliente sceglie in questo intervallo. Per gruppi più grandi ti chiama." },
      { key: "notice_hours", label: "Preavviso minimo", unit: "ore prima", value: (v) => `${v.notice_hours} ore`, hint: "Entro questo tempo dall'orario non si prenota più online." },
      { key: "horizon_days", label: "Prenotabile fino a", unit: "giorni in avanti", value: (v) => `${v.horizon_days} giorni in avanti`, hint: "Oltre, i giorni nel calendario del sito sono chiusi." },
      { key: "cancel_hours", label: "Annullamento online fino a", unit: "ore prima", value: (v) => v.cancel_hours ? `${v.cancel_hours} ore prima` : "fino all'orario", hint: "Dopo, la pagina del link invita a telefonare. 0 = fino all'orario." }
    ];
    function R(v) {
      const n = z.value;
      d.value = { kind: "rule", rule: v, num: v.key === "people" ? null : n[v.key], min: n.min_people, max: n.max_people };
    }
    function C() {
      const v = d.value, n = v.rule.key === "people" ? { min_people: Number(v.min), max_people: Number(v.max) } : { [v.rule.key]: Number(v.num) };
      fe(n, `${v.rule.label}: salvato.`);
    }
    function K(v) {
      d.value = v ? { kind: "closure", id: v.id, from: v.from, to: v.to === v.from ? "" : v.to, note: v.note, message: v.message } : { kind: "closure", id: null, from: u.value, to: "", note: "", message: "" };
    }
    async function N() {
      var n, P;
      const v = d.value;
      y.value = !0;
      try {
        const W = await T.post("closures-save", { id: v.id, from: v.from, to: v.to, note: v.note, message: v.message });
        w.value = W.closures, d.value = null, $.toast("Chiusura salvata." + ((P = (n = W.closure) == null ? void 0 : n.affected) != null && P.length ? ` Ci sono ${J(W.closure.affected.length, "prenotazione", "prenotazioni")} in questi giorni.` : "")), await o(u.value);
      } catch (W) {
        $.toast(W.message);
      } finally {
        y.value = !1;
      }
    }
    async function ae() {
      const v = d.value;
      if (await $.confirm({ title: "Eliminare questa chiusura?", text: "I giorni tornano prenotabili sul sito secondo gli orari della settimana.", confirmLabel: "Elimina chiusura" }))
        try {
          w.value = (await T.post("closures-delete", { id: v.id })).closures, d.value = null, $.toast("Chiusura eliminata."), await o(u.value);
        } catch (P) {
          $.toast(P.message);
        }
    }
    function ue(v, n = "") {
      d.value = { kind: "cancel", list: v, reason: n };
    }
    async function we(v) {
      d.value = null, $.toast(v), await p();
    }
    return (v, n) => {
      var P, W, te, oe, X;
      return t(), s("div", pa, [
        n[53] || (n[53] = e("h2", { class: "pz-section" }, "Orari di un giorno", -1)),
        l.value ? (t(), s("section", va, [
          e("div", ma, [
            e("div", ca, [
              e("button", {
                type: "button",
                class: "pz-icon-btn",
                "aria-label": "Mese precedente",
                onClick: n[0] || (n[0] = (c) => q(-1))
              }, [
                O(h(Y), { name: "back" })
              ]),
              e("span", ba, b(h(Ve)(i.value)), 1),
              e("button", {
                type: "button",
                class: "pz-icon-btn pz-flip",
                "aria-label": "Mese successivo",
                onClick: n[1] || (n[1] = (c) => q(1))
              }, [
                O(h(Y), { name: "back" })
              ])
            ]),
            e("div", ya, [
              (t(!0), s(U, null, j(h(qe), (c) => (t(), s("span", {
                key: c,
                class: "pz-mini-wd",
                "aria-hidden": "true"
              }, b(c.slice(0, 1)), 1))), 128)),
              (t(!0), s(U, null, j(V.value, (c, le) => (t(), s(U, { key: le }, [
                c ? (t(), s("button", {
                  key: 1,
                  type: "button",
                  class: Z(["pz-mini-day", { "is-closed": c.reason, "has-off": c.has_off, "is-today": c.date === h(re)(/* @__PURE__ */ new Date()) }]),
                  "aria-pressed": c.date === u.value ? "true" : "false",
                  "aria-label": `${c.day}${c.label ? ", " + c.label : ""}${c.has_off ? ", con orari disattivati" : ""}`,
                  onClick: (B) => o(c.date)
                }, b(c.day), 11, ga)) : (t(), s("span", fa))
              ], 64))), 128))
            ])
          ]),
          e("div", za, [
            e("div", ka, [
              e("h3", $a, b(L.value.label.charAt(0).toUpperCase() + L.value.label.slice(1)), 1),
              L.value.open ? (t(), s("button", {
                key: 0,
                type: "button",
                class: "btn pz-ghost pz-muted-btn",
                onClick: a
              }, "Chiudi tutto il giorno")) : L.value.reason === "manual" ? (t(), s("button", {
                key: 1,
                type: "button",
                class: "btn btn-white",
                onClick: f
              }, "Riapri il giorno")) : _("", !0)
            ]),
            L.value.open ? (t(), s(U, { key: 0 }, [
              n[28] || (n[28] = e("p", { class: "muted pz-small pz-m0" }, "Tocca un orario per disattivarlo solo in questo giorno.", -1)),
              (t(!0), s(U, null, j(L.value.bands, (c, le) => (t(), s("div", {
                key: c.from,
                class: "pz-band"
              }, [
                e("span", _a, b(H(c, le, L.value.bands)), 1),
                e("div", wa, [
                  (t(!0), s(U, null, j(c.slots, (B) => (t(), s("button", {
                    key: B.time,
                    type: "button",
                    class: Z(["pz-slot", { "is-off": B.off, "is-busy": B.booked }]),
                    "aria-pressed": B.off ? "true" : "false",
                    "aria-label": `${B.time}, ${B.off ? "disattivato" : B.booked ? B.booked + " persone" : "libero"}`,
                    disabled: y.value,
                    onClick: (ls) => G(B)
                  }, [
                    e("span", ha, b(B.time), 1),
                    e("span", Va, b(B.off ? "Disattivato" : B.booked ? `${B.booked} persone` : "Libero"), 1)
                  ], 10, Ca))), 128))
                ])
              ]))), 128)),
              D.value ? (t(), s("div", Ua, [
                e("span", xa, "Negli orari che hai disattivato ci sono già " + b(h(J)(D.value.people, "persona prenotata", "persone prenotate")) + ".", 1),
                e("button", {
                  type: "button",
                  class: "btn btn-primary btn-small",
                  onClick: n[2] || (n[2] = (c) => ue(D.value.list))
                }, "Annulla e avvisa i clienti"),
                e("button", {
                  type: "button",
                  class: "btn btn-white btn-small",
                  onClick: n[3] || (n[3] = (c) => m.value[D.value.key] = !0)
                }, "Lasciale")
              ])) : _("", !0)
            ], 64)) : (t(), s("p", Sa, b(g.value), 1))
          ])
        ])) : _("", !0),
        n[54] || (n[54] = e("h2", { class: "pz-section" }, "Orari della settimana", -1)),
        z.value ? (t(), s("section", Aa, [
          (t(!0), s(U, null, j(Q.value, (c) => (t(), s("div", {
            key: c.key,
            class: "pz-setrow"
          }, [
            e("span", {
              class: Z(["pz-strong pz-w-day", { "is-muted": !c.bands.length }])
            }, b(c.name), 3),
            e("span", {
              class: Z(["mono pz-grow pz-small", { "is-muted": !c.bands.length }])
            }, b(c.label), 3),
            c.count ? (t(), s("span", La, b(h(J)(c.count, "orario", "orari")), 1)) : _("", !0),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${c.name}`,
              onClick: (le) => ie(c)
            }, "Modifica", 8, Ma)
          ]))), 128)),
          e("p", Na, "Un orario ogni " + b(z.value.cadence) + " minuti, " + b(z.value.capacity) + " posti ciascuno. Le modifiche non toccano le prenotazioni già fatte.", 1)
        ])) : _("", !0),
        n[55] || (n[55] = e("h2", { class: "pz-section" }, "Regole", -1)),
        z.value ? (t(), s("section", qa, [
          (t(), s(U, null, j(_e, (c) => e("div", {
            key: c.key,
            class: "pz-setrow"
          }, [
            e("span", Da, b(c.label), 1),
            e("span", Ia, b(c.value(z.value)), 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${c.label}`,
              onClick: (le) => R(c)
            }, "Modifica", 8, ja)
          ])), 64))
        ])) : _("", !0),
        e("div", Ta, [
          n[30] || (n[30] = e("h2", { class: "pz-section pz-grow" }, "Chiusure", -1)),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            onClick: n[4] || (n[4] = (c) => K(null))
          }, [
            O(h(Y), { name: "plus" }),
            n[29] || (n[29] = k("Nuova chiusura", -1))
          ])
        ]),
        e("section", Ea, [
          w.value.length ? _("", !0) : (t(), s("p", Ra, "Nessuna chiusura. Aggiungi ferie e festività: in quei giorni il sito non accetta prenotazioni.")),
          (t(!0), s(U, null, j(w.value, (c) => (t(), s("div", {
            key: c.id,
            class: "pz-setrow pz-wrap"
          }, [
            e("div", Pa, [
              e("div", Oa, b(c.label), 1),
              e("div", Fa, b(c.note ? c.note + " · " : "") + b(c.message ? `Sul sito: «${c.message}»` : "Nessun messaggio sul sito"), 1)
            ]),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              onClick: (le) => K(c)
            }, "Modifica", 8, Ba),
            c.affected.length && !m.value["cl:" + c.id + ":" + c.affected.length] ? (t(), s("div", Ga, [
              e("span", Ka, "Ci sono " + b(h(J)(c.affected.length, "prenotazione", "prenotazioni")) + " in questi giorni.", 1),
              e("button", {
                type: "button",
                class: "btn btn-primary btn-small",
                onClick: (le) => ue(c.affected, c.message)
              }, "Annulla e avvisa i clienti", 8, Ya),
              e("button", {
                type: "button",
                class: "btn btn-white btn-small",
                onClick: (le) => m.value["cl:" + c.id + ":" + c.affected.length] = !0
              }, "Lasciale", 8, Wa)
            ])) : _("", !0)
          ]))), 128))
        ]),
        ((P = d.value) == null ? void 0 : P.kind) === "week" ? (t(), F(ee, {
          key: 3,
          title: `Orari di ${d.value.name.toLowerCase()}`,
          onClose: n[8] || (n[8] = (c) => d.value = null)
        }, {
          foot: E(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[7] || (n[7] = (c) => d.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: y.value,
              onClick: $e
            }, "Salva gli orari", 8, tn)
          ]),
          default: E(() => [
            O(h(ge), {
              modelValue: d.value.open,
              "onUpdate:modelValue": n[5] || (n[5] = (c) => d.value.open = c),
              label: "Aperto",
              text: d.value.open ? "Aperto" : "Chiuso tutto il giorno"
            }, null, 8, ["modelValue", "text"]),
            d.value.open ? (t(), s(U, { key: 0 }, [
              (t(!0), s(U, null, j(d.value.bands, (c, le) => (t(), s("div", {
                key: le,
                class: "pz-band-edit"
              }, [
                e("label", Ha, [
                  n[31] || (n[31] = k("Primo arrivo", -1)),
                  x(e("input", {
                    "onUpdate:modelValue": (B) => c[0] = B,
                    class: "input mono",
                    type: "time",
                    step: "1800"
                  }, null, 8, Qa), [
                    [M, c[0]]
                  ])
                ]),
                e("label", Xa, [
                  n[32] || (n[32] = k("Ultimo arrivo", -1)),
                  x(e("input", {
                    "onUpdate:modelValue": (B) => c[1] = B,
                    class: "input mono",
                    type: "time",
                    step: "1800"
                  }, null, 8, Ja), [
                    [M, c[1]]
                  ])
                ]),
                e("button", {
                  type: "button",
                  class: "pz-icon-btn",
                  "aria-label": "Togli questa fascia",
                  disabled: d.value.bands.length === 1,
                  onClick: (B) => d.value.bands.splice(le, 1)
                }, [
                  O(h(Y), { name: "trash" })
                ], 8, Za)
              ]))), 128)),
              e("button", {
                type: "button",
                class: "btn btn-white btn-small pz-dashed",
                onClick: n[6] || (n[6] = (c) => d.value.bands.push(["19:00", "22:00"]))
              }, [
                O(h(Y), { name: "plus" }),
                n[33] || (n[33] = k("Aggiungi fascia", -1))
              ]),
              e("p", en, b(ke.value), 1)
            ], 64)) : _("", !0),
            n[34] || (n[34] = e("p", { class: "muted pz-small pz-m0" }, "Le modifiche valgono per le nuove prenotazioni.", -1))
          ]),
          _: 1
        }, 8, ["title"])) : _("", !0),
        ((W = d.value) == null ? void 0 : W.kind) === "rule" ? (t(), F(ee, {
          key: 4,
          title: d.value.rule.label,
          width: "440px",
          onClose: n[14] || (n[14] = (c) => d.value = null)
        }, {
          foot: E(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[13] || (n[13] = (c) => d.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: y.value,
              onClick: C
            }, "Salva", 8, vn)
          ]),
          default: E(() => [
            d.value.rule.key === "people" ? (t(), s("div", ln, [
              e("label", an, [
                n[35] || (n[35] = k("Minimo", -1)),
                x(e("input", {
                  "onUpdate:modelValue": n[9] || (n[9] = (c) => d.value.min = c),
                  class: "input",
                  type: "number",
                  min: "1"
                }, null, 512), [
                  [M, d.value.min]
                ])
              ]),
              e("label", nn, [
                n[36] || (n[36] = k("Massimo", -1)),
                x(e("input", {
                  "onUpdate:modelValue": n[10] || (n[10] = (c) => d.value.max = c),
                  class: "input",
                  type: "number",
                  min: "1"
                }, null, 512), [
                  [M, d.value.max]
                ])
              ])
            ])) : d.value.rule.choices ? (t(), s("label", on, [
              k(b(d.value.rule.label) + " ", 1),
              x(e("select", {
                "onUpdate:modelValue": n[11] || (n[11] = (c) => d.value.num = c),
                class: "input"
              }, [
                (t(!0), s(U, null, j(d.value.rule.choices, (c) => (t(), s("option", {
                  key: c,
                  value: c
                }, b(c) + " minuti", 9, sn))), 128))
              ], 512), [
                [ze, d.value.num]
              ])
            ])) : (t(), s("label", un, [
              k(b(d.value.rule.label) + " ", 1),
              e("span", rn, [
                x(e("input", {
                  "onUpdate:modelValue": n[12] || (n[12] = (c) => d.value.num = c),
                  class: "input pz-num",
                  type: "number",
                  min: "0"
                }, null, 512), [
                  [M, d.value.num]
                ]),
                e("span", dn, b(d.value.rule.unit), 1)
              ])
            ])),
            e("p", pn, b(d.value.rule.hint), 1)
          ]),
          _: 1
        }, 8, ["title"])) : _("", !0),
        ((te = d.value) == null ? void 0 : te.kind) === "closure" ? (t(), F(ee, {
          key: 5,
          title: d.value.id === null ? "Nuova chiusura" : "Modifica chiusura",
          onClose: n[20] || (n[20] = (c) => d.value = null)
        }, {
          foot: E(() => [
            d.value.id !== null ? (t(), s("button", {
              key: 0,
              type: "button",
              class: "btn pz-ghost pz-danger",
              onClick: ae
            }, "Elimina chiusura")) : _("", !0),
            n[44] || (n[44] = e("span", { class: "pz-spacer" }, null, -1)),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[19] || (n[19] = (c) => d.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: y.value || !d.value.from,
              onClick: N
            }, "Salva chiusura", 8, gn)
          ]),
          default: E(() => [
            e("div", mn, [
              e("label", cn, [
                n[37] || (n[37] = k("Dal", -1)),
                x(e("input", {
                  "onUpdate:modelValue": n[15] || (n[15] = (c) => d.value.from = c),
                  class: "input",
                  type: "date"
                }, null, 512), [
                  [M, d.value.from]
                ])
              ]),
              e("label", bn, [
                n[38] || (n[38] = k("Al ", -1)),
                n[39] || (n[39] = e("span", { class: "muted" }, "Vuoto per un giorno solo", -1)),
                x(e("input", {
                  "onUpdate:modelValue": n[16] || (n[16] = (c) => d.value.to = c),
                  class: "input",
                  type: "date"
                }, null, 512), [
                  [M, d.value.to]
                ])
              ])
            ]),
            e("label", yn, [
              n[40] || (n[40] = k("Motivo ", -1)),
              n[41] || (n[41] = e("span", { class: "muted" }, "Lo vedi solo tu", -1)),
              x(e("input", {
                "onUpdate:modelValue": n[17] || (n[17] = (c) => d.value.note = c),
                class: "input",
                placeholder: "Per esempio: ferie di Natale"
              }, null, 512), [
                [M, d.value.note]
              ])
            ]),
            e("label", fn, [
              n[42] || (n[42] = k("Messaggio sul sito ", -1)),
              n[43] || (n[43] = e("span", { class: "muted" }, "Facoltativo. Compare nel calendario del modulo.", -1)),
              x(e("input", {
                "onUpdate:modelValue": n[18] || (n[18] = (c) => d.value.message = c),
                class: "input"
              }, null, 512), [
                [M, d.value.message]
              ])
            ])
          ]),
          _: 1
        }, 8, ["title"])) : _("", !0),
        ((oe = d.value) == null ? void 0 : oe.kind) === "closeDay" ? (t(), F(ee, {
          key: 6,
          title: `Chiudere ${h(pe)(u.value)}?`,
          alert: "",
          width: "480px",
          onClose: n[26] || (n[26] = (c) => d.value = null)
        }, {
          foot: E(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[25] || (n[25] = (c) => d.value = null)
            }, "Lascia aperto"),
            e("button", {
              type: "button",
              class: "btn btn-danger",
              disabled: y.value,
              onClick: r
            }, "Chiudi il giorno", 8, hn)
          ]),
          default: E(() => [
            e("p", zn, [
              n[45] || (n[45] = k(" Il sito non accetta più prenotazioni per questo giorno. ", -1)),
              l.value.booked ? (t(), s(U, { key: 0 }, [
                k("Ci sono già " + b(h(J)(l.value.booked, "persona prenotata", "persone prenotate")) + ".", 1)
              ], 64)) : _("", !0)
            ]),
            l.value.booked ? (t(), s("fieldset", kn, [
              n[48] || (n[48] = e("legend", { class: "pz-strong" }, "E le prenotazioni di quel giorno?", -1)),
              e("label", $n, [
                x(e("input", {
                  "onUpdate:modelValue": n[21] || (n[21] = (c) => d.value.cancel = c),
                  type: "radio",
                  value: !0,
                  name: "pz-cd"
                }, null, 512), [
                  [ce, d.value.cancel]
                ]),
                n[46] || (n[46] = k("Annullale e scrivi ai clienti", -1))
              ]),
              e("label", _n, [
                x(e("input", {
                  "onUpdate:modelValue": n[22] || (n[22] = (c) => d.value.cancel = c),
                  type: "radio",
                  value: !1,
                  name: "pz-cd"
                }, null, 512), [
                  [ce, d.value.cancel]
                ]),
                n[47] || (n[47] = k("Lasciale, li avviso io", -1))
              ])
            ])) : _("", !0),
            l.value.booked && d.value.cancel ? (t(), s("label", wn, [
              n[49] || (n[49] = k("Motivo nell'email ", -1)),
              n[50] || (n[50] = e("span", { class: "muted" }, "Facoltativo", -1)),
              x(e("input", {
                "onUpdate:modelValue": n[23] || (n[23] = (c) => d.value.reason = c),
                class: "input"
              }, null, 512), [
                [M, d.value.reason]
              ])
            ])) : _("", !0),
            e("label", Cn, [
              n[51] || (n[51] = k("Messaggio sul sito ", -1)),
              n[52] || (n[52] = e("span", { class: "muted" }, "Facoltativo", -1)),
              x(e("input", {
                "onUpdate:modelValue": n[24] || (n[24] = (c) => d.value.message = c),
                class: "input",
                placeholder: "Per esempio: chiusi per un evento privato"
              }, null, 512), [
                [M, d.value.message]
              ])
            ])
          ]),
          _: 1
        }, 8, ["title"])) : _("", !0),
        ((X = d.value) == null ? void 0 : X.kind) === "cancel" ? (t(), F(da, {
          key: 7,
          list: d.value.list,
          reason: d.value.reason,
          onClose: n[27] || (n[27] = (c) => d.value = null),
          onDone: we
        }, null, 8, ["list", "reason"])) : _("", !0)
      ]);
    };
  }
}, Un = { class: "pz-body" }, xn = {
  key: 0,
  class: "pz-email"
}, Sn = {
  class: "pz-tpl-list",
  "aria-label": "Modelli"
}, An = ["aria-current", "onClick"], Ln = { class: "pz-strong" }, Mn = { class: "muted pz-small" }, Nn = { class: "pz-card pz-tpl-edit" }, qn = { class: "pz-row-btns" }, Dn = { class: "pz-h3 pz-grow" }, In = {
  key: 0,
  class: "seg",
  role: "group",
  "aria-label": "Lingua"
}, jn = ["aria-pressed", "onClick"], Tn = {
  key: 1,
  class: "muted pz-small"
}, En = { class: "field-label" }, Rn = { class: "pz-body-field" }, Pn = { class: "pz-row-btns" }, On = ["aria-expanded"], Fn = {
  key: 0,
  class: "pz-menu",
  role: "menu"
}, Bn = ["onClick"], Gn = { class: "pz-ph" }, Kn = { class: "muted pz-small" }, Yn = { class: "pz-tpl-foot" }, Wn = ["disabled"], Hn = {
  key: 1,
  class: "muted"
}, Qn = { class: "pz-mail" }, Xn = { class: "pz-mail-head" }, Jn = ["innerHTML"], Zn = { class: "field-label" }, eo = { class: "muted pz-m0" }, to = ["disabled"], lo = {
  __name: "Emails",
  setup(A) {
    const $ = ne(), z = [
      { key: "confirm", name: "Conferma", to: "Al cliente" },
      { key: "received", name: "Richiesta ricevuta", to: "Al cliente, solo su approvazione" },
      { key: "rejected", name: "Rifiutata", to: "Al cliente" },
      { key: "cancelled", name: "Annullata", to: "Al cliente" },
      { key: "admin", name: "Nuova prenotazione", to: "A te" }
    ], w = { it: "Italiano", en: "English" }, u = S(null), l = S("confirm"), y = S("it"), m = S({ subject: "", body: "" }), d = S(0), p = S(!1), o = S("body"), i = S(null), V = S(null), q = S(null), L = S(""), H = S(!1), G = I(() => z.find((R) => R.key === l.value)), D = I(() => l.value === "admin" ? ["it"] : ["it", "en"]), g = I(() => {
      var R, C, K;
      return (K = (C = (R = u.value) == null ? void 0 : R.templates) == null ? void 0 : C[l.value]) == null ? void 0 : K[y.value];
    }), a = I(() => g.value && (m.value.subject !== g.value.subject || m.value.body !== g.value.body)), r = I(() => {
      var C;
      const R = ((C = u.value) == null ? void 0 : C.placeholders) || {};
      return Object.keys(R).filter((K) => K !== "motivo" || l.value === "rejected" || l.value === "cancelled").map((K) => ({ key: K, example: K === "link_gestione" ? "link per annullare" : R[K] }));
    });
    function f() {
      g.value && (m.value = { subject: g.value.subject, body: g.value.body }, d.value++);
    }
    ve(async () => {
      try {
        u.value = await T.get("emails-get"), L.value = u.value.notify_email || "", f();
      } catch (R) {
        $.toast(R.message);
      }
    });
    async function Q(R) {
      a.value && !await $.confirm({ title: "Lasciare le modifiche?", text: "Le modifiche a questo modello non sono salvate.", confirmLabel: "Lascia le modifiche" }) || (l.value = R, D.value.includes(y.value) || (y.value = "it"), p.value = !1, f());
    }
    async function se(R) {
      R !== y.value && (a.value && !await $.confirm({ title: "Lasciare le modifiche?", text: "Le modifiche in questa lingua non sono salvate.", confirmLabel: "Lascia le modifiche" }) || (y.value = R, f()));
    }
    de(l, () => p.value = !1);
    function ie(R) {
      var N;
      const C = `{{${R}}}`;
      if (p.value = !1, o.value === "subject" && i.value) {
        const ae = i.value, ue = ae.selectionStart ?? m.value.subject.length, we = ae.selectionEnd ?? ue;
        m.value.subject = m.value.subject.slice(0, ue) + C + m.value.subject.slice(we), requestAnimationFrame(() => {
          ae.focus(), ae.setSelectionRange(ue + C.length, ue + C.length);
        });
        return;
      }
      const K = (N = window.tinymce) == null ? void 0 : N.get("pz-email-body");
      K ? (K.focus(), K.insertContent(C)) : m.value.body += C;
    }
    async function ke() {
      H.value = !0;
      try {
        u.value = await T.post("emails-save", { type: l.value, lang: y.value, ...m.value }), f(), $.toast(`Modello «${G.value.name}» salvato.`);
      } catch (R) {
        $.toast(R.message);
      } finally {
        H.value = !1;
      }
    }
    async function fe() {
      if (await $.confirm({ title: "Ripristinare il testo predefinito?", text: `Il modello «${G.value.name}» in ${w[y.value].toLowerCase()} torna quello di partenza.`, confirmLabel: "Ripristina" }))
        try {
          u.value = await T.post("emails-reset", { type: l.value, lang: y.value }), f(), $.toast("Testo predefinito ripristinato.");
        } catch (C) {
          $.toast(C.message);
        }
    }
    async function $e() {
      p.value = !1;
      try {
        q.value = await T.post("emails-preview", { type: l.value, lang: y.value, ...m.value }), V.value = "preview";
      } catch (R) {
        $.toast(R.message);
      }
    }
    async function _e() {
      H.value = !0;
      try {
        await T.post("emails-test", { type: l.value, lang: y.value, to: L.value, ...m.value }), V.value = null, $.toast(`Email di prova inviata a ${L.value}.`);
      } catch (R) {
        $.toast(R.message);
      } finally {
        H.value = !1;
      }
    }
    return (R, C) => {
      var K;
      return t(), s("div", Un, [
        u.value ? (t(), s("div", xn, [
          e("nav", Sn, [
            (t(), s(U, null, j(z, (N) => e("button", {
              key: N.key,
              type: "button",
              class: "pz-tpl",
              "aria-current": N.key === l.value ? "true" : void 0,
              onClick: (ae) => Q(N.key)
            }, [
              e("span", Ln, b(N.name), 1),
              e("span", Mn, b(N.to), 1)
            ], 8, An)), 64))
          ]),
          e("section", Nn, [
            e("div", qn, [
              e("h2", Dn, b(G.value.name), 1),
              D.value.length > 1 ? (t(), s("div", In, [
                (t(!0), s(U, null, j(D.value, (N) => (t(), s("button", {
                  key: N,
                  type: "button",
                  "aria-pressed": N === y.value ? "true" : "false",
                  onClick: (ae) => se(N)
                }, b(w[N]), 9, jn))), 128))
              ])) : (t(), s("span", Tn, "Solo italiano"))
            ]),
            e("label", En, [
              C[12] || (C[12] = k("Oggetto", -1)),
              x(e("input", {
                ref_key: "subjectEl",
                ref: i,
                "onUpdate:modelValue": C[0] || (C[0] = (N) => m.value.subject = N),
                class: "input",
                onFocus: C[1] || (C[1] = (N) => o.value = "subject")
              }, null, 544), [
                [M, m.value.subject]
              ])
            ]),
            e("div", Rn, [
              e("div", Pn, [
                C[13] || (C[13] = e("span", { class: "pz-strong pz-small pz-grow" }, "Testo", -1)),
                e("button", {
                  type: "button",
                  class: "btn pz-ghost btn-small",
                  "aria-expanded": p.value ? "true" : "false",
                  onClick: C[2] || (C[2] = (N) => p.value = !p.value)
                }, "Inserisci un segnaposto", 8, On)
              ]),
              p.value ? (t(), s("div", Fn, [
                (t(!0), s(U, null, j(r.value, (N) => (t(), s("button", {
                  key: N.key,
                  type: "button",
                  role: "menuitem",
                  class: "pz-menu-item",
                  onClick: (ae) => ie(N.key)
                }, [
                  e("span", Gn, b(N.key), 1),
                  e("span", Kn, b(N.example), 1)
                ], 8, Bn))), 128))
              ])) : _("", !0),
              e("div", {
                onFocusin: C[4] || (C[4] = (N) => o.value = "body")
              }, [
                (t(), F(h(Ne), {
                  id: "pz-email-body",
                  key: d.value,
                  modelValue: m.value.body,
                  "onUpdate:modelValue": C[3] || (C[3] = (N) => m.value.body = N),
                  label: "Testo dell'email"
                }, null, 8, ["modelValue"]))
              ], 32),
              C[14] || (C[14] = e("p", { class: "muted pz-small pz-m0" }, [
                k("I segnaposto fra doppie graffe, come "),
                e("span", { class: "pz-ph" }, "nome"),
                k(", diventano i dati della prenotazione. Con "),
                e("code", null, "{{#if motivo}}…{{/if}}"),
                k(" una frase compare solo se c'è il motivo.")
              ], -1))
            ]),
            e("div", Yn, [
              e("button", {
                type: "button",
                class: "btn pz-ghost",
                onClick: $e
              }, "Anteprima"),
              e("button", {
                type: "button",
                class: "btn pz-ghost",
                onClick: C[5] || (C[5] = (N) => V.value = "test")
              }, "Invia una prova"),
              C[15] || (C[15] = e("span", { class: "pz-spacer" }, null, -1)),
              (K = g.value) != null && K.custom ? (t(), s("button", {
                key: 0,
                type: "button",
                class: "btn pz-ghost pz-muted-btn",
                onClick: fe
              }, "Ripristina il testo predefinito")) : _("", !0),
              e("button", {
                type: "button",
                class: "btn btn-primary",
                disabled: H.value || !a.value,
                onClick: ke
              }, "Salva il modello", 8, Wn)
            ])
          ])
        ])) : (t(), s("p", Hn, "Carico…")),
        V.value === "preview" && q.value ? (t(), F(ee, {
          key: 2,
          title: `Anteprima · ${G.value.name}`,
          width: "640px",
          onClose: C[8] || (C[8] = (N) => V.value = null)
        }, {
          foot: E(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: C[6] || (C[6] = (N) => V.value = "test")
            }, "Invia una prova"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              onClick: C[7] || (C[7] = (N) => V.value = null)
            }, "Chiudi")
          ]),
          default: E(() => [
            C[18] || (C[18] = e("p", { class: "muted pz-m0" }, "Con una prenotazione di esempio. Così la vede il cliente.", -1)),
            e("div", Qn, [
              e("div", Xn, [
                e("span", null, [
                  C[16] || (C[16] = e("strong", null, "Da:", -1)),
                  k(" " + b(q.value.from), 1)
                ]),
                e("span", null, [
                  C[17] || (C[17] = e("strong", null, "Oggetto:", -1)),
                  k(" " + b(q.value.subject), 1)
                ])
              ]),
              e("div", {
                class: "pz-mail-body",
                innerHTML: q.value.html
              }, null, 8, Jn)
            ])
          ]),
          _: 1
        }, 8, ["title"])) : _("", !0),
        V.value === "test" ? (t(), F(ee, {
          key: 3,
          title: "Invia una prova",
          width: "440px",
          onClose: C[11] || (C[11] = (N) => V.value = null)
        }, {
          foot: E(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: C[10] || (C[10] = (N) => V.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: H.value || !L.value,
              onClick: _e
            }, "Invia la prova", 8, to)
          ]),
          default: E(() => [
            e("label", Zn, [
              C[19] || (C[19] = k("Invia a", -1)),
              x(e("input", {
                "onUpdate:modelValue": C[9] || (C[9] = (N) => L.value = N),
                class: "input",
                type: "email"
              }, null, 512), [
                [M, L.value]
              ])
            ]),
            e("p", eo, " Ricevi l'email «" + b(G.value.name) + "» in " + b(w[y.value].toLowerCase()) + ", con una prenotazione di esempio e il testo che vedi ora, anche se non l'hai salvato. Se non arriva entro qualche minuto, controlla lo spam: alcuni hosting non consegnano bene la posta. ", 1)
          ]),
          _: 1
        })) : _("", !0)
      ]);
    };
  }
}, ao = { class: "pz-body pz-narrow" }, no = {
  key: 0,
  class: "pz-alert pz-alert-warn"
}, oo = { class: "pz-grow" }, so = { class: "pz-card" }, io = {
  class: "pz-modes",
  role: "radiogroup",
  "aria-label": "Conferma delle prenotazioni"
}, uo = ["aria-checked"], ro = ["aria-checked"], po = { class: "pz-check" }, vo = ["disabled"], mo = { class: "pz-row-btns" }, co = ["disabled"], bo = {
  key: 0,
  class: "muted pz-small pz-m0"
}, yo = {
  key: 1,
  class: "muted pz-small pz-m0"
}, fo = { class: "pz-card pz-rows" }, go = { class: "pz-grow" }, zo = { class: "pz-value" }, ko = ["aria-label", "onClick"], $o = { class: "pz-section-head" }, _o = { class: "pz-card pz-rows" }, wo = { class: "pz-card pz-rows" }, Co = { class: "pz-setrow" }, ho = { class: "pz-value" }, Vo = {
  key: 1,
  class: "muted"
}, Uo = { class: "field-label" }, xo = { class: "field-label" }, So = { class: "field-label" }, Ao = ["placeholder"], Lo = { class: "field-label" }, Mo = { class: "field-label" }, No = { class: "field-label" }, qo = {
  key: 0,
  class: "muted pz-small pz-m0"
}, Do = {
  class: "seg pz-self-start",
  role: "group",
  "aria-label": "Lingua"
}, Io = ["aria-pressed", "onClick"], jo = { class: "field-label" }, To = { class: "field-label" }, Eo = { class: "muted pz-small pz-m0" }, Ro = { class: "field-label" }, Po = ["value"], Oo = {
  class: "seg pz-self-start",
  role: "group",
  "aria-label": "Lingua"
}, Fo = ["aria-pressed", "onClick"], Bo = { class: "field-label" }, Go = { class: "field-label" }, Ko = ["disabled"], Yo = {
  __name: "Settings",
  setup(A) {
    const $ = ne(), z = Fe(), w = S(null), u = S(null), l = S(!1), y = { it: "Italiano", en: "English" };
    ve(async () => {
      try {
        w.value = await T.get("settings-get");
      } catch (g) {
        $.toast(g.message);
      }
    });
    const m = I(() => {
      var g;
      return ((g = w.value) == null ? void 0 : g.settings) || {};
    }), d = I(() => {
      var g;
      return Object.keys(((g = z.schema) == null ? void 0 : g.pages) || {}).filter((a) => a !== "404");
    }), p = I(() => {
      var g, a;
      return [
        { key: "name", label: "Nome dell’attività", value: m.value.business_name || "Da compilare" },
        { key: "phone", label: "Telefono", value: m.value.business_phone || "Da compilare" },
        { key: "sender", label: "Email inviate da", value: m.value.sender_email ? `${m.value.sender_name || m.value.business_name} · ${m.value.sender_email}` : "Indirizzo del sito" },
        { key: "notify", label: "Avvisami delle nuove prenotazioni", value: m.value.notify ? m.value.notify_email + (m.value.notify_decide ? " · approvano dall’email" : "") : "Spento" },
        { key: "notes", label: "Campo note nel modulo", value: m.value.notes_field ? "Attivo" : "Spento" },
        { key: "terms", label: "Condizioni da accettare", value: `Versione ${((a = (g = w.value) == null ? void 0 : g.terms) == null ? void 0 : a.version) || 1}` },
        { key: "page", label: "Pagina per annullare", value: m.value.manage_page ? `/${m.value.manage_page}` : "Da scegliere" }
      ];
    }), o = { name: "Nome dell’attività", phone: "Telefono dell’attività", sender: "Mittente delle email", notify: "Avvisi per te", notes: "Campo note", terms: "Condizioni da accettare", page: "Pagina per annullare", reasons: "Motivi di rifiuto", keep: "Conservazione dei dati" };
    function i(g) {
      const a = w.value;
      u.value = {
        key: g,
        settings: { ...a.settings, notify_email: a.settings.notify_email.replaceAll(", ", `
`) },
        lang: "it",
        terms: { it: { ...a.terms.it }, en: { ...a.terms.en } },
        reasons: { it: (a.reasons.it || []).join(`
`), en: (a.reasons.en || []).join(`
`) },
        termsKey: 0
      };
    }
    async function V(g, a = "Impostazione salvata.") {
      l.value = !0;
      try {
        w.value = await T.post("settings-save", g), u.value = null, $.toast(a);
      } catch (r) {
        $.toast(r.message);
      } finally {
        l.value = !1;
      }
    }
    function q() {
      const g = u.value;
      return g.key === "terms" ? V({ terms: g.terms }, "Condizioni salvate. Le prenotazioni già fatte restano legate alla versione accettata.") : g.key === "reasons" ? V({ reasons: g.reasons }, "Motivi salvati.") : V({ settings: g.settings });
    }
    const L = S({ on: !1, people: "" });
    de(
      () => m.value.auto_max_people,
      (g) => L.value = { on: g > 0, people: g || "" }
    );
    function H() {
      !L.value.on && m.value.auto_max_people && V({ settings: { auto_max_people: 0 } }, "Da ora tutte le prenotazioni sono confermate subito.");
    }
    function G() {
      const g = Number(L.value.people);
      if (!Number.isInteger(g) || g < 1) return $.toast("Scrivi un numero di persone, da 1 in su.");
      V({ settings: { auto_max_people: g } }, `Da ora le prenotazioni per più di ${g} ${g === 1 ? "persona" : "persone"} aspettano la tua approvazione.`);
    }
    function D(g) {
      g !== m.value.mode && V({ settings: { mode: g } }, g === "auto" ? m.value.auto_max_people ? `Da ora le prenotazioni fino a ${m.value.auto_max_people} persone sono confermate subito.` : "Da ora le prenotazioni sono confermate subito." : "Da ora le nuove prenotazioni aspettano la tua approvazione.");
    }
    return (g, a) => (t(), s("div", ao, [
      w.value ? (t(), s(U, { key: 0 }, [
        !m.value.manage_page || !m.value.business_name ? (t(), s("div", no, [
          O(h(Y), { name: "warning" }),
          e("span", oo, [
            m.value.manage_page ? _("", !0) : (t(), s(U, { key: 0 }, [
              k("Scegli la pagina per annullare: senza, le email non hanno il link per disdire. ")
            ], 64)),
            m.value.business_name ? _("", !0) : (t(), s(U, { key: 1 }, [
              k("Scrivi il nome dell'attività: compare nelle email.")
            ], 64))
          ])
        ])) : _("", !0),
        a[31] || (a[31] = e("h2", { class: "pz-section" }, "Come arrivano le prenotazioni", -1)),
        e("section", so, [
          e("div", io, [
            e("button", {
              type: "button",
              role: "radio",
              class: "pz-mode",
              "aria-checked": m.value.mode !== "manual" ? "true" : "false",
              onClick: a[0] || (a[0] = (r) => D("auto"))
            }, [...a[22] || (a[22] = [
              e("span", { class: "pz-strong" }, "Confermate subito", -1),
              e("span", { class: "muted pz-small" }, "Il cliente riceve la conferma appena prenota.", -1)
            ])], 8, uo),
            e("button", {
              type: "button",
              role: "radio",
              class: "pz-mode",
              "aria-checked": m.value.mode === "manual" ? "true" : "false",
              onClick: a[1] || (a[1] = (r) => D("manual"))
            }, [...a[23] || (a[23] = [
              e("span", { class: "pz-strong" }, "Le approvi tu", -1),
              e("span", { class: "muted pz-small" }, "Il cliente riceve «richiesta ricevuta», poi la tua risposta.", -1)
            ])], 8, ro)
          ]),
          m.value.mode !== "manual" ? (t(), s("form", {
            key: 0,
            class: "pz-limit",
            onSubmit: me(G, ["prevent"])
          }, [
            e("label", po, [
              x(e("input", {
                "onUpdate:modelValue": a[2] || (a[2] = (r) => L.value.on = r),
                type: "checkbox",
                disabled: l.value,
                onChange: H
              }, null, 40, vo), [
                [xe, L.value.on]
              ]),
              a[24] || (a[24] = k()),
              a[25] || (a[25] = e("span", null, "Chiedi la mia approvazione per i gruppi numerosi", -1))
            ]),
            L.value.on ? (t(), s(U, { key: 0 }, [
              e("div", mo, [
                a[26] || (a[26] = e("label", { for: "pz-limit" }, "Conferma subito fino a", -1)),
                x(e("input", {
                  id: "pz-limit",
                  "onUpdate:modelValue": a[3] || (a[3] = (r) => L.value.people = r),
                  class: "input pz-limit-n",
                  type: "number",
                  min: "1",
                  max: "500",
                  step: "1",
                  required: ""
                }, null, 512), [
                  [M, L.value.people]
                ]),
                a[27] || (a[27] = e("span", null, "persone", -1)),
                e("button", {
                  type: "submit",
                  class: "btn btn-primary btn-small",
                  disabled: l.value || Number(L.value.people) === m.value.auto_max_people
                }, "Salva", 8, co)
              ]),
              Number(L.value.people) >= w.value.max_people ? (t(), s("p", bo, "Dal sito si prenota al massimo per " + b(w.value.max_people) + " persone: con questo limite nessuna richiesta aspetta l'approvazione. Il massimo si cambia in Disponibilità.", 1)) : (t(), s("p", yo, "Sopra questo numero il cliente riceve «richiesta ricevuta» e decidi tu."))
            ], 64)) : _("", !0)
          ], 32)) : _("", !0)
        ]),
        a[32] || (a[32] = e("h2", { class: "pz-section" }, "Attività e modulo", -1)),
        e("section", fo, [
          (t(!0), s(U, null, j(p.value, (r) => (t(), s("div", {
            key: r.key,
            class: "pz-setrow"
          }, [
            e("span", go, b(r.label), 1),
            e("span", zo, b(r.value), 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${r.label}`,
              onClick: (f) => i(r.key)
            }, "Modifica", 8, ko)
          ]))), 128))
        ]),
        e("div", $o, [
          a[28] || (a[28] = e("div", { class: "pz-grow" }, [
            e("h2", { class: "pz-section" }, "Motivi di rifiuto"),
            e("p", { class: "muted pz-small pz-m0" }, "Li scegli quando rifiuti una richiesta. Finiscono nell'email al cliente.")
          ], -1)),
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: a[4] || (a[4] = (r) => i("reasons"))
          }, "Modifica i motivi")
        ]),
        e("section", _o, [
          (t(!0), s(U, null, j(w.value.reasons.it, (r) => (t(), s("div", {
            key: r,
            class: "pz-setrow"
          }, b(r), 1))), 128)),
          a[29] || (a[29] = e("div", { class: "pz-setrow muted" }, [
            k("Nessun motivo · Altro motivo… "),
            e("span", { class: "pz-small" }, "sempre disponibili")
          ], -1))
        ]),
        a[33] || (a[33] = e("h2", { class: "pz-section" }, "Dati dei clienti", -1)),
        e("section", wo, [
          e("div", Co, [
            a[30] || (a[30] = e("span", { class: "pz-grow" }, [
              k("Anonimizza le prenotazioni dopo"),
              e("span", { class: "muted pz-small pz-block" }, "Nome, telefono, email e note vengono tolti; restano data e persone.")
            ], -1)),
            e("span", ho, b(m.value.retention_months) + " mesi", 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": "Modifica conservazione",
              onClick: a[5] || (a[5] = (r) => i("keep"))
            }, "Modifica")
          ])
        ])
      ], 64)) : (t(), s("p", Vo, "Carico…")),
      u.value ? (t(), F(ee, {
        key: 2,
        title: o[u.value.key],
        width: u.value.key === "terms" ? "640px" : "480px",
        onClose: a[21] || (a[21] = (r) => u.value = null)
      }, {
        foot: E(() => [
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: a[20] || (a[20] = (r) => u.value = null)
          }, "Annulla"),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: l.value,
            onClick: q
          }, "Salva", 8, Ko)
        ]),
        default: E(() => [
          u.value.key === "name" ? (t(), s(U, { key: 0 }, [
            e("label", Uo, [
              a[34] || (a[34] = k("Nome dell'attività", -1)),
              x(e("input", {
                "onUpdate:modelValue": a[6] || (a[6] = (r) => u.value.settings.business_name = r),
                class: "input"
              }, null, 512), [
                [M, u.value.settings.business_name]
              ])
            ]),
            a[35] || (a[35] = e("p", { class: "muted pz-small pz-m0" }, "Compare nelle email e nella pagina per annullare.", -1))
          ], 64)) : u.value.key === "phone" ? (t(), s(U, { key: 1 }, [
            e("label", xo, [
              a[36] || (a[36] = k("Telefono", -1)),
              x(e("input", {
                "onUpdate:modelValue": a[7] || (a[7] = (r) => u.value.settings.business_phone = r),
                class: "input",
                type: "tel"
              }, null, 512), [
                [M, u.value.settings.business_phone]
              ])
            ]),
            a[37] || (a[37] = e("p", { class: "muted pz-small pz-m0" }, "Lo mostriamo a chi non può più prenotare o annullare online.", -1))
          ], 64)) : u.value.key === "sender" ? (t(), s(U, { key: 2 }, [
            e("label", So, [
              a[38] || (a[38] = k("Nome del mittente", -1)),
              x(e("input", {
                "onUpdate:modelValue": a[8] || (a[8] = (r) => u.value.settings.sender_name = r),
                class: "input",
                placeholder: u.value.settings.business_name
              }, null, 8, Ao), [
                [M, u.value.settings.sender_name]
              ])
            ]),
            e("label", Lo, [
              a[39] || (a[39] = k("Indirizzo del mittente", -1)),
              x(e("input", {
                "onUpdate:modelValue": a[9] || (a[9] = (r) => u.value.settings.sender_email = r),
                class: "input",
                type: "email"
              }, null, 512), [
                [M, u.value.settings.sender_email]
              ])
            ]),
            a[41] || (a[41] = e("p", { class: "muted pz-small pz-m0" }, "Usa un indirizzo del dominio del sito: le email finiscono meno spesso nello spam. Vuoto: noreply@ del sito.", -1)),
            e("label", Mo, [
              a[40] || (a[40] = k("Le risposte dei clienti arrivano a", -1)),
              x(e("input", {
                "onUpdate:modelValue": a[10] || (a[10] = (r) => u.value.settings.reply_to = r),
                class: "input",
                type: "email"
              }, null, 512), [
                [M, u.value.settings.reply_to]
              ])
            ])
          ], 64)) : u.value.key === "notify" ? (t(), s(U, { key: 3 }, [
            O(h(ge), {
              modelValue: u.value.settings.notify,
              "onUpdate:modelValue": a[11] || (a[11] = (r) => u.value.settings.notify = r),
              label: "Avvisi",
              text: "Avvisami a ogni nuova prenotazione e annullamento"
            }, null, 8, ["modelValue"]),
            u.value.settings.notify ? (t(), s(U, { key: 0 }, [
              e("label", No, [
                a[42] || (a[42] = k("Un indirizzo per riga", -1)),
                x(e("textarea", {
                  "onUpdate:modelValue": a[12] || (a[12] = (r) => u.value.settings.notify_email = r),
                  class: "input",
                  rows: "3"
                }, null, 512), [
                  [M, u.value.settings.notify_email]
                ])
              ]),
              O(h(ge), {
                modelValue: u.value.settings.notify_decide,
                "onUpdate:modelValue": a[13] || (a[13] = (r) => u.value.settings.notify_decide = r),
                label: "Approvazione dall'email",
                text: "Possono accettare o rifiutare dall'email, senza accesso all'editor"
              }, null, 8, ["modelValue"]),
              u.value.settings.notify_decide ? (t(), s("p", qo, "Ogni link vale per una sola richiesta e scade dopo 7 giorni. Chi legge l'email può decidere: metti solo indirizzi di persone fidate. Se togli un indirizzo, i suoi link smettono di funzionare.")) : _("", !0)
            ], 64)) : _("", !0)
          ], 64)) : u.value.key === "notes" ? (t(), s(U, { key: 4 }, [
            O(h(ge), {
              modelValue: u.value.settings.notes_field,
              "onUpdate:modelValue": a[14] || (a[14] = (r) => u.value.settings.notes_field = r),
              label: "Campo note",
              text: "Mostra il campo note nel modulo"
            }, null, 8, ["modelValue"]),
            a[43] || (a[43] = e("p", { class: "muted pz-small pz-m0" }, "Il cliente può scrivere allergie, seggiolone, occasioni. Lo vedi nell'elenco sotto il nome.", -1))
          ], 64)) : u.value.key === "terms" ? (t(), s(U, { key: 5 }, [
            e("div", Do, [
              (t(), s(U, null, j(y, (r, f) => e("button", {
                key: f,
                type: "button",
                "aria-pressed": u.value.lang === f ? "true" : "false",
                onClick: (Q) => (u.value.lang = f, u.value.termsKey++)
              }, b(r), 9, Io)), 64))
            ]),
            e("label", jo, [
              a[44] || (a[44] = k("Testo della casella", -1)),
              x(e("input", {
                "onUpdate:modelValue": a[15] || (a[15] = (r) => u.value.terms[u.value.lang].label = r),
                class: "input"
              }, null, 512), [
                [M, u.value.terms[u.value.lang].label]
              ])
            ]),
            e("div", To, [
              a[45] || (a[45] = e("span", null, "Condizioni", -1)),
              (t(), F(h(Ne), {
                id: `pz-terms-${u.value.lang}`,
                key: u.value.termsKey,
                modelValue: u.value.terms[u.value.lang].text,
                "onUpdate:modelValue": a[16] || (a[16] = (r) => u.value.terms[u.value.lang].text = r),
                label: "Condizioni"
              }, null, 8, ["id", "modelValue"]))
            ]),
            e("p", Eo, "Il cliente le apre dal modulo prima di accettare. Se le cambi, le prenotazioni già fatte restano legate alla versione accettata (oggi la " + b(w.value.terms.version) + ").", 1)
          ], 64)) : u.value.key === "page" ? (t(), s(U, { key: 6 }, [
            e("label", Ro, [
              a[47] || (a[47] = k("Pagina del sito ", -1)),
              x(e("select", {
                "onUpdate:modelValue": a[17] || (a[17] = (r) => u.value.settings.manage_page = r),
                class: "input"
              }, [
                a[46] || (a[46] = e("option", { value: "" }, "Nessuna", -1)),
                (t(!0), s(U, null, j(d.value, (r) => (t(), s("option", {
                  key: r,
                  value: r
                }, "/" + b(r), 9, Po))), 128))
              ], 512), [
                [ze, u.value.settings.manage_page]
              ])
            ]),
            a[48] || (a[48] = e("p", { class: "muted pz-small pz-m0" }, [
              k("Il link nelle email porta qui. La pagina deve contenere il blocco «Gestione prenotazione»: "),
              e("code", null, '<div k-plugin="prenotazioni:gestione"></div>'),
              k(".")
            ], -1))
          ], 64)) : u.value.key === "reasons" ? (t(), s(U, { key: 7 }, [
            e("div", Oo, [
              (t(), s(U, null, j(y, (r, f) => e("button", {
                key: f,
                type: "button",
                "aria-pressed": u.value.lang === f ? "true" : "false",
                onClick: (Q) => u.value.lang = f
              }, b(r), 9, Fo)), 64))
            ]),
            e("label", Bo, [
              a[49] || (a[49] = k("Un motivo per riga", -1)),
              x(e("textarea", {
                "onUpdate:modelValue": a[18] || (a[18] = (r) => u.value.reasons[u.value.lang] = r),
                class: "input",
                rows: "7"
              }, null, 512), [
                [M, u.value.reasons[u.value.lang]]
              ])
            ]),
            a[50] || (a[50] = e("p", { class: "muted pz-small pz-m0" }, "L'ordine è quello che vedi quando rifiuti. «Nessun motivo» e «Altro motivo…» ci sono sempre.", -1))
          ], 64)) : u.value.key === "keep" ? (t(), s(U, { key: 8 }, [
            e("label", Go, [
              a[52] || (a[52] = k("Anonimizza dopo ", -1)),
              x(e("select", {
                "onUpdate:modelValue": a[19] || (a[19] = (r) => u.value.settings.retention_months = r),
                class: "input"
              }, [...a[51] || (a[51] = [
                e("option", { value: 6 }, "6 mesi", -1),
                e("option", { value: 12 }, "12 mesi", -1),
                e("option", { value: 24 }, "24 mesi", -1)
              ])], 512), [
                [
                  ze,
                  u.value.settings.retention_months,
                  void 0,
                  { number: !0 }
                ]
              ])
            ]),
            a[53] || (a[53] = e("p", { class: "muted pz-small pz-m0" }, "Le prenotazioni più vecchie perdono nome, telefono, email e note. I numeri per giorno e orario restano. Indicalo nell'informativa privacy del sito.", -1))
          ], 64)) : _("", !0)
        ]),
        _: 1
      }, 8, ["title", "width"])) : _("", !0)
    ]));
  }
}, Wo = { class: "pz" }, Ho = { class: "pz-head" }, Qo = {
  class: "btn btn-white",
  href: "#/"
}, Xo = { class: "pz-head-actions" }, Jo = ["onClick"], Zo = {
  class: "pz-tabs",
  "aria-label": "Sezioni"
}, es = ["href", "aria-current", "onClick"], ts = {
  __name: "Panel",
  props: {
    plugin: { type: Object, required: !0 },
    view: { type: String, default: "" },
    path: { type: String, default: "" },
    query: { type: Object, default: () => ({}) },
    go: { type: Function, required: !0 }
  },
  setup(A) {
    const $ = A, z = [
      { key: "", label: "Prenotazioni" },
      { key: "disponibilita", label: "Disponibilità" },
      { key: "email", label: "Email" },
      { key: "impostazioni", label: "Impostazioni" }
    ], w = I(() => $.path.split("/")[0] || ""), u = I(() => w.value === "calendario" ? "" : z.some((m) => m.key === w.value) ? w.value : ""), l = I(() => ({ "": w.value === "calendario" ? aa : Kl, disponibilita: Vn, email: lo, impostazioni: Yo })[u.value]), y = Re([]);
    return Se("pz-actions", y), Se("pz-go", (m, d) => $.go(m, d)), (m, d) => (t(), s("div", Wo, [
      e("header", Ho, [
        e("a", Qo, [
          O(h(Y), { name: "back" }),
          d[0] || (d[0] = k("Torna all'editor", -1))
        ]),
        d[1] || (d[1] = e("h1", { class: "pz-title" }, "Prenotazioni", -1)),
        e("div", Xo, [
          (t(!0), s(U, null, j(y.value, (p) => (t(), s("button", {
            key: p.label,
            type: "button",
            class: Z(["btn", p.primary ? "btn-primary" : "pz-ghost"]),
            onClick: (o) => p.run()
          }, [
            p.icon ? (t(), F(h(Y), {
              key: 0,
              name: p.icon
            }, null, 8, ["name"])) : _("", !0),
            k(b(p.label), 1)
          ], 10, Jo))), 128))
        ])
      ]),
      e("nav", Zo, [
        (t(), s(U, null, j(z, (p) => e("a", {
          key: p.key,
          href: `#/app/prenotazioni${p.key ? "/" + p.key : ""}`,
          class: Z({ "is-on": u.value === p.key }),
          "aria-current": u.value === p.key ? "page" : void 0,
          onClick: me((o) => $.go(p.key), ["prevent"])
        }, b(p.label), 11, es)), 64))
      ]),
      (t(), F(Pe(l.value), {
        key: u.value,
        query: $.query
      }, null, 8, ["query"]))
    ]));
  }
}, os = { views: { pannello: ts } };
export {
  os as default
};
